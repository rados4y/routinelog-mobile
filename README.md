# RoutineLog

Android routine journal with daily routines, one-off tasks, notes, statistics,
a home-screen widget and optional two-way Notion synchronization.

**Current runtime: Android build with home-screen widget; core screens remain Expo Go compatible.**

[**Open RoutineLog Reference**](https://routinelog-reference.rados4y.chatgpt.site)
— the single interactive documentation page: named screens, sections/components,
use cases, widget simulations, technical architecture and change requests.
The same page is available offline under **Settings → RoutineLog Reference**.
The published site may describe an approved preview ahead of `main`.
App captures and illustrative cases are labelled separately.

Reference sources live in `src/features/changeRequests/` (catalog, reference cases,
technical notes and web UI). `npm run guide:build` generates `docs/index.html` and
the identical bundled page. Do not edit generated outputs. Previous PDF, PowerPoint,
Markdown product specs and standalone galleries are retired; their revisions remain
in Git history. `docs/change-requests/` redirects old links to the reference.

For contributors: `npm ci`, `npm start` (Expo Go), `npm run check`.
Android/widget changes also require the native-generation, export/bundle and browser
checks listed under **Technical** in the reference. GitHub Actions enforces these
before deployment. The widget/launcher overlay requires the existing Android APK;
compatible JS changes use EAS Update. Secrets never belong in Git (`EXPO_TOKEN` is
configured in GitHub Actions). Build profiles, channels, runtime rules, data model,
Notion and future backend integration are documented in the reference's Technical tab.

Agents must follow [AGENTS.md](AGENTS.md) and the
[UI approval policy](docs/ui-review/README.md). Every UI change updates the single
reference's named mockups/cases and needs explicit approval before implementation,
unless the user explicitly waives it for that task. Decisions and verification are
recorded in `docs/ui-review/registry.json`; historical approved artifacts stay in Git.
Users request changes from their phone; Codex handles Git, checks, CI and deployment.
