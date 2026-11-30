import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, resolve, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../skills/", import.meta.url));
const entries = await readdir(root, { withFileTypes: true });
const names = new Set();
for (const entry of entries) {
  if (!entry.isDirectory()) continue;
  const skillRoot = resolve(root, entry.name);
  const path = resolve(skillRoot, "SKILL.md");
  const body = await readFile(path, "utf8");
  const frontmatter = body.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(frontmatter, entry.name + ": missing frontmatter");
  const name = frontmatter[1].match(/^name: (.+)$/m)?.[1].trim();
  assert.equal(name, entry.name);
  assert.match(name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(name.length <= 64 && !names.has(name));
  names.add(name);
  const description = frontmatter[1].match(/^description: (.+)$/m)?.[1].trim();
  assert.ok(description && description.length <= 1024, entry.name + ": invalid description");
  for (const match of body.matchAll(/\]\(([^)]+)\)/g)) {
    const link = match[1];
    if (/^(https?:|#)/.test(link)) continue;
    const target = resolve(dirname(path), link.split("#")[0]);
    const rel = relative(skillRoot, target);
    assert.ok(rel !== ".." && !rel.startsWith(".." + sep), "Reference escapes Skill: " + link);
    assert.ok((await stat(target)).isFile(), "Missing attachment: " + link);
  }
}
assert.ok(names.size > 0);
console.log("Validated " + names.size + " Skill entry points and local references (not behavioral evaluation).");
