# Estado da missão Olondjila

Atualizado: 2026-12-24 — Fases 0–2 fechadas com as ressalvas abaixo; Fase 3 implementada e validada na Web.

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

### Fase 3 — Ficha da ave
- Divisão 50/50 a toda a altura disponível entre cabeçalho e navegação. Galeria horizontal de três posições à esquerda; secções com scroll próprio à direita. No Turaco há três fotos licenciadas; as posições sem conteúdo noutras fichas são assinaladas, sem reutilizar fotos de outra ave.
- Termos azuis abrem fotografia, legenda e crédito no Turaco (habitat) e na Cossifa (alimentação). Abrem ao passar o cursor, tocar ou usar teclado; fecham por fora, X ou Esc. As referências ilustrativas não provam a presença da ave no local nem o consumo da espécie fotografada.
- Corrigida a leitura de `media` da API. Créditos, licenças e lacunas em `frontend/assets/ATTRIBUTIONS.md` e `docs/LACUNAS.md`.
- **Provas:** `npx tsc --noEmit` e `npx expo lint --no-cache` sem erros; `npm run test:auth` 13/13; `node tests/bird-sheet.web.cjs` em Chromium/Playwright com API e sessão locais simuladas: 360×800 → 180/180 px; 390×800 → 195/195 px; 1024×800 → 512/512 px. Verificados altura, scroll independente, deslize por toque a 360 px, setas, termos de habitat/alimentação, fecho, media da API e ausência de erros de página. Capturas em `%TEMP%\opencode\olondjila-fase3-360*.png`. `npx expo export --platform android` → `index-3c37e746e7101191b5c1007d06472ee7.hbc` (4.1 MB). O bundle não prova execução nativa.
- Implementação: OpenCode; revisão independente: subagente OpenCode após MiMo CLI exceder 90 s. Metadados de imagens verificados no Wikimedia Commons. O teste automatizado reproduz o fluxo web sem alterar a autenticação da app.

## Em curso

- **Fase 4 — preparação do piloto:** `specialBirds.json` tem 72 fichas com fonte bibliográfica e 45 rótulos `Comum` no recorte de Mills (2018), sem frequência nacional comparável. Os JSON avulsos não substituem validação por espécie. Na verificação de acesso de 24/12, eBird Angola e GBIF responderam HTTP 200, Avibase HTTP 403 e BirdLife DataZone HTTP 429. A contagem bruta de ocorrências do GBIF não é abundância. O cruzamento taxonómico e o piloto de 30 ainda não foram concluídos.

## Bloqueado / decisões do utilizador

- **Claude CLI sem sessão** (`loggedIn: false`) — redistribuído para OpenCode/Codex/MiMo; o utilizador pode autenticar quando quiser.
- **Teste nativo Android:** ligar dispositivo com depuração USB **ou** autorizar instalação do emulador/AVD (software global). Até lá, validação de interface é em Expo Web a 360/390 px; ecrãs autenticados (Início, Explorar, etc.) não foram exercitados em runtime por falta de sessão/backend local, apenas verificados por tipos, lint e bundle Android.
- **Autorização para apagar `frontend/src/design-system/atlasTokens.ts`:** ficheiro legado sem importações; não foi apagado por a regra exigir confirmação antes de apagar ficheiros.
- **MCP Figma/outros** sem autenticação.
- **Node 24.22.1 vs `.node-version` 22.13.0**; sem nvm/fnm/volta.
- **`ffmpeg`** ausente do PATH.
- **Fase 4:** mostrar o piloto de 30 espécies antes de começar os lotes. A Fase 3 manteve a divisão 50/50 após validação visual a 360 px.

## Próximo passo

- **Fase 4:** obter a lista de Angola com versão taxonómica e as frequências de listas completas (região e período definidos). Cruzar presença e nomes com Avibase, BirdLife, GBIF, eBird e literatura. Registar divergências, esforço de amostragem e fontes por campo; apresentar o piloto de 30 antes de processar lotes. Fases 5–8 ainda em aberto.
