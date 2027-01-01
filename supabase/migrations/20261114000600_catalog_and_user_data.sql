-- Expansão aditiva do catálogo e dados por utilizador.
-- Não elimina nem converte valores existentes.

ALTER TABLE public.birds
  ADD COLUMN IF NOT EXISTS distribution text,
  ADD COLUMN IF NOT EXISTS conservation_status text,
  ADD COLUMN IF NOT EXISTS image_license text,
  ADD COLUMN IF NOT EXISTS image_source_url text,
  ADD COLUMN IF NOT EXISTS scientific_source text,
  ADD COLUMN IF NOT EXISTS verified_at timestamptz,
  ADD COLUMN IF NOT EXISTS legacy_rarity_label text;

-- Em instalações onde a coluna textual antiga ainda existe, copiar o valor bruto
-- antes de qualquer revisão manual. Se já foi removida, esta migração não tenta
-- reconstruir nem inventar o dado perdido.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'birds'
      AND column_name = 'rarity'
  ) THEN
    EXECUTE $copy$
      UPDATE public.birds
      SET legacy_rarity_label = rarity
      WHERE legacy_rarity_label IS NULL AND rarity IS NOT NULL
    $copy$;
  END IF;
END;
$$;

COMMENT ON COLUMN public.birds.rarity_id IS
  'Raridade de ocorrência; NULL significa ainda não verificada.';
COMMENT ON COLUMN public.birds.legacy_rarity_label IS
  'Valor textual original preservado para revisão; não é uma classificação validada.';
COMMENT ON COLUMN public.birds.conservation_status IS
  'Estado de conservação com fonte; separado da raridade.';
COMMENT ON COLUMN public.birds.distribution IS
  'Distribuição geográfica verificada da espécie.';
COMMENT ON COLUMN public.birds.image_license IS
  'Licença documentada da imagem apresentada no catálogo.';
COMMENT ON COLUMN public.birds.image_source_url IS
  'URL da fonte original da imagem.';
COMMENT ON COLUMN public.birds.scientific_source IS
  'Referência científica usada para rever a ficha.';
COMMENT ON COLUMN public.birds.verified_at IS
  'Data da última revisão científica da ficha.';

GRANT SELECT ON public.birds, public.rarities TO anon, authenticated;

CREATE TABLE IF NOT EXISTS public.user_learning_progress (
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  lesson_id text NOT NULL CHECK (char_length(lesson_id) BETWEEN 1 AND 120),
  progress_percent numeric(5, 2) NOT NULL DEFAULT 0
    CHECK (progress_percent >= 0 AND progress_percent <= 100),
  completed boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

ALTER TABLE public.user_learning_progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "users_manage_own_learning_progress" ON public.user_learning_progress;
CREATE POLICY "users_manage_own_learning_progress"
  ON public.user_learning_progress
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_learning_progress TO authenticated;

CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  preferences jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(preferences) = 'object'),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "users_manage_own_preferences" ON public.user_preferences;
CREATE POLICY "users_manage_own_preferences"
  ON public.user_preferences
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_preferences TO authenticated;

-- Criar o perfil no registo sem depender de um endpoint privilegiado da API.
CREATE OR REPLACE FUNCTION public.create_profile_for_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.create_profile_for_new_auth_user() FROM public;

INSERT INTO public.profiles (user_id)
SELECT id FROM auth.users
ON CONFLICT (user_id) DO NOTHING;

DROP TRIGGER IF EXISTS on_auth_user_created_create_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_create_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.create_profile_for_new_auth_user();
