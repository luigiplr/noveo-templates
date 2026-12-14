# Noveo Templates

A collection of polished, editable Next.js templates for [Noveo](https://noveo.dev). Each folder
in `packages/` is an independently published Noveo package containing exactly one template.
Every template has its own identity, copy, gallery image, light and dark themes, and responsive
layout. They all use Noveo's warm starter dependencies, so new projects open without an install.

## Templates

| Package | Template | Live preview |
| --- | --- | --- |
| [noveo-devcanvas](packages/noveo-devcanvas) | AI developer-tool marketing with product demos and workflow tabs | [Open](https://luigiplr.github.io/noveo-templates/) |
| [noveo-agentflow](packages/noveo-agentflow) | AI operations agent with automation playbooks and pricing | [Open](https://luigiplr.github.io/noveo-templates/agent/) |
| [noveo-swarmkit](packages/noveo-swarmkit) | Agent SDK docs with code tabs, traces and usage metrics | [Open](https://luigiplr.github.io/noveo-templates/devtool/) |
| [noveo-tempo](packages/noveo-tempo) | Scheduling app marketing with an interactive phone preview | [Open](https://luigiplr.github.io/noveo-templates/mobile/) |
| [noveo-vantage](packages/noveo-vantage) | Business reporting with dashboards and workflow steps | [Open](https://luigiplr.github.io/noveo-templates/saas/) |
| [noveo-northstar](packages/noveo-northstar) | Bold startup launch marketing with four pricing plans | [Open](https://luigiplr.github.io/noveo-templates/startup/) |
| [noveo-morgan-lee](packages/noveo-morgan-lee) | Personal portfolio with projects, experience and writing | [Open](https://luigiplr.github.io/noveo-templates/portfolio/) |
| [noveo-release-notes](packages/noveo-release-notes) | Filterable product releases with code samples | [Open](https://luigiplr.github.io/noveo-templates/changelog/) |
| [noveo-form-function](packages/noveo-form-function) | Editorial blog with search and seven long-form articles | [Open](https://luigiplr.github.io/noveo-templates/blog/) |

## Use a template

Open a package above for its live preview and install link. The npm install format is:

```text
https://noveo.dev/app?install=npm:<package-name>
```

Nothing installs until you confirm in Noveo.

## Run locally

Each package's Next.js app lives in `templates/<slug>/` inside that package:

```sh
cd packages/noveo-devcanvas/templates/devcanvas
pnpm install
pnpm dev
```

## Add another template

Create a new folder under `packages/` with its own `package.json`, `README.md`, `LICENSE` and a
single `templates/<slug>/` app. Keep dependencies aligned with Noveo's warm starter. Add the
package to the table above and run the checks:

```sh
npm test
node scripts/build-previews.mjs
```

## Publish

The repository is an npm workspace. Each package is versioned and published independently:

```sh
npm publish --workspaces --access public
```

GitHub Pages builds every template and deploys each preview on pushes to `main`.

## License

MIT. See [LICENSE](LICENSE). Each published package includes the same license.
