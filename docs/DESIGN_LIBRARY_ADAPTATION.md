# Adaptação de bibliotecas de movimento/design

A app é React Native/Expo e não importa bibliotecas Web (GSAP, Motion, React Bits, CSS/Tailwind). Os padrões considerados das skills `transitions-dev` e `transitions-polish` foram adaptados para a API `Animated` do React Native e para os tokens de `src/design-system/tokens.ts`.

## Mapa de adaptação

| Padrão original | Adaptação Olondjila | Onde vive |
| --- | --- | --- |
| Press/hover lift | `PressableScale` e `usePressScale`: escala 0.94–0.975 com mola curta | `components/motion.tsx`, `components/atlas.tsx` |
| Reveal de bloco | `Reveal`: opacidade + deslocamento de 8–12 pt, uma vez, sem observar scroll | `components/motion.tsx` |
| Success check | `SuccessBadge`: anel + checkmark com spring/fade curta | `components/motion.tsx` |
| Skeleton shimmer | `SkeletonBlock`/`SkeletonCard`: blocos estáticos, sem shimmer contínuo | `components/motion.tsx` |
| Toast/snackbar | `Toast`: fade/translate curto, anúncio `accessibilityLiveRegion="polite"`, fecho após 2.4 s | `components/motion.tsx`, ecrãs |
| Modal open/close | `ModalPanel`: painel com fade/escala (ou sem animação com movimento reduzido), fecho por X, fora e `Escape` | `design-system/components.tsx` |
| Page transitions | `Stack` do Expo Router: `slide_from_right`/gesto desligados com movimento reduzido | `app/_layout.tsx` |
| Motion tokens | `motion.duration` (fast/standard/slow), `motion.spring.press/release`, `motion.easing` | `design-system/tokens.ts` |

## Regras

- Todas as animações verificam `useReducedMotion()`; com movimento reduzido o estado final é aplicado imediatamente e o `RootNavigator` não anima.
- Não há animações contínuas, partículas, shaders ou loops infinitos.
- Usar `useNativeDriver: true` em opacidade/transformação.
- Qualquer nova transição deve usar tokens de `motion` e ficar documentada aqui.
- A preferência do utilizador (Sistema / Reduzir / Permitir) vive em `useMotionPreference` e é persistida em AsyncStorage.
