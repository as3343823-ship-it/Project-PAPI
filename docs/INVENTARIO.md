# Inventário do ambiente — Fase 0

- **Data:** 2026-12-23
- **Máquina:** Windows 11 Home 10.0.26300 (64 bits)
- **Pasta do projeto:** `C:\Users\HP\Project(PAPI)_Olondjila(mobile)`
- **Ramo de trabalho criado nesta fase:** `missao/orquestracao-completa` (a partir de `feat/observatorio-dark-theme`, HEAD `d31ce0e`)
- **Repositório:** `https://github.com/as3343823-ship-it/Project-PAPI` (público; `origin`)

## 1. Ferramentas de linha de comando

| Ferramenta | Estado | Versão | Sessão / autenticação | Caminho | Observações do `--help` local |
|---|---|---|---|---|---|
| `opencode` | Presente | `opencode v2.6.7` | `opencode auth list`: credenciais armazenadas para vários fornecedores (OpenCode, OpenAI, GitHub Copilot, DeepSeek, Gemini, Groq, OpenRouter, etc.); 731 modelos listados | `C:\Users\HP\AppData\Roaming\npm\opencode.ps1` | `opencode run -m provider/model "..."`; `--auto` auto-aprova permissões (não usar, equivale a modo permissivo); `--worktree` disponível; `opencode mcp list` → nenhum MCP configurado |
| `codex` | Presente | `codex-cli 0.180.0` | `codex login status` → `Logged in using ChatGPT` | `C:\Users\HP\AppData\Roaming\npm\codex.ps1` | `codex exec --sandbox workspace-write -C <dir> -o <ficheiro> "..."`; `--dangerously-bypass-approvals-and-sandbox` proibido pela missão; MCP: `node_repl`, `cua_repl` (sistema), `codex_app` disabled |
| `copilot` | Presente | `GitHub Copilot CLI 1.0.129` | `~/.copilot/config.json`: `lastLoggedInUser` = `as3343823-ship-it` (github.com); token não verificado com chamada ao modelo nesta fase | `C:\Users\HP\AppData\Roaming\npm\copilot.ps1` | `copilot -p "..." --no-ask-user --allow-tool '...' --deny-tool '...'`; `--yolo`/`--allow-all`/`--allow-all-tools` proibidos pela missão; usar `--allow-tool` limitado; MCP: `github-mcp-server` builtin, `computer-use` disabled |
| `claude` | Presente | `2.1.357 (Claude Code)` | **SEM SESSÃO:** `claude auth status` → `loggedIn: false`, `authMethod: "none"` | `C:\Users\HP\AppData\Roaming\npm\claude.ps1` | `claude -p "..." --allowedTools '...' --permission-mode ...`; `--dangerously-skip-permissions` proibido; Muitos plugins/MCP configurados (ver secção 4) |
| `mimo` (MiMo Code) | Presente | `0.1.18` | `mimo providers list` → 5 credenciais em `~/.local/share/mimocode/auth.json` (Xiaomi, Nvidia, Groq, SambaNova, AgentRouter) | `C:\Users\HP\AppData\Roaming\npm\mimo.ps1` | `mimo run -m provider/model "..."`; `--dangerously-skip-permissions`/`--yolo`/`--never-ask` proibidos; MCP: nenhum configurado |
| `gh` | Presente | `gh 2.106.1` (2026-12-04) | `gh auth status`: `as3343823-ship-it` (keyring), scopes `gist`, `read:org`, `repo`, `workflow`; repo confirmado com `gh repo view` | `C:\Program Files\GitHub CLI\gh.exe` | `gh issue`, `gh pr`, `gh run`; sem push/publicação sem confirmação |
| `git` | Presente | `2.54.0.windows.1` | Identidade local: `ar35-rjmo <as3343823@gmail.com>` | `C:\Program Files\Git\cmd\git.exe` | Ramos existentes: `main`, `feat/awwwards-mobile-redesign`, `feat/missao-d02-redesign-visual`, `feat/observatorio-dark-theme`; novo ramo `missao/orquestracao-completa` |
| `node` | Presente | `v24.22.1` | — | `C:\Program Files\nodejs\node.exe` | `.node-version` fixa `22.13.0` → divergência (sem `nvm`/`fnm`/`volta`/`bun`? `bun` existe em `~/.bun/bin/bun.exe`) |
| `npm` | Presente | `11.19.1` | — | `C:\Program Files\nodejs\npm.ps1` | `npx` também 11.19.1 |
| `python` | Presente | `3.13.14` (WindowsApps) | — | `C:\Users\HP\AppData\Local\Microsoft\WindowsApps\python.exe` | Tem pip 26.1.2 e pacotes FastAPI/Uvicorn/Pillow/NumPy/pytest; **sem `torch` nem `tensorflow`** |
| `py` (3.13) | Presente | `3.13.13` (match `.python-version`) | — | `C:\Users\HP\AppData\Local\Programs\Python\Python313\python.exe` | **Sem módulo `pip`**; `py -0p` só lista 3.13; não há `venv` no projeto |
| `adb` | **Fora do PATH**, mas presente no SDK | `Android Debug Bridge 1.0.41` / `36.0.0-13206524` | `adb devices -l` → nenhum dispositivo ligado | `C:\Program Files (x86)\Android\android-sdk\platform-tools\adb.exe` | `ANDROID_HOME`/`ANDROID_SDK_ROOT` vazios; SDK tem `platforms/android-35`, `android-36`, `build-tools/36.0.0`; **sem `emulator.exe` nem AVD** |
| `java` | Presente | `22.0.2` (Oracle 2026-07-16) | — | `C:\Program Files\Common Files\Oracle\Java\javapath\java.exe` | — |
| `ffmpeg` | **Ausente do PATH** | — | — | — | `ffmpeg-build/` está vazio; Playwright tem ffmpeg próprio em cache (não é ferramenta de sistema) |

