
-- =============================================
-- Olondjila — Classificação de raridade
-- =============================================

-- 1. Tabela de opções de raridade
CREATE TABLE public.rarities (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL UNIQUE,
    description text,
    sort_order integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Opções iniciais
INSERT INTO public.rarities (name, description, sort_order)
VALUES
    ('Comum', 'Encontrada frequentemente.', 1),
    ('Pouco comum', 'Encontrada com menor frequência.', 2),
    ('Rara', 'Possui poucos registos de ocorrência.', 3),
    ('Muito rara', 'Possui ocorrência bastante limitada.', 4),
    ('Não classificada', 'Informação insuficiente para classificação.', 5)
ON CONFLICT (name) DO NOTHING;

-- 3. Adicionar relação à tabela birds
ALTER TABLE public.birds
ADD COLUMN IF NOT EXISTS rarity_id uuid
REFERENCES public.rarities(id);

-- Preservar cada texto original para revisão científica e recuperação.
-- Valores como "Em perigo" descrevem conservação, não raridade.
ALTER TABLE public.birds
ADD COLUMN IF NOT EXISTS legacy_rarity_label text;

UPDATE public.birds
SET legacy_rarity_label = rarity
WHERE legacy_rarity_label IS NULL
  AND rarity IS NOT NULL;

-- 4. Mapear apenas rótulos que correspondem exatamente a uma raridade conhecida.
UPDATE public.birds b
SET rarity_id = r.id
FROM public.rarities r
WHERE lower(trim(b.rarity)) = lower(r.name)
  AND b.rarity_id IS NULL;

-- Raridade desconhecida continua NULL até existir revisão; não inferir um valor.

-- 7. Índice para pesquisas
CREATE INDEX idx_birds_rarity_id
ON public.birds(rarity_id);

-- A coluna original rarity é mantida durante a revisão. Não a remover nesta migração.

-- 9. Segurança
ALTER TABLE public.rarities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_rarities"
ON public.rarities
FOR SELECT
USING (true);
