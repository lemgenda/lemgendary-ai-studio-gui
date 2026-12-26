# LemGendary AI Studio GUI

Modern cross-platform desktop user interface for the LemGendary AI ecosystem,
built with Tauri v2, React 19, TypeScript, and Vite.

## Architectural Overview

LemGendary AI Studio operates as a unified client communicating across a
four-sidecar local microservice topology:

1. **Environment Manager Sidecar (`lemgendary-env-manager` on Port 8000)**:
   - System hardware detection (`GET /api/system/hardware`).
   - Multi-project virtual environment lifecycle management and drift matrix.
   - Deterministic 7-step install pipeline (`POST /api/pipeline/run`). "Run
     Pipeline" is non-destructive (`clean: false`); "Clean Install..." deletes
     every `.venv` and `node_modules` and needs confirmation (`clean: true`).
   - Ecosystem-wide compliance validation.

2. **Dataset Compiler Sidecar (`lemgendary-datasets` on Port 8150)**:
   - Manifold catalog and format inspection (`GET /api/compiler/manifolds`, `GET
     /api/compiler/formats`).
   - Direct streaming WebDataset `.tar` sharding and lossless WebP transcoding.
   - Multi-source dataset ingestion (Kaggle, HuggingFace, Google Drive, GitHub)
     and migration.

3. **Training Suite Sidecar (`lemgendary-training-suite` on Port 8200)**:
   - Neural architecture registry and model cards (`GET /api/training/models`).
   - Dynamic spatial ladder training dispatch and Sawtooth Governor VRAM
     telemetry.
   - Diagnostic single-epoch validation and ONNX/Safetensors export packaging.

4. **LemGendary AI Helper Sidecar (`lemgendary-ai-helper` on Port 8300)**:
   - Local ONNX GenAI INT8 CPU inference engine and RAG-backed
     `AIHelperLemGend` technical assistant (`GET /api/ping`,
     `GET /api/health`).
   - Managed as a 4th equal-height card in `ServiceTiles.tsx`
     (`.service-grid-4`) with live hysteresis polling in `useMeshSync.ts`.

## Core Interface Capabilities

- **Universal Dynamic Configuration & Registry Editor**:
  - In-app modal for viewing, modifying, and validating core manifests:
    `unified_data.yaml`, `unified_models_v2.yaml`, `config.yaml`,
    `presets.yaml`, `runtime_env.yaml`, `requirements.txt`, and `package.json`.
  - Deconstructed into dedicated micro-tabs:
    - **Manifest Editor Tab (`ManifestEditorTab.tsx`)**: In-app syntax checking,
      schema validation, visual diff preview, and atomic backup writing.
    - **Secrets Vault Tab (`SecretsEditorTab.tsx`)**: Multi-service credential
      manager supporting Kaggle (mandatory), Google Drive, GitHub, Hugging Face,
      MetaTrader 5, Saturn Cloud, Weights & Biases, and custom API tokens.

- **Centralized State Architecture (Zustand `useStudioStore`)**:
  - Unified reactive state store (`src/store/useStudioStore.ts`) eliminating
    redundant network round-trips and component prop drilling.
  - Manages tripartite sidecar health monitoring (Ports 8000, 8150, 8200),
    hardware accelerator metrics, running local/cloud training jobs, model and
    dataset cache manifolds, and real-time ANSI telemetry buffers.

- **6-Panel Streamlined Navigation Topology**:
  - **Dashboard**: Hardware Acceleration Sentinel, Tripartite Sidecar Tiles,
    Managed Workspace Projects Health, and embedded event diagnostics.
  - **Dataset Compiler**: Standard presets, Direct Kaggle Ingestion, verified
    production manifolds with card-level Kaggle sync, and embedded telemetry
    console.
  - **Model Training**: Architecture matrix, Sawtooth Governor VRAM safeguards,
    spatial ladders, and 3-tab live telemetry console.
  - **Clean Install Pipeline**: Autonomous 7-stage deterministic environment
    provisioning and toolchain verification.
  - **Health & Version Drift**: Toolchain prerequisites, Cross-Project Python
    Drift Matrix, Desktop GUI Project Packages (NPM) audit, and ecosystem
    maintenance actions.
  - **Documentation Hub (`tab-docs`)**: Embedded offline Documentation Hub
    serving all 48 W3C-validated technical whitepapers and manuals.