### Outras ferramentas relevantes encontradas

- `bun` em `C:\Users\HP\.bun\bin\bun.exe` (projeto usa npm/package-lock; não mudar).
- `docker` em `C:\Program Files\Docker\Docker\resources\bin\docker.exe`.
- `supabase` CLI em `C:\Users\HP\AppData\Roaming\npm\supabase.ps1`.
- `eas` **ausente**.
- `nvm`, `fnm`, `volta` ausentes.
- Chrome instalado em `C:\Program Files\Google\Chrome\Application\chrome.exe`; Edge instalado; cache Playwright em `%LOCALAPPDATA%\ms-playwright` (chromium-1228/1255 e headless shells) → viável para teste web a 360 px.
- `frontend/android/` existe localmente (gerado, ignorado pelo Git) com `gradlew.bat`; sem `local.properties` e sem `app/build/outputs` (nenhum APK construído).

## 2. Hardware e sistema

| Item | Resultado |
|---|---|
| CPU | 12th Gen Intel Core i7-1255U — 10 núcleos, 12 threads |
| RAM | 15,65 GB |
| GPU | Intel Iris Xe Graphics (2 GB), driver 32.0.101.7095; **sem GPU NVIDIA / CUDA** (`nvidia-smi` ausente) |
| Disco C: | 710,92 GB usados, **241,76 GB livres** |
| OS | Windows 11 Home 10.0.26300, 64 bits |
| Portas 8000/8081/8082/54321/54322 | Nenhum serviço a escutar no momento da inventariação |

**Implicação para a Fase 8:** não há CUDA; o treino terá de ser em CPU (limitado) ou preparado num notebook reproduzível, conforme previsto na missão. Também não há `torch`/`tensorflow` instalados no Python atual.

## 3. Skills instaladas

| Âmbito | Skills |
|---|---|
| Projeto `skills/`, `.claude/skills/` | `design-taste-frontend`, `transitions-dev`, `transitions-polish` (ficheiros `SKILL.md` idênticos nos três locais) |
| Projeto `.agents/skills/` | `design-taste-frontend`, `mobile-design-awwwards`, `transitions-dev`, `transitions-polish` |
| OpenCode global `~/.config/opencode/skills/` | `design-audit`, `ui-ux-design-libraries` |
| Claude global `~/.claude/skills/` | `find-skills`, `learned` (mais dezenas de plugins em `~/.claude/settings.json`) |
| Codex global `~/.codex/skills/` | `.system`, `codex-primary-runtime` |
| Agents global `~/.agents/skills/` | ~80 skills (inclui `animated-distinctive-ui`, `canvas`, `frontend-design`, `mobile-design-awwwards`, etc.) |

As quatro skills pedidas na Fase 2 estão disponíveis (`ui-ux-design-libraries`, `design-taste-frontend`, `transitions-dev`, `transitions-polish`).

**Lacuna documental detetada:** `frontend/AGENTS.md` refere `docs/DESIGN_SYSTEM.md` e `docs/DESIGN_LIBRARY_ADAPTATION.md`, mas esses ficheiros **não existem** em `docs/`.

## 4. Servidores MCP

