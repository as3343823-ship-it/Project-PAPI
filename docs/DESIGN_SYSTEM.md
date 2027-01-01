# Sistema de design Olondjila

Fonte oficial dos tokens: `frontend/src/design-system/tokens.ts`.
Componentes-base: `frontend/src/design-system/index.ts` (`components.tsx`, `useThemedStyles.ts`, `useReducedMotion.ts`).
Sistema atlas (ecrãs): `frontend/src/components/atlas.tsx`.

## Identidade

Guia de campo editorial: verde-floresta (`#0f2e22`), marfim (`#f8f3e8`) e dourado suave/latão. O tema escuro «Observatório» (`#0b1610`) é o tema por omissão; o tema claro usa a mesma estrutura semântica. Nomes científicos são sempre apresentados em itálico (`AtlasScientificName` ou `fontStyle: 'italic'`).

## Tokens

- **Cor:** `colors` (paleta clara base), `darkColors`/`lightColors`/`ThemePalette` (papéis semânticos) e `themeColors(scheme)`. Nos ecrãs usar sempre `useThemePalette()`/`useThemedStyles()` e papéis (`c.background`, `c.surface`, `c.ink`, `c.textSecondary`, `c.border`, `c.primary`, `c.onPrimary`, `c.accentText`, `c.accentFill`, `c.onAccentFill`, `c.danger`, `c.dangerFill`, `c.onDanger`, `c.successFg`, `c.successBg`, `c.infoText`, `c.infoSurface`, `c.overlayStrong`, `c.onImage`, `c.scrim`). Evitar cores fixas ou `rgba` literais nos ecrãs.
- **Tipografia:** `typography.family.ui` (sans nativa), `typography.family.display` (serifada editorial para títulos e nomes), `typography.size`, `lineHeight`, `weight`, `tracking`.
- **Espaçamento:** `spacing` (`none` a `giant`).
- **Raios:** `radii` (`xs` a `hero`, `pill`).
- **Dimensões e ícones:** `dimensions` (`minTouchTarget: 44`, `controlHeight: 52`, `iconButton: 44`, `screenGutter: 20`, `contentMaxWidth: 640`), `iconSizes` (`sm` a `xl`).
- **Sombras:** `shadows.sm|md|lg`.
- **Movimento:** `motion` (durações, molas e easing) e `MotionPreference` (`system|reduce|allow`). `useReducedMotion()` respeita a preferência guardada e a do sistema. Com movimento reduzido, animações e transições são desactivadas; `RootNavigator` desliga a animação de navegação e os gestos de slide.

## Acessibilidade

- Contraste AA nos pares semânticos: claro `#7a5620` sobre `#f8f3e8` (5.97) e `#fffcf5` sobre `#7a5620` (6.60); escuro `#e8c58b` sobre `#0b1610` (11.25) e `#0b1610` sobre `#e8c58b` (11.25).
- Alvos de toque ≥44 px (`AtlasIconButton`, `AtlasButton`, campos, `Pressable` com `minHeight`/`minWidth` ou `hitSlop`). Texto auxiliar ≥12 px; textos principais escalam com `useTextScale().scaled()`.
- `accessibilityRole`, `accessibilityLabel` e estados (`loading`/`disabled`) em controlos interactivos. `ModalPanel` fecha com `Escape` em web, com o botão X e ao tocar fora.
- Nomes científicos em itálico; etiquetas de conservação com texto e cor (não só cor).
- Preferências persistidas: tema (`useTheme`), texto maior (`useTextScale`) e reduzir movimento (`useMotionPreference`), acessíveis em Configurações.

## Componentes reutilizáveis

- **Base (`design-system/components.tsx`):** `Tactile`, `Button`, `TextField`, `SearchField`, `InfoCard`, `StatusTag`, `StatePanel`, `ModalPanel`.
- **Atlas (`components/atlas.tsx`):** `AtlasScreen` (rolável + `AtlasBottomNav` automática), `AtlasHeader`, `AtlasIconButton`, `AtlasButton`, `AtlasTextField`, `AtlasSearchbar`, `AtlasSpeciesCard`, `AtlasFilterChip`, `AtlasToggleSwitch`, `AtlasAuthCard`, `AtlasBrand`, `AtlasEmptyState`, `AtlasLoading`, `AtlasInfoBanner`, `AtlasListRow`, `AtlasScientificName`, `AppFrame`, `MainScroll`.
- **Conteúdo:** `FieldGuideText` (termos do glossário tocáveis), `species.tsx` (arte/fotografias), `nature.tsx` (fundos decorativos), `motion.tsx` (`PressableScale`, `Reveal`, `SuccessBadge`, `SkeletonBlock`, `SkeletonCard`, `Toast`).

## Regras de uso

1. Criar estilos com `useThemedStyles((c) => StyleSheet.create({...}))` e ler cores do tema activo; não importar paletas antigas nem definir estilos estáticos com cores claras.
2. Usar os componentes base antes de criar variantes novas.
3. Manter a navegação inferior com Início, Explorar, Identificar, Aprender e Perfil; `AtlasScreen` trata dos separadores e do safe area.
4. Interface feita com componentes nativos React Native/Expo; não importar DOM, CSS, Tailwind, GSAP, Motion ou React Bits Web.
5. Validar com `npx tsc --noEmit` e `npx expo lint --no-cache` antes de concluir.
