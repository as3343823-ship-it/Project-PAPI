-- Completa a criação do perfil sem substituir dados já escolhidos pelo utilizador.
-- A migration é aditiva e pode correr depois da trigger inicial de perfis.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "users_manage_own_profile" ON public.profiles;
CREATE POLICY "users_manage_own_profile"
  ON public.profiles
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

REVOKE ALL ON public.profiles FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.create_profile_for_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  profile_name text;
BEGIN
  profile_name := NULLIF(
    BTRIM(LEFT(COALESCE(
      NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''),
      NEW.raw_user_meta_data ->> 'name',
      ''
    ), 120)),
    ''
  );

  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, profile_name)
  ON CONFLICT (user_id) DO UPDATE
    SET display_name = COALESCE(NULLIF(BTRIM(public.profiles.display_name), ''), EXCLUDED.display_name);
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.create_profile_for_new_auth_user() FROM PUBLIC;

UPDATE public.profiles AS profile
SET display_name = NULLIF(
  BTRIM(LEFT(COALESCE(
    NULLIF(auth_user.raw_user_meta_data ->> 'full_name', ''),
    auth_user.raw_user_meta_data ->> 'name',
    ''
  ), 120)),
  ''
)
FROM auth.users AS auth_user
WHERE profile.user_id = auth_user.id
  AND NULLIF(BTRIM(profile.display_name), '') IS NULL
  AND COALESCE(
    NULLIF(auth_user.raw_user_meta_data ->> 'full_name', ''),
    auth_user.raw_user_meta_data ->> 'name',
    ''
  ) <> '';

DROP TRIGGER IF EXISTS on_auth_user_created_create_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_create_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.create_profile_for_new_auth_user();
