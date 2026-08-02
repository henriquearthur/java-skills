# Repository conventions

This repository publishes agent skills for modern Java. Its primary artifacts
are Markdown files and agent metadata; there is no application to build.

## Layout

Skills live under one domain bucket:

```text
skills/java/<skill-name>/SKILL.md
skills/java/<skill-name>/agents/openai.yaml
```

Use lowercase kebab-case for skill directories. Keep optional references,
scripts, and assets inside the skill that owns them, and link to them from
`SKILL.md` when they are needed.

## Every skill

- Keep the `name` in frontmatter equal to the directory name.
- Write the `description` as a concise trigger description: say what the skill
  does and when an agent should use it.
- Write all skill content, metadata, and repository documentation in English.
- Use imperative instructions and keep `SKILL.md` focused on reusable guidance.
- Keep examples honest about the minimum JDK version and preview status of an
  API.
- Keep `agents/openai.yaml` aligned with the skill's scope and trigger words.
- Add every skill to the Java section of `README.md`.
- Keep skills harness-agnostic unless a harness difference is essential to the
  task.

## Checks

Run the repository validator after touching a skill:

```bash
node scripts/validate-skills.mjs
```

The validator checks the frontmatter, directory/name contract, required
metadata, relative links, and README coverage. CI runs it on pushes to `main`
and on pull requests.

## Git

Use conventional branch names such as `feat/add-java-reflection` or
`fix/java-io-example`. Use conventional commit messages. Do not merge a pull
request unless the user explicitly asks.
