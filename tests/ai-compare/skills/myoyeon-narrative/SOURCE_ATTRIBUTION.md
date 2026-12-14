# Attribution and third-party skill review

This branch integrates an **original, project-specific adapted instruction file**, `tests/ai-compare/skills/myoyeon-narrative/SKILL.md`. It does **not** install or execute third-party scripts, binaries, plugins, MCP servers, trackers, or network connections.

Each reviewed upstream repo is MIT-licensed as checked on 2026-12-14:

- **Clawic / skills**, https://github.com/clawic/skills — copyright (c) 2026 Ivan G. Davila. License: https://github.com/clawic/skills/blob/main/LICENSE . Reviewed: `skills/storytelling/SKILL.md`, `story-arc-map.md`, `scene-design.md`, `voice-consistency.md`. Used: causal arc, evidence placement, reader question, narrative pace.
- **xcrrr / claude-skills**, https://github.com/xcrrr/claude-skills — copyright (c) 2026 Adam Parszewski. License: https://github.com/xcrrr/claude-skills/blob/main/LICENSE . Reviewed: `skills/writing/storyteller/SKILL.md`. Used: opening hook, contrast, pacing; **not** fictive character backstory / wounds.
- **Misoto22 / skills**, https://github.com/Misoto22/skills — copyright (c) 2026 skills contributors. License: https://github.com/Misoto22/skills/blob/main/LICENSE . Reviewed: `plugins/chinese-metaphysics/skills/bazi-reading/SKILL.md`. Used: interpretation vs chart fact boundaries, evidence ledger concept, non-certainty. We do **not** use their artifact format, scripts, calculation engine or scoring models.

Only abstract techniques, not any of the original protected examples/expressions or code, are incorporated into the new skill. For license transparency, the repository maintains the linked full texts and attribution. MIT license conditions apply if original substantial licensed materials are copied in later versions.

## Applicability

- Narrative mechanics alone are not empirical evidence that astrology predicts personality.
- Claimed quality lift is unproven until an **actual local Claude run** and a human blind evaluation.
- Third-party saju skills that force a final `yongshin` classification, deterministic life events, diagnostics, or apparent certainty are rejected because our evidence engine has not approved those conclusions.
- A ChatGPT/Claude API **does not auto-detect GitHub `SKILL.md`** just because it exists. Our local Node experiment explicitly reads the adapted skill as system context for the story arm only. No third-party code is executed.
