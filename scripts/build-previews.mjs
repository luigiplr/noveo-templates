// Build every independently published template as a static Next.js export for GitHub Pages.
// DevCanvas keeps the repository root; the others live at /noveo-templates/<slug>/.
import { readdirSync, renameSync, rmSync, writeFileSync, unlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";

const root = new URL("../", import.meta.url);
const requested = new Set(process.argv.slice(2));
const templates = readdirSync(new URL("packages/", root), { withFileTypes: true }).flatMap((entry) => {
  if (!entry.isDirectory()) return [];
  const packageRoot = new URL(`packages/${entry.name}/`, root);
  return readdirSync(new URL("templates/", packageRoot), { withFileTypes: true })
    .filter((template) => template.isDirectory())
    .map((template) => ({
      slug: template.name,
      packageName: entry.name,
      directory: new URL(`templates/${template.name}/`, packageRoot),
    }));
}).filter(({ slug, packageName }) => requested.size === 0 || requested.has(slug) || requested.has(packageName))
  .sort((a, b) => a.slug === "devcanvas" ? -1 : b.slug === "devcanvas" ? 1 : a.slug.localeCompare(b.slug));
const distribution = new URL("preview-dist/", root);
if (requested.size === 0) rmSync(distribution, { recursive: true, force: true });

for (const { slug, packageName, directory } of templates) {
  const basePath = slug === "devcanvas" ? "/noveo-templates" : `/noveo-templates/${slug}`;
  console.log(`\nBuilding ${packageName} at ${basePath}`);
  writeFileSync(new URL("next.config.mjs", directory), `export default { output: "export", trailingSlash: true, basePath: ${JSON.stringify(basePath)}, assetPrefix: ${JSON.stringify(basePath)} };\n`);
  try {
    run("pnpm", ["install", "--ignore-scripts"], directory);
    run("pnpm", ["run", "build"], directory);
    const destination = slug === "devcanvas" ? distribution : new URL(`${slug}/`, distribution);
    rmSync(destination, { recursive: true, force: true });
    renameSync(new URL("out/", directory), destination);
  } finally {
    unlinkSync(new URL("next.config.mjs", directory));
    rmSync(new URL("package-lock.json", directory), { force: true });
    rmSync(new URL("pnpm-lock.yaml", directory), { force: true });
  }
}

console.log(`\nBuilt ${templates.length} templates in preview-dist/`);

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } });
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} failed in ${cwd.pathname}`);
}
