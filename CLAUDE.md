<!-- gitbook-agent-instructions:start -->

## GitBook Documentation Editing

This repository contains documentation synced with GitBook via Git Sync.

Before editing GitBook-synced Markdown, YAML, or asset files, make sure the GitBook skill is available and up to date in your local agent environment. Prefer installing or updating it with:

```bash
npx skills add gitbookio/gitbook-skills
```

This command may add or update local agent skill files. Use them only as local agent instructions; do not commit those installed skill files or any tool-generated agent configuration unless the user explicitly asks for it.

If `npx` is unavailable, load the skill from:

https://gitbook.com/docs/skill.md

When making changes, preserve GitBook sync metadata such as frontmatter, `SUMMARY.md`, `gitbook-docs.yaml`, `.gitbook/`, and asset links unless the requested edit explicitly requires changing them.

<!-- gitbook-agent-instructions:end -->

# Africa Data Atlas (Afriata) — Core Execution Directive & Guardrails

Read and follow `/AGENTS.md` in full before editing code. In addition, enforce this critical session directive on every task:

- **Token & Session Limits**: Never exceed token or session limits; keep all edits surgical, localized, and efficient.
- **No In-Between Builds or Tests**: Never execute intermediate builds or tests while iterating unless strictly necessary to diagnose a blocking error.
- **Guardrails & Guidelines Always Hold**: Strictly preserve `AGENTS.md`, `docs/UNIVERSAL_AUDIT_SPECIFICATION.md`, `research/rules.json` provenance/lexicon rules, strict CSP, dual named+default exports, `perf/budget.json`, `perf/features.json`, `perf/offline.json`, and WCAG AA contrast.
- **Verification Always Runs Last**: Run `npm run build`, `npm run lint`, `npm run research:check`, `npm run research:integrity`, `npm run perf:budget`, `npm run perf:features`, `node scripts/offline-audit.mjs --check`, and `npm run test:unit` **ONLY AT THE END**, after all code implementations are finished.
- **Playwright E2E Is Always Optional**: Do NOT run `npm run test:e2e` automatically; the **user decides** when to run Playwright E2E.
- **Automatic Documentation Sync (CRITICAL)**: After refinements are implemented, automatically update `README.md`, `docs/FULL_TECHNICAL_AUDIT_AND_ROADMAP.md`, `docs/UNIVERSAL_STYLE_GUIDE.md`, `docs/`, and any other affected `.md` files (`AGENTS.md` Section 8).
- **Continuation Prompt Required**: Always provide an efficient continuation prompt at handoff/completion so a new chat can resume immediately from the exact current state.

