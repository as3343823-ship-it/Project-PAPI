# Estado da missão Olondjila

Atualizado: 2026-12-23 — Fases 0, 1 e 2 concluídas (Fases 1 e 2 com ressalva de teste nativo/autenticado).

## Feito

### Fase 0 — Inventário
- `docs/INVENTARIO.md` com ferramentas, versões, autenticação, `--help`, skills, MCP, GPU/RAM/disco e bloqueios.
- Ramo de trabalho `missao/orquestracao-completa` a partir de `feat/observatorio-dark-theme` (`d31ce0e`).

### Fase 1 — Auditoria e dependências
- **Dependências:** `npx expo install --check` acusava 9 pacotes desatualizados. Atualizados no `frontend/package.json`/`package-lock.json` para as versões do SDK 58:
  `expo ~58.1.5`, `expo-router ~58.1.2`, `react-native 0.88.2`, `react-native-screens ~4.31.0`, `@expo/metro-runtime ~58.0.19`, `expo-camera ~58.0.15`, `expo-linking ~58.0.18`, `expo-secure-store ~58.0.4`, `expo-status-bar ~58.0.6`.
  `npx expo install --check` → `Dependencies are up to date`.
  Na Fase 2 o `expo-av` foi removido (substituído por `expo-audio`; `expo-asset` instalado como peer) e `npx expo-doctor` passou a **20/20**.
- **Lint:** `npm run lint` tinha 2 erros (`react-hooks/set-state-in-effect`) e 87 avisos. Corrigidos os 2 erros e removido código morto/imports não usados; restantes avisos resolvidos na Fase 2.
- **Tipos:** `npx tsc --noEmit` → sem erros.
- **Testes:** `npm run test:auth` → 13/13 passam. Backend em `.venv` local (criado nesta fase, ignorado pelo Git): `python -m unittest discover -s backend/tests -v` → 30 testes, OK (1 ignorado por falta de Pillow no venv).
- **Arranque web:** `npx expo start --web --port 8081` + Chrome headless/Playwright a 360×800 → `http://localhost:8081/login` responde 200, título `Olondjila`, ecrã de Login renderizado; captura em `%TEMP%\opencode\login-360.png`.
- **Bundle Android:** `npx expo export --platform android` → bundle gerado com sucesso (`4.1 MB` Hermes bytecode).
- **Dependência nativa não testada:** não há dispositivo Android nem emulador/AVD; o arranque nativo não foi executado. O arranque web foi validado como prova parcial explícita.

