# Java Skills

[![skills.sh](https://skills.sh/b/henriquearthur/java-skills)](https://skills.sh/henriquearthur/java-skills)

Open-source skills for coding agents working with modern Java. Each skill is a
focused Markdown guide for applying a modern Java API or development workflow.

## Install

Install with the [skills.sh](https://skills.sh) CLI:

```bash
npx skills@latest add henriquearthur/java-skills
```

Choose the skills and agents to install when prompted.

## Skills

All skills are model-invoked: the agent can use them when a task matches their
description, and a user can invoke them explicitly by name.

### Java

- **[Collections](./skills/java/java-collections/SKILL.md)** — Modernize collection creation, copying, iteration, and stream collection.
- **[Concurrency](./skills/java/java-concurrency/SKILL.md)** — Modernize asynchronous and concurrent code with virtual threads, structured concurrency, scoped values, and `CompletableFuture`.
- **[Date and Time](./skills/java/java-datetime/SKILL.md)** — Use `java.time`, format dates, and migrate from legacy date APIs.
- **[Enterprise](./skills/java/java-enterprise/SKILL.md)** — Modernize Jakarta EE and Spring applications with CDI, JPA, Jakarta Data, REST, and related APIs.
- **[Errors](./skills/java/java-errors/SKILL.md)** — Improve exception handling, null handling, and domain error types.
- **[I/O](./skills/java/java-io/SKILL.md)** — Modernize file I/O, memory mapping, serialization filters, and HTTP clients.
- **[Language](./skills/java/java-language/SKILL.md)** — Apply records, sealed classes, pattern matching, switch expressions, compact source files, and related language features.
- **[Security](./skills/java/java-security/SKILL.md)** — Use secure randomness, key derivation, PEM, and TLS APIs.
- **[Streams](./skills/java/java-streams/SKILL.md)** — Modernize stream pipelines, `Optional`, gatherers, and virtual-thread executors.
- **[Strings](./skills/java/java-strings/SKILL.md)** — Modernize string validation, formatting, indentation, line handling, and Unicode whitespace handling.
- **[Tooling](./skills/java/java-tooling/SKILL.md)** — Use JShell, source launchers, JFR, AOT features, compact object headers, and the embedded HTTP server.

Some examples require a recent JDK or a preview feature. Always check the
version noted beside an example and enable preview features explicitly when
the selected JDK requires it.

## Contributing

Read [AGENTS.md](./AGENTS.md) before changing a skill. Keep skill content in
English, keep each skill focused, update the README index when adding or
renaming a skill, and run the validator before opening a pull request.

```bash
node scripts/validate-skills.mjs
```

## Credits

The old/new Java pattern content comes from
[Java Evolved](https://github.com/javaevolved/javaevolved.github.io). This
repository adapts that content into reusable skills for coding agents.

## License

[MIT](./LICENSE) — use, adapt, and share these skills freely.