- **Modular S.O.L.I.D. Component Hierarchy**:
  - **Shared Micro-Components**:
    - **`ValidationBanner.tsx`**: Unified notification banner with auto-type
      deduction (`info`, `success`, `warning`, `error`), dismiss buttons, and
      accessible ARIA alert/status semantics.
    - **`HoverPinPopover.tsx`**: Zero-dependency CSS hover and native semantic
      `<button>` pin popover for SOTA targets and upstream raw sources, strictly
      adhering to `jsx-a11y` standards.
    - **`HelpTooltip.tsx`**: Contextual interactive hover guidance popovers
      attached to interactive controls across all panels.
  - **Training Subsystem**:
    - `ModelManifoldCard.tsx`: Dedicated card handling spatial ladder progress,
      multi-variation isolation badges, SOTA target metrics, primary local/cloud
      training triggers, export actions, and in-app model card documentation
      regeneration (`Docs & Meta`).
    - `TelemetryConsole.tsx`: High-throughput 3-tab terminal displaying live
      Local Training, Remote Cloud, and Ecosystem Mesh logs with ANSI stripping,
      auto-scroll, regex search, zero-loss clipboard export (with secure
      `navigator.clipboard` and legacy `execCommand` fallback), and sub-second
      minibatch abort.
    - `TrainingToolbar.tsx`: Fleet-wide batch action triggers ("Unit Test All
      Models", "Generate All Notebooks", "Push All Models to Kaggle", "Refresh
      Models"), live search filter, and category/architecture selectors.
    - `VariationIsolationChecker.tsx`: Interactive verification checklist for
      isolated Kaggle Model Hub variations (PyTorch, ONNX FP32, ONNX FP16) with
      dry-run protection.
  - **Compiler Subsystem**:
    - `DatasetManifoldCard.tsx`: Manifold statistics, container format badges,
      sample counts, upstream source popovers, and direct card-level Kaggle
      actions (`Update Metadata`, `Download from Kaggle`, `Upload to Kaggle`).
    - `DatasetCompilationForm.tsx`: Standard presets and Direct Kaggle Ingestion
      engines with WebDataset container streaming and WebP transcoding.
    - `ModernizationQueueTable.tsx`: Background queue orchestrator with worker
      thread concurrency controls.
    - `ScaleReductionView.tsx`: Image downscaling governor for
      bandwidth-constrained remote environments.
    - `CompilerToolbar.tsx`: Format filters, global dataset action buttons, and
      live archiving/upload/extraction telemetry progress indicators.

- **Dataset Compiler & Modernization Suite**:
  - **Standard Compilation Presets**: Fast transformation of raw archives into
    WebDataset `.data` / `.tar` shards, Parquet, MosaicML `.mds`, or LitData
    containers.
  - **Direct Kaggle Ingestion**: Direct cloud ingestion pulling remote research
    datasets directly from Kaggle URLs or slugs straight into streaming
    WebDataset shards.
  - **Card-Level Kaggle Cloud Synchronization**: Download, upload, and update
    metadata directly per dataset from individual manifold cards, with global
    batch metadata sync from the top toolbar.
  - **Production Manifolds Catalog**: Real-time status, format breakdowns,
    sample counts, and disk metrics across all 20 production manifolds.

- **Multi-Variation Kaggle Model Hub & Cloud Training**:
  - Interactive cloud training dialog: the Kaggle accelerator (CPU, GPU T4 x2,
    TPU v5e-8) comes from `GET /api/training/kaggle/accelerators` (the
    ecosystem snapshot while the Training Suite is offline), with the first
    poll interval (default 30 s, minimum 5 s) and auto-pull.
  - Fleet-Wide Kaggle Push: One-click "Push All Models to Kaggle" toolbar action
    to stage, validate, and publish all 22 registered neural architectures and
    their multi-format variations with pre-flight isolation verification.
  - Automated staging and verification of the 4 Kaggle Model Instances
    (OpenAPI enum `VariationKey`):
    - `pytorch/default`: training checkpoints (`checkpoints/*.pth`,
      `README.md`, `metrics.csv`).
    - `pytorch/fp32`: standalone PyTorch model (`*.pt`).
    - `onnx/fp16`: edge-optimized half-precision ONNX export (`*.onnx`).
    - `onnx/fp32`: full-precision ONNX export (`*_FP32.onnx` + `.data`).
  - Pre-upload isolation checks and model documentation regeneration
    (`ModelDocumentationService`).

- **Contextual UX Help & Interactive Hover Guidance**:
  - Every interactive UI element features an inline help icon badge (`?`).
  - Hovering over any help icon displays an elevated glassmorphic tooltip card
    explaining the control's function, associated CLI/API command, and
    operational side effects.

- **Permanent Offline Documentation Hub (`tab-docs`)**:
  - Embedded directly inside the 6-workspace cockpit (`tab-docs`) and served
    by the Environment Manager at the `local_url` reported by `GET
    /api/docs/status` (`http://127.0.0.1:8000/documentation-hub/index.html`);
    the header button opens it in the system browser and is disabled while the
    Environment Manager is offline.
  - Provides full offline access to all 48 scientific whitepapers, manuals, and
    architectural specifications with zero external internet dependencies.

- **Report Issue (Bug Reporter)**:
  - Header button "Report Issue" opens a form: email, module (the sidebar's
    workspace tabs, preselected from the active tab), description with a live
    character counter (50 to 10000), "Attach telemetry" (the recent event buffer
    as `telemetry.csv`, header `timestamp,status,source,message`, RFC 4180
    quoting), up to 5 annotated screenshots, and an optional screen recording
    (desktop app).
  - Screenshot annotator: captures the app window with `modern-screenshot` (the
    bug report form and the annotator are left out), one red highlight rectangle
    (a new drag replaces it), saved as WebP 0.92 or PNG where the WebView cannot
    encode WebP; Retake and Cancel.
  - Recording (Windows desktop app): "Start recording" hides the form and
    records only the LemGendary AI Studio window (Windows Graphics Capture of
    the app's own window, never the desktop or other windows) while you
    reproduce the problem. A floating bar shows the time and has Pause, Continue
    and "Stop and attach"; recording stops by itself after 60 seconds. The clip
    is H.264 MP4, at most 854x480 (aspect ratio kept), 24 fps, about 1 Mbit/s (a
    60 s clip is about 7.5 MB, under the 50 MB limit), and is sent as the
    `recording` part. macOS and Linux show "not supported on this platform yet".
  - The form checks the Environment Manager's limits before sending
    (`src/bugReport/limits.ts`) and posts multipart to `POST /api/bug-report`.
    Server field errors (422) appear next to their fields, 413 explains the size
    limits, and an unreachable Environment Manager shows "Environment Manager is
    not running".
  - The success view shows the saved archive name and path, the recipient and
    the subject with "Copy address" and "Copy subject", and says when the mail
    client or the reports folder did not open.

- **Embedded Real-Time Telemetry & Diagnostics**:
  - 3-tab live console (Local Training, Remote Cloud, Ecosystem Mesh) embedded
    directly on individual operational panels.
  - Streaming WebSockets over `/ws/log` and `/api/ws/logs` with color-coded
    severity badges (`[INFO]`, `[SUCCESS]`, `[WARNING]`, `[ERROR]`).
  - **Telemetry Progress Tracker (`TelemetryProgressTracker.tsx`,
    `progressParser.ts`)**: Real-time progress bar powered by
    `@radix-ui/react-progress`. Intelligently parses dataset archiving/uploads
    (`ARCHIVING: ... 45.2%`), pipeline steps (`[Step 2/6]`), model training
    batch ratios (`[BATCH 20/16379]`), and validation batch ratios (`[VAL BATCH
    125/2500]`). Renders precise decimal percentages (`0.02%`) during early
    epoch fractions, extracts throughput rates (`it/s`, `MB/s`) and dynamic
    ETAs, applies dynamic emerald styling during evaluation passes, with smooth
    indeterminate gradient sweep animations during preparation phases.
  - Memory-efficient circular log buffers and smart auto-scroll controls.

## Design Aesthetics

- **Curated Palette**: Deep slate background (`#0a0d14`), subtle border contrast
  (`#243252`), cyan (`#06b6d4`) and purple (`#8b5cf6`) accents.
- **Micro-Animations & Smooth Transitions**: Polished hover effects and active
  state styling.
- **Accessibility & UX**: Accessible ARIA labels and tooltips complying with
  WCAG 2.2 standards.
- **Strict Zero-Emoji Policy**: Clean, text-only, enterprise-grade interface.

## Development Setup

```bash
# Install NPM dependencies
npm install

# Run Vite development server
npm run dev

# Run Tauri desktop application in development mode
npm run tauri dev

# Run component unit and smoke tests
npm test

# Build production bundle
npm run build
```

## Runtime Dependencies

- `react`, `react-dom`
  - **Version**: ^18.3.1
  - **Purpose**: UI rendering
- `zustand`
  - **Version**: ^5.0.15
  - **Purpose**: Central store (`useStudioStore`)
- `@radix-ui/react-progress`
  - **Version**: ^1.1.2
  - **Purpose**: Telemetry progress bar
- `@tauri-apps/api`, `@tauri-apps/plugin-shell`
  - **Version**: ^2.0.0
  - **Purpose**: Desktop IPC and opening external links
- `modern-screenshot`
  - **Version**: 4.7.0 (pinned)
  - **Purpose**: Bug report screenshots: renders the app DOM through an SVG
    `foreignObject`, so the WebView draws every CSS feature itself

## Content Security Policy

The desktop window runs with a strict CSP set in `src-tauri/tauri.conf.json`
(`app.security.csp`; JSON has no comments, so the policy is explained here):

- `default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `frame-src
  'none'`, `base-uri 'self'`, `form-action 'self'`.
- `style-src 'self' https://fonts.googleapis.com` and `font-src 'self'
  https://fonts.gstatic.com` for the Google Fonts stylesheet in `index.html`.
  Zero inline CSS (`style={...}`), inline `<style>` elements, or DOM `.style`
  mutations are used anywhere in `src/`; all component styles and keyframes
  live in modular external stylesheets under `src/styles/` imported by
  `src/index.css`.
- `img-src 'self' data: blob:` because Vite inlines the small branding SVGs as
  `data:` URLs; bug report screenshots and their thumbnails are `data:`/`blob:`
  images too.
- `connect-src` includes `https://fonts.gstatic.com` so the screenshot capture
  can download the web fonts it embeds. The Google Fonts `<link>` in
  `index.html` has `crossorigin="anonymous"` so the capture can read its
  `@font-face` rules.
- `connect-src` allows only Tauri IPC (`ipc:`, `http://ipc.localhost`) and the
  three sidecars over HTTP and WebSocket on `127.0.0.1` and `localhost`, ports
  8000 (Environment Manager), 8150 (Dataset Compiler) and 8200 (Training Suite).
  If you point a sidecar elsewhere with a `VITE_*_URL` variable, add that origin
  to `connect-src`.
- `app.security.devCsp` (used by `npm run tauri dev`) adds `'unsafe-inline'` for
  scripts and styles (Vite HMR and the React refresh preamble) and
  `ws://localhost:1420` for the HMR socket.

## Ecosystem Validation

The desktop application complies with LemGendary ecosystem standards:

```bash
lem-env validate --project lemgendary-ai-studio-gui
```

## Changelog

### [v2.10.103] - 2026-12-26

- **[FEAT] Expandable `Head Readiness` Popover on Multi-Headed Model Cards**
  - **What:** Added `HeadReadinessDetail` and `head_readiness_*` fields to
    `ModelItem` in `src/api/contracts/training.ts`, forwarded them in
    `src/api/modelCatalog.ts`, and rendered a pinnable `Head Readiness`
    `HoverPinPopover` below `Target Metrics (SOTA)` in
    `src/components/training/ModelMetricsSection.tsx` whenever a model reports
    per-head gates from `head_metrics.csv`.
  - **Why:** Surfaces live per-head readiness (`X / Y Ready`, `PASS`/`PENDING`
    per gate) for multi-headed architectures (`ShooterAgentGRU` and
    `MultiTaskRestorer`) directly on the training model card.

### [v2.10.102] - 2026-12-26

- **[FIX] Static Documentation Hub Card Layout (`ProjectCard.tsx`)**
  - **What:** Updated `src/components/ProjectCard.tsx` to detect static
    documentation hubs (`lemgendary-docs`) and display `Project Type:
    Markdown / HTML / CSS`, `Runtime Environment: Static Assets (No .venv /
    npm)`, `Indexes & Registries`, `Packages: None Required`, and `Validate
    Documentation` instead of `.venv` / pip package metrics.
  - **Why:** Prevents `lemgendary-docs` from falsely reporting
    `Operational (.venv)` and `0 / 0` Python packages.

### [v2.10.101] - 2026-12-24

- **[FEAT] Native Two-Window Splash, Local Fonts & Shutdown Hardening**
  (`public/splash.html`, `public/splash.css`, `public/splash.js`,
  `public/fonts/*`, `src-tauri/tauri.conf.json`,
  `src-tauri/capabilities/default.json`, `src-tauri/src/main.rs`,
  `src-tauri/src/commands.rs`, `src-tauri/src/process_control.rs`,
  `src/App.tsx`, `src/api/telemetry.ts`, `src/app/useMeshSync.ts`,
  `src/app/pipelineProgress.ts`, `src/components/PipelineStepCards.tsx`,
  `src/app/__tests__/step5Stability.test.ts`, `src/styles/base.css`,
  `src/styles/splash.css`, `index.html`)
  - Added a fixed `600x450` frameless `#161f33` native Tauri splash window
    that starts all 4 ecosystem services and tracks `Load LemGendary AI
    Studio` (`OFFLINE -> LOADING... -> ONLINE`) before maximizing and showing
    the main GUI window.
  - Self-hosted all WOFF2 fonts (`Inter`, `Outfit`, `Fira Code`, `Michroma`)
    under `public/fonts/` for offline startup with zero Google Fonts latency,
    and added global dark-theme scrollbars in `base.css`.
  - Fixed Windows `CREATE_NO_WINDOW` (`0x08000000`) in `process_control.rs`,
    made `stop_all_services_native()` non-short-circuiting, and hooked
    `CloseRequested` on `main` so all sidecars stop cleanly on exit.
  - Fixed Step 5 mid-run state flickering across `useMeshSync.ts` (stale
    `loadData()` guard, 2.5s poll grace window, WebSocket self-healing),
    `pipelineProgress.ts` (`stateOf()` active-step lock), and
    `PipelineStepCards.tsx` (6-unit determinate `<progress>` bar +
    `telemetry.ts` `XX.X% (N/Total)` progress recognition), verified by
    `step5Stability.test.ts`.

### [v2.10.100] - 2026-12-23

- **[CHORE] Upgrade NPM Dependencies** (`package.json`)
  - Upgraded 9 npm packages safely (`@radix-ui/react-progress`, `zustand`,
    `@tauri-apps/cli`, `@types/react`, `@vitejs/plugin-react`, and 4 others)
    and synced with `lemgendary-env-manager` SSOT.

### [v2.10.99] - 2026-12-22

- **[FEAT] Weekly pip & npm Upgrade Prompt Banner**
  (`src/components/WeeklyUpgradeBanner.tsx`, `src/App.tsx`)
  - Added `WeeklyUpgradeBanner` querying `GET /api/upgrades/weekly-check` on
    GUI startup and prompting the operator to review/upgrade available pip and
    npm updates or dismiss for 7 days via `POST /api/upgrades/dismiss`.

### [v2.10.98] - 2026-12-20

- **[FIX] Hide Resolution Ladder for Non-Image RL Agents**
  (`src/components/training/ModelMetricsSection.tsx`)
  - Omitted the image-only `Resolution Ladder` metric row when
    `m.task_type === "shooter_bc"` so `shooter_agent_gru` cards do not display
    bogus pixel resolutions (`256px / 512px`).

### [v2.10.97] - 2026-12-17

#### Features & UI Polish

- **[FEAT] AI Helper Modal Compare Toggle (`2x`), New Chat (`+`) & Brain
  Thinking Indicator**
  (`src/components/AiHelperModal.tsx`, `src/api/aiHelper.ts`,
  `src/styles/ai-helper.css`)
  - **Mechanism**: Added `#ai-helper-btn-compare` (`2x`) calling
    `POST :8300/api/chat/compare` for side-by-side 0.5B vs 1.5B replies,
    `#ai-helper-btn-new-chat` (`+`) to clear `turns`/`draft`/`error`, and an
    animated 3-inline-SVG brain thinking indicator while awaiting responses.
  - **Status**: `ACTIVE`

- **[FEAT] Passive GUI Behavior Telemetry to AI Helper (`:8300`)**
  (`src/api/aiHelper.ts`, `src/App.tsx`)
  - **Mechanism**: Added fire-and-forget `trackAiHelperEvent()` in
    `aiHelper.ts` and a `currentTab` effect in `App.tsx` that streams GUI tab
    navigation to `POST :8300/api/telemetry/event` so AILemGend observes user
    workflow patterns in real time.
  - **Status**: `ACTIVE`

- **[FEAT] StatusBar AI Helper (:8300) Indicator**
  (`src/components/StatusBar.tsx`)
  - **Mechanism**: Added `AI Helper (:8300)` (`MESH_SERVICES["ailemgend"]`,
    `meshStatus.ailemgend`) to the bottom status bar sidecar list, mesh
    online/partial rollup, and `HelpTooltip`.
  - **Status**: `ACTIVE`

- **[FEAT] Refresh Icon Spin Feedback**
  (`src/styles/buttons.css`, `src/components/compiler/CompilerToolbar.tsx`,
  `src/components/compiler/KaggleIngestionBar.tsx`,
  `src/components/training/TrainingToolbar.tsx`,
  `src/components/ManagedProjectsSection.tsx`)
  - **Mechanism**: Added `@keyframes icon-spin` / `.icon-spin` (with
    `prefers-reduced-motion: reduce` fallback) and bound it to the refresh
    SVGs in `#comp-btn-refresh-catalog`, `#comp-btn-kaggle-registry-reload`,
    `#train-btn-refresh-models`, and `#dash-btn-refresh-projects` so each icon
    spins until refresh completes.
  - **Status**: `ACTIVE`

### [v2.10.96] - 2026-12-11

#### Features & UI Polish

- **[FEAT] AI Helper LemGend Floating Modal Redesign & Global Close Icon**
  (`src/components/AiHelperModal.tsx`, `src/components/AiHelperDieIcon.tsx`,
  `src/components/CloseIconButton.tsx`, `src/styles/ai-helper.css`,
  `src/api/aiHelper.ts`)
  - **Mechanism**: Redesigned `AiHelperModal` as a draggable, resizable
    floating window with left-aligned title, live green/red status dot,
    centered 2x floating D20 die in LemGendary logo blue (`#3b82f6`) outside
    the top edge (`top: -30px`), and bottom-right resize handle. Replaced all
    modal `"Close"` text buttons with shared `CloseIconButton` (`X` icon with
    `title="Close"`) across `AiHelperModal`, `CloudTrainModal`,
    `ConfigEditorModal`, and `TestModal`. Removed literal port strings to
    satisfy `ecosystem.json` SSOT compliance.
  - **Control Planes**: GUI Header -> AI Helper D20 Die Button; CLI
    `npm run typecheck`, `npm run lint`, `npm test`
  - **Invariants & Config**: Zero lint/typecheck errors; domain compliance
    passes with zero literal port violations.
  - **Status**: `ACTIVE`

#### Bug Fixes

- **[FIX] Health Matrix Version Comparison & Uniform Status Badges**
  (`src/components/HealthPanel.tsx`, `src/styles/badges.css`)
  - **Mechanism**: Added semantic version helpers (`compareVersionStrings`,
    `isVersionLower`, `maxVersion`) so installed versions higher than the
    cached manifest latest are not flagged as outdated, and standardized all
    status badges with centered text and uniform width (`.badge-status-fixed`,
    `min-width: 84px`).
  - **Control Planes**: GUI -> Health & Version Drift
  - **Invariants & Config**: Zero visual width jitter across status columns.
  - **Status**: `RESOLVED`

### [v2.10.95] - 2026-12-10

#### Features & Architecture

- **[FEAT] Dashboard: AILemGend Sidecar Card & 4-Column Row**
  (`src/components/ServiceTiles.tsx`, `src/styles/panels.css`,
  `src/app/useMeshSync.ts`, `src/api/contracts/mesh.ts`)
  - **Mechanism**: Added the 4th `LemGendary AILemGend` (`:8300`) service tile
    to `ServiceTiles.tsx`, added `.service-grid-4` with equal-height flex cards
    and bottom-aligned action buttons in `panels.css`, and extended
    `MeshStatus`, `EcosystemSidecarMesh`, and `useMeshSync.ts` hysteresis
    polling to track `ailemgend` liveness.
  - **Control Planes**: GUI Dashboard -> Ecosystem Sidecar Services; CLI
    `npm run typecheck`, `npm test`
  - **Invariants & Config**: CSP `connect-src` and `devCsp` allow port `8300`;
    all 55 Vitest suites (352 tests) pass.
  - **Status**: `ACTIVE`

- **[FEAT] Tooling: Remove Obsolete ESLint Stack & Align Mesh**
  (`package.json`)
  - **Mechanism**: Removed unused `eslint`, `eslint-plugin-jsx-a11y`,
    `eslint-plugin-react`, and `globals` (replaced by `oxlint --type-aware`),
    aligned `jsdom` to `^29.1.1` for Node 22.20 compatibility, and added
    `ailemgend` to `ServiceId` and `MESH_SERVICES` in `src/api/config.ts`.
  - **Control Planes**: CLI `npm run lint`, `npm run typecheck`, `npm test`
  - **Invariants & Config**: Zero `ERESOLVE` or `EBADENGINE` warnings on
    clean `npm install`.
  - **Status**: `ACTIVE`

### [v2.10.94] - 2026-12-09

#### Features & Architecture

- **[FEAT] Ecosystem & Health: AILemGend & Upgrade Badges**
  (`src/components/HealthPanel.tsx`)
  - **Mechanism**: Synced `AILemGend` into `src/generated/ecosystem.json` and
    updated both Python and NPM matrix badges to surface `UPGRADES AVAILABLE`
    (`badge-warning`) when newer package versions exist.
  - **Control Planes**: GUI `HealthPanel` (`drift-matrix-title`,
    `gui-dependencies-title`)
  - **Invariants & Config**: Preserves `VERSION DRIFT OBSERVED` and
    `ATTENTION REQUIRED` precedence over `UPGRADES AVAILABLE`.
  - **Status**: `ACTIVE`

### [v2.10.93] - 2026-12-04

- **Project Card Label (`src/components/ProjectCard.tsx`)**:
  - Unified the dependency count label to `Installed / Direct Deps` across all
    project cards instead of `Installed / Required` on Python cards.
- **Export Binaries Tooltip (`src/components/training/ModelCardActions.tsx`)**:
  - Updated the `Export Binaries` button tooltip to mention merged PyTorch
    FP16/FP32 and ONNX INT8/FP16/FP32 deployment binaries when
    `m.category === "llm"`.

### [v2.10.92]

- **NPM Health Matrix (`src/components/HealthPanel.tsx`)**:
  - Picked the highest semver between `guiVer` and `envVer` for `npmFallback`
    and used semver `<` comparison for `isOutdated`.
- **Dependencies (`package.json`, `src-tauri/Cargo.toml`)**:
  - Upgraded `eslint` to `^10.16.0`, `@vitejs/plugin-react` to `^6.3.1`,
    `globals` to `^17.15.0`, `vite` to `^8.4.1`, and `tauri` crate to `2.13.0`.

### [v2.10.91]

- **ESLint to Oxlint Migration (`package.json`, `.oxlintrc.json`)**:
  - Installed `oxlint` and `oxlint-tsgolint@7`, migrated ESLint flat config via
    `@oxlint/migrate --type-aware --replace-eslint-comments`, and removed
    `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `typescript-eslint`,
    `@typescript-eslint/parser`, `@typescript-eslint/eslint-plugin`, and
    `eslint.config.*`.
  - Updated `lint` and `lint:fix` scripts to use `oxlint --type-aware`.

### [v2.10.90]

- **Health Panel Matrices & Prefetch (`HealthPanel.tsx`, `useStudioStore.ts`,
  `App.tsx`, `components.css`)**:
  - Renamed drift matrix to `Python Packages Matrix` and GUI NPM card to
    `NPM Packages Matrix` with `lemgendary-ai-studio-gui` and
    `lemgendary-env-manager` columns, drift detection, and `Sync` row actions.
  - Added background latest-version prefetch when `envManager` comes online,
    disabled `Upgrade All` when no safe upgrades exist, and made table headers
    sticky.
- **Documentation Panel Layout (`DocumentationPanel.tsx`, `panels.css`)**:
  - Removed the duplicate header bar and card wrapper so the documentation
    iframe renders directly on the panel with a single scrollbar.
- **Icon-Only Toolbar Buttons (`ManagedProjectsSection.tsx`,
  `TrainingToolbar.tsx`)**:
  - Replaced `Refresh Projects`, `Refresh Models`, and `Suite Config` text
    labels with inline SVG refresh and gear icons, keeping labels as hover
    tooltips.
- **NPM Dependency Upgrades (`package.json`, `package-lock.json`)**:
  - Upgraded `@tauri-apps/api` (2.13.0), `@tauri-apps/cli` (2.13.0), `eslint`
    (10.16.0), `@eslint/js` (10.0.1), `eslint-plugin-react-hooks` (7.1.1), and
    `typescript` (7.0.2).

### [v2.10.89]

- **Model Catalog Cache Timestamp (`src/store/useStudioStore.ts`)**:
  - Added `cachedModelsFetchedAt: number | null` and updated `setCachedModels`
    to record `Date.now()` on every catalog update.
- **Stale Cache Re-fetch on Mount (`src/components/TrainingPanel.tsx`)**:
  - Added a 60-second `MODEL_CACHE_TTL_MS` check so mounting `TrainingPanel`
    with a stale cache automatically triggers `loadTrainingData()` instead of
    displaying outdated `PENDING` SOTA metrics.

### [v2.10.88]

- **Model Registry Target Effective Batch Synchronization
  (`ModelsRegistryTab.tsx`)**:
  - Synchronized numeric batch size input to update both `batch_size` and
    `optimization.target_effective_batch` in `unified_models_v2.yaml`.
  - Retained dynamic `"auto"` scaling when batch size is configured for Sawtooth
    governor execution.
- **Registry & Button Design System Updates (`buttons.css`,
  `registry-studio.css`)**:
  - Added `.btn-success` variant for primary ratchet promotion actions.
  - Added `.registry-targets-table-wrapper`, `.registry-targets-table`,
    `.text-secondary`, and `.text-muted` styling classes for benchmark target
    grids.
- **Cross-Platform Frame Decoding Warning Suppression (`image_decode.rs`)**:
  - Silenced dead-code warnings on Windows for platform-specific macOS and
    Linux frame decoders (`decode_bmp_to_frame`, `decode_ppm_to_frame`).

### [v2.10.87]

- **Models Registry SOTA Targets Table (`ModelsRegistryTab.tsx`)**:
  - Replaced lone primary metric input with an interactive **Benchmark Targets
    (`sota_targets`) & Ratchet Metrics** table.
  - Allows operators to inspect, add, modify, or remove benchmark target
    thresholds for any metric (`box_iou`, `ap50`, `ap50_95`, `psnr`, `ssim`,
    `mae`, etc.).
  - Added one-click "Set as Primary" button synchronizing
    `validation_suite.primary_metric` and `checkpoint_policy.metric`.
  - Exposed complete model parameters: `canonical_format`, `kaggle_accelerator`,
    `val_resolution`, `export_targets`, `academic_reference`,
    `sota_targets_note`, and `sota_targets_provisional`.
- **Datasets Registry Expanded Parameters (`DatasetsRegistryTab.tsx`)**:
  - Added metadata, provenance, and documentation fields: `title`, `subtitle`,
    `author`, `license`, `storage_size_approx`, `keywords`, `citations`, and
    `is_private`.
- **Suite Config Full Coverage (`SuiteConfigTab.tsx`)**:
  - Added full parameter controls for `training_budget` (`extension_epochs`,
    `max_extension_epochs`), `governor` (`emergency_breakout_threshold`,
    `sharpening_cooling_rate`, `stabilization_lock_epochs`, `logit_clamp`),
    `execution.mode`, and Google Drive backup synchronization.

### [v2.10.86]

- **Cross-Platform Screen Recording (`src-tauri/src/recording/*`)**:
  - Added native per-window `FrameSource` backends for macOS
    (`macos_source.rs` via built-in `screencapture`) and Linux
    (`linux_source.rs` via Wayland `grim` or X11 `import` / `ffmpeg`), backed
    by pure-Rust BMP/PPM decoders (`image_decode.rs`), complementing Windows
    Graphics Capture and cross-platform WebView screenshots
    (`modern-screenshot` WebP/PNG).
- **Model Card Batch Auto Option, Effective Batch Hint & Refused Settings
  (`BatchSizeSelector.tsx`, `ModelManifoldCard.tsx`, `modelCatalog.ts`)**:
  - Added `Auto (registry)` (`null`) option to `BatchSizeSelector` as the
    default when a model uses `batch_size: auto`, omitting `batch_size` from
    local train payloads so resumed runs keep their recorded batch.
  - Added inline effective-batch transition note (`Switching effective batch
    <old> -> <new>`) when overriding a resumed run's batch size, and surfaced
    `last_refused_settings` as a warning banner directly on `ModelManifoldCard`.
- **Dataset Compiler Cold-Scan & Mesh Hysteresis (`CompilerPanel.tsx`,
  `useMeshSync.ts`)**:
  - Eliminated duplicate parallel `with-stats` requests on tab mount by
    fetching `fetchDatasets(true)` once, deriving compiled manifolds
    client-side, and adding an `inFlightLoadRef` concurrency guard.
  - Added 2-strike consecutive-failure hysteresis in `useMeshSync.ts` so a
    single transient liveness probe timeout during cold sidecar startup does
    not flap an online sidecar to offline or trigger cascading catalog reloads.
- **Registry & Config Studio UX (`src/components/registry/*`)**:
  - Replaced filter lists with `Existing Dataset` (`#ds-reg-select`) and
    `Existing Model` (`#mod-reg-select`) dropdowns; scoped `New Dataset
    Template` / `New Model Template` selectors strictly to creation mode.
  - Added shared `FieldLabel` component with required `*` markers and `?`
    `HelpTooltip` guidance across all fields and checkboxes in Datasets,
    Models, Training Config, and Presets tabs.
  - Unified Dataset Compiler and Training Suite presets into a single grouped
    dropdown (`#preset-reg-select`) with **Reset to Default**
    (`#preset-btn-reset-default`) and removed the `Raw YAML & Diff` tab.
- **Configure Secrets Modal (`ConfigEditorModal.tsx`, `SecretsEditorTab.tsx`)**:
  - Renamed sidebar trigger `#sidebar-btn-config` to **Configure Secrets** and
    removed the legacy Config/Manifests tab from the modal.
  - Organized credentials into 6 per-service tabs (`Kaggle`, `Google Drive`,
    `GitHub`, `Hugging Face`, `MetaTrader 5`, `Saturn Cloud`) and added
    viewport/modal edge-aware tooltip auto-flip and horizontal alignment in
    `HelpTooltip.tsx` and `src/styles/tooltip.css`.

### [v2.10.85]

- **Expanded Card First-Slot Pinning (`src/hooks/useMasonryFlip.ts`,
  `src/components/TrainingPanel.tsx`, `src/components/CompilerPanel.tsx`)**:
  Added `pinnedFirstId` to `useMasonryFlip` so expanding any model or manifold
  card moves it immediately to the first slot with zero stagger delay while
  remaining cards rearrange after it.
- **Sidecar Startup Poll Window (`src/app/useMeshSync.ts`,
  `src/app/useServiceControls.ts`)**: Raised startup poll window from `15s` to
  `60s` (`attempts: 60, intervalMs: 1000`) to match `STARTUP_TIMEOUT_S` and
  prevent premature timeout banners during cold PyTorch/CUDA sidecar startup.
- **Pre-Commit Hook Sync (`.githooks/pre-commit`)**: Updated line-length guard
  hook path to `lemgendary-env-manager/tools/check_line_lengths.py`.

- **Transition-Aware Catalog Loading (`src/components/CompilerPanel.tsx`)**:
  - Guarded `loadCompilerData` with refs (`onlineRef`, `hasLoadedDatasetsRef`,
    `prevOnlineRef`) so transient `true -> false` mesh poll blips neither
    re-trigger catalog fetches nor wipe already-loaded manifold cards, while
    `false -> true` transitions reload cleanly.

### [v2.10.84]

- **Ecosystem Snapshot Sync (`src/generated/ecosystem.json`)**:
  - Synchronized bundled ecosystem snapshot with `lemgendary-env-manager`
    SSOT (`8000`/`8150`/`8200` sidecar ports, project list, and Kaggle
    accelerators).
- **Documentation Alignment (`README.md`)**:
  - Updated React 19, 6-panel navigation (`tab-docs` embedded Documentation
    Hub), 48 whitepapers count, and Dataset Compiler port `8150`.

### [v2.10.83]

- **Telemetry Control Character Cleanup (`src/api/telemetry.ts`)**:
  - Guarded leftover ANSI erase-in-line escape regex (`[K`) with a negative
    lookahead (`[K(?![a-zA-Z0-9_])`) so that valid bracketed tags such as
    `[KAGGLE]` are preserved rather than truncated to `AGGLE]`.
- **Unit Test Coverage (`src/api/__tests__/client.test.ts`)**:
  - Added unit test cases verifying preservation of `[KAGGLE]` telemetry tags
    while continuing to strip standalone ANSI control characters.

### [v2.10.82]

- **Dataset Compiler Dismissible Notification Banners
  (`src/components/compiler/useCompilationForm.ts`,
  `src/components/compiler/DatasetCompilationForm.tsx`,
  `src/components/compiler/StandardCompileForm.tsx`,
  `src/components/compiler/CustomCompileForm.tsx`,
  `src/components/compiler/KaggleIngestionBar.tsx`)**:
  Added accessible dismiss button actions (`onDismissCompileStatus`,
  `onDismissCustomCompileStatus`, `onDismissDownloadStatus`) enabling users to
  dismiss completed or failed operations with keyboard or mouse.
- **Automated Validation & Unit Tests
  (`src/components/compiler/__tests__/StandardCompileForm.test.tsx`)**:
  Added automated test coverage verifying dismiss actions and accessible ARIA
  attributes on validation banners.

### [v2.10.81]

- **Registry & Config Studio 7th Sidebar Tab (`src/components/registry/`,
  `src/api/registryClient.ts`, `src/api/registryTypes.ts`,
  `src/styles/registry-studio.css`)**: Added dedicated 7th sidebar tab
  (`#tab-registry`) with 5 sub-tabs (`Datasets`, `Models`, `Training Config`,
  `Presets`, `Raw YAML & Diff`), non-destructive source probing, 7-point
  compatibility + meta-device dry-run checks, registry-only delete confirmation,
  and quick-link buttons from Compiler & Training toolbars/cards and
  `ManifestEditorTab.tsx` (`RegistryStudioPanel.test.tsx`).
- Upgraded package(s) for the lemgendary-ai-studio-gui.

- **NPM Package Manifest Updates (`package.json`)**: Synchronized
  `@types/node==26.6.11`, `@types/react==19.3.3`, and `vite==8.4.0`.

### [v2.10.80]

- Upgraded package(s) for the lemgendary-ai-studio-gui.

- **Masonry Responsive Scaling (`src/hooks/useMasonryFlip.ts`,
  `src/styles/layout.css`, `src/components/ui/MasonryFlipGrid.tsx`)**:
  Enforced a 320px minimum column width constraint (`min-width: 320px`) across
  masonry columns so expanded cards cannot squeeze or collapse. Expanded
  responsive column calculation to support 4 columns on displays wider than
  1640px to eliminate unnecessary empty right-hand space.
- **Metric Row Layout & Typography Polish (`src/styles/layout.css`,
  `src/components/training/ModelMetricsSection.tsx`)**:
  Added gap spacing and flex-shrink constraints to metric labels while allowing
  values to align right without collision. Attached non-breaking space between
  parameter numbers and unit indicators (`\u00A0M`) preventing single-character
  line wrapping.

### [v2.10.79]

- **Staggered Disappear & Appear Engine (`src/hooks/useMasonryFlip.ts`)**:
  Replaced continuous sliding physics with sequential 1-by-1 disappearance
  (500ms intervals) and 500ms appear delay at destination. Cards vanish
  crisply in sequence and reappear at target column coordinates without
  distracting horizontal translation or layout lag.
- **Automated Validation & Unit Tests
  (`src/components/__tests__/MasonryFlipGrid.test.tsx`)**:
  Added automated tests verifying column bin-packing distribution, transition
  timer schedules, and DOM lifecycle cleanup.

### [v2.10.78]

- **Safe Toolchain Package Upgrades (`package.json`)**: Upgraded
  `@axe-core/react` to `^4.14.1`, `@types/node` to `^26.6.7`, and `@types/react`
  to `^19.3.1`.

- **Generic Masonry Layout Primitive (`src/hooks/useMasonryFlip.ts`,
  `src/components/ui/MasonryFlipGrid.tsx`)**:
  Implemented reusable `<MasonryFlipGrid />` and `useMasonryFlip` hook providing
  shortest-column bin-packing with dynamic card height measurement via
  `ResizeObserver`. Features GPU-accelerated FLIP animations (`280ms
  cubic-bezier(0.22, 1, 0.36, 1)`), scroll-parent relative math, edge-case
  cancellation for interrupted/rapid clicks, multi-monitor DPI resize
  resilience, and `prefers-reduced-motion` accessibility support.
- **Compiler & Model Hub Modernization (`CompilerPanel.tsx`,
  `TrainingPanel.tsx`, `src/styles/layout.css`)**:
  Migrated both the Manifold Hub (Compiler panel) and Model Hub (Training panel)
  from static multi-column modulo layouts to dynamic shortest-column Masonry
  with FLIP reflow animations on card expansion, collapse, and filtering.
  Removed conflicting CSS grid wrappers and set full-width masonry containers
  (`.models-masonry-container`, `.manifolds-masonry-container`).
- **Robust Multiplatform & Test Guarding**:
  Added environment checks for `window.matchMedia` and `ResizeObserver` to
  ensure graceful fallback and flawless test execution under Node.js/jsdom
  test runners and Tauri WebView environments.

### [v2.10.77]

- **React 19, Vite 8 & Tooling Ecosystem Upgrade (`package.json`,
  `src/components/common/Modal.tsx`)**:
  Upgraded desktop frontend dependencies to React 19 (`react`, `react-dom`,
  `@types/react`, `@types/react-dom` 19.3), Vite 8 (`vite` 8.3,
  `@vitejs/plugin-react` 6.3), Vitest 5 (`vitest` 5.1), and tooling
  (`typescript-eslint` 8.74, `jsdom` 31.0, `globals` 17.14). Updated
  `ModalProps` `initialFocusRef` to support `RefObject<HTMLElement | null>`
  for strict React 19 ref type compatibility. All 52 test suites (341 tests)
  passing.
- **Native App Teardown on Window Close and App Exit (`src-tauri/src/main.rs`,
  `src-tauri/src/commands.rs`)**: Registered window destroyed
  (`WindowEvent::Destroyed`) and Tauri application exit (`RunEvent::Exit`)
  handlers calling `commands::stop_all_services_native()`. Guaranteed all
  listening sidecar processes (`env-manager` on port 8000, `dataset-compiler`
  on port 8100, and `training-suite` on port 8200) are terminated cleanly via
  `taskkill` when the desktop application closes.
- **Desktop Service Lifecycle Client (`src/api/serviceLifecycle.ts`,
  `src/api/__tests__/sidecarRouting.test.ts`)**: Added `stopAllServices()` to
  the client lifecycle API with Tauri invoke routing and HTTP fallback to the
  Environment Manager sidecar (`POST /api/services/stop-all`).
- **Regression Tests**: Added unit tests covering desktop invoke execution and
  browser HTTP delegation in `sidecarRouting.test.ts`.

### [v2.10.76]

- Upgraded 9 package(s) for the lemgendary-ai-studio-gui.
- **Cloud Upload & Sync Terminal Detection (`src/api/telemetry.ts`)**: Added
  `pushed successfully to kaggle` and `pulled successfully from kaggle` to
  `PIPELINE_DONE_MARKERS` in `isTerminalEvent()`, ensuring that cloud model
  push/pull completion milestones are recognized as terminal run events.
- **Active Progress Bar Teardown (`src/components/LogPanel.tsx`)**: Guarded
  `activeProgress` computation in `LogPanel` so that whenever the latest event
  is a non-progress success milestone (such as a model push completion notice),
  stale prior progress events (e.g. step start lines frozen at 75%) are
  dismissed immediately rather than persisting on screen.
- **Unit Testing (`PipelineLifecycle.test.tsx`)**: Added comprehensive
  regression test confirming the active Radix progress bar is removed from the
  DOM when a model upload completes successfully.

### [v2.10.75]

- **Zero Inline Styles (`src/components/`, `src/utils/clipboard.ts`)**:
  Eliminated all inline `style={{ ... }}` attributes, `style`/`tabStyle`
  component props, `React.CSSProperties` style objects, and DOM `.style`
  writes across all 48 TSX components and `src/utils/clipboard.ts`.
- **Modular External Stylesheets (`src/index.css`, `src/styles/*.css`)**:
  Extracted all layout helpers, headings, form controls, filter toolbars,
  banners, data tables, panel styles, dataset compiler grids, model manifold
  cards, and training controls into 4 new modular CSS files
  (`components.css`, `panels.css`, `compiler.css`, `training.css`) and 10
  expanded existing stylesheets imported in cascade order by `src/index.css`.
- **Selector-Driven Telemetry & Popovers (`TelemetryProgressTracker.tsx`,
  `HoverPinPopover.tsx`, `Tabs.tsx`, `ValidationBanner.tsx`)**: Replaced inline
  progress-bar transforms and theme CSS variable props with declarative
  `.telemetry-theme-*` classes and CSS `[data-pct="0"]`..`[data-pct="100"]`
  selectors in `src/styles/telemetry.css`, and replaced `style`/`tabStyle`
  props with semantic `className` composition.
- **Validation**: Verified all 52 Vitest test files (338 tests, including
  `cssClassCoverage.test.ts`), `eslint --max-warnings 0`, TypeScript
  type-checking, and production Vite build with zero errors or warnings.

### [v2.10.74]

- **Unified Card Containers (`TrainingPanel.tsx`, `layout.css`)**: Standardized
  the Model Training panel to wrap both the training toolbar and model grid
  inside a unified `.card.panel-section-card` matching the Dataset Compiler
  panel structure. Replaced all inline layout styles with external CSS classes.
- **True Masonry Layout (`CompilerPanel.tsx`, `TrainingPanel.tsx`,
  `layout.css`)**: Implemented responsive flex masonry columns
  (`.masonry-grid` and `.masonry-column`) across both compiler manifolds and
  training model cards. Cards reflow naturally so closed cards realign
  smoothly when another card expands.
- **Top Header Icon Button (`Header.tsx`, `layout.css`)**: Restored `Report
  Issue` (`#header-btn-report-issue`) to the top header as an accessible icon
  button using the Iconify Lucide bug inline SVG with accessible tooltip and
  `aria-label`.
- **Navigation Placement (`Sidebar.tsx`)**: Relocated `LemGendary AI
  Documentation Hub` (`#sidebar-btn-docs-hub`) into the left sidebar navigation
  menu directly between `tab-training` and `tab-pipeline`.

### [v2.10.73]

- **Header Simplification (`Header.tsx`)**: Removed action buttons and the
  Refresh Audit button and its help tooltip from the top header entirely. The
  top header now strictly renders the view title and view help tooltip.
- **Sidebar Action Relocation (`Sidebar.tsx`, `App.tsx`, `layout.css`)**:
  Relocated `Config & Secrets` (`sidebar-btn-config`), `Report Issue`
  (`header-btn-report-issue`), `Tests & Diagnostics` (`header-btn-test-modal`),
  and `LemGendary AI Documentation Hub` (`sidebar-btn-docs-hub`) into a
  dedicated actions group within the left sidebar menu.
- **Component Tests (`BugReportModal.test.tsx`, `TestModal.test.tsx`)**:
  Updated test shells to wire the action triggers through `Sidebar` rather than
  `Header`. All 52 Vitest test files pass with 338 passing tests.

### [v2.10.72]

- **Grid Alignment (`TrainingPanel.tsx`, `layout.css`)**: Switched Model
  Cards Grid from generic `.card-grid` to `.card-grid-models` with
  `alignSelf: "start"` across both `ModelManifoldCard` and
  `DatasetManifoldCard`, guaranteeing identical compact 3-column masonry
  grid styling with clean vertical reflow.
- **Single-Card Accordion Expansion (`CompilerPanel.tsx`,
  `DatasetManifoldCard.tsx`, `TrainingPanel.tsx`, `ModelManifoldCard.tsx`)**:
  Replaced uncoordinated local card expansion states with controlled
  single-card accordion mechanics. At most one card can be expanded at any
  time; clicking to expand a card automatically collapses any previously open
  card, allowing all sibling cards to smoothly realign in the masonry grid.

### [v2.10.71]

- **Dataset Compilation Form (`StandardCompileForm.tsx`,
  `DatasetCompilationForm.tsx`, `useCompilationForm.ts`, `datasets.ts`)**:
  Replaced the manual `Target Samples` numeric input for LLM manifolds with a
  read-only `Yield Strategy: Autonomous Source Analysis` indicator and removed
  `target_samples` from `QuickCompilePayload`.

### [v2.10.70]

- **Preset Options Resilience (`PresetOptions.tsx`)**: Enhanced
  `<PresetOptions>` with `selectedPreset` awareness so that selected or
  recommended presets render reliably without collapsing to "Server default"
  during cold-start sidecar queries. Added delimiter-normalized slug matching.
- **Compilation Preset Auto-Sync (`presetHelpers.ts`, `useCompilationForm.ts`,
  `StandardCompileForm.tsx`, `CompilerPanel.tsx`)**: Resolved defect where
  selecting an uncompiled dataset manifold (such as `LemGendizedForexUniverse`)
  failed to update the compilation preset dropdown. Fixed `CompilerPanel` to
  supply `compilableCatalog` (including uncompiled manifolds) into
  `useCompilationForm`. Extracted canonical preset resolution and
  case-insensitive manifold lookup into `presetHelpers.ts` (SSOT), and wired
  synchronous preset updating upon manifold selection in
  `StandardCompileForm`.
- **Unit & Integration Tests (`presetHelpers.test.ts`,
  `useCompilationForm.test.tsx`, `StandardCompileForm.test.tsx`)**: Validated
  case-insensitive manifold resolution, automatic selection of
  `forex-timeseries` for Forex parquet manifolds, `llm-instruction` for NLP
  JSONL, and immediate preset synchronization when changing the target
  manifold dropdown.

### [v2.10.69]

Matches Dataset Compiler v16.9.111 (`api/models.py`, `api/gui_compile.py`).

- **Smart Preset Auto-Selection (`useCompilationForm.ts`,
  `CompilerPanel.tsx`)**:
  Selecting a dataset manifold automatically selects its `recommended_preset`
  (`forex-timeseries`, `llm-instruction`, `restoration-pair`, `detection-pose`,
  `classification`, or `quality-vision`).
- **Hardware-Proportional Worker Default (`CompilerPanel.tsx`)**: Defaults
  parallel compilation workers to `hardware.recommended_workers` (`70%` of
  logical CPU cores) instead of a fixed static count.
- **Uncompiled Registry Manifolds in Compiler Dropdown (`datasets.ts`,
  `CompilerPanel.tsx`)**: Populates `Target Manifold` in
  `DatasetCompilationForm` via `fetchDatasets(true)`
  (`?include_uncompiled=true`)
  so all `unified_data.yaml` entries are selectable even when not yet compiled
  on disk, while keeping `Manifolds Catalog` cards on-disk only.
- **Collapsible Manifold & Model Cards (`DatasetManifoldCard.tsx`,
  `ModelManifoldCard.tsx`, `layout.css`)**: Both card components now default to
  collapsed headers showing the title and expand on click. Enforced
  `align-items: start` across `.card-grid` and `.card-grid-models` alongside
  `align-self: start` so neighboring collapsed cards maintain their compact
  header height without stretching into empty boxes when a sibling expands.
- **Task-Specific Compilation Controls (`StandardCompileForm.tsx`,
  `DatasetCompilationForm.tsx`, `datasets.ts`)**: Exposes `start_date` and
  `end_date` for `forex-timeseries`, `target_samples` for `llm-instruction`,
  and `label_strategy` for `detection-pose`.
- **Tests (`CompilerPanel.schemaAndShards.test.tsx`,
  `ModelManifoldCard.test.tsx`)**:
  Verifies smart preset auto-selection, 70% worker default, task-specific
  payload forwarding, and default collapsed card layout with expand controls.
- **Mandatory Changelog Gate**: Pre-commit hooks across the ecosystem enforce
  that any commit modifying functional source files must update `README.md` with
  a changelog entry, or the commit will fail and be blocked.

### [v2.10.68]

Matches Training Suite v16.9.210 (`openapi.json`).

- **Advanced group (`KaggleAdvancedOptions.tsx`, `kaggle-fieldset-advanced`)**
  in the Kaggle launch options, four optional fields, empty by default:
  Training Suite ref (`kaggle-input-git-ref`, sent as `git_ref`; empty clones
  `main`), Env Manager ref (`kaggle-input-env-manager-ref`, sent as
  `env_manager_ref`; empty uses the Training Suite ref), session limit in
  hours (`kaggle-input-limit-hours`, sent as `limit_hours`) and stop margin
  in minutes (`kaggle-input-margin-minutes`, sent as `margin_minutes`); empty
  session fields keep `kaggle_session` of the Training Suite `config.yaml`.
  An empty field is not sent.
- **Client validation (`kaggleAdvancedLaunch.ts`)** with the Training Suite
  rules: a ref uses letters, digits, `.`, `_`, `/` and `-` only, starts with
  a letter or digit, has at most 200 characters and none of `..`, `//`, `@{`,
  `/.` or a trailing `/`, `.` or `.lock`; the session limit is above 0 hours,
  the margin 0 minutes or more and below the limit. A refused value shows its
  message under the field (`kaggle-input-{field}-error`) and disables
  "Launch Cloud Training" until it is fixed. A 422 from the Training Suite
  shows its message in the dialog's error banner.
- `KaggleTrainPayload` gains `git_ref`, `env_manager_ref`, `limit_hours` and
  `margin_minutes`; `KaggleLaunchSettings.advanced` carries only the set
  fields into the payload.
- Tests: contract tests of the four fields, their minimums and the 422
  message against `../lemgendary-training-suite/openapi.json`; ref and number
  rules, forwarding, omission when empty, inline messages and launch
  blocking.

### [v2.10.67]

Matches Training Suite v16.9.187 and v16.9.198 (`openapi.json`).

- **Toggle (`OverrideFrozenToggle.tsx`)**: one "Override frozen settings"
  checkbox, unchecked by default, with one label and help text. On the model
  card (`train-input-override-frozen-{model_key}`, not on assistant LLM cards:
  the QLoRA route has no frozen guard) the local launch sends
  `override_frozen` to `POST /api/gui/quick-train`; in the Kaggle launch
  options (`kaggle-override-frozen-checkbox`) the launch sends
  `override_frozen` to `POST /api/training/kaggle/train`, which also applies
  it to the auto-resume sessions.
- **Card launch settings**: `onStartLocalTrain(model, settings)` takes
  `LocalTrainSettings` (batch size and override) instead of a bare batch
  size.
- **Resume refusal (`frozenRefusal.ts`, `FrozenRefusalNotice.tsx`)**: when a
  local or cloud training job fails with the Training Suite
  `FrozenSettingsChanged` message (job `error_message`, else a log line of
  that job), the panel shows the region `train-frozen-refusal` instead of the
  generic error banner: the message (`train-frozen-refusal-message`), a table
  of the changed settings with the old and new canonical JSON values
  (`train-frozen-refusal-changes`) and a hint naming the toggle of that launch
  (`train-frozen-refusal-hint`). `train-btn-frozen-refusal-dismiss` closes it;
  a new local or Kaggle launch replaces it.
- Tests: contract tests of `override_frozen` on `KaggleTrainRequest` and
  `QuickTrainRequest` against `../lemgendary-training-suite/openapi.json`;
  parser, card, modal, action and panel tests.

### [v2.10.66]

Matches Training Suite v16.9.182 (`openapi.json`).

- **Auto-resume (`KaggleLaunchOptions.tsx`)**: new
  `kaggle-auto-resume-checkbox` (unchecked by default) and
  `kaggle-max-resumes-input` (enabled when checked; empty = the Training
  Suite `kaggle_session.max_resumes`). The launch sends `auto_resume` and,
  when typed, `max_resumes` (minimum 0, `KAGGLE_MAX_RESUMES_MIN`).
- **Card Push / Pull outcome**: the model card Push and Pull jobs are
  tracked like the remote job (`transferJob` in the store, restored on
  mount while running). When they finish, the summary banner names them
  ("Kaggle push job", "Kaggle pull job") with unchanged variations, the
  pulled variation count, or the failure reason (for example a failed
  model page sync) instead of only console lines.
- **Kaggle links (`kaggleLinkOwner`)**: when the status route reports no
  username, the kernel and model links use the ecosystem snapshot
  `identity.kaggle_owner` (the Training Suite model sync rule).
- **Attach Monitor**: sends the poll interval of the launch options
  (`poll_interval`), like the launch.
- Tests: contract test of `auto_resume` / `max_resumes` and the monitor
  fields against `../lemgendary-training-suite/openapi.json`; modal,
  action, panel and text tests.

### [v2.10.65]

Matches Training Suite v16.9.170 to v16.9.181 (`openapi.json`).

- **Kaggle status (`fetchKaggleSuiteStatus`)**: shows
  `GET /api/training/kaggle/status` as sent. The GUI no longer sets
  `authenticated = true` when the vault has a default Kaggle secret; the route
  now makes a real authenticated call. `KaggleSuiteStatus` adds `auth_method`,
  `http_status` and `error`. The cloud dialog's "API Authentication" check
  (`cloud-modal-auth-badge`) shows the user and method, and an error banner
  (`cloud-modal-auth-error`) gives the HTTP status and reason when Kaggle
  refused the token or none is configured.
- **Kaggle launch (`KaggleLaunchOptions.tsx`)**: `POST
  /api/training/kaggle/train` sends `accelerator` (an id) instead of `gpu`;
  the P100 and T4 options are gone. Choices come from `GET
  /api/training/kaggle/accelerators` (`kaggle-accelerator-select`), else the
  ecosystem snapshot `kaggle.accelerators` without retired machine shapes
  (`kaggle-accelerator-source` says so). New `kaggle-poll-interval-input`
  (default 30 s, minimum 5 s, sent as `poll_interval`) and
  `kaggle-auto-pull-checkbox`. `username` / `key` are no longer sent (the
  route never accepted them, K-GUI-6). The route has no `kaggle_session`
  option, so auto-resume stays a `config.yaml` setting.
- **Kaggle links (`kaggleLinks.ts`, `fetchModelKaggleHandles`)**: the
  kernel (`code/<user>/<registry slug>-training`) and model page
  (`models/<user>/<registry slug>`) use the registry slug from `GET
  /api/models/{model_key}`, and the dataset links are its
  `kaggle_dataset_urls` (`cloud-modal-dataset-links`). The guessed
  `LemGendized...` dataset name and the key-based slug are gone (K-GUI-7).
- **Variations**: `VARIATION_KEYS` mirrors the OpenAPI enum `VariationKey`
  (`pytorch/default`, `pytorch/fp32`, `onnx/fp16`, `onnx/fp32`); the push
  select offers those or `all` (the old names are HTTP 422). The isolation
  check shows the four instances under those keys with their errors.
- **Push result (`kagglePushSummary.ts`)**: `POST
  /api/training/kaggle/push-model` answers HTTP 200 also on failure; a
  `success: false` body (for example "Model page metadata sync failed;
  nothing uploaded") is now an error banner, and `skipped` variations read
  "unchanged, no new version".
- **Job log**: `[UPLOAD] ... UNCHANGED (no new version)` lines are warnings
  and the failed page sync line is an error (`kaggleLogLines.ts`); both stay
  as their own console lines (never folded into progress). The consoles
  colour lines by event status (`log-warning`).
- **Job outcome (`jobOutcome.ts`)**: a finished job's banner shows
  `cancelled` with its reason (a kernel cancelled on kaggle.com) and the
  metrics `kernel_slug`, `deadline_stop`, `resumes` and unchanged
  variations.
- Tests: `trainingKaggleContract.test.ts` compares the variation enum, the
  poll interval default and minimum and the request fields with
  `../lemgendary-training-suite/openapi.json`; new modal and text tests.

### [v2.10.64]

- **Kaggle status (`KaggleStatusResponse`, `useKaggleIngestionSources.ts`)**:
  Dataset Compiler v16.9.92 reports `environment_variables`,
  `secrets_vault`, `user_access_token` (`~/.kaggle/access_token`) and
  `user_kaggle_json` (legacy `kaggle.json`); `dot_kaggle_token` is gone. The
  ingestion badge tooltip uses the new labels.

### [v2.10.63]

- **Ecosystem snapshot (`src/generated/ecosystem.json`)**: re-synced with
  `npm run sync:ecosystem` after Environment Manager v16.9.85 added
  `identity.github_url` and the `kaggle` section (collaborators, default
  accelerator, accelerator table, retired machine shapes). No UI change.
- **Types (`src/api/ecosystem.ts`)**: `EcosystemIdentity.github_url`,
  `EcosystemKaggle` and `EcosystemKaggleAccelerator`; the snapshot shape
  test covers the new keys and checks the default accelerator exists.

### [v2.10.62]

- **Validate Schema (`compiler-btn-validate-schema`,
  `useSchemaValidation.ts`)**:
  a compiler toolbar button calls `POST /api/config/validate`
  (`validateCompilerConfig`). The route needs no API token; the compiler's
  origin guard admits it with the `X-LemGendary-Client: ai-studio-gui`
  header. A valid registry shows a success notice (version, dataset count,
  prefix, suffix, output folder); a schema error (HTTP 422) or missing file
  shows an error banner. Disabled while the compiler is offline.
- **Shard Extension (`comp-select-shard-ext`)**: the standard compile form
  offers "Compiler default" (sends nothing; the compiler writes `.data`),
  `.data` and `.tar` (`WEBDATASET_SHARD_EXTENSIONS`), sent as `shard_ext` of
  `POST /api/gui/quick-compile`.
- Both controls listed as "Not added" in v2.10.61 now exist (Dataset
  Compiler commits 34319a4 and 8752933).
- **Tests**: `CompilerPanel.schemaAndShards.test.tsx`; contract tests for
  the validate route and `shard_ext`.

### [v2.10.61]

- **Control IDs (2026-11 audit, DOCS-3)**: `compiler-subtabs-tab-catalog`,
  `compiler-subtabs-tab-queue`, `compiler-subtabs-tab-reduce` (compiler
  sub-tabs); `train-btn-docs-{key}`, `train-btn-stage-{key}` (card
  actions); `train-select-batch-{key}` (batch size select);
  `training-telemetry-tabs-tab-local`, `-remote` and `-system` (the
  Ecosystem Mesh tab); `config-tabs-tab-manifests` and
  `config-tabs-tab-secrets` replace `config-editor-tab-*` (the panel stays
  `config-editor-panel`).
- **Standard Compile**: new optional overrides "Max Size (GB)"
  (`comp-input-max-gb`) and "Workers" (`comp-input-workers`), sent as
  `max_gb` and `workers` of `POST /api/gui/quick-compile`; empty fields keep
  the preset and sidecar defaults, invalid values stop the compile with a
  message (`compileLimits.ts`).
- **Batch Size**: a "Custom..." choice opens a whole-number input
  (`train-input-custom-batch-{key}`); a non-preset registry batch size opens
  on it.
- Not added: `compiler-btn-validate-schema` (`POST /api/config/validate`
  needs the compiler's API token, which the GUI does not hold) and
  `comp-select-shard-ext` (`shard_ext` exists only on
  `POST /api/jobs/compile`, not on `quick-compile`).

### [v2.10.60]

- **Blend Soup Dialog (`SoupBlendDialog.tsx`, `soupRecipe.ts`)**: the
  Blend Soup card action opens a dialog. Donors are the vault checkpoints
  `vault_<metric>.pth` of the measured SOTA metrics; each has a weight
  (default 1, so uniform) and its normalised share. The recipe is validated
  like the sidecar (at least 2 donors, weights finite and >= 0, positive sum)
  and sent normalised to sum 1. "Every vault checkpoint on disk, uniform
  weights" sends an empty body, as before; it is the only choice when fewer
  than 2 metrics are measured. The dialog stays open when the blend fails.
- **API (`blendModelSoup`)**: optional `{ donors, weights }` payload
  (`SoupRequest` of `POST /api/models/{model_key}/soup`).

### [v2.10.59]

- **Dashboard (`ManagedProjectsSection.tsx`)**: "Refresh Projects"
  (`dash-btn-refresh-projects`) re-reads project health with `fetchProjects`
  (`GET /api/projects`) and replaces only the project rows of the health
  report (store action `setProjects`); disabled while the Environment
  Manager is offline or no report is loaded.
- **Kaggle Ingestion Bar**: shows the Dataset Compiler's Kaggle credential
  state (`fetchKaggleStatus`, badge `comp-badge-kaggle-auth`) and a
  registry manifold picker (`fetchKaggleRegistryDatasets`,
  `comp-select-kaggle-registry`, reload `comp-btn-kaggle-registry-reload`)
  that fills the Kaggle reference and the modernized target folder. The
  status contract gains `auth_methods.secrets_vault`.
- **Cloud Training Dialog**: the kernel monitor lists the account's recent
  kernels with their status (`fetchKaggleKernels`,
  `kaggle-monitor-kernel-select`, reload `kaggle-monitor-kernels-refresh`).
- **Model Cards**: Local Training of an assistant LLM (`is_llm`) uses
  `trainLLM` (`POST /api/training/llm/train`, QLoRA instruction tuning)
  with the selected batch size; other models keep `quick-train`.

### [v2.10.58]

- **Event Routing (`src/api/eventRouting.ts`)**: `kaggle_push`,
  `kaggle_push_all` and `kaggle_pull` job output streams to the Remote
  Cloud console (`REMOTE_TRANSFER_JOB_TYPES`); a running transfer is never
  restored as the remote training job.
- **Model Actions (`useModelActions.ts`)**: Push, Pull and Push All switch
  to the Remote Cloud console tab.

### [v2.10.57]

- **package.json**: `npm run verify` now uses the portable script from the
  central manifest (`requirements/lemgendary-ai-studio-gui.package.json` in
  the Environment Manager), which finds `lem-env` on Windows, macOS and
  Linux instead of a Windows-only path.

### [v2.10.56]

- **Process Control Tests (`src-tauri/src/process_control.rs`)**: sample
  `netstat` and `ss` output uses ports outside the ecosystem range, so the
  Environment Manager validator finds no literal service ports.
- **README**: wrapped two v2.10.45 changelog lines to 80 columns.

### [v2.10.55]

- **Blend Soup (`src/components/training/ModelCardActions.tsx`)**: new model
  card action that calls `POST /api/models/{model_key}/soup` through
  `blendModelSoup` and reports the soup checkpoint (audit GUI-13).
- **Kernel Monitor (`src/components/CloudTrainModal.tsx`)**: the Kaggle tab
  can attach to an already running kernel (`owner/kernel-slug`) through
  `monitorKaggleKernel`; the job is tracked as the remote job like a launched
  one (audit GUI-13).
- **Event Buffer (`src/store/useStudioStore.ts`, `src/app/eventLog.ts`)**:
  `addEvent` now uses `appendLiveEvent` and the shared `EVENT_BUFFER_LIMIT`,
  and the live log socket appends through `addEvent`, so there is one rule
  for collapsing progress ticks (audit GUI-13).
- **Tests**: soup and monitor actions, the monitor input and `addEvent`.

### [v2.10.54]

- **Process Control (`src-tauri/src/process_control.rs`)**: port listener
  lookup and process termination moved out of `commands.rs`. On macOS and
  Linux a stopped service now gets SIGTERM and up to 3 s to exit before
  SIGKILL, so sidecars can flush logs. Linux falls back to `ss -tlpnH` when
  `lsof` is not installed (audit GUI-12). Windows keeps `taskkill /T /F`.
- **Workspace Paths (`src-tauri/src/workspace_paths.rs`)**: sibling projects
  are found from the working directory and from the executable's folders, so
  a build started outside the GUI folder still finds the sidecars (audit
  GUI-12).
- **Tests**: Rust unit tests for `ss` parsing, the TERM-then-KILL sequence
  and executable-relative project lookup.

### [v2.10.53]

- **Telemetry Console (`src/components/training/TelemetryConsole.tsx`)**: the
  Local Process and Remote Cloud streams now follow the newest line when
  events arrive or their tab is shown. The refs were declared but never
  scrolled (audit GUI-11).
- **Scroll Hook (`src/utils/useScrollToBottom.ts`)**: new shared hook, also
  used by `LogPanel.tsx` in place of its own effect.
- **Tests
  (`src/components/training/__tests__/TelemetryConsole.scroll.test.tsx`)**.

### [v2.10.52]

- **Model Card Actions (`src/components/training/ModelCardActions.tsx`)**:
  Cloud Training, Push Model, Pull Model, Training Notebook, Usage Notebook,
  Evaluate, Export, Docs & Meta and Stage Variations are disabled while the
  Training Suite sidecar is offline, like Local Training already was (audit
  GUI-10). Stop Training keeps its old rule.
- **Tests (`src/components/training/__tests__/ModelCardActions.test.tsx`)**.

### [v2.10.51]

- **Variation Badges (`src/components/training/VariationBadges.tsx`)**: the
  PyTorch, ONNX FP32 and ONNX FP16 badges are each bound to their own flag
  (`pytorch_ready`, `onnx_fp32_ready`, `onnx_fp16_ready`) instead of all three
  following `checkpoint_exists` (audit GUI-9). A flag the Training Suite does
  not send shows the badge as not ready, with a "not reported" tooltip.
- **Contract (`src/api/contracts/training.ts`)**: optional per-format
  readiness flags on `ModelItem`. The Training Suite `with-stats` response
  must add them for the badges to turn green.
- **Tests (`src/components/training/__tests__/VariationBadges.test.tsx`)**.

### [v2.10.50]

- **Training Panel (`src/components/TrainingPanel.tsx`)**: on mount, a
  running cloud job (`job_type` in `REMOTE_TRAINING_JOB_TYPES`, for example
  `kaggle_train` or `kaggle_monitor`) is restored into `remoteJob`, and
  `remoteJob` is polled like `localJob`. When the sidecar reports it
  completed, failed or cancelled, `remoteJob` is cleared and a notice or
  error is shown (audit GUI-8).
- **Job Status Poll (`src/components/training/useJobStatusPoll.ts`)**: new
  hook that polls `GET /api/jobs/{job_id}` until a terminal status and
  reports it once; used for both jobs.
- **Tests (`src/components/__tests__/TrainingPanel.jobs.test.tsx`)**: remote
  job restore on mount and remote job failure.

### [v2.10.49]

- **Pipeline Progress (`src/app/pipelineProgress.ts`)**: new
  `derivePipelineProgress` gives each step its own state (WAIT, RUN, DONE,
  FAILED) from that step's latest Environment Manager event. Compiler,
  training and console events (`step_number: 0`) no longer reset the pills,
  and a single-step run no longer marks the steps before it as DONE (audit
  GUI-6).
- **Store (`src/store/useStudioStore.ts`)**: `pipelineRun` records the scope
  (`"full"` or a step number) and start time of the current or last run;
  `startPipelineRun` sets it. It replaces `runningSingleStepRef` in
  `useMeshSync` and `usePipelineControls`, so the run scope lives in one
  place.
- **Pipeline Panel (`src/components/PipelinePanel.tsx`)** and
  **step cards (`src/app/liveViews.tsx`)**: use the derived state; a failed
  step shows a FAILED pill.
- **Tests (`src/app/__tests__/pipelineProgress.test.ts`)**: mixed events,
  single-step runs, failures and run scoping.

### [v2.10.48]

- **Training Actions (`src/components/training/useModelActions.ts`)**: every
  failed action (local train, stop, Kaggle dispatch, push, pull, notebooks,
  evaluate, export, docs, staging, fleet push) now goes through
  `reportFailure`, which clears the notice and sets the red `statusError`
  banner. Before, 12 of 13 failures were shown in the green success banner
  (audit GUI-5). Successes go through `reportSuccess`, and each action clears
  both banners when it starts.
- **Tests (`src/components/training/__tests__/useModelActions.test.tsx`)**:
  failure, success and the rethrowing Kaggle dispatch path.

### [v2.10.47]

- **Config Editor (`src/components/ConfigEditorModal.tsx`)**: an unreachable
  manifest registry no longer fills the list with six placeholder manifests
  marked `exists: true`. The list stays empty and the error is passed to the
  manifest tab, so the offline banner shows (audit GUI-4).
- **Manifest Editor (`src/components/config/ManifestEditorTab.tsx`)**: a
  failed `readManifest` keeps the editor empty and sets `loadError` instead
  of writing `# Error loading manifest` comments into the buffer. An error
  banner names the failure; **Validate Syntax**, **Save Manifest** and the
  text area stay disabled while the registry is offline or the read failed.
- **Tests (`src/components/config/__tests__/ManifestEditorTab.test.tsx`)**:
  offline registry, failed read and successful read.

### [v2.10.46]

- **Native Stop Service Command (`src-tauri/src/commands.rs`)**:
  - Enhanced Windows `parse_netstat_listeners` to resolve loopback socket owner
    PIDs when listeners report wildcard or established local port endpoints,
    ensuring unkillable background sidecars are properly identified and
    terminated.
  - Native `kill_pid` dispatches `taskkill /PID [pid] /T /F` on Windows and
    `kill -9` on Unix to terminate the entire process tree cleanly.
- **Service Control Polling Resiliency (`src/app/useServiceControls.ts`)**:
  - Extended stop confirmation polling window from 10 attempts (5.0s) to 16
    attempts (8.0s) at 500ms intervals, preventing premature timeout alerts
    while Windows socket handles and Python virtual environment child processes
    tear down.
- **Version Alignment**:
  - Bumped `package.json`, `src-tauri/Cargo.toml`, and
    `src-tauri/tauri.conf.json` to `2.10.46`.

### [v2.10.45]

- **HelpTooltip Component (`src/components/HelpTooltip.tsx`)**:
  - Implemented boundary collision detection (`handleShow`) checking
    bounding rectangle positions (`rect.top < 80px`).
  - Automatically flips vertical placement from top to bottom when elements
    are positioned near the top of the viewport to prevent text clipping
    behind window bounds.
- **Sidebar Header Positioning (`src/components/Sidebar.tsx`)**:
  - Explicitly bound `position="bottom"` for the top-level application
    branding tooltip.

### [v2.10.44]

- **Tauri Package Synchronization**:
  - Aligned `@tauri-apps/api` (`~2.12.0`) and `@tauri-apps/cli` (`~2.12.0`) with
    underlying `tauri` crate version `2.12.5`.
  - Aligned `@tauri-apps/plugin-shell` (`~2.6.0`) with `tauri-plugin-shell`
    crate
    version `2.6.0`.
  - Updated `src-tauri/Cargo.toml` dependencies to match `tauri = 2.12` and
    `tauri-plugin-shell = 2.6`, keeping `tauri-build = 2.0.0`, eliminating
    Tauri CLI runtime mismatch warnings.
  - Synchronized `src-tauri/Cargo.lock` package version to `2.10.44`.

### [v2.10.43]

- **Dashboard Sync Resiliency (`useMeshSync.ts`)**:
  - Probes `env-manager` reachability during dashboard synchronization.
  - When the ecosystem mesh or Environment Manager is offline on cold start,
    suppresses redundant transient "Refresh incomplete: Failed to fetch"
    warnings,
    delegating clearly and cleanly to the top-level `MeshOfflineBanner`.

### [v2.10.42]

- **Viewport & Scroll Containment (`accessibility.css`, `layout.css`,
  `console.css`)**:
  - Locked `html, body` to `height: 100%; overflow: hidden;` eliminating root
    document overscroll past the bottom footer status bar.
  - Set `.main-content` to `height: 100vh; overflow: hidden; display: flex;
    flex-direction: column;` ensuring strict flex bounding.
  - Confined internal view scrolling directly to `.view-container` (`flex: 1;
    overflow-y: auto; min-height: 0;`).
  - Fixed status bar positioning to `flex-shrink: 0;` ensuring it remains
    permanently pinned to the bottom of the viewport under all zoom and scroll
    states.
- **Deep Learning Ecosystem Alignment**:
  - Aligned GUI ecosystem telemetry expectations with PyTorch 2.15.0+cu134 and
    CUDA 13.4 across training and dataset compilers.
- **Version Alignment**: bumped `package.json`, `src-tauri/Cargo.toml`,
  `src-tauri/Cargo.lock`, and `src-tauri/tauri.conf.json` to version `2.10.42`.

### [v2.10.41]

- **Secrets Vault (`SecretsEditorTab.tsx`)**: added predefined service entry for
  `deepseek` (label "DeepSeek API Key") with appropriate placeholders and
  instructions. Updated in-tab guidance explaining `.secrets.yaml` as the
  authoritative Single Source of Truth (SSOT) across all ecosystem services,
  confirming legacy token dotfiles are deprecated and automatically cleaned up.
- **Version Alignment**: bumped `package.json`, `src-tauri/Cargo.toml`, and
  `src-tauri/tauri.conf.json` to version `2.10.41`.

### [v2.10.39]

- **Merge**: `origin/master` commit `19c4f6a` (master's v2.10.9 "Native
  Tripartite Sidecar Termination & Offline Graceful Handling") is merged into
  this branch. Its `src/api/client.ts` change now lives in
  `src/api/serviceLifecycle.ts`, as `client.ts` is a barrel on this branch.
- **Native stop (src-tauri/src/commands.rs)**: new Tauri command
  `stop_service`, registered in `main.rs`. It reads the service port from the
  ecosystem snapshot (no hardcoded ports), finds the process listening on it
  (`netstat -ano` on Windows, `lsof` elsewhere), and ends it (`taskkill /T
  /F`, `kill -9`). It returns `{status, message, port}` with status `stopped`
  or `not_running`; a failing tool is an error, not a silent success.
- **Client (src/api/serviceLifecycle.ts)**: in the desktop app,
  `stopService()` calls `stop_service` first, so a service can be stopped
  while the Environment Manager is offline, including the Environment Manager
  itself. If the native stop fails, it logs a warning and uses `POST
  /api/services/{id}/stop`; if that fails too, the error names both reasons.
  When the Environment Manager cannot be reached, the error says so and names
  its port.
- Tests: Rust (24, +3) for `netstat` and `lsof` parsing and unknown services;
  `sidecarRouting.test.ts` (+3) for native stop, fallback and offline errors.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.40`.

### [v2.10.38]

- **Model catalog**: `parameters_m`, `best_metric` and `sota_target` are
  typed `number | null` (the last two also `string`), as the Training
  Suite sends `null` when unknown. `fetchModels` keeps them `null`; the
  raw `learning_rate`, `batch_size` and `default_epochs` accept `null`.
- `SotaMetricDetail.target` and `BestMetricDetail.value` / `target` accept
  `string | null`, matching the `ModelWithStats` Pydantic model.
- **Model card**: Parameters shows `N/A` only for `null`; `0` is shown as
  `0 M`. A `null` SOTA goal is shown as a dash.
- Tests: `client.test.ts` and a new `ModelMetricsSection.test.tsx` cover
  `null` and `0` values.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.38`.

### [v2.10.37]

- **Training Panel**: the offline banner no longer hardcodes `:8200`; it
  shows `servicePort("training-suite")` from `src/api/config.ts`, which
  reads `src/generated/ecosystem.json`.
- `probeSidecarPort` (`src/api/serviceLifecycle.ts`) builds its fallback
  URL from the snapshot's `bind_host` instead of a literal `127.0.0.1`.
- Tests (`client`, `liveness`, `trainingJobs`, `meshLifecycle`,
  `TestModal`) and the Rust `service_spec` test compare against the
  snapshot instead of literal ports; a stale store comment is updated.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.37`.

### [v2.10.36]

- `tsconfig.json` and `tsconfig.node.json` no longer set `skipLibCheck`,
  so `tsc` also checks the `.d.ts` files of dependencies. The errors that
  surfaced are fixed by configuration, not hidden:
  - `ESNext.Disposable` is added to `lib` in both configs
    (`Symbol.asyncDispose` in the Tauri and Rollup typings).
  - `tsconfig.node.json` adds `DOM` to `lib` and `types: ["node"]` for the
    Vite typings; `@types/node` (^24.19.2, matching Node 24) is a new dev
    dependency.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.36`.

### [v2.10.35]

- The v2.10.7 changelog entry held a NUL byte where "0.0 GB" was meant,
  which made `grep` and other tools treat `README.md` as binary. It now
  reads "0.0 GB".
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.35`.

### [v2.10.34]

- **Training Status (src/api/contracts/training.ts, src/api/modelCatalog.ts)**:
  `training_status` (new `TrainingStatus` union: `fully_trained`,
  `partially_trained`, `weights_ready`, `initializing`, `unknown`) and
  `is_fully_trained` are required, as in the training `ModelWithStats`
  schema; `stats_error` is passed through. The GUI no longer derives them
  from pillars, epochs or checkpoints.
- **Badge and Filter (src/components/training/TrainingStatusBadge.tsx,
  useModelFilters.ts, TrainingToolbar.tsx, ModelManifoldCard.tsx)**: the
  badge and the status filter use the sidecar verdict only (no epoch-count
  fallback). `unknown` shows an `UNKNOWN` badge with the `stats_error`
  reason and hides metrics; the filter gets an "Unknown" option.
- **Fake Catalogs Removed**: `src/components/training/fallbackModels.ts` and
  `src/components/compiler/fallbackDatasets.ts` are deleted, and
  `offline_placeholder` is gone. With a sidecar offline or empty, the training
  and compiler catalogs show an empty/offline state (with Retry in the
  training panel) instead of hand-maintained lists.
- **Tests**: new `CompilerPanel.offline.test.tsx`; card, panel and catalog
  tests use sidecar-shaped records. `ecosystem_ssot` GUI findings: 21 to 0.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.34`.

### [v2.10.33]

- **Ports from the Snapshot (src/api/config.ts)**: new `servicePort(id)` and
  `servicePortList()` read the default ports from `MESH_SERVICES`. Offline
  notices, tooltips and aria labels (`CompilerPanel`, `HealthPanel`,
  `HardwareCard`, `Header`, `MeshBanners`, `PipelinePanel`,
  `ProjectCard`, compiler, config and training views, `workspaceTabs`,
  `usePipelineControls`) use them; API header comments drop the number.
- **Project Folders (src/api/ecosystem.ts)**: new `guiProjectFolder()` (the
  one `kind: node` project). The offline manifest list in
  `ConfigEditorModal`, the GUI row split in `HealthPanel` and the dataset
  compiler offline notice take folders from the snapshot.
- **Contracts**: `ProjectHealth.python_version` is required and nullable, as
  in the env-manager `openapi.json`; `LLMTrainingConfig.max_seq_length` is
  removed (the training API dropped it).
- **Tests**: URLs, ports and the Kaggle owner come from the snapshot.
  `ecosystem_ssot` GUI findings: 79 to 21 (only the fallback dataset list,
  removed in GUI-2b).
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.33`.

### [v2.10.32]

- **Sync Script (scripts/sync-ecosystem.mjs, package.json)**: copies
  `lemgendary-env-manager/ecosystem/ecosystem.json` to the committed
  `src/generated/ecosystem.json` on `predev`/`prebuild` (Tauri's
  `beforeDevCommand`/`beforeBuildCommand` run those npm scripts). Source path:
  `LEMGENDARY_ECOSYSTEM_FILE`, else `LEMGENDARY_WORKSPACE_ROOT` or the repo
  parent. Sibling missing: keeps the snapshot with a warning.
  `npm run check:ecosystem` fails when the snapshot differs from the source.
- **Derived Values (src/api/ecosystem.ts)**: `MESH_SERVICES` ports, URLs,
  WebSocket and liveness paths and names (`VITE_*` overrides kept),
  `CANONICAL_PROJECT_NAMES`, `FALLBACK_PROJECTS` (managed projects),
  `PIPELINE_STEPS` (names and descriptions from `pipeline_steps[]`), the final
  pipeline step and the step count in tooltips.
- **Native Side (src-tauri/src/commands.rs)**: service folders, uvicorn apps,
  ports, bind host and the spawn-all list come from the snapshot via
  `include_str!` and typed serde structs; a parse failure is a descriptive
  error.
- **Tests**: vitest snapshot shape, sibling parity and derived-value checks;
  Rust tests for the embedded snapshot. The CSP in `tauri.conf.json` still
  lists ports literally (checked by the env-manager gate).
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.32`.

### [v2.10.31]

Also: Remediation Status.

- **Lint Toolchain (eslint.config.js, package.json)**: migrated from ESLint 8
  (`.eslintrc.json`, end-of-life) to ESLint 9 flat config with
  `typescript-eslint` 8.72.0, `eslint-plugin-react-hooks` 5.2.0 and exact
  pinned versions. Same rule set and strictness (`jsx-a11y` strict with
  `no-autofocus` as error, `react/prop-types`, `react/jsx-runtime`); `lint` no
  longer needs `--ext` (D41).
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.31`.

### [v2.10.29]

Also: Remediation Status.

- **Logging (src/bugReport/recordingController.ts, serverErrors.ts,
  src/components/bugReport/BugReportModal.tsx, ScreenshotAnnotator.tsx,
  src/components/Header.tsx)**: the last direct `console.warn`/`console.error`
  calls go through `logger` (review finding D13).
- **Training Status Fallback (src/api/modelCatalog.ts)**: when the Training
  Suite omits `is_fully_trained`, only the governance criteria (SOTA reached,
  ladder passed, data fraction passed) count; the `epochs_completed >= 20` rule
  is gone (D39).
- **Type Declarations (src/vite-env.d.ts)**: removed the unused Tauri v1
  `window` globals; the code uses `isTauri()` (D36).
- **Review Report (REVIEW_REPORT.md)**: new "Remediation Status" section maps
  every Medium and Low finding to its fix, or says why it is not applicable or
  deferred.
- **Tests**: `modelCatalog.test.ts` (2): status from the governance criteria and
  the sidecar's own verdict.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.29`.

### [v2.10.28]

Also: Kaggle Owner from Credentials.

- **Tabs (src/components/common/Tabs.tsx)**: new `TabList`/`TabPanel` primitive:
  the tablist holds only tabs, `aria-controls` points at the rendered panel
  (`<prefix>-panel`, labelled by the active tab), roving tab index,
  arrow/Home/End keys. Used by the Test & Diagnostic, Cloud Training and Config
  & Secrets dialogs; their help buttons moved out of the tablists (review
  finding D23).
- **Sidebar (src/components/Sidebar.tsx, src/App.tsx)**: the workspace menu is
  now a `nav` with `aria-current="page"` instead of a tablist that contained
  help buttons and pointed `aria-controls` at missing ids; the buttons control
  `main-content`, which is no longer a `tabpanel` (D23).
- **Dialogs (src/components/TestModal.tsx, CloudTrainModal.tsx,
  ConfigEditorModal.tsx)**: all three use the shared `Modal` (focus trap, Escape
  for the innermost dialog, focus return) instead of hand-rolled overlays (D24).
  New `modal-content-medium` and `modal-tab-content` rules in
  `src/styles/modal.css`.
- **Confirmations (src/components/common/ConfirmDialog.tsx)**: new
  `ConfirmDialog` (focus starts on Cancel). Safe Package Upgrade and Deep Cache
  Purge (`HealthPanel`), Stop Service (`ServiceTiles`) and Delete credential
  (`SecretsEditorTab`) now ask first (D34).
- **Unsaved Manifest Edits (src/components/ConfigEditorModal.tsx,
  src/components/config/ManifestEditorTab.tsx)**: switching manifests, leaving
  the manifest tab or closing the dialog with unsaved edits asks before
  discarding them; the close tooltip no longer claims edits stay in memory
  (D21). The manifest registry loads once per opening instead of again on every
  selection (D20).
- **Form Labels and Toggle State (src/components/compiler/CompilerToolbar.tsx,
  KaggleIngestionBar.tsx, DatasetCompilationForm.tsx,
  src/components/training/TrainingToolbar.tsx, TelemetryConsole.tsx)**: search
  fields, filter selects, the "X" clear buttons and the Kaggle ingestion inputs
  have accessible names (D25); segmented toggles expose `aria-pressed` and the
  compile mode buttons get the registry ids `comp-mode-standard` /
  `comp-mode-custom` (D27). The help buttons next to the auto-pull and dry-run
  checkboxes are outside their labels (D26).
- **Pipeline Progress (src/components/PipelinePanel.tsx)**: the `progressbar` no
  longer wraps the seven step help buttons; the steps are an ordered list beside
  a separate progressbar (D28).
- **Kaggle Owner (src/components/training/kaggleLinks.ts, CloudTrainModal.tsx,
  src/components/compiler/DatasetManifoldCard.tsx)**: Kaggle notebook, model hub
  and dataset search links use the username from the Kaggle credentials, and the
  dataset audit notebook link uses the owner in the manifold's `kaggle_ref`;
  without one the link is not shown. No GUI code hardcodes an owner slug (D32).
- **Honest Pre-Flight (src/components/CloudTrainModal.tsx)**: the notebook
  template row says "GENERATED ON LAUNCH" and the dataset row "NOT CHECKED"
  instead of claiming READY / AUTO-DISCOVERED, and the Colab tab states that the
  GUI cannot launch Colab runs (D31).
- **External Links (src/components/common/ExternalLink.tsx)**: links to Kaggle
  and the LemGenda site open through `openExternalUrl` (system browser in the
  desktop app) instead of relying on WebView `target="_blank"` (D38).
- **Tests**: `Accessibility.test.tsx` (7): tab roles, panel relationship and
  keys; sidebar navigation; progressbar without buttons; stop-service
  confirmation; registry loaded once and unsaved-edit prompts; Kaggle URLs from
  the username; external link opening. `TestModal.test.tsx` dispatches Escape on
  `document`, where `Modal` listens.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.28`.

### [v2.10.27]

- **Event Subscriptions (src/app/liveViews.tsx, src/App.tsx,
  src/components/training/TrainingTelemetry.tsx)**: the App shell no longer
  subscribes to `events`. `LiveLogPanel`, `LivePipelinePanel` and
  `LivePipelineStepCards` read the event buffer themselves, and
  `TrainingTelemetry` binds the training console to it, so a telemetry event
  re-renders only those views, not every tab and model card (review finding
  D12). `TrainingPanel` uses one selector per store slice instead of the whole
  store and drops its `recentEvents` prop.
- **Training Panel Load (src/components/TrainingPanel.tsx)**: the initial model
  and Kaggle status load runs once on mount; caching the fetched models no
  longer re-runs it (D11). A failed live telemetry refresh while a job runs is
  logged instead of an unhandled rejection; the remaining `console.warn` calls
  go through `logger`.
- **Timers (src/utils/useTransientValue.ts)**: new `useTransientValue(ms)` for
  short-lived values; the pending timer is replaced on each new value and
  cleared on unmount. Refresh notices in `TrainingPanel` and `CompilerPanel` and
  the copy confirmations in `LogPanel` and the training streams use it (D35).
- **Terminal Events (src/api/telemetry.ts, src/components/LogPanel.tsx,
  src/components/PipelineStepCards.tsx)**: new `isTerminalEvent` (error,
  non-progress success or warning, or the pipeline end message) replaces the
  substring test for "completed", so a line such as "epoch 3 completed" no
  longer hides the progress bar or marks a step done (D30).
- **Live Regions (src/components/LogPanel.tsx,
  src/components/training/TelemetryConsole.tsx)**: the log containers keep
  `role="log"` with `aria-live="off"`; a visually hidden `role="status"` region
  announces only the latest milestone (`latestMilestone`: last non-progress
  success, warning or error) (D29). The log help text no longer hardcodes a
  port.
- **Tests**: `LogPanelLiveRegion.test.tsx` (5): terminal events, progress bar
  kept for "completed" progress lines, milestone-only announcements, transient
  value reset and timer cleanup. `TrainingPanel.jobs.test.tsx` (+1): models load
  once on mount.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.27`.

### [v2.10.26]

Also: Logged Sidecar Output.

- **Dashboard Refresh (src/app/useMeshSync.ts)**: `loadData` reads hardware,
  health and pipeline status with `Promise.allSettled`; the banner names every
  source that failed and the first error, and is cleared only when all three
  loaded (review finding D14: the banner could never show). The message no
  longer hardcodes ports.
- **Event Log (src/app/eventLog.ts)**: REST `recent_events` go through the same
  normalizer as WebSocket events (same `origin` and `port`) and are
  de-duplicated by timestamp, step and message, so a refresh no longer repeats
  log lines (D18). `appendLiveEvent` moved here; the buffer limit is
  `EVENT_BUFFER_LIMIT` (200).
- **Auto-Start (src/app/serviceStartup.ts, src/api/config.ts)**:
  `startOfflineServices` probes each service's own liveness endpoint, so an
  offline Environment Manager is detected and started first; once it answers it
  starts the rest, otherwise the rest are spawned natively one by one (nothing
  is spawned twice). Launch auto-start and Start All use it (D17). New
  `SERVICE_IDS` in `config.ts`.
- **Start and Stop Feedback (src/app/useServiceControls.ts,
  src/app/waitForMesh.ts)**: new `waitUntil` resolves `false` on timeout and
  `waitForMesh` returns it. Starting a service now waits on that service's own
  probe (works with the Environment Manager down) and reports "did not answer
  within 15 s" instead of nothing; stopping reports a service that still answers
  (D16).
- **Native Spawn (src-tauri/src/commands.rs, src-tauri/src/main.rs)**:
  `spawn_service` and `spawn_all_services` append the sidecar's stdout and
  stderr to `<app log folder>/<service-id>.log` instead of discarding them, and
  the reply names the pid and log file. The unused `check_server_status` and
  `spawn_sidecar` commands were removed.
- **Tests**: `src/app/**tests**/meshLifecycle.test.ts` (11): `waitUntil`, start
  order and no double spawn, timeout naming the services, REST/WebSocket event
  de-duplication, buffer cap, refresh banner text. Rust (+3): service table,
  unknown service, log file create and append.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.26`.

### [v2.10.25]

- **Training Panel (src/components/TrainingPanel.tsx,
  src/components/training/)**: 714 to 450 lines. `useModelActions.ts` owns the
  per-model and fleet actions (local/cloud training, Kaggle push/pull,
  notebooks, evaluation, export, docs, staging) and their busy state;
  `useModelFilters.ts` owns search and filters; `useTelemetryStream.ts` serves
  the local and remote streams (routing, copy, clear), replacing two copies of
  the same code.
- **Compiler Panel (src/components/CompilerPanel.tsx,
  src/components/compiler/useCompilationForm.ts)**: 621 to 476 lines. The
  compilation form's state and submit handlers (standard compile, custom
  multi-source compile, direct Kaggle download) moved to `useCompilationForm`,
  typed by the new `CompilationFormControls`; the panel passes it to the form in
  one spread instead of 37 separate props. The preset load error is logged
  through `logger`.
- **Compilation Form (src/components/compiler/)**: `DatasetCompilationForm.tsx`
  (558 to 199 lines) composes `KaggleIngestionBar`, `StandardCompileForm` and
  `CustomCompileForm`, each typed with only the props it reads; `PresetOptions`
  is shared by both modes.
- Rendered markup of every tab is unchanged (server-rendered HTML diffed before
  and after).
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.25`.

### [v2.10.24]

- **App Shell (src/App.tsx, src/app/)**: `App.tsx` (621 lines) is now 236 lines
  of layout. `useMeshSync.ts` owns mesh status, dashboard refresh, the log
  WebSocket fan-in, pipeline completion detection, safety polling and sidecar
  auto-start; `useServiceControls.ts` starts and stops sidecars;
  `usePipelineControls.ts` runs the pipeline, one step or a project reconcile;
  `waitForMesh.ts` is the one mesh readiness poll the four former copies now
  share; `fallbackProjects.ts` holds the offline project cards.
- **Banners (src/components/MeshBanners.tsx)**: `MeshOfflineBanner` and
  `RefreshErrorBanner` moved out of `App.tsx` unchanged.
- **Header Titles (src/navigation/workspaceTabs.ts)**: each workspace tab now
  carries its header `title`; `workspaceTabTitle(id)` replaces the `switch` in
  `App.tsx`.
- **Model Card (src/components/training/)**: `ModelManifoldCard.tsx` (728 lines)
  is now 115 lines composing `TrainingStatusBadge`, `VariationBadges`,
  `ModelMetricsSection` (metric rows, SOTA popover, ladder, data fraction),
  `BatchSizeSelector` and `ModelCardActions` (one `CardActionButton` and
  `CardIcon` for the ten action buttons). Rendered markup is unchanged (checked
  by diffing server-rendered HTML of every tab and every fallback model card
  before and after).
- **Entry (src/main.tsx)**: a failed dynamic import of `@axe-core/react` in dev
  is now logged instead of an unhandled rejection.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.24`.

### [v2.10.23]

- **Styles (src/index.css, src/styles/)**: `index.css` (1576 lines) is now an
  entry point that imports 13 per-area sheets in cascade order: `base.css`
  (tokens, reset), `accessibility.css`, `layout.css` (shell, sidebar, main
  area), `badges.css`, `buttons.css`, `console.css` (log panel, status bar),
  `tooltip.css`, `modal.css`, `bug-report.css`, `config-editor.css` (manifest
  editor, diff view, panels), `secrets-vault.css` (vault tabs, segmented
  controls, governed inputs), `popover.css`, `telemetry.css`. Vite inlines the
  imports; the built CSS is byte-identical (same content hash).
- **CSS Class Coverage Test (src/**tests**/cssClassCoverage.test.ts,
  vitest.config.ts)**: reads the sheets in the order `index.css` imports them,
  and a new check fails when a file under `src/styles/` is not imported exactly
  once. Vitest now includes `src/styles/*.css`.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.23`.

### [v2.10.22]

- **API Client (src/api/)**: `client.ts` (1491 lines) is now a 60-line barrel
  over per-service modules, so `../api/client` imports and test mocks are
  unchanged. Environment Manager: `envManager.ts` (hardware, health, pipeline,
  maintenance, docs status, bug report), `serviceLifecycle.ts` (liveness probes,
  start/stop through the Environment Manager or native spawn), `manifests.ts`,
  `secrets.ts`, `platform.ts` (`openExternalUrl`). Dataset Compiler:
  `datasets.ts` (catalog, presets, compilation, modernization),
  `datasetKaggle.ts`. Training Suite: `modelCatalog.ts` (`fetchModels`
  normalization), `training.ts` (dispatch, jobs, evaluation, export, soup, LLM),
  `trainingKaggle.ts`, `modelArtifacts.ts` (notebooks, model docs, variations),
  `unitTests.ts`. Telemetry: `telemetry.ts` (ANSI cleanup, progress detection,
  roll-up), `eventRouting.ts`, `socketMessages.ts`, `logSocket.ts`. Base URLs
  live in `endpoints.ts`.
- **Shared Request Helpers (src/api/request.ts)**: new `postJsonOrThrow`; the
  Dataset Compiler's private `postDatasetJson` is gone.
- **Contracts (src/api/contracts/)**: `types.ts` (705 lines) is now a barrel
  over `mesh.ts`, `envManager.ts`, `datasets.ts` and `training.ts`;
  `../api/types` imports are unchanged.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.22`.

### [v2.10.21]

- **Diagnostic Logger (src/utils/logger.ts)**: new
  `logger.debug/warn/error(context, err)` and `nullOnFailure(promise, context)`;
  `errorMessage(err)` gives readable text for any thrown value. Recovered
  failures (offline sidecar, fallback catalog, non-JSON error body) are now
  logged with context instead of dropped.
- **Shared Request Helpers (src/api/request.ts)**: `sidecarErrorDetail` moved
  here (still re-exported from `client.ts`); new `readErrorBody` (logs a
  non-JSON error body), `throwSidecarError`, `throwHttpError` and `postJson`.
  The 13 `res.json().catch(() => ({}))` error paths in `client.ts` now use them,
  and FastAPI list `detail` entries read as text instead of `[object Object]`.
- **API Client (src/api/client.ts)**: empty catches in `probeSidecarPort`,
  `fetchSecrets`, `fetchDatasets`, `fetchKaggleStatus`,
  `fetchKaggleRegistryDatasets`, `fetchModels`, `fetchRunningTrainingJobs`,
  `fetchKaggleSuiteStatus`, `fetchKaggleKernels` and the log WebSocket now log
  the failure; non-OK responses that return an empty list are logged too. Return
  values are unchanged.
- **Components (src/App.tsx, CloudTrainModal.tsx, CompilerPanel.tsx,
  ConfigEditorModal.tsx, TrainingPanel.tsx, src/utils/clipboard.ts,
  src/api/config.ts)**: every `catch {}` and `.catch(() => null)` now logs with
  context; banners and fallbacks are unchanged.
- **ESLint (.eslintrc.json)**: removed rule-offs and downgrades.
  `react/react-in-jsx-scope` is now turned off by the `plugin:react/jsx-runtime`
  preset (React 17+ JSX transform) instead of a manual off; `react/prop-types`
  is back on (TypeScript props satisfy it); `jsx-a11y/no-autofocus` is no longer
  downgraded to `warn`.
- **Tauri (src-tauri/src/commands.rs)**: `spawn_sidecar` drops its unused
  `python_path` argument instead of discarding it with `let _ =`.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.21`.

### [v2.10.20]

- **Native Recorder (src-tauri/src/recording/)**: records the app's own window
  only. `windows_source.rs` captures the main window's HWND with Windows
  Graphics Capture (`windows-capture` =2.0.1, Windows only); `scale.rs`
  box-filters frames into an even-sized 854x480 box with letterboxing;
  `encoder.rs` encodes H.264 with openh264 =0.9.9 (bundled source build,
  screen-content mode, 1 Mbit/s, key frame every 2 s, frame skipping on so
  bitrate control works) and muxes an MP4 in memory with `mp4` =0.14.0 (`bytes`
  =1.12.1). `session.rs` is the pure state machine (start, pause, continue,
  stop, 60 s limit on unpaused time, capture failures kept for `stop`);
  `recorder.rs` runs it on a worker thread at 24 fps behind the `WindowRecorder`
  trait with an injectable `Clock`. Commands `recording_start`,
  `recording_pause`, `recording_resume`, `recording_stop`, `recording_status`;
  `recording_stop` returns raw bytes (`[u32 LE header length][JSON
  header][MP4]`) instead of a JSON number array. Other platforms return "not
  supported on this platform yet". App commands need no capability entry;
  `capabilities/default.json` is unchanged.
- **Recording UI (src/bugReport/recording.ts, recordingController.ts,
  useRecorder.ts, src/components/bugReport/RecordingSlot.tsx,
  RecordingControlBar.tsx)**: `RecordingSlot` offers "Start recording" in the
  desktop app and shows the attached clip (length, size, resolution) with
  Remove. While recording the Report Issue dialog hides and
  `RecordingControlBar` (`recording-control-bar`, `recording-btn-*`) shows the
  timer, Pause/Continue and "Stop and attach". `RecordingController` polls the
  native status every 250 ms, stops automatically at the native limit or on a
  capture failure, shows failures in the dialog, and discards an unfinished
  recording on unmount. `unpackRecording` checks the reply and builds the
  `video/mp4` Blob; the modal sends it as `recording.mp4` (the Environment
  Manager already accepts `video/mp4` up to 50 MB).
- **Styles (src/index.css)**: `recording-control-bar`, `recording-dot`,
  `recording-dot-live`, `recording-control-status`, `recording-control-time`.
- **Version**: `package.json` and `src-tauri/Cargo.toml` are `2.10.20`
  (`Cargo.toml` was still `2.0.0`); `tauri.conf.json` reads `package.json`.
- **Tests**: Rust (16): session transitions, paused time, 60 s auto-stop, frame
  rate, capture failure, threaded recorder with a fake clock, MP4 output parsed
  back (730x480, 24 samples, 1 s), scaling, reply packing. `recording.test.ts`
  (10): reply unpacking and malformed replies, timer and size formatting,
  controller start/pause/continue/stop, auto-stop at the limit, failure,
  dispose. `BugReportModal.test.tsx` (+2): recording hides the dialog and
  attaches `recording.mp4`; a start failure shows in the dialog.

### [v2.10.19]

- **Bug Reporter (src/components/bugReport/, src/bugReport/)**: new "Report
  Issue" header button (`header-btn-report-issue`) opens `BugReportModal` (Phase
  4 frontend). Fields: email, module (select built from the sidebar tabs,
  preselected from `currentTab`), description with live counter, "Attach
  telemetry" (on by default), screenshot strip (max 5, thumbnails with Remove)
  and a disabled "Recording" slot ("available in the desktop app") with the
  props the recorder will use (`RecordingSlot`). Limits mirror the Environment
  Manager in one module (`limits.ts`); `draft.ts` validates, `formData.ts`
  builds the multipart body with the server field names (`fields.ts`),
  `telemetryCsv.ts` writes RFC 4180 CSV from the store's `events`. The success
  view shows archive name and path, recipient and subject with copy buttons, and
  notes when the mail client or folder did not open; closing resets the form.
  Stable ids `bug-modal-*` and `annotator-*`.
- **Screenshot Annotator (src/components/bugReport/ScreenshotAnnotator.tsx,
  src/bugReport/screenshotCapture.ts)**: captures `#root` with
  `modern-screenshot` 4.7.0 (pinned); elements marked `data-capture-exclude`
  (the bug report modal and the annotator) are left out. One rectangle (red
  stroke, 20% fill; a new drag replaces it), Save (WebP 0.92, PNG when `toBlob`
  WebP returns null or PNG, as in WebKit; halved until it fits 5 MB), Retake,
  Cancel. A side-by-side check in Chromium (the Windows WebView2 engine) matched
  the native screenshot, including web fonts, gradients and `backdrop-filter`;
  html2canvas was not chosen because it is unmaintained and does not draw
  `backdrop-filter`.
- **API Client (src/api/client.ts, src/api/types.ts,
  src/bugReport/serverErrors.ts)**: `submitBugReport(FormData)` posts to the
  Environment Manager (`POST /api/bug-report`). Errors are
  `BugReportSubmitError` with `kind` `offline` ("Environment Manager is not
  running"), `validation` (422 `detail` entries mapped to fields by `loc`),
  `too_large` (413) or `server`. New `BugReportResponse` type.
- **Shared Modal (src/components/common/Modal.tsx)**: `role="dialog"`,
  `aria-modal`, `aria-labelledby`, Tab focus trap, Escape closes only the
  innermost open modal, focus returns to the opener. `CleanInstallConfirmDialog`
  now uses it; `ConfigEditorModal` and `TestModal` keep their own markup for
  now.
- **One Open-Modal Field (src/store/useStudioStore.ts, src/App.tsx)**:
  `activeModal` (`config`, `tests`, `bug-report`) replaces the two `useState`
  flags in `App.tsx`; `?modal=config|secrets` still opens the config editor.
- **Workspace Tabs (src/navigation/workspaceTabs.ts)**: the tab ids, labels and
  help texts moved out of `Sidebar.tsx`; the sidebar, the `?tab=` parser and the
  bug report module select read them from there.
- **Version (package.json, src/appVersion.ts, src-tauri/tauri.conf.json)**:
  `package.json` `version` is now the GUI line (`2.10.19`, was `2.0.0`); the bug
  report sends it as `app_version`, and `tauri.conf.json` reads it (`"version":
  "../package.json"`).
- **CSP (src-tauri/tauri.conf.json, index.html)**: `connect-src` adds
  `https://fonts.gstatic.com` (csp and devCsp) for font embedding in
  screenshots; the Google Fonts link gets `crossorigin="anonymous"`.
- **Styles (src/index.css)**: `modal-title`, `modal-content-form`,
  `modal-content-annotator`, `btn-sm`, `field-error`, `field-hint`, `bug-*` and
  `annotator-*` rules.
- **Tests**: `bugReport.test.ts` (20): validation limits, CSV header and
  quoting, FormData field names against `lemgendary-env-manager/openapi.json`,
  422 mapping, 413, offline, 200, WebP and PNG fallback.
  `BugReportModal.test.tsx` (8): header button opens the modal with the module
  preselected, Escape and focus return, client validation, 422 field errors,
  offline error, success view and reset, screenshot cap at 5, Escape closing
  only the annotator.

### [v2.10.18]

- **Build Tool Type Check (tsconfig.node.json, package.json)**:
  - `tsconfig.node.json` now targets `ES2022`, which removes the last
    `vite.config.ts` type error (TS1501). The review counted 30 errors; earlier
    steps removed the dev middleware that caused the rest.
  - `npm run typecheck` now also checks `vite.config.ts` (`tsc -p
    tsconfig.node.json --noEmit`), so these errors cannot come back unnoticed.
  - `*.tsbuildinfo` is gitignored.

### [v2.10.17]

- **Dataset Compiler Contract (src/api/types.ts, src/api/client.ts)**: the GUI
  now follows `lemgendary-datasets/openapi.json` (review finding DS D-07).
  Quick-compile sends `model` (was `manifold_key`, rejected with 422) and only
  the `QuickCompileRequest` fields; the unsupported shard-size and purge
  controls were removed from the standard form. `GET /api/gui/presets` is parsed
  as the `{presets: {name: preset}, total}` dict (`parseCompilerPresets`), `GET
  /api/modernize/queue` as a bare list (`parseModernizationQueue`), and every
  job route returns `DatasetJobResponse` whose id field is `id` (was read as
  `job_id`, so job ids showed "Active"). New typed `DatasetJobType` (includes
  `llm`) and `DatasetJobState`; `ModernizeRunPayload` and
  `ManifoldReducePayload` carry the server fields (`purge_loose`,
  `mds_shard_mb`, `max_gb`, `suffix`, fractional `scale`).
  `fetchCompilerPresets()` and `fetchModernizationQueue()` throw instead of
  returning `[]`; new `sidecarErrorDetail()` turns FastAPI `detail` strings and
  422 lists into readable messages.
- **Compiler Presets (src/components/CompilerPanel.tsx,
  src/components/compiler/DatasetCompilationForm.tsx,
  src/components/compiler/fallbackDatasets.ts)**: the hard-coded fallback
  presets (including the nonexistent `streaming-webdataset`) were removed;
  `presets.yaml` on the sidecar is the only source. Both preset selects list the
  server presets plus "Server default", which omits `preset` so the sidecar
  applies `default_preset`; while the sidecar is offline only that option is
  shown. An unknown preset shows the server's 422 detail with the valid names.
- **Modernization Queue (src/components/compiler/ModernizationQueueTable.tsx)**:
  rows render the server fields (`key`, `status_label`, `source_label`); the
  badge is green for containerized manifolds, red for a missing source, amber
  otherwise. Queue load errors are shown in the status banner.
- **Stylesheet (src/index.css)**: the 8 undefined classes are resolved (GUI
  review D22): `badge-danger` uses the existing `badge-error`, `badge-neutral`
  becomes `badge-secondary` (new rule), `log-timestamp` uses `log-time`, and new
  rules for `log-step`, `log-message`, `log-error`, `log-empty`. The inline
  styles of `nav-item-wrapper`, `sidebar-brand-footer`, `sidebar-brand-link` and
  `telemetry-progress-tracker` moved into rules of the same name.
- **Tests**: `datasetContract.test.ts` (9) checks request field names for
  quick-compile, custom-compile, modernize and reduce against the server models,
  the custom-compile 422 detail, preset dict and bare-list queue parsing, and
  surfaced preset errors. `cssClassCoverage.test.ts` (3) fails when a
  `className` used in TSX has no rule in `src/index.css`; `vitest.config.ts`
  lets Vitest load `src/index.css` as raw text for it.

### [v2.10.16]

- **Service Control (src/api/client.ts)**: `startService()`,
  `startAllServices()` and `stopService()` call the Environment Manager (`POST
  /api/services/{id}/start|stop`, `POST /api/services/start-all`) when its
  `/api/ping` answers. When the Environment Manager is offline, the desktop app
  uses the native Tauri commands `spawn_service` / `spawn_all_services`; a plain
  browser session gets a clear error instead. HTTP errors carry the sidecar
  `detail` and are no longer hidden by a fallback to the dev-only
  `/api/dev/services/*` routes, which were removed (review finding D5).
- **Model Telemetry (src/api/client.ts, src/components/TrainingPanel.tsx)**:
  `fetchLiveModelTelemetry()` and the dev-only `/api/model-telemetry/*` route
  were removed. `GET /api/gui/models/with-stats` on the Training Suite already
  reads the same `metrics.csv` files (latest resolution, data fraction, epochs)
  for every model, so `fetchModels()` makes one request instead of one extra
  request per model, and the running-job refresh polls that one endpoint every 5
  s (was one telemetry request every 2 s) and replaces only the active model
  (review findings D5, D6).
- **Documentation Hub (src/components/Header.tsx, src/api/client.ts,
  src-tauri/capabilities/default.json)**: the header button opens `local_url`
  from the Environment Manager's `GET /api/docs/status` (served by the
  Environment Manager) instead of the dev-only `/documentation-hub/` route. New
  `openExternalUrl()` uses the Tauri shell `open` in the desktop app and
  `window.open` in a browser. The button is disabled, with the reason as
  tooltip, while the Environment Manager is offline or reports no docs checkout.
  `fetchDocsStatus()` now throws instead of returning an invented URL. The new
  capability file grants `core:default` and `shell:allow-open` (http(s) links
  only) to the main window; the CSP needs no change because the hub opens in the
  system browser.
- **Dev Server (vite.config.ts)**: the `serve-offline-docs` middleware (service
  spawning, docs file serving, CSV telemetry parsing) was removed; nothing calls
  it any more.
- **Tests**: `sidecarRouting.test.ts` (11) covers Environment Manager service
  routes, surfaced HTTP errors, the Tauri `invoke` fallback with the Environment
  Manager offline, the browser-mode error, a single telemetry request for N
  models, docs status, and the shell/`window.open` paths. `TestModal.test.tsx`
  allows the header's docs-status request.

### [v2.10.15]

Also: Honest Offline Placeholders.

- **Remote Cloud Stream (src/api/client.ts, src/components/TrainingPanel.tsx)**:
  training-suite broadcasts keep their top-level `job_id`/`job_type` in
  `event.data` (they were dropped because the broadcast also carries
  `step_name`). New `isRemoteTrainingEvent(ev, remoteJobId)` sends events of the
  attached remote job, or of job types
  `kaggle_train`/`kaggle_monitor`/`cloud_push` (the sidecar's "Cloud Training"
  classification), to the Remote Cloud tab; `isLocalTrainingEvent` now excludes
  them. The Remote Cloud tab was always empty before (review finding D4).
- **Confirmed Cancel (src/api/client.ts, src/components/TrainingPanel.tsx)**:
  `cancelTrainingJob()` resolves only when the sidecar answers `cancelled: true`
  with status `cancelled`; otherwise it throws with the sidecar
  `detail`/`message` and job status. Halt Local Job shows the failure in an
  error banner and keeps the local job (review finding D8).
- **Job Completion (src/api/client.ts, src/components/TrainingPanel.tsx)**: new
  `fetchTrainingJob()` (`GET /api/jobs/{job_id}`); while a local job is attached
  the panel polls it every 3 s and clears the job when the status is
  `completed`, `failed` (error banner with the sidecar error message), or
  `cancelled` (review finding D9).
- **Offline Placeholders (src/components/training/fallbackModels.ts,
  src/components/TrainingPanel.tsx, src/components/CompilerPanel.tsx,
  src/components/training/ModelManifoldCard.tsx)**: fallback model and dataset
  lists are no longer written to the store cache, and the training panel
  refetches models when the training sidecar goes from offline to online (review
  finding D10). Fallback models carry identity metadata only and
  `offline_placeholder: true`; the fabricated training status, epochs,
  checkpoints, metrics, and ladders were removed and the card shows `UNKNOWN
  (OFFLINE)` / `Unknown`. `fetchModels()` no longer invents a `[256, 384, 512]`
  ladder or a 512 px resolution when the sidecar omits them; the card renders
  those as unknown. Remaining gap: the dataset placeholders still list static
  sample counts and sizes.
- **Tests**: `trainingJobs.test.ts` (8) covers event routing, cancel
  confirmation and failure, the job-status 404 detail, and the missing ladder;
  `TrainingPanel.jobs.test.tsx` (6) covers fallback not cached, refetch on
  reconnect, cancel failure keeping the job, confirmed cancel, completion
  clearing the job, and remote/local stream routing;
  `ModelManifoldCard.test.tsx` adds the placeholder card check.

### [v2.10.14]

- **Header Entry (src/components/Header.tsx, src/App.tsx)**: a "Tests &
  Diagnostics" header button (`header-btn-test-modal`, with help tooltip) opens
  the Test & Diagnostic Orchestrator modal again (review finding D2: the modal
  state was never set to open after the entry was removed in v2.10.7). Modal
  state stays in `App.tsx` next to the Config & Secrets modal.
- **Mesh URLs (src/api/client.ts, src/api/types.ts,
  src/components/TestModal.tsx)**: new `runTrainingUnitTests()` (`POST
  {TRAINING_BASE}/api/training/unit-test-run`) and `runDatasetTestSuite()`
  (`POST {DATASETS_BASE}/api/llm/test-suite`) go through `sidecarFetch` and the
  `MESH_SERVICES` registry; the modal no longer hardcodes `127.0.0.1` ports
  (review finding D3). Both endpoints exist in the regenerated sidecar
  `openapi.json` files. Responses are normalized (`UnitTestSuiteResult`), so
  missing `failures`/`errors` arrays no longer crash the modal. The fleet smoke
  test now shows `QUEUED` after enqueue instead of `PASSED`.
- **Accessibility (src/components/TestModal.tsx)**: Escape closes the modal (it
  already had `role="dialog"`, `aria-modal` and a labelled title).
- **Tests**: `TestModal.test.tsx` covers the header button opening the labelled
  dialog, Escape closing it, the training run URL and missing-array handling,
  and the absence of literal URLs or ports in the modal source; `client.test.ts`
  checks both run URLs, request bodies and the HTTP error message.

### [v2.10.13]

- **Liveness Probe (src/api/config.ts, src/api/client.ts)**: each
  `MESH_SERVICES` entry now has a `livenessPath`. `probeSidecarPort` probes the
  env manager on the new constant-time `GET /api/ping` instead of `/api/health`,
  which runs the full ecosystem audit (winget, DirectML and `pip list` checks)
  and routinely timed out the 2 s probe (env-manager review finding D-05). The
  dataset compiler and training suite keep `/api/health`. The Health panel still
  loads the full audit through `fetchHealth()`.
- **Background Safe Update (src/api/client.ts,
  src/components/HealthPanel.tsx)**: `POST /api/update` now starts a background
  job and returns at once (env-manager review finding D-04).
  `triggerSafeUpdate(dryRun, project?)` sends `project`, returns the typed
  `SafeUpdateResponse` with `job_id`, and shows the server `detail` on errors
  (for example `409` when an update or the pipeline is already running). The
  Health panel reports the started job; progress arrives in the logs over the
  WebSocket.
- **Tests (src/api/**tests**/liveness.test.ts)**: 5 tests for the probe URLs,
  offline handling, the update request body and the `409` detail.

### [v2.10.12]

- **Explicit `clean` Flag (src/api/client.ts, src/App.tsx)**: `triggerPipeline`
  takes `{ clean, targetProject }` with `clean` required, and
  `triggerPipelineStep` takes a required `clean` argument. Every entry point
  sends it explicitly: Run Pipeline, the Environment Manager quick audit,
  per-project reconcile and single-step runs send `clean: false` (review finding
  D-03 in the env manager: a plain Run Pipeline click deleted all venvs and
  `node_modules`).
- **Clean Install Confirmation (src/components/PipelinePanel.tsx,
  src/components/CleanInstallConfirmDialog.tsx)**: the main button is now "Run
  Pipeline" (non-destructive). A separate "Clean Install..." button
  (`pipeline-btn-clean-install`) opens an accessible confirmation dialog
  (`role="dialog"`, `aria-modal`, labelled and described, Escape cancels, focus
  starts on Cancel) that lists what will be deleted. Only "Delete and reinstall"
  (`pipeline-btn-clean-confirm`) sends `clean: true`.
- **Styles (src/index.css)**: new `modal-content-compact`, `modal-footer` and
  `modal-deletion-list` classes.
- **Tests**: `jsdom` 25.0.1 added as a dev dependency for DOM interaction tests.
  `PipelinePanel.cleanInstall.test.tsx` covers the default `clean: false` run,
  the dialog semantics and focus, Confirm sending `clean: true`, and Cancel or
  Escape sending nothing; `client.test.ts` checks the explicit flag for project
  and single-step runs.

### [v2.10.11]

- **Content Security Policy (src-tauri/tauri.conf.json)**: `csp: null` is
  replaced by a strict policy and a separate `devCsp` (see "Content Security
  Policy" above). Network access is limited to Tauri IPC and the three local
  sidecars (rest of review finding D1).
- **No Inline Style Element (src/components/common/TelemetryProgressTracker.tsx,
  src/index.css)**: the `telemetry-indeterminate-sweep` keyframes moved from an
  inline `<style>` element into `src/index.css`, so the CSP needs no
  `'unsafe-inline'` for styles.
- **App Icons (src-tauri/icons/)**: generated with `npm run tauri -- icon` from
  a square version of `src/branding/lemgenda-icon.svg`. Only the files
  `tauri.conf.json` references plus `icon.png` are kept (review finding D7).
- **Build Hygiene**: `src-tauri/Cargo.lock` is committed; `src-tauri/target/`
  and the generated `src-tauri/gen/schemas/` are gitignored. `cargo check` and
  `cargo clippy -- -D warnings` pass with no warnings.

### [v2.10.10]

- **Masked Secrets (src/api/types.ts, src/api/client.ts)**:
  - `SecretItem` now mirrors the masked `GET /api/secrets` response
    (`has_value`, `value_hint`) and has no `secret_value`. New `SecretDraft`
    (editor state) and `SecretWriteItem` (save payload) types.
  - `saveSecrets` sends write-only items via `toSecretWriteItems`: an empty
    `secret_value` keeps the stored value, a non-empty one replaces it. The save
    response type includes the server `propagation` report.
  - `fetchKaggleSuiteStatus` derives `token_configured` from `has_value`; no GUI
    code reads a full secret value from the server any more (review finding D1).
- **Secrets Editor (src/components/config/SecretsEditorTab.tsx)**:
  - Each credential shows `set (••••1234)`, `set` or `not set`; the Show/Hide
    reveal toggle is removed.
  - A password field per credential replaces the value; blank means keep. After
    saving, the masked list is reloaded so typed values leave memory.
  - Save errors show the server message (for example the Kaggle validation) and
    skipped or failed legacy credential files are reported.
- **Tests**: `src/api/**tests**/secrets.test.ts` and
  `src/components/config/**tests**/SecretsEditorTab.test.tsx` (9 tests) cover
  keep-on-empty, replace, the request body and masked status text.

### [v2.10.9]

- **Single Sidecar Fetch Helper (src/api/http.ts)**:
  - New `sidecarFetch` adds `X-LemGendary-Client: ai-studio-gui` to every
    sidecar request. The sidecars now refuse browser writes without this header,
    which blocks other web pages from calling them.
  - All 60 requests in `src/api/client.ts` and both requests in
    `src/components/TestModal.tsx` now use `sidecarFetch`.
- **Tests (src/api/**tests**/http.test.ts)**: header is added and existing
  headers, method and body are kept.

### [v2.10.8]

- **LLM-Compatible Batch Size Selector
  (src/components/training/ModelManifoldCard.tsx)**:
  - Extended batch size `select` options to include `1`, `2`, and `4` below the
    previous minimum of `8`.
  - Full option range is now: `1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024`.
  - Enables setting `batch_size: 2` for LLM fine-tuning on memory-constrained
    GPUs (e.g., GTX 1650, 4 GB VRAM) with gradient accumulation to maintain
    effective batch sizes.

### [v2.10.7]

Also: Manifold Footprint.

- **Tripartite Sidecar Stop Service Activation
  (src/components/ServiceTiles.tsx)**:
  - Restored active 'Stop Service' danger action button on the LemGendary
    Environment Manager card (port 8000), allowing operators to stop any of the
    three ecosystem sidecars directly from the GUI.
- **Top Header & Toolbar Test Button Elimination (src/components/Header.tsx,
  src/components/training/TrainingToolbar.tsx,
  src/components/TrainingPanel.tsx)**:
  - Completely removed the 'Run Tests' button and associated tooltip from the
    top navigation header bar across all panels.
  - Completely removed the 'Unit Test All Models' button and its props from the
    Model Training toolbar.
- **Dynamic Manifold Disk Footprint Formatting
  (src/components/compiler/DatasetManifoldCard.tsx)**:
  - Enhanced disk footprint formatting to automatically render in MB for
    lightweight instruction and tabular datasets under 100 MB (2.9 MB) rather
    than rounding down to 0.0 GB.

### [v2.10.6]

- **Pipeline Step Cards Telemetry Description
  (`src/components/PipelineStepCards.tsx`)**:
  - Updated Step 5 ("Dependency Audit & Upgrades") card descriptions to reflect
    active bottom-up safe upgrade execution.

### [v2.10.5]

- **Test & Diagnostic Orchestrator Modal (`src/components/TestModal.tsx`)**:
  - Implemented unified test execution modal accessible from the top navigation
    bar header (`#header-btn-test-modal`).
  - Added 3 interactive test orchestration tabs:
    1. **Fleet 1-Epoch Smoke Test**: Dispatches diagnostic smoke passes across
       all 23 neural architectures (`POST /api/training/unit-test-all`).
    2. **Training Suite Unit Tests**: Executes in-process unit test battery
       covering models, loss functions, SOTA tracking, and universal causal LLMs
       (`POST /api/training/unit-test-run`).
    3. **Dataset Compiler Tests**: Executes in-process unit test battery
       validating knowledge ingestion, chunking, QualityValidator invariants,
       and manifold metadata generation (`POST /api/llm/test-suite`).
  - Integrated real-time log output console, live status indicators, test
    pass/fail metrics, and responsive execution cancellation.
- **Bijective Documentation Synchronization**:
  - Synchronized `MANUAL_AI_STUDIO_GUI.md` (Section 3.4),
    `PAPER_AI_STUDIO_GUI.md` (Section 6.6), `ai-studio-manual.html`, and
    `ai-studio-whitepaper.html`.
  - Registered all 8 interactive test controls in `GUI_CONTROL_REGISTRY.md` and
    companion publication `gui-control-registry.html`.

### v2.10.4 â€” Pareto Model Soup Client Integration & Documentation Parity

- **Pareto Model Soup Client (`src/api/client.ts`)** â€” Added typed
  `blendModelSoup(modelKey)` client method communicating with `POST
  /api/models/{model_key}/soup` on the Training Suite sidecar (port 8200) for
  on-disk blending of multi-objective Pareto vault checkpoints
  (`vault_psnr.pth`, `vault_lpips.pth`, etc.).
- **Desktop GUI Manual & HTML Sync** â€” Updated `MANUAL_AI_STUDIO_GUI.md` and
  companion publication `ai-studio-manual.html` documenting the `blendModelSoup`
  client method, operational behavior, and safeguards.

---

### v2.10.3 â€” Automated Headless Screenshot Pipeline, Callout Badges

Also: Dual-Modal Hardening.

- **Automated Physical Screenshot Pipeline** â€” Integrated headless Chromium
  screenshot capture against built application assets, generating authentic
  high-resolution captures across all 5 navigation tabs (`dashboard`,
  `datasets`, `training`, `pipeline`, `health`) and modal topologies.
- **Numbered Callout Badge Alignment** â€” Applied deterministic circular
  callout badges matching `MANUAL_AI_STUDIO_GUI.md` and `ai-studio-manual.html`
  references 1-to-1 across all 19 official figures in
  `lemgendary-docs/assets/gui/`.
- **Dual-Modal Topology Integration (`ConfigEditorModal.tsx`)** â€” Hardened
  dynamic query param routing (`?modal=config`, `?modal=secrets`) for direct
  operator inspection of manifest schemas, environment configurations, and the
  universal secrets vault.
- **Offline Documentation Preview Parity** â€” Verified offline documentation
  hub rendering (`/docs/index.html`) with zero broken stylesheet or SVG vector
  asset links.

---

### v2.10.2 â€” Zustand Single Source of Truth Consolidation

Also: Canonical Control Registry & Zero-Suppression Hardening.

- **Zustand Single Source of Truth State Consolidation
  (`src/store/useStudioStore.ts`)** â€” Consolidated split-brain store states
  across sidecars into a single authoritative Zustand store. Manages tripartite
  sidecar health monitoring (Ports 8000, 8100, 8200), hardware accelerator
  metrics, running local/cloud training jobs, model and dataset cache manifolds,
  and real-time ANSI telemetry buffers without prop drilling.
- **Modular Offline Fallback Extraction (`src/data/fallbackModels.ts`,
  `src/data/fallbackDatasets.ts`)** â€” Decoupled large static mock arrays from
  the central store into dedicated, strongly typed data modules, ensuring
  deterministic offline hydration without code duplication.
- **Canonical DOM Test Control Registry Alignment** â€” Standardized all 32 core
  interactive buttons, tabs, modal dialogs, and inputs with canonical `id`
  attributes matching `lemgendary-docs/GUI_CONTROL_REGISTRY.md` (e.g.
  `dashboard-tab-btn`, `datasets-tab-btn`, `training-tab-btn`,
  `install-tab-btn`, `health-tab-btn`, `theme-toggle-btn`).
- **Zero-Loss Clipboard Export Utility (`src/utils/clipboard.ts`)** â€”
  Extracted unified clipboard export logic supporting asynchronous
  `navigator.clipboard.writeText` with resilient legacy fallback for secure
  contexts and webview environments.
- **Zero-Suppression ESLint & TypeScript Hardening** â€” Verified 100%
  compliance with zero `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`, or
  `eslint-disable` comment directives. 42/42 Vitest unit and component tests
  passing cleanly.

---

### v2.10.1 â€” Domain-Aware Causal LLM Card Telemetry

Also: Context Window Specialization.

- **`src/components/training/ModelManifoldCard.tsx` â€” Domain-Specific Causal
  LLM Progress Layout** â€” Specialized telemetry rows for LLMs: replaced the
  spatial "Resolution Ladder" row with "Context Window: 2048 tokens (Full)" and
  replaced the image "Data Fraction" percentage with "Training Dataset:
  LemGendizedAIHelperLemGend". Eliminated computer vision pixel artifacts
  (`2048px / 2048px`, `0%`) on LLM instruction tuning cards.
- **`src/api/types.ts` â€” TypeScript Interface Alignment** â€” Extended
  `ModelItem` interface with `ladder_type?: "spatial" | "timeframe" |
  "context_tokens"` and `is_llm?: boolean`. Synchronized with Training Suite
  sidecar API on port 8200.

---

### v2.10.0 â€” Modernization Queue Subtabs, Scale Reduction, Fleet Diagnostics

Also: Ecosystem Governance Cards.

- **`src/components/CompilerPanel.tsx` â€” Modernization Queue & Scale Reduction
  Subtabs** â€” Structured Section 2 into three sub-tabs: "Manifolds Catalog"
  (21 production manifolds), "Modernization Queue & Transcode" (interactive scan
  of datasets needing WebP transcoding, worker pool slider, push to Kaggle,
  dry-run, force flags, and batch execution), and "Scale Reduction (Downsample)"
  (downsampled dataset derivation with 10%, 25%, 50%, 75% scale presets). Added
  top toolbar buttons: "Update All Kaggle Metadata" (bulk Kaggle push) and
  "Regenerate Manifolds Index".
- **`src/components/TrainingPanel.tsx` â€” Fleet Diagnostics, Batch Notebooks &
  Card Actions** â€” Added global toolbar buttons: "Run 1-Epoch Diagnostic (All
  22 Models)" (`POST /api/training/unit-test-all`) and "Generate All Notebooks"
  (`POST /api/notebooks/generate-all`). Added per-model action buttons:
  "Evaluate Model" (`POST /api/training/evaluate`) and "Export Binaries" (`POST
  /api/training/export`).
- **`src/components/CloudTrainModal.tsx` â€” Checkpoint Upload to Kaggle
  Models** â€” Added third cloud option tab "Upload Checkpoints" allowing
  operators to stage and publish trained model weights directly to Kaggle Models
  repositories with live status reporting.
- **`src/components/HealthPanel.tsx` â€” Ecosystem Maintenance & Governance
  Card** â€” Added dedicated governance control card providing one-click buttons
  for "Safe Package Upgrade", "Upgrade Dry Run", "Deep Cache Purge" (`POST
  /api/clean`), "Install Git Hooks" (`POST /api/hooks/install`), and "Run
  Ecosystem Validation" (`POST /api/validate`).
- **`src/api/client.ts` & `src/api/types.ts` â€” API Interface Expansion** â€”
  Added full TypeScript interfaces and asynchronous wrapper functions for all
  new sidecar capabilities across ports 8000, 8100, and 8200.

### v2.8.7 â€” Card-Level Batch Size Overrides

Also: Deterministic Port-Based Telemetry Routing.

- **`src/components/training/ModelManifoldCard.tsx` â€” Interactive Local Batch
  Size Selector** â€” Added a card-level batch size dropdown (`8`, `16`, `32`,
  `64`, `128`, `256`, `512`, `1024`) synchronized automatically with each
  model's SSOT configuration (`m.batch_size`). Enables operators to adjust
  minibatch sizes directly from the card before triggering local GPU training
  passes.
- **`src/components/TrainingPanel.tsx` â€” Dynamic Batch Dispatch** â€”
  Forwarded `batchSize` through `handleStartLocalTrain` into
  `triggerQuickTrain({ model_key, batch_size })`, ensuring operator-selected
  batch sizes take precedence over generic presets.
- **`src/api/types.ts` & `src/api/client.ts` â€” Deterministic Port Provenance
  Tracking** â€” Extended `PipelineEvent` with `origin` and `port` fields.
  Upgraded WebSocket listeners for all tripartite daemons (8000, 8100, 8200) to
  stamp incoming frames with their exact origin port. Replaced string keyword
  heuristics in `isCompilerEvent` and `isLocalTrainingEvent` with strict
  port-based routing, preventing training logs from leaking into the Dataset
  Compiler console.

### v2.8.6 â€” Telemetry Control Sequence Sanitation & Tag Flex Hardening

- **`src/api/client.ts` â€” ANSI Sequence Cleanser Precision
  (`cleanAnsiAndControlChars`)** â€” Hardened regex replacement to require at
  least one numerical digit/parameter (`^\[[0-9;]+[a-zA-Z]`) when stripping
  remnant ANSI CSI sequences. Prevented zero-length match corruption that
  erroneously stripped the leading bracket and character from logging tags like
  `[PROGRESS]` and `[GOVERNOR]`.
- **`src/components/LogPanel.tsx` & `src/index.css` â€” Log Tag Squeeze
  Prevention** â€” Applied `flex-shrink: 0` and `white-space: nowrap` to
  `.log-tag-*` indicators within `.log-line` flex layouts, ensuring step and
  system indicators (`[SYS] [TRAINING]:`) remain unclipped across long monospace
  telemetry payloads.

### v2.8.5 â€” Telemetry Stream Positioning

Also: Sub-Second Training Cancellation UI.

- **`src/components/TrainingPanel.tsx` â€” Direct Telemetry Stream Slot
  (`logSlot`)** â€” Moved the live `Real-time Telemetry & Pipeline Stream` panel
  directly above the `Registered Architectures & Checkpoint Telemetry` models
  list via an injected `logSlot` component prop. Operators no longer need to
  scroll past 20 model cards to monitor streaming training logs.
- **`src/App.tsx` â€” Unified Training Tab Layout** â€” Replaced the
  bottom-anchored log panel with inline injection into `TrainingPanel`,
  delivering a cohesive top-down workflow: Training Controls -> Live Telemetry
  Stream -> Registered Architecture Cards.
- **`src/components/TrainingPanel.tsx` â€” Responsive Job Cancellation
  Handshake** â€” Connected the `Stop Training` action button to instant
  minibatch-level cancellation on the sidecar daemon. Polling automatically
  syncs job status when cancellation completes, reverting the button to `Start
  Training`.

### v2.8.0 â€” SSOT Config-Governed Readonly Parameters

Also: Dynamic Start/Stop Action Toggle.

- **`src/components/TrainingPanel.tsx` â€” Single Source of Truth (SSOT)
  Parameter Locking** â€” Locked `Training Epochs`, `Minibatch Size`, `Initial
  Learning Rate`, and `Spatial Ladder Stage` / `Timeframe Confluence Stage` into
  read-only controls (`.editor-input-readonly`) for all models. Parameters are
  strictly governed by canonical manifests (`unified_models_v2.yaml` /
  `presets.yaml`). Added the prominent `.config-governed-banner` with direct
  shortcut navigation to the Config Editor Modal (`onOpenConfigEditor`).
- **`src/components/TrainingPanel.tsx` â€” Dynamic Start/Stop Action Toggle**
  â€” Replaced static one-way dispatch button with a reactive run-state toggle.
  Automatically polls `fetchRunningTrainingJobs()` (`GET
  /api/jobs?status=running`) every 3 seconds. While a training job is actively
  executing, the button switches to `Stop Training` with high-visibility
  `.btn-danger` styling and routes to `cancelTrainingJob(runningJobId)` (`POST
  /api/jobs/{job_id}/cancel`). Reverts to `Start Training` (`.btn-primary`) when
  idle or completed.
- **`src/App.tsx` â€” Config Editor Modal Wiring** â€” Passed
  `onOpenConfigEditor={() => setIsConfigEditorOpen(true)}` to `TrainingPanel`,
  providing seamless in-app access to view and adjust authoritative model
  manifests.
- **`src/index.css` â€” Readonly Controls & Action Button Styling** â€” Added
  `.btn-danger` gradient and focus states (`#ef4444` to `#dc2626`),
  `.editor-input-readonly` background and border styling, and
  `.config-governed-banner` responsive layout.

### v2.7.0 â€” Training Orchestration Form Stabilization

Also: Dynamic Model Defaults.

- **`src/components/TrainingPanel.tsx` â€” Layout Collision Resolution** â€”
  Separated `Target Architecture` into a dedicated hero selector row with
  real-time architectural metadata badges (task category, parameter count,
  canonical format, preferred parallel mode). Restructured training parameters
  (`Training Epochs`, `Minibatch Size`, `Initial Learning Rate`, and `Ladder
  Stage`) into a dedicated 4-column responsive grid with `min-width: 0`
  constraints, eliminating horizontal overlap and input clipping.
- **`src/components/TrainingPanel.tsx` â€” Dynamic Hyperparameter
  Synchronization** â€” Implemented `applyModelDefaults` to automatically
  populate model-specific defaults when switching architectures (e.g., YOLOv8n
  sets 300 epochs, 0.01 learning rate, 16 batch size, and 640px stage; Forex
  Predictor sets 50 epochs, 0.0001 learning rate, 128 batch size, and D1 macro
  horizon).
- **`src/components/TrainingPanel.tsx` â€” Governor Toggle Card & Dispatch
  Wiring** â€” Upgraded the Sawtooth VRAM Governor into a dedicated glassmorphic
  card with live active sentinel status badge. Forwarded `ladder_stage` and
  `enable_sawtooth` parameters through `triggerQuickTrain` to the training suite
  sidecar.
- **`src/index.css` â€” Form Control Hardening** â€” Added `.form-group` and
  `.form-group .editor-select, .editor-input` width constraints (`box-sizing:
  border-box; width: 100%; min-width: 0`) preventing select boxes with long
  option titles from blowing out grid layouts.

### v2.1.0 â€” Tripartite Sidecar Mesh Status Integration

Also: (GUI Remediation Phase A1)

- **`src/api/types.ts` â€” `MeshStatus` Interface** â€” Added shared
  `MeshStatus` interface (`{ envManager: boolean; datasetCompiler: boolean;
  trainingSuite: boolean }`) used across `App`, `Sidebar`, and `StatusBar` for
  unified per-port awareness.
- **`src/api/client.ts` â€” `probeSidecarPort(port)`** â€” Added lightweight
  HEAD-request reachability probe with a 1500 ms `AbortController` timeout as a
  fallback for when port 8000 is itself offline and `fetchEcosystemMesh()`
  cannot be called. Also re-exports `MeshStatus` for convenience.
- **`src/App.tsx` â€” Mesh State Hydration** â€” Added `meshStatus` state
  (initially all `false`). `loadData()` now attempts `fetchEcosystemMesh()`
  first; on failure it falls back to three parallel `probeSidecarPort()` calls
  covering ports 8000, 8100, and 8200. Passes `meshStatus` to `Sidebar` and
  `StatusBar`.
- **`src/components/Sidebar.tsx` â€” Per-Tab Sidecar Status Dots** â€” Added
  `meshStatus: MeshStatus` prop. Each navigation tab now renders a colored
  `.status-indicator` dot reflecting the reachability of its dependent sidecar
  (Dataset Compiler tab â†’ port 8100, Training Suite tab â†’ port 8200, all
  others â†’ port 8000).
- **`src/components/StatusBar.tsx` â€” Tripartite Port Status Display** â€”
  Replaced single `isConnected: boolean` prop with `meshStatus: MeshStatus`.
  Status bar now renders three individual port entries (Env Manager :8000,
  Dataset Compiler :8100, Training Suite :8200) each with their own status dot,
  plus a composite `Mesh Online / Mesh Partial / Mesh Offline` summary badge.

### v2.2.0 â€” Offline Fallback Hydration (GUI Remediation Phase A2)

- **`src/components/HardwareCard.tsx` â€” Offline Card** â€” Replaced permanent
  `Loading hardware profile...` spinner with a proper OFFLINE badge card
  explaining Port 8000 is unreachable. Accepts optional `onStartEnvManager` prop
  to render a `Start Environment Manager` button.
- **`src/components/HealthPanel.tsx` â€” Offline Banner** â€” Replaced permanent
  `Loading health matrix...` spinner with an OFFLINE banner explaining the
  dependency on Port 8000. Accepts optional `onStartEnvManager` prop.
- **`src/components/ProjectCard.tsx` â€” Offline Visual Mode** â€” Added
  `isOffline?: boolean` prop. When true: badge shows `UNKNOWN`, package counts
  render as `--`, and the reconcile button shows `(Sidecar Required)` and is
  disabled.
- **`src/components/Header.tsx` â€” Docs Hub Smart Routing** â€” Fixed `Docs Hub
  (Offline)` button which previously caused `ERR_CONNECTION_REFUSED` when Port
  8000 is down. Now calls `fetchDocsStatus()` on click and opens the offline URL
  only if `offline_available` is true, otherwise falls back to the GitHub Pages
  web URL. Button label dynamically reads `Docs Hub (Offline)` vs `Docs (Web
  Fallback)` based on `envManagerOnline` prop.
- **`src/App.tsx` â€” FALLBACK_PROJECTS + Error Banners + Offline Wiring** â€”
  Added `FALLBACK_PROJECTS` constant (all 5 canonical workspace projects)
  displayed when `health` is null. Added `refreshError` state surfaced as a
  dismissible amber banner. Added global red offline banner with `Start All
  Services` button when all 3 sidecars are down. All previously silent `catch`
  blocks now call `setRefreshError` with actionable messages.
  `handleStartEcosystem` navigates to the pipeline tab and triggers the clean
  install. All new `onStartEnvManager`, `envManagerOnline`, and `isOffline`
  props wired throughout.

### v2.3.0 â€” Dashboard Service Control Plane Restoration

Also: (GUI Remediation Phase A3)

- **`src/components/ServiceTiles.tsx` â€” New Component** â€” Tripartite sidecar
  service control plane rendered as three cards in a 3-column CSS grid at the
  top of the Dashboard. Each card shows: service name, ONLINE/OFFLINE badge
  (border turns red when offline), port number, base URL, description, and a
  context-appropriate quick-action button (disabled when offline). An additional
  `Start Service` primary button appears only when the sidecar is offline and
  routes to `handleStartEcosystem`. Cards cover Env Manager (:8000), Dataset
  Compiler (:8100), and Training Suite (:8200). Base URL constants (`ENV_BASE`,
  `DATASETS_BASE`, `TRAINING_BASE`) imported directly from `client.ts`.
- **`src/App.tsx` â€” ServiceTiles Integration** â€” `ServiceTiles` inserted as
  the first element inside the dashboard tab fragment, above the
  `HardwareCard`/`PipelinePanel` grid. Wires `meshStatus`, `setCurrentTab` as
  `onNavigate`, `handleRunPipeline` as `onRunAudit`, and `handleStartEcosystem`
  as `onStartServices`.

### v2.5.0 â€” Autonomous On-Demand Service Dispatch

Also: Non-Destructive Card Controls.

- **`src/api/client.ts` â€” Daemon Lifecycle Endpoints** â€” Added
  `startService(serviceId)`, `stopService(serviceId)`, and `startAllServices()`
  connecting directly to Environment Manager daemon process endpoints on port
  8000.
- **`src/components/ServiceTiles.tsx` â€” Independent Start Service Buttons**
  â€” Replaced generic clean install redirection with dedicated
  `onStartService(serviceId)` actions. Button displays live `Starting
  Service...` state and prevents accidental multi-triggering while daemons bind
  to their ports.
- **`src/App.tsx` â€” Non-Destructive Service Dispatch** â€” Replaced
  `handleStartEcosystem` with `handleStartService` and `handleStartAllServices`.
  Clicking `Start Service` on any offline card now cleanly spawns that specific
  process in the background without modifying or wiping existing project virtual
  environments or running the clean install pipeline.

### v2.6.0 â€” Automated Sidecar Startup on Launch & Real-Time Mesh Telemetry

- **`src/App.tsx` â€” Automated Startup Routine on Launch** â€” Added
  `autoStartOffline` startup effect on initial GUI mount. Automatically probes
  the tripartite mesh and triggers background daemon launch for any offline
  sidecar without manual intervention.
- **`src/App.tsx` â€” Decoupled Fast Mesh Polling & Continuous Heartbeat** â€”
  Extracted `refreshMeshStatus()` to immediately update UI service tiles (<90ms)
  independently of slow full-ecosystem audits (~9s). Added a 4-second reactive
  background polling loop keeping sidecar status badges continuously
  synchronized.
- **`src/api/client.ts` â€” GET-Based Health Fallback** â€” Standardized
  `probeSidecarPort()` to use standard `GET` requests with `res.ok` validation,
  ensuring universal compatibility across FastAPI routers.

### v2.7.0 â€” Dataset Compiler Card 2x2 Action Button Hierarchy

Also: Color Synchronization.

- **`src/components/CompilerPanel.tsx` â€” 2x2 Button Grid Harmonization** â€”
  Synchronized Dataset Card action button styling and visual hierarchy with the
  Model Card toolbar (`TrainingPanel.tsx`):
  - **Top-Left (`Update Metadata`)**: Upgraded to `btn btn-primary` (Cyan-Blue
    solid gradient, matching `Local Training`).
  - **Top-Right (`Audit Notebooks`)**: Upgraded to `btn btn-cloud` (Purple solid
    gradient, matching `Cloud Training`).
  - **Bottom-Left (`Download`)**: Standardized to `btn btn-vault-pull` (Dark
    vault outline button with download icon).
  - **Bottom-Right (`Upload`)**: Corrected to `btn btn-vault-push` (Dark vault
    outline button with upload icon, replacing erroneous `btn-vault-pull`).
- **Ecosystem UI Consistency** â€” Enforced 100% visual parity across all card
  components: top row reserved for solid primary/cloud trigger buttons and
  bottom row for dark vault operations.

### v2.8.0 â€” Full-Mesh Autonomous Cold Boot & Dev Middleware Service Dispatch

- **`vite.config.ts` â€” Vite Dev Middleware Service Launcher** â€” Added
  `/api/dev/services/start-all` and `/api/dev/services/start` middleware to the
  Vite dev server. When all services (or Port 8000) are offline during
  development, Vite's Node.js engine automatically detects virtual environment
  Python paths, spawns `uvicorn` daemons with `detached: true` and windowless
  execution, probes readiness via non-blocking TCP socket verification, and
  cascades orchestration across all three tripartite sidecars.
- **`src-tauri/src/commands.rs` â€” Tauri Sidecar Virtualenv Resolution** â€”
  Updated `spawn_sidecar` to resolve `.venv/Scripts/pythonw.exe` inside
  `lemgendary-env-manager`, bind the process working directory directly to
  `../lemgendary-env-manager`, and enforce Windows `CREATE_NO_WINDOW`
  (0x08000000) flags.
- **`src/api/client.ts` â€” Transparent Dev Endpoints & Seamless Fallback** â€”
  Added `startDevService` and `startDevAllServices`. `startService` and
  `startAllServices` automatically fall back to the Vite dev endpoints whenever
  Port 8000 is down.
- **`src/App.tsx` â€” Direct One-Click Cold Boot** â€” `handleStartAllServices`
  now starts the complete tripartite mesh directly from cold offline state
  without displaying terminal execution warning banners or requiring manual
  shell commands. Individual `handleStartService` calls for Environment Manager
  cleanly boot the orchestrator.

### v2.9.0 â€” Universal Cross-Platform Windowless Daemon Dispatch

- **Zero Terminal / Shell Window Spawning** â€” Eliminated all invocation of
  Windows Command Prompt (`cmd.exe`) and PowerShell (`powershell.exe`). Daemons
  are executed directly via windowless binary dispatch (`pythonw.exe` with
  `CREATE_NO_WINDOW` (0x08000000) on Windows, and `.venv/bin/python` with
  detached sessions on POSIX/Linux/macOS/mobile).
- **Independent Single Service Controls** â€” Each "Start Service" button on the
  ecosystem cards targets and launches strictly its corresponding single service
  without starting unwanted sidecars or re-running global setup pipelines.
- **Unified Tauri Native & Dev Bridge** â€” Integrated `spawn_service` and
  `spawn_all_services` directly into `src/api/client.ts` with standard
  `Stdio::null()` redirection and resilient directory discovery across desktop
  environments.
- **Clean Error Handling & Telemetry** â€” Removed shell-specific remediation
  copy buttons from error banners, providing unified cross-platform diagnostics
  across Windows, Linux, macOS, Unix, and mobile architectures.

### v3.0.0 â€” Modern Telemetry Progress Architecture & Stream Governance

- **Accessible Radix UI Progress Engine** â€” Integrated
  `@radix-ui/react-progress` installed and managed via `lemgendary-env-manager`,
  providing 100% WAI-ARIA accessible (`role="progressbar"`), zero-runtime
  overhead progress bars with hardware-accelerated CSS animations.
- **Two-Line Progress Architecture** â€” Enforced universal two-line progress
  tracking across all components:
  - **Line 1 (Unconstrained Operational Metrics)**: Operation title, target
    name, percentage, transfer size / epoch count, transfer rate, and ETA
    cleanly spaced without text clipping or truncation.
  - **Line 2 (Visual Progress Bar Only)**: Full-width glowing gradient progress
    bar with cyber-cyan / emerald theme and dynamic pulse indicators.
- **Clean Telemetry Output & Zero-Clutter Stream De-duplication** â€”
  Consecutive progress tick updates for active operations are rolled up
  in-place, preventing terminal scrolling flood while preserving discrete step
  start, milestone, artifact generation, and completion logs.
- **Multi-Subsystem Stream Isolation** â€” Strictly segregated Dataset Compiler
  (`[Compiler]`), Local GPU Training (`[Local]`), and Remote Cloud Training
  (`[Cloud]`) streams across dedicated panels.
- **Zero Warnings Root Cause Enforcement** â€” Resolved PyTorch non-writable
  tensor warning in `forex_dataset.py` by implementing `_safe_from_numpy(arr)`
  with buffer writeability checks, strictly prohibiting warning suppression or
  silencing.

### v3.1.0 â€” Centralized Mesh Service Configuration, Telemetry Roll-Up

Also: Progress Stream Governance.

- **Dynamic Mesh Configuration (`src/api/config.ts`)** â€” Centralized all
  tripartite sidecar endpoints into a typed single source of truth
  (`MESH_SERVICES`). Supports custom environment variables
  (`VITE_ENV_MANAGER_URL`, `VITE_DATASET_COMPILER_URL`,
  `VITE_TRAINING_SUITE_URL`) and automatic HTTP/HTTPS to WS/WSS protocol
  translation via `toWebSocketUrl()`.
- **Elimination of Hardcoded Ports & Localhost Presumptions** â€” Removed
  hardcoded port numbers (`8000`, `8100`, `8200`) and URLs across
  `src/api/client.ts`, `src/App.tsx`, `StatusBar.tsx`, and `ServiceTiles.tsx`.
  Services can now reside on custom local ports, intranet hostnames, container
  networks, or remote cloud HTTPS/WSS URLs without frontend code changes.
- **Protocol-Agnostic Origin Routing** â€” Shifted telemetry stream
  classification (`isLocalTrainingEvent`, `isCompilerEvent`) to rely purely on
  connection identity (`ev.origin`) rather than brittle port number or regex
  guessing, preventing stream cross-contamination regardless of network
  deployment topology.
- **Single-Line In-Place Telemetry Roll-Up (`rollupTelemetryEvents`)** â€”
  Consecutive training batch progress lines (`[BATCH ...]`) and transient
  transfer ticks (`\r`) now update strictly in a single in-place line at the
  terminal cursor instead of flooding dozens of scroll lines, while preserving
  all discrete operational milestones, intra-epoch checkpoint saves, errors, and
  warnings in terminal history.
- **Progress Tracker Metric & Badge Deduplication (`progressParser.ts`,
  `TelemetryProgressTracker.tsx`)** â€” Fixed duplicate percentage badge
  rendering where candidate percentages were mistakenly parsed as dataset
  targets. Prevented rate (`MB/s`) and ETA metric duplication when stats are
  already present in bracket descriptors.
- **Documentation Synchronization** â€” Fully updated and synchronized
  `MANUAL_AI_STUDIO_GUI.md` / `ai-studio-manual.html` and
  `PAPER_AI_STUDIO_GUI.md` / `ai-studio-whitepaper.html` with 36/36 automated
  validation gates passed.

### v3.2.0 â€” Real-Time Validation Batch Telemetry, Emerald Progress State

Also: Stream Sync.

- **`src/utils/progressParser.ts` â€” Validation Batch Progression Parsing** â€”
  Extended `BATCH_RATIO_REGEX` to match `/(?:VAL\s+)?BATCH\s+(\d+)\/(\d+)/i`.
  Detects validation passes from `[VAL BATCH ...]` or `ValLoss` metrics, assigns
  operation `VALIDATION`, targets `Val Batch X/Y`, and extracts iteration
  throughput rate (`it/s`) and projected ETA.
- **`src/components/common/TelemetryProgressTracker.tsx` â€” Dynamic Emerald
  Validation Theme** â€” Added dedicated emerald accent styling
  (`var(--accent-emerald, #00ff88)`) and high-contrast green-to-cyan gradient
  for the `VALIDATION` operation, giving the operator instant visual
  confirmation when an epoch transitions from the purple training bar to
  evaluation.
- **`src/api/client.ts` â€” In-Place Validation Stream Roll-Up** â€” Extended
  `isProgressLine` batch progression detection to recognize `[VAL BATCH ...]`,
  rolling up consecutive validation progress ticks in-place without terminal
  scroll churn.
- **`src/components/common/**tests**/TelemetryProgressTracker.test.tsx` â€” Test
  Coverage** â€” Added comprehensive test cases verifying validation batch ratio
  extraction, percentage calculation, operation classification, and rendered
  ARIA progress bar components. All 19 tests passing with 0 errors.

### v3.3.0 â€” Progress Tracker Real-Time Synchronization

Also: Kaggle Extraction Pipeline Support.

- **`src/components/LogPanel.tsx` &
  `src/components/training/TelemetryConsole.tsx` â€” Progress Bar Lag & Stale
  Fallback Elimination** â€” Removed the sub-100% conditional filter
  (`percentage < 100`) from the active progress event picker. The progress
  tracker now immediately returns the most recent parsed progress event in the
  event buffer, preventing the bar from skipping 100% completion ticks and
  falling back to older sub-100% states.
- **`src/utils/progressParser.ts` â€” Kaggle Server-Side Extraction Parsing**
  â€” Extended operation and keyword detection to support `KAGGLE EXTRACTION`
  and `EXTRACTION:`. Properly assigns `source: "compiler"`, operation `KAGGLE
  EXTRACTION`, extracts target manifold names, numeric extraction stats, and
  percentage completion.
- **`src/api/client.ts` â€” Stage Progress Detection** â€” Extended
  `isProgressLine` to recognize `KAGGLE EXTRACTION` and `EXTRACTION:` lines as
  live progress events for roll-up and tracking.
- **Unit Test Coverage** â€” Added unit tests verifying Kaggle extraction
  progress parsing and 100% completion handling with 21/21 passing tests.

### v3.4.0 â€” Real-Time Requirements Installation Progress Bar

Also: Pipeline Telemetry.

- **`src/utils/progressParser.ts` â€” Package & Requirement Progression
  Parsing** â€” Added `REQ_RATIO_REGEX` (`/(\d+)\/(\d+)\s+requirements/i`) and
  `SIZE_RATIO_REGEX`
  (`/(\d+(?:\.\d+)?)\s*([KMGT]?B)?\s*\/\s*(\d+(?:\.\d+)?)\s*([KMGT]?B)?/i`).
  Detects requirement installation (`INSTALLING:`, `PACKAGE INSTALLATION`,
  `requirements for`) and wheel downloads (`DOWNLOADING:`), accurately
  calculating percentage, current package target, download throughput, and ETA.
- **`src/components/common/TelemetryProgressTracker.tsx` â€” Amber Pipeline
  Progress Theme** â€” Added dedicated high-contrast amber accent
  (`var(--accent-amber, #ffd166)`) and glowing gold-to-cyan gradient
  (`linear-gradient(90deg, #f59e0b 0%, #ffd166 60%, #00f0ff 100%)`) for pipeline
  operations, providing immediate visual feedback and indeterminate in-flight
  progress when installations begin.
- **`src/components/PipelineStepCards.tsx` â€” Active Step Card Progress
  Indicator** â€” Added responsive visual progress bar to running pipeline step
  cards during active execution.
- **`src/api/client.ts` â€” Package Installation Telemetry Stream Roll-Up** â€”
  Updated `isProgressLine` to recognize live requirement ticks (`INSTALLING:`,
  `DOWNLOADING:`, `RESOLVING:`, `Collecting`, `Requirement already satisfied:`),
  ensuring real-time in-place progress roll-up without terminal clutter.
- **Unit Test Coverage** â€” Added unit tests verifying requirement installation
  parsing, wheel download transfer metrics, and indeterminate in-flight progress
  rendering.

### v3.5.0 â€” Ultralytics / TQDM Progress Stream Parsing

Also: Dynamic ETA Extraction.

- **`src/utils/progressParser.ts` â€” TQDM / Ultralytics `<remaining` ETA Syntax
  Parser** â€” Extended ETA regex matching to support standard tqdm and
  Ultralytics console telemetry formats (`elapsed<remaining`, e.g.,
  `00:15<01:29:22` or `01:22<02:45`). Accurately extracts the remaining duration
  (`01:29:22`) directly into the progress tracker state as ETA.
- **`src/utils/progressParser.ts` â€” Timestamp Prefix Stripping & Clean
  Operation Extraction** â€” Added stripping for leading log timestamp prefixes
  (such as `11:11:36 PM` or ISO formats) and guarded candidate operation strings
  against pure numeric or clock-like tokens (`!/^\d+$/` and `!/^\d+:\d+/`).
  Ensures YOLO and vision training streams cleanly resolve to operation
  `TRAINING` rather than time tokens.
- **Unit Test Coverage (`TelemetryProgressTracker.test.tsx`)** â€” Added unit
  tests verifying Ultralytics YOLO progress parsing with epoch ratios,
  percentage calculation, ETA extraction from `<remaining` strings, and ARIA
  progress bar rendering. All 14 test suites passing cleanly.

### v3.6.0 â€” Bidirectional Ecosystem Sidecar Lifecycle Controls

Also: Service Termination.

- **`src/components/ServiceTiles.tsx` â€” Stop Service Control Action Buttons**
  â€” Added bidirectional daemon management to ecosystem sidecar cards. When a
  service is active (`ONLINE`), cards now display a high-contrast danger action
  button (`btn btn-danger`, "Stop Service" / "Stopping Service..."), enabling
  operators to cleanly terminate sidecars directly from the dashboard without
  shell interaction or terminal commands.
- **`src/App.tsx` â€” Non-Blocking Stop Handler & Mesh Re-Verification** â€”
  Integrated `handleStopService`, executing `stopService(serviceId)` via `POST
  /api/services/{service_id}/stop` and polling the mesh status loop to confirm
  clean offline state before updating UI tiles.
- **`src/api/client.ts` â€” Full Client Support** â€” Bound `stopService`
  cleanly with error handling, status reporting, and typed parameters.

### v3.7.0 — Training Panel State Collision Isolation & Fleet Job Filtering

- **`src/components/TrainingPanel.tsx` — Local Training State Isolation** —
  Resolved state collision where clicking **"Push Model"**, **"Pull Model"**, or
  **"Push Fleet to Kaggle"** clobbered the active `localJob` in Zustand
  (`useStudioStore`). Preserved `localJob` exclusively for active local PyTorch
  training sessions, preventing remote/background tasks from hijacking model
  card indicators, "Stop Training" buttons, or the local telemetry stream.
- **`src/components/TrainingPanel.tsx` — Active Training Job Filtering** —
  Hardened the startup running-job query to filter specifically for `j.job_type
  === "train"`, ensuring that concurrent background tasks (such as Kaggle
  pushes, pulls, or exports) registered in the persistent database do not
  falsely trigger local training UI state on panel load.

### [v3.9.0]

- **Probe Timeout Expansion**: Increased the sidecar reachability probe timeout
  in `src/api/serviceLifecycle.ts` from 2000 ms to 5000 ms, avoiding false
  offline flapping during heavy GPU training or validation passes.
- **Native Spawn Port Guard**: Added listening PID detection in
  `src-tauri/src/commands.rs` to ensure the desktop application does not spawn
  duplicate processes if a sidecar is already active.

### v3.8.0 — Dev Store Window Export for Automation and Screen Capture

- **`src/main.tsx` — Window Store Export** — Expose `useStudioStore` on
  `window.__studioStore` in DEV mode to allow automated UI driving, synthetic
  state injection, and screen capture workflows without affecting production
  builds.
