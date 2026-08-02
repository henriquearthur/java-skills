#!/usr/bin/env node

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS_DIR = join(ROOT, "skills");
const README_PATH = join(ROOT, "README.md");

const KNOWN_FRONTMATTER_KEYS = new Set([
  "name",
  "description",
  "disable-model-invocation",
  "allowed-tools",
  "license",
  "metadata",
]);
const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_DESCRIPTION = 1024;
const errors = [];
const warnings = [];

const error = (file, message) => errors.push(`${file}: ${message}`);
const warn = (file, message) => warnings.push(`${file}: ${message}`);

function parseFrontmatter(source) {
  const lines = source.split(/\r?\n/);
  if (lines[0]?.trim() !== "---") return null;

  const close = lines.indexOf("---", 1);
  if (close === -1) return null;

  const frontmatter = {};
  let multilineKey;
  for (const line of lines.slice(1, close)) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;

    if (multilineKey && /^\s+/.test(line)) {
      frontmatter[multilineKey] += ` ${line.trim()}`;
      continue;
    }

    const separator = line.indexOf(":");
    if (separator === -1) continue;

    const key = line.slice(0, separator).trim();
    let value = line
      .slice(separator + 1)
      .trim()
      .replace(/^["'](.*)["']$/, "$1");

    multilineKey = value === ">" || value === ">-" ? key : undefined;
    if (multilineKey) value = "";
    frontmatter[key] = value;
  }

  return frontmatter;
}

function relativeLinks(source) {
  return [...source.matchAll(/\[[^\]]*\]\(([^)\s]+)/g)]
    .map((match) => match[1])
    .filter((target) => !/^(https?:|mailto:|#)/.test(target))
    .map((target) => target.split("#")[0])
    .filter(Boolean);
}

function subdirectories(parent) {
  return readdirSync(parent)
    .filter((entry) => !entry.startsWith("."))
    .filter((entry) => statSync(join(parent, entry)).isDirectory())
    .sort();
}

if (!existsSync(SKILLS_DIR)) {
  console.error("No skills/ directory found.");
  process.exit(1);
}

const readme = existsSync(README_PATH) ? readFileSync(README_PATH, "utf8") : "";
const buckets = subdirectories(SKILLS_DIR);
const skills = buckets.flatMap((bucket) => {
  const bucketPath = join(SKILLS_DIR, bucket);
  if (existsSync(join(bucketPath, "SKILL.md"))) {
    error(`skills/${bucket}`, "skills live in a bucket: skills/<bucket>/<skill>/");
  }

  return subdirectories(bucketPath).map((directory) => ({ bucket, directory }));
});

if (skills.length === 0) errors.push("skills/: no skills found");

for (const { bucket, directory } of skills) {
  const skillDir = join(SKILLS_DIR, bucket, directory);
  const skillPath = join(skillDir, "SKILL.md");
  const metadataPath = join(skillDir, "agents", "openai.yaml");
  const label = `skills/${bucket}/${directory}`;

  if (!existsSync(skillPath)) {
    error(label, "missing SKILL.md");
    continue;
  }

  if (!existsSync(metadataPath)) error(label, "missing agents/openai.yaml");

  const source = readFileSync(skillPath, "utf8");
  const frontmatter = parseFrontmatter(source);
  if (!frontmatter) {
    error(`${label}/SKILL.md`, "missing or unterminated YAML frontmatter");
    continue;
  }

  const { name, description } = frontmatter;
  if (!name) error(`${label}/SKILL.md`, "frontmatter is missing `name`");
  else if (!KEBAB_CASE.test(name)) error(`${label}/SKILL.md`, `name "${name}" is not kebab-case`);
  else if (name !== directory) error(`${label}/SKILL.md`, `name "${name}" does not match directory "${directory}"`);

  if (!description) error(`${label}/SKILL.md`, "frontmatter is missing `description`");
  else if (description.length > MAX_DESCRIPTION) error(`${label}/SKILL.md`, `description is ${description.length} chars (max ${MAX_DESCRIPTION})`);

  const userInvoked = frontmatter["disable-model-invocation"];
  if (userInvoked !== undefined && !["true", "false"].includes(userInvoked)) {
    error(`${label}/SKILL.md`, "`disable-model-invocation` must be true or false");
  }

  for (const key of Object.keys(frontmatter)) {
    if (!KNOWN_FRONTMATTER_KEYS.has(key)) warn(`${label}/SKILL.md`, `unknown frontmatter key \`${key}\``);
  }

  for (const target of relativeLinks(source)) {
    if (!existsSync(resolve(skillDir, target))) error(`${label}/SKILL.md`, `link target does not exist: ${target}`);
  }

  const readmeLink = `./skills/${bucket}/${directory}/SKILL.md`;
  if (readme && !readme.includes(readmeLink)) error("README.md", `does not link skill "${bucket}/${directory}"`);
}

for (const message of warnings) console.warn(`warn  ${message}`);
for (const message of errors) console.error(`error ${message}`);

if (errors.length > 0) {
  console.error(`\n${errors.length} error(s) across ${skills.length} skill(s).`);
  process.exit(1);
}

console.log(`OK — ${skills.length} skill(s) validated.`);
