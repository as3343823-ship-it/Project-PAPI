# Estado da missão Olondjila

Atualizado: 2026-12-23 — Fases 0 e 1 concluídas (Fase 1 com ressalva de teste nativo).

## Feito

### Fase 0 — Inventário
- `docs/INVENTARIO.md` com ferramentas, versões, autenticação, `--help`, skills, MCP, GPU/RAM/disco e bloqueios.
- Ramo de trabalho `missao/orquestracao-completa` a partir de `feat/observatorio-dark-theme` (`d31ce0e`).

### Fase 1 — Auditoria e dependências
- **Dependências:** `npx expo install --check` acusava 9 pacotes desatualizados. Atualizados no `frontend/package.json`/`package-lock.json` para as versões do SDK 58:
  `expo ~58.1.5`, `expo-router ~58.1.2`, `react-native 0.88.2`, `react-native-screens ~4.31.0`, `@expo/metro-runtime ~58.0.19`, `expo-camera ~58.0.15`, `expo-linking ~58.0.18`, `expo-secure-store ~58.0.4`, `expo-status-bar ~58.0.6`.
  `npx expo install --check` → `Dependencies are up to date`.
  `npx expo-doctor` → 19/20 verificações passam; única falha: `expo-av` marcado como não mantido (o aviso de depreciação também aparece no arranque web). Migração para `expo-audio` prevista na Fase 3 ao reconstruir a ficha da ave.
- **Lint:** `npm run lint` tinha 2 erros (`react-hooks/set-state-in-effect` em `src/screens.tsx`) e 87 avisos. Corrigidos os 2 erros e removido código morto/imports não usados em `src/screens.tsx`; passou a **0 erros, 16 avisos** (restantes avisos em ficheiros de ecrãs antigos, a tratar na Fase 2).
- **Tipos:** `npx tsc --noEmit` → sem erros.
- **Testes:** `npm run test:auth` → 13/13 passam. Backend em `.venv` local (criado nesta fase, ignorado pelo Git): `python -m unittest discover -s backend/tests -v` → 30 testes, OK (1 ignorado por falta de Pillow no venv).
- **Arranque web:** `npx expo start --web --port 8081` + Chrome headless/Playwright a 360×800 → `http://localhost:8081/login` responde 200, título `Olondjila`, ecrã de Login renderizado, **0 erros de página**; captura em `%TEMP%\opencode\login-360.png`. Avisos de consola: ciclos de `require` via `screens.tsx` (a eliminar na Fase 2) e `expo-av` depreciado; um `ERR_CONNECTION_REFUSED` do Supabase local (serviço não está a correr; Auth fica indisponível sem bloquear o ecrã).
- **Bundle Android:** `npx expo export --platform android` → bundle gerado com sucesso (`4.1 MB` Hermes bytecode).
- **Dependência nativa não testada:** não há dispositivo Android nem emulador/AVD; o arranque nativo não foi executado. O arranque web foi validado como prova parcial explícita.

## Em curso

- **Fase 2 — Nova unidade visual:** a iniciar (tokens, componentes, ecrãs, navegação, contraste AA, toque ≥44 px, reduzir movimento). Incluir a remoção dos ciclos de `require` em `screens.tsx`.

## Bloqueado / decisões do utilizador

- **Claude CLI sem sessão** (`loggedIn: false`) — redistribuído para OpenCode/Codex/MiMo; o utilizador pode autenticar quando quiser.
- **Teste nativo Android:** ligar dispositivo com depuração USB **ou** autorizar instalação do emulador/AVD (software global). Até lá, validação de interface é em Expo Web a 360 px.
- **MCP Figma/outros** sem autenticação.
- **Node 24.22.1 vs `.node-version` 22.13.0**; sem nvm/fnm/volta.
- **`ffmpeg`** ausente do PATH.
- `frontend/AGENTS.md` refere `docs/DESIGN_SYSTEM.md` e `docs/DESIGN_LIBRARY_ADAPTATION.md`, inexistentes.

## Próximo passo

- **Fase 2:** criar/consolidar tokens (verde-floresta, marfim, dourado suave) e componentes reutilizáveis; aplicar a todas as telas mantendo Início, Explorar, Identificar, Aprender e Perfil; garantir contraste AA, áreas de toque ≥44 px e opção de reduzir movimento; usar as skills `ui-ux-design-libraries`, `design-taste-frontend`, `transitions-dev`, `transitions-polish`.
