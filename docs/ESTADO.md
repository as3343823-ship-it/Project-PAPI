# Estado da missão Olondjila

Atualizado: 2026-12-23 — Fase 0 concluída.

## Feito

- **Fase 0 — Inventário das ferramentas:** concluída. Resultado completo em `docs/INVENTARIO.md` (versões, caminhos, sessões, `--help`, skills, MCP, hardware, disco, bloqueios).
- Criado ramo de trabalho `missao/orquestracao-completa` a partir de `feat/observatorio-dark-theme` (`d31ce0e`).

## Em curso

- Nada (a arrancar a Fase 1).

## Bloqueado / decisões do utilizador

- **Claude CLI sem sessão** (`claude auth status`: `loggedIn: false`). Trabalho de arquitetura/revisão redistribuído para já (OpenCode/Codex/MiMo); o utilizador pode autenticar quando quiser.
- **Sem Android nativo:** `adb` existe no SDK (`C:\Program Files (x86)\Android\android-sdk\platform-tools\adb.exe`, fora do PATH), mas não há dispositivo ligado, `emulator.exe` nem AVD. Para testar nativamente é preciso ligar um dispositivo ou autorizar a instalação do emulador/AVD (software global). Até lá, testes de interface em Expo Web/Playwright (360 px) serão explicitamente marcados como web, não nativos.
- **MCP Figma** (e outros MCP do Claude) sem autenticação.
- **Node 24.22.1** no sistema vs `22.13.0` em `.node-version`; sem nvm/fnm/volta.
- **`ffmpeg`** ausente do PATH.
- `frontend/AGENTS.md` refere `docs/DESIGN_SYSTEM.md` e `docs/DESIGN_LIBRARY_ADAPTATION.md`, que não existem.

## Próximo passo

- **Fase 1 — Auditoria e dependências:** ler o projeto Expo/React Native; correr `npx expo-doctor`, `npx expo install --check`, lint, verificação de tipos e testes existentes; registar linha de base e corrigir dependências compatíveis; provar arranque (web e/ou nativo conforme decisão acima).
