# RPS: Cyber Duel — Task #4

A full-stack, single-player **Rock-Paper-Scissors** web game with customizable nontransitive rules, **provably fair HMAC-SHA3-256** verification, bilingual **EN / RU** UI, and a self-hosted AI help bot (**HEX-03**).

- **Live Demo:** https://5.222.84.158.sslip.io
- **Repository:** https://github.com/itransition-projects/task-4

---

## Features

- **Classic & Custom Moves:** Starts with `Rock / Paper / Scissors` and supports any **odd number of moves ≥ 3** with automatically generated readable names (e.g., `Osiris`, `Fire`, `Orion`, `Cyborg`, `Spectre`).
- **Drag-and-Drop Rules Engine:** Reorder moves directly in the settings modal to define who beats whom in a nontransitive circle (each move defeats half of the moves preceding it).
- **Provably Fair Gameplay (HMAC-SHA3-256):** Before the player picks a move, the server commits to its choice using a **256-bit secret key** and displays the `HMAC-SHA3-256` digest. After the round, the key is revealed so the player can independently verify fairness.
- **Bilingual Interface:** Instant switching between **English** and **Russian**.
- **HEX-03 AI Help Bot:** Floating retro-CRT assistant widget (with cursor-tracking eyes) that answers natural-language questions about active moves, matchups, rules, strategies, HMAC fairness, and general chat.

---

## Architecture

The project is organized into independent services behind a **Caddy** reverse proxy (automatic HTTPS):

```text
├── backend/       # .NET 10 Clean Architecture API (game logic, HMAC-SHA3-256)
├── frontend/      # React 19 + TypeScript + Tailwind CSS v4 + Vite 8
├── bot-api/       # Python FastAPI Clean Architecture service (HEX-03 orchestrator & tools)
├── Caddyfile      # Same-origin routing & automatic TLS
└── docker-compose.yml
```

### Routing (Same-Origin)
- `/api/game/*` → `backend:8080`
- `/api/chat`, `/api/tools/*`, `/health` → `bot-api:7860`
- `/*` → `frontend:80`

---

## HEX-03 AI Bot & LoRA Fine-Tuning

The bot was built around **`Qwen/Qwen2.5-1.5B-Instruct`** with a tool-calling architecture integrated with the game's exact rules engine (`LIST_MOVES`, `WHAT_BEATS`, `WHAT_DEFEATS`, `COMPARE`):

### LoRA Adapter Training (Local ML Lab)
To teach the compact `1.5B` model the game persona, bilingual responses (RU/EN), and structured `<CALL:...>` tool tags, I fine-tuned **LoRA (Low-Rank Adaptation)** adapters locally on an RTX 3060 (12 GB) using `transformers`, `peft`, and `trl` with **completion-only loss**:

- **v1:** 3,200 synthetic SFT samples (3 epochs, `lr=2e-4`) — achieved strong tool format compliance (`100/100`), but repetitive static phrasing.
- **v2:** 900 deduplicated 1:1 unique samples (5 epochs, `lr=1.5e-4`) — much more natural dialogue, minor confusion on contrastive `WHAT_BEATS` vs `WHAT_DEFEATS` queries and Cyrillic loanwords.
- **v3:** 1,512 balanced samples (753 EN / 759 RU, 3 epochs, `lr=1.5e-4`) with contrastive `WHAT_BEATS` / `WHAT_DEFEATS` pairs and Cyrillic move names copied verbatim — reached **12/12** on the contrastive tool benchmark.

### Production Runtime on 2-vCPU / 4 GB RAM VPS
Because the Hetzner `CX23` server is CPU-only (no GPU, no hardware `bf16`), production runs **`llama.cpp` server** with **`Q8_0` quantization** (`~1.2 GiB` RAM, fast CPU inference, zero paid cloud APIs) paired with a **deterministic hybrid tool router** in `bot-api`:

- Move and rule queries (`LIST_MOVES`, `WHAT_BEATS`, `WHAT_DEFEATS`, `COMPARE` in EN/RU) are routed directly through `GameRulesService` and returned instantly with verified facts (~0.04–0.16s, zero hallucinated move names).
- General dialogue, rules explanations, and open-ended questions are answered by the local `Qwen2.5-1.5B-Instruct` (`Q8_0`) model via `llama.cpp`.

*(Note: Training scripts, raw datasets, and model weights are excluded from this repository via `.gitignore`.)*

---

## Running Locally

### With Docker Compose
1. Place a GGUF model at `bot-api/model/qwen2.5-1.5b-instruct-q8_0.gguf` (for example, from `Qwen/Qwen2.5-1.5B-Instruct-GGUF`).
2. Start the stack:
   ```bash
   docker compose up -d --build
   ```

### Individual Services
- **Backend (.NET 10):**
  ```bash
  cd backend
  dotnet test
  dotnet run --project Task4.Api
  ```
- **Frontend (Vite + React):**
  ```bash
  cd frontend
  npm install
  npm run dev
  ```
- **Bot API (FastAPI + `uv`):**
  ```bash
  cd bot-api
  uv sync
  uv run uvicorn bot_api.presentation.main:app --host 0.0.0.0 --port 7860
  ```

---

## Author

- **Zhanserik Saidanuly Suleimenov** (Сулейменов Жансерик Сайданулы)
- Final-year Software Developer student, Abylkas Saginov Karaganda Technical University (Karaganda, Kazakhstan)
- Email: `janserik405@outlook.com`
