# Agent Engineering Academy

Interactive project-based learning (PBL) platform. The learner builds an
**AI Agent Harness** while acquiring the underlying engineering knowledge —
not by reading lessons, but by understanding, simulating, debugging and
building.

## Architecture

Vite + React 18 + TypeScript SPA. Single-user MVP — no backend; all state
persists to `localStorage` via zustand/persist.

```
src/
  engine/           # pure, testable domain logic — no React
    types.ts        # domain model (Lesson, Module, Lab, Quiz, Diagram, ...)
    curriculum.ts   # 8-module learning path (M1 fully authored)
    content-m1.ts   # Module 1 lesson content (Vietnamese)
    diagrams.ts     # interactive DiagramSpec (nodes/edges/flows)
    labs.ts         # simulations, debug scenario, predict + python labs
    project.ts      # Agent Harness components + milestones
    progress.ts     # mastery derivation + prerequisite gating (pure)
    quiz.ts         # quiz scoring (pure)
    tutor.ts        # TutorProvider abstraction + DemoTutor
  store/
    useProgress.ts  # zustand + persist → localStorage 'aea-progress-v1'
  components/       # DiagramExplorer, SimRunner, DebugSim, PythonLab,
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

## Commands

```bash
npm install
npm run dev        # dev server
npm test           # vitest — engine logic
npm run build      # typecheck + production build
```

## Status

- **Phase 1–6 vertical slice:** shell, curriculum, lesson engine,
  interactive diagrams, simulations, debug lab, Python lab, project
  workspace, tutor (demo), mastery tracking — all working for Module 1.
- Modules 2–8 exist as real structure (objectives, lesson titles,
  milestones) with `hasContent: false` — honestly labelled "đang được
  viết", and locked behind prerequisites anyway.