- **Projeto:** não existe `.mcp.json`, `opencode.json` nem configuração MCP local.
- **OpenCode:** `opencode mcp list` → `No MCP servers configured`.
- **Codex:** `node_repl` (enabled), `cua_repl` (enabled), `codex_app` (disabled).
- **MiMo:** `mimo mcp list` → `No MCP servers configured`.
- **Copilot:** `github-mcp-server` (builtin), `computer-use` (disabled).
- **Claude (`claude mcp list`):**
  - **Ligados:** `plugin:playwright:playwright`, `plugin:chrome-devtools-mcp:chrome-devtools`, `plugin:desktop-commander:desktop-commander`, `plugin:codesign:codesign`, `plugin:animatedwebs:animatedwebs`, `plugin:github:github`, `plugin:ecc:chrome-devtools`.
  - **Falharam:** `plugin:browser-use:browser-use` (timeout 30 s), `plugin:prisma:Prisma-Local` (connection closed), `plugin:design:asana` e `plugin:data:bigquery` (auth server incompatível).
  - **Precisam de autenticação:** **`plugin:figma:figma`**, `context7`, `vercel`, `supabase`, `expo`, `firebase` (ligou mas `tools fetch failed — Request timed out`), `postman`, `slack`, `linear`, `notion`, `mongodb-atlas`, `netlify`, `canva`, `gitlab`, `wix`, `google calendar/gmail` (não configurados), entre outros.

**MCP Figma não está utilizável** sem autenticação. O Claude CLI também não tem sessão iniciada, portanto os MCP do Claude não estão acessíveis através dele neste momento.

## 5. Estado do repositório no início

- Ramo inicial: `feat/observatorio-dark-theme`, commit `d31ce0e`.
- Alterações locais pré-existentes: `PLAN.md` apagado (não estava em `git status` como modificado? estava ` D PLAN.md`) e ~27 entradas não rastreadas, incluindo `docs/` (todo o diretório), `data/`, `frontend/tests/`, `frontend/tmp/` (25,4 MB), `pasta-lixo/` (863,4 MB), `tmp/` (35,6 MB), `page-reference/`, `skills/`, ficheiros JSON de aves na raiz, `MISSAO_OPENCODE_OLONDJILA.md`.
- `docs/` não tinha **nenhum** ficheiro rastreado pelo Git antes desta fase.
- `frontend/.env` existe (ignorado pelo Git) com `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `EXPO_PUBLIC_API_BASE_URL` (valores não lidos/impressos).
- Não foram apagados nem alterados ficheiros pré-existentes nesta fase; apenas criados `docs/INVENTARIO.md` e `docs/ESTADO.md`.

## 6. Bloqueios e decisões necessárias (Fase 0)

1. **Claude CLI sem sessão (`loggedIn: false`).** A delegação de arquitetura/revisão prevista para Claude fica bloqueada até o utilizador iniciar sessão (`claude login`). Redistribuição proposta: Codex (implementação), MiMo (segunda revisão/validação), OpenCode (orquestração + revisão), Copilot (correções pontuais/documentação). O utilizador pode autenticar o Claude quando quiser.
2. **Sem dispositivo Android nem emulador/AVD.** O `adb` existe no SDK mas não está no PATH; não há `emulator.exe`, AVD nem dispositivo ligado. A aceitação da Fase 1 («app arranca num dispositivo ou emulador sem erros») não pode ser provada nativamente sem: (a) ligar um dispositivo Android por USB com depuração ativa, ou (b) instalar o pacote emulator + system image + criar AVD (implica instalação de software global → precisa de confirmação do utilizador). Alternativa imediata: validar o arranque e a ficha a 360 px em **Expo Web** com Chromium/Playwright, declarando explicitamente que não é teste nativo.
3. **Node 24.22.1 vs `.node-version` 22.13.0.** Sem gestor de versões instalado; testar com Node atual e registar se há incompatibilidades; instalar gestor/versão global exige confirmação.
4. **Python:** `python` (3.13.14) tem pip e pacotes de backend, mas sem `torch`/`tensorflow`; `py -3.13` (3.13.13, alinhado com `.python-version`) não tem pip. Resolver na Fase 1 sem instalações globais não autorizadas (ex.: `python -m venv` local do projeto, se necessário).
5. **MCP Figma e restantes MCP autenticados indisponíveis** sem login. Não são necessários para avançar com a unidade visual em código.
6. **`docs/DESIGN_SYSTEM.md` e `docs/DESIGN_LIBRARY_ADAPTATION.md` referenciados em `frontend/AGENTS.md` não existem.** Criar/atualizar na Fase 2 ou corrigir a referência.
7. **Ferramentas em falta:** `ffmpeg` fora do PATH (relevante para otimização de áudio/imagem na Fase 6; pode usar-se Pillow para imagens e alternativa/instalação local para áudio — não instalar globalmente sem confirmação).
