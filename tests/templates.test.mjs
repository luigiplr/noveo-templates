import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const rootPkg = read("package.json");
const packageNames = ["noveo-devcanvas", "noveo-agentflow", "noveo-swarmkit", "noveo-tempo", "noveo-vantage", "noveo-northstar", "noveo-morgan-lee", "noveo-release-notes", "noveo-form-function"];
const warmVersions = {
  "@fontsource-variable/bricolage-grotesque": "5.3.0",
  "@fontsource-variable/fraunces": "5.3.0",
  "@fontsource-variable/geist": "5.3.0",
  "@fontsource-variable/geist-mono": "5.3.0",
  "@fontsource-variable/inter-tight": "5.3.0",
  "@fontsource/instrument-serif": "5.3.0",
  "lucide-react": "1.83.0",
  next: "16.4.6",
  react: "19.2.9",
  "react-dom": "19.2.9",
  "@tailwindcss/postcss": "4.3.5",
  postcss: "8.5.6",
  tailwindcss: "4.3.5",
};
const packages = packageNames.map((name) => {
  const pkg = read(`packages/${name}/package.json`);
  const templateDirs = readdirSync(new URL(`packages/${name}/templates/`, root), { withFileTypes: true }).filter((entry) => entry.isDirectory());
  assert.equal(templateDirs.length, 1, `${name} must contain exactly one template`);
  const slug = templateDirs[0].name;
  return { name, pkg, slug, folder: `packages/${name}/templates/${slug}` };
});

test("the root is a private workspace, not a duplicate Noveo package", () => {
  assert.equal(rootPkg.private, true);
  assert.deepEqual(rootPkg.workspaces, ["packages/*"]);
  assert.ok(!rootPkg.keywords.includes("noveo-package"));
  assert.ok(!rootPkg.engines.noveo);
  assert.ok(!rootPkg.noveo);
  assert.deepEqual(readdirSync(new URL("packages/", root), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort(), [...packageNames].sort());
});

test("each package is independently installable and has one template", () => {
  for (const { name, pkg, folder } of packages) {
    assert.equal(pkg.name, name);
    assert.ok(pkg.keywords.includes("noveo-package"));
    assert.equal(pkg.engines.noveo, "^1.0.0");
    assert.ok(pkg.repository.directory.endsWith(name));
    assert.deepEqual(pkg.noveo.templates, ["templates/*"]);
    assert.deepEqual(pkg.noveo.extensions, []);
    assert.deepEqual(pkg.noveo.skills, []);
    assert.deepEqual(pkg.noveo.prompts, []);
    assert.deepEqual(pkg.noveo.themes, []);
    assert.equal(pkg.noveo.image, `${folder.split("/templates/")[1]}/preview.jpg`.replace(/^/, "templates/"));
    for (const file of ["README.md", "LICENSE", ".npmignore"]) {
      assert.ok(existsSync(new URL(`packages/${name}/${file}`, root)), `${name}/${file} is missing`);
    }
    for (const file of ["template.json", "preview.jpg"]) {
      assert.ok(existsSync(new URL(`${folder}/${file}`, root)), `${folder}/${file} is missing`);
    }
  }
});

test("every template is complete, instant and uses exact warm versions", () => {
  for (const { name, slug, folder } of packages) {
    const meta = read(`${folder}/template.json`);
    assert.equal(meta.kind, "next");
    assert.equal(meta.image, "preview.jpg");
    assert.ok(meta.name.length > 2 && meta.description.length >= 40);
    const appPkg = read(`${folder}/package.json`);
    assert.equal(appPkg.private, true);
    assert.ok(!appPkg.engines?.noveo, "the app itself must not become another catalog entry");
    const dependencies = { ...appPkg.dependencies, ...appPkg.devDependencies };
    for (const [dependency, version] of Object.entries(dependencies)) assert.equal(warmVersions[dependency], version, `${name}: ${dependency}`);
    for (const file of ["app/layout.jsx", "app/page.jsx", "app/globals.css", "DESIGN.md", ".npmignore"]) {
      assert.ok(existsSync(new URL(`${folder}/${file}`, root)), `${folder}/${file} is missing`);
    }
    assert.ok(!existsSync(new URL(`${folder}/next.config.mjs`, root)), `${slug}: Noveo supplies its own Next config`);
  }
});

test("the blog includes data and statically generated article routes", () => {
  const blog = packages.find((item) => item.slug === "blog");
  assert.ok(existsSync(new URL(`${blog.folder}/app/posts.js`, root)));
  assert.ok(existsSync(new URL(`${blog.folder}/app/posts/[slug]/page.jsx`, root)));
  const posts = readFileSync(new URL(`${blog.folder}/app/posts.js`, root), "utf8");
  assert.ok((posts.match(/slug: "/g) || []).length >= 6);
});

test("source packages have no build output or remote image dependency", () => {
  const walk = (url) => readdirSync(url, { withFileTypes: true }).flatMap((entry) => {
    if (["node_modules", ".next", "out"].includes(entry.name)) return [];
    const child = new URL(`${entry.name}${entry.isDirectory() ? "/" : ""}`, url);
    return entry.isDirectory() ? walk(child) : [child.pathname];
  });
  const files = walk(new URL("packages/", root));
  assert.ok(!files.some((file) => /node_modules|\.next\/|\/out\/|package-lock|pnpm-lock|next\.config/.test(file)));
  const source = files.filter((file) => /\.(jsx|css)$/.test(file)).map((file) => readFileSync(file, "utf8")).join("\n");
  assert.doesNotMatch(source, /(?:src|url)=["'(]https?:\/\//);
});
