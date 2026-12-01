# Course platform — M01 and M02

*RxJS — Do not fear the Algebra · with the help of GPT-6.2 Astra*

## Architecture

The existing Markdown course is the single source of truth. VitePress runs at the repository root; Vite is included through VitePress and provides the development/build infrastructure. No separate Vite project, server, database or duplicated content is needed.

| Component | Responsibility |
|---|---|
| Markdown in docs/ and reference/ | Course chapters and annexes |
| index.md | Landing page |
| .vitepress/config.mjs | Navigation, local search, base path and math/Mermaid integration |
| .vitepress/theme/ | Default VitePress theme with RxJS-inspired colors |
| public/algebra-watch.svg | Original vector adaptation of the Algebra Watch motif |
| scripts/ | Local document link and generated page checks |
| .github/workflows/course-pages.yml | Build checks on main/PRs; opt-in Pages publication from main |

Dependencies are pinned at the direct-dependency level: VitePress 1.6.4, Mermaid 11.17.2, vitepress-plugin-mermaid 2.0.17, markdown-it-mathjax3 4.3.2, RxJS 7.8.2. Vite is a dependency of VitePress. Node.js 22 or newer is required. Generate and commit package-lock.json at the first successful dependency installation so future CI uses npm ci; until then the workflow uses npm install. Do not commit node_modules or generated VitePress output.

## Local development

From the repository root:

```bash
npm install
npm run docs:dev
```

Open the URL printed by VitePress (the default base path is /rxjs-do-not-fear-the-algebra/). When dependency installation has produced package-lock.json, commit it for reproducible CI.

```bash
npm run docs:check
npm run docs:build
npm run docs:preview
```

The build runs the link-target check, VitePress compilation with its normal dead-link validation, and a smoke test for generated course pages. Preview the landing page, all three chapter groups, local search, a Mermaid diagram, an equation and mobile/dark layouts. Static smoke checks do not substitute for interactive browser testing.

## GitHub Pages — deferred until course validation

During Course Validation, ordinary pushes and pull requests build and verify the website but do not deploy it. Keep Pages disabled until we choose to launch. Once the course is ready for publication, follow this one-time setup:

1. In [repository Settings → Pages](https://github.com/hansschenker/rxjs-do-not-fear-the-algebra/settings/pages), select **GitHub Actions** under Build and deployment → Source.
2. Open [Actions](https://github.com/hansschenker/rxjs-do-not-fear-the-algebra/actions/workflows/course-pages.yml) and run **Course platform — build and deploy** on main and select the `publish` input. Leave it unchecked for build-only validation.
3. Confirm both the build and deployment jobs succeed. The intended published address is [https://hansschenker.github.io/rxjs-do-not-fear-the-algebra/](https://hansschenker.github.io/rxjs-do-not-fear-the-algebra/).

The build job runs independently of Pages settings and validates pull requests. Only an explicitly opted-in manual workflow run on main publishes; ordinary main pushes and pull requests never deploy. No personal access token or additional secret is needed after Pages is configured. The deployment environment may require maintainer approval if repository rules specify it. A successful build alone is not confirmation of publication.

For a different hosting path, set VITEPRESS_BASE to the required leading/trailing-slash path, then build and deploy to that host. The default targets the GitHub Pages project URL; netxpert.ch hosting is not changed by this setup.

## Chapter 1 — interactive clock laboratory (Course Validation V01)

Chapter 1 now opens with two interactive clocks. Both use one reusable Vue presentation component (VitePress's presentation layer), pure clock arithmetic in `components/clock-algebra.mjs`, and an explicitly subscribed RxJS rhythm in the Dataflow Clock. The rhythm starts only when requested and stops on pause, mode change or component disposal. No additional package dependencies are required.

```bash
npm run test:clocks
```

The tests check both finite clock algebras exhaustively, verify the five named positions and their orientation, and verify the rhythm transition. They run as part of the production build. Browser interaction and accessibility review remain separate validation activities. GitHub's Markdown rendering does not run these components; use the local VitePress course to interact with them.

## Mathematics and diagrams

Use dollar-delimited inline math and double-dollar display blocks. For example:

$$
(g \circ f)(x) = g(f(x))
$$

Use Mermaid fences for structural diagrams, and aligned trace tables for exact event times. VitePress's math option and Mermaid plugin are enabled. Existing code examples remain illustrative until executable verification is added.

## Milestones

| Milestone | Scope |
|---|---|
| M01 | Course platform configuration, landing page, theme, navigation, search, mathematics, Mermaid |
| M02 | Build workflow, content and output checks, GitHub Pages deployment workflow |
| M03 | Interactive Algebra Watch, marble and dataflow laboratories |
| M04 | Executable TypeScript / RxJS tests |
| M05 | Exercises, quizzes, local progress, interactive capstone |

M01 and M02 configuration are committed as the initial platform foundation. Build success and public deployment are verified separately through Actions; M03–M05 are deliberately not implemented here.

## Documentation

- [VitePress](https://vitepress.dev/)
- [VitePress deployment](https://vitepress.dev/guide/deploy)
- [VitePress Markdown extensions](https://vitepress.dev/guide/markdown)
- [Mermaid integration](https://github.com/emersonbottero/vitepress-plugin-mermaid)
- [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

Return to [master syllabus](SYLLABUS.md).