### Fase 2 — Nova unidade visual
- **Tokens e tema:** `frontend/src/design-system/tokens.ts` com paleta Campo vivo/Observatório, papéis semânticos AA (`primary`/`onPrimary`, `accentText`/`accentFill`/`onAccentFill`, `dangerFill`/`onDanger`, `successFg`/`successBg`, `infoText`/`infoSurface`, `overlayStrong`, `scrim`, `onImage`), `iconSizes`, `dimensions` (toque mínimo 44 px), `motion`. Versão clara e escura verificadas pixel a pixel em ecrã de Login com Playwright.
- **Infra-estrutura de tema/movimento:** `useThemedStyles`/`useThemePalette` (`design-system/useThemedStyles.ts`), `useReducedMotion`/`useMotionPreference`/`ReducedMotionProvider` (`design-system/useReducedMotion.ts`), `ThemeProvider` e `TextScaleProvider` hidratados de AsyncStorage. `RootNavigator` desliga animação e gestos de slide com movimento reduzido; `ModalPanel` fecha com X, toque fora e `Escape` e respeita movimento reduzido. Documentado em `docs/DESIGN_SYSTEM.md` e `docs/DESIGN_LIBRARY_ADAPTATION.md`.
- **Componentes reutilizáveis:** `design-system/components.tsx` (`Tactile`, `Button`, `TextField`, `SearchField`, `InfoCard`, `StatusTag`, `StatePanel`, `ModalPanel`); `components/atlas.tsx` reescrito (`AtlasScreen` com navegação inferior automática Início/Explorar/Identificar/Aprender/Perfil, `AtlasHeader`, `AtlasIconButton`, `AtlasButton`, `AtlasTextField`, `AtlasSearchbar`, `AtlasSpeciesCard`, `AtlasFilterChip`, `AtlasToggleSwitch`, `AtlasAuthCard`, `AtlasEmptyState`, `AtlasListRow`, etc.); `components/motion.tsx`, `components/FieldGuideText.tsx`, `components/nature.tsx`, `components/species.tsx` e `components/auth/AuthGate.tsx` migrados para o tema activo.
- **Ecrãs migrados:** 5 de autenticação (Login, Registo, Recuperar, Redefinir palavra-passe, AuthCallback), 9 principais (Início, Explorar, Identificar, Aprender, Perfil, Configurações, Favoritos, Mini-jogos, Ficha da ave), 5 de administração (`AdminScaffold`, `AdminGate`, `AdminDashboard`, `AdminBirdList`, `AdminBirdForm`, `AdminMediaModal`) e `app/+html.tsx`. Todos usam os componentes/tokens do tema activo, alvos ≥44 px, texto científico em itálico e `scaled()` nos textos principais.
- **Conteúdo dinâmico e honesto:** Início com data actual, ave do dia determinística e biomas filtrados por palavras registadas; Explorar com pesquisa normalizada e filtros reais; Perfil/Favoritos com dados e estados vazios reais; Aprender/Mini-jogos com progresso real e chave de lição partilhada (`QUIZ_LESSON_ID`); Identificar mostra confiança real do modelo; Ficha usa `expo-audio` (sem `expo-av`).
- **Ciclos de `require`:** `src/state/AppContext.tsx` e `src/hooks/useCatalogBirds.ts` extraídos; `src/screens.tsx` reduzido a reexportações. O servidor web arrancou sem avisos de ciclos nem de `expo-av`.
- **Configurações:** tema claro/escuro, texto maior e reduzir movimento persistidos e ligados pela interface; notificações/offline via API; terminar sessão funcional.
- **Higiene:** `expo-av` removido de `package.json`/lock; `expo-audio` + `expo-asset` configurados em `app.json`; `frontend/AGENTS.md` atualizado com a nova organização.
- **Provas:** `npx tsc --noEmit` → exit 0; `npx expo lint --no-cache` → 0 erros, 0 avisos; `npm run test:auth` → 13/13; `npx expo-doctor` → 20/20; `npx expo install --check` → `Dependencies are up to date`; `npx expo export --platform android` → bundle Hermes 4.1 MB gerado; Playwright/Chrome headless a 360×800 e 390×800 → `/login`, `/registo`, `/recuperar`, `/redefinir-palavra-passe` com HTTP 200, 0 erros de página, 0 alvos de toque <44 px, `/` redireciona para `/login`; único erro de consola: `ERR_CONNECTION_REFUSED` do Supabase local (serviço ausente). Capturas em `%TEMP%\opencode\phase2-*.png` e `phase2-360-login-light.png`.

## Em curso

- **Fase 3 — Ficha da ave:** a iniciar (divisão 50/50, 3 fotos deslizáveis, palavras relevantes em sublinhado azul ligadas a habitat/alimentação com popover de imagem/crédito, fecho por fora/X/Esc, teste a 360 px).

## Bloqueado / decisões do utilizador

- **Claude CLI sem sessão** (`loggedIn: false`) — redistribuído para OpenCode/Codex/MiMo; o utilizador pode autenticar quando quiser.
- **Teste nativo Android:** ligar dispositivo com depuração USB **ou** autorizar instalação do emulador/AVD (software global). Até lá, validação de interface é em Expo Web a 360/390 px; ecrãs autenticados (Início, Explorar, etc.) não foram exercitados em runtime por falta de sessão/backend local, apenas verificados por tipos, lint e bundle Android.
- **Autorização para apagar `frontend/src/design-system/atlasTokens.ts`:** ficheiro legado sem importações; não foi apagado por a regra exigir confirmação antes de apagar ficheiros.
- **MCP Figma/outros** sem autenticação.
- **Node 24.22.1 vs `.node-version` 22.13.0**; sem nvm/fnm/volta.
- **`ffmpeg`** ausente do PATH.
- **Fase 4** exige mostrar o piloto de 30 espécies ao utilizador antes de continuar; **Fase 3** exige aprovação se o texto a 360 px ficar ilegível.

## Próximo passo

- **Fase 3:** reconstruir `BirdScreen` com divisão 50/50, 3 fotos deslizáveis à esquerda, informação por temas com scroll próprio à direita, palavras relevantes com sublinhado azul ligadas a habitat/alimentação (imagem + legenda + crédito ao passar/tocar; fechar por fora/X/Esc), testar a 360 px e recolher capturas; se ilegível, parar e pedir aprovação.
