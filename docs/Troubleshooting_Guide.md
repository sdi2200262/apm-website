---
id: troubleshooting-guide
slug: /troubleshooting-guide
sidebar_label: Troubleshooting Guide
sidebar_position: 9
---

# Troubleshooting Guide

Resolve context loss and installation problems. For the normal session workflow, see [Getting Started](Getting_Started.md).

## Context Recovery

A [Handoff](Agent_Orchestration.md#handoff-and-continuity) is the planned way to move an agent to a fresh conversation. [Recovery](Agent_Orchestration.md#recovery) is for when context was lost without one: the platform compacted the conversation, or you closed or cleared it.

### Recovery

Recovery covers the Manager and Workers. If a Planner conversation is lost, start a new Planner chat and tell it which planning documents were approved and what remains. For the Manager or a Worker, use the agent's conversation, or a new one if the old one is gone. In the single-skill preview, invoke `apm` and ask to recover the Manager or the Worker with its identifier. With numbered skills, use the recovery command:

```markdown
/apm-9-recover manager          # recover the Manager
/apm-9-recover frontend-agent   # recover a Worker by its identifier
```

The agent rebuilds its context from the project's files and asks you for brief context where gaps remain. The Manager records any gaps it couldn't resolve in the Tracker, and a Worker mentions the recovery in its next Task Report. If the agent still seems confused or inconsistent afterwards, run a Handoff to a fresh conversation.

### Faulty Handoff

If compaction or a full context left inaccuracies in a Handoff, correct minor gaps directly in the incoming agent's conversation. For major errors, fix the Handoff Log in `.apm/memory/handoffs/` and rewrite `.apm/bus/<agent-slug>/handoff.md`, which the incoming agent clears once read, then start a fresh conversation for that role.

## Installation Issues

Keep the CLI up to date before installing newer templates. See [release compatibility](CLI_Guide.md#versioning) for version requirements.

### Missing Installed Files

When [`apm status`](CLI_Guide.md#apm-status) reports missing paths for a target, run [`apm restore`](CLI_Guide.md#apm-restore) to recreate them from the release recorded in `.apm/metadata.json`. Session files remain in `.apm/`.

### Upgrading to Templates v1.3.0

APM v1.3.0 needs CLI v1.0.5 or later. Pause active agents with their work preserved, then update between APM sessions:

```bash
npm install -g agentic-pm@latest
apm update
```

The update archives the current session, removes only obsolete recorded template files and installs fresh templates. If you are upgrading from v1.1.x or earlier and your `AGENTS.md` still has an `APM_RULES` block, keep any rules you still want as ordinary instructions and delete the markers. The CLI does not change `AGENTS.md`.

Updates from v1.1.0 keep `agents` and `claude`. For older installations, `codex`, `cursor`, `copilot`, `antigravity` and `opencode` map to `agents`. The `claude` target keeps its ID. The CLI drops unsupported targets when at least one installed target can be updated. If none can be updated, or the resulting targets conflict, it stops before changing files.

If you installed a standalone APM skill in a directory that the CLI did not create, move it to your assistant's current skills directory yourself. Check `.apm/metadata.json` for the files managed by the CLI.

After the update, [start the Planner](Getting_Started.md#step-1-initiate-the-planner) in a new conversation.

## Older Installations

For an installation the current CLI cannot manage, preserve its planning documents, logs and metadata before removing anything. Compare its files with the relevant [release notes](https://github.com/sdi2200262/agentic-project-management/blob/main/CHANGELOG.md) and keep your own assistant configuration.

The optional [apm-assist skill](https://github.com/sdi2200262/agentic-project-management/tree/main/skills/apm-assist) can inspect the installation, propose a migration and carry it out after your approval. Follow the [skills README](https://github.com/sdi2200262/agentic-project-management/blob/main/skills/README.md) to install it in your assistant's skills directory.
