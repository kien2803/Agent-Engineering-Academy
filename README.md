# Agent Engineering Academy

Interactive project-based learning (PBL) platform. The learner builds an
**AI Agent Harness** while acquiring the underlying engineering knowledge —
not by reading lessons, but by understanding, simulating, debugging,
practicing in a terminal, and building.

## Architecture

Vite + React 18 + TypeScript SPA. Single-user MVP — no backend; all state
persists to `localStorage` via zustand/persist.

```
src/
  engine/           # pure, testable domain logic — no React
    types.ts        # domain model (Lesson, Module, Lab, Quiz, Diagram, CliExercise)
    curriculum.ts   # 8-module learning path — all modules authored
    content-m1.ts … content-m8.ts   # lesson content (Vietnamese)
    diagrams.ts     # interactive DiagramSpec (nodes/edges/flows)
    labs.ts         # simulations, debug, predict, python + CLI lab registry
    cli.ts          # VirtualShell — simulated shell engine (VFS, commands, docker, curl)
    cli-labs.ts     # 10 scripted CLI exercises (CLI-01 … CLI-10)
    project.ts      # Agent Harness components + milestones
    progress.ts     # mastery derivation + prerequisite gating (pure)
    quiz.ts         # quiz scoring (pure)
    tutor.ts        # TutorProvider abstraction + DemoTutor
  store/
    useProgress.ts  # zustand + persist → localStorage 'aea-progress-v1'
  components/       # DiagramExplorer, SimRunner, DebugSim, PythonLab, CliLab,
                    # Quiz, TutorPanel, MermaidBlock, Shell
  pages/            # Dashboard, LearningPath, Module, Lesson, Project,
                    # Lab, LabRunner, Knowledge, Progress
```

### Key decisions

- **Mastery is derived, never stored.** L1 = visited, L2 = quiz ≥70%,
  L3 = linked labs done, L4 = debug-lab/L4-question evidence. Dashboard
  stats are computed from this evidence — no fake progress.
- **Prerequisite gating is real.** Module N unlocks only when module N−1
  has all authored lessons passed AND all its labs completed.
- **Coding lab runs real Python.** Pyodide (WASM) loaded from CDN —
  sandboxed in-browser, nothing executes on a server. Unavailable →
  clearly labelled, never faked.
- **Debug simulator scores the process** (`debugScore`): diagnostics run,
  hypothesis timing, fix correctness — not just the final answer.
- **AI Tutor is a provider abstraction.** Currently `DemoTutor`
  (deterministic rule-based) with a visible DEMO MODE badge. A real
  provider slots in behind `TutorProvider` without touching the UI.
- **Interactive diagrams** are a custom SVG renderer (no library dep):
  click-to-inspect nodes, named flow highlighting, sim-controlled
  node/edge activation.

## Virtual CLI Lab

`CliLab` renders a 3-pane terminal environment (task panel · terminal ·
criteria/filesystem) driven by `VirtualShell` in `src/engine/cli.ts`.
It is an **explicitly labelled simulated environment** — no real shell,
no real Docker daemon, no real network.

### Engine model

- **Virtual filesystem** rooted at `/home/learner` — dirs/files with
  contents and permission modes. Every path resolves inside this root;
  `..` above root is blocked.
- **Parser** handles quoting (`'…'`, `"…"`), `$VAR` / `~` expansion,
  pipes `|`, redirection `>` `>>` `<`. Unsupported syntax returns a
  clear error — nothing is silently ignored.
- **State**: cwd, env vars, command history, simulated processes,
  simulated docker images/containers, mock HTTP endpoints.
- **Reset** restores the exercise's initial filesystem + env exactly.
- **Evaluation** (`evaluate`) checks real simulated state — directory/
  file existence, file contents (regex/contains/equal), cwd, env value,
  permission mode, process state, docker state. Completion is never
  awarded for merely typing commands.

### Supported commands

Navigation: `pwd` `ls` `cd` `tree` — Files: `cat` `touch` `mkdir` `cp`
`mv` `rm` `echo` `head` `tail` `wc` `grep` `find` `chmod` — Environment:
`env` `export` `unset` `whoami` `uname` `history` `clear` `help` `man` —
Processes (simulated): `ps` `kill` — Docker (simulated): `docker build`
`images` `run` `ps` `logs` `stop` `rm` `inspect` — HTTP (mock):
`curl` — Script exec: `python3 <file>`, `bash <file>`, `./file` via a
script-handler registry keyed by absolute path.

### Simulated vs real

| Feature | Status |
|---|---|
| Filesystem, env, processes | **Simulated** — deterministic, in-memory |
| `docker …` | **Simulated** — updates fake image/container state; no containers are created |
| `curl http://mock.local/…` | **Mock endpoints** — canned responses from exercise fixtures; no network I/O |
| Python labs | **Real** — Pyodide/WASM in the browser |

### Exercise library

CLI-01 navigate a project · CLI-02 build a project structure ·
CLI-03 files & config lifecycle · CLI-04 env vars & secrets ·
CLI-05 investigate a harness repo · CLI-06 debug a broken agent ·
CLI-07 processes & permissions · CLI-08 docker workflow ·
CLI-09 mock API exploration · CLI-10 final harness workspace.

Each exercise has modes (guided/challenge/exploration), ordered tasks,
≥3 progressive hints, structured criteria, and a completion note.

### Adding a CLI exercise

1. Add a `CliExercise` entry in `src/engine/cli-labs.ts` — setup
   (files/dirs/modes/env/processes/dockerImages/endpoints), tasks,
   criteria (`CliCheck`), hints, completionNote.
2. Register a `Lab` in `src/engine/labs.ts` with `kind: 'cli'`,
   the correct `moduleId`, and `cli: cliExercises['lab-cli-XX']`.
3. Link it from a lesson's `labIds` in the relevant `content-mN.ts`.
4. Extend `SOLUTIONS` in `src/engine/cli-labs.test.ts` — the test
   drives the commands and asserts every criterion passes.

## Commands

```bash
npm install
npm run dev        # dev server
npm test           # vitest — engine logic (59 tests)
npm run build      # typecheck + production build
```

## Status

- **All 8 modules authored** — 42 lessons total (5 in M1 + 37 in M2–M8),
  full Vietnamese content with objectives, sections, quizzes, labs and
  project connections.
- **27 labs** — 5 kinds: simulation, debug, predict, python (real via
  Pyodide), and cli (Virtual CLI, simulated).
- **Virtual CLI engine** — full vertical slice: parser, VFS, ~35
  commands, docker/curl simulation, state evaluator, 10 exercises.
- 59 engine tests passing; `tsc -b && vite build` clean.
