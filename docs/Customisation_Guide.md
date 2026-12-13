---
id: customisation-guide
slug: /customisation-guide
sidebar_label: Customisation Guide
sidebar_position: 10
---

# Customisation Guide

To customise APM, change its source templates in your own repository, build release bundles and install them with `apm custom`. Each bundle contains the files for one installation target, such as `agents` or `claude`.

## Custom Repositories

The [APM repository](https://github.com/sdi2200262/agentic-project-management) supports both a GitHub fork and "Use this template":

| | Fork | Template |
| :--- | :--- | :--- |
| **History** | Carries the upstream history | Starts with a clean history |
| **Upstream sync** | `git merge upstream/main` pulls in new APM releases | No upstream link; later changes need manual diffing |
| **Best for** | Customisation that keeps up with APM releases | Deep divergence, using APM as a starting point |

The workflow:

1. Fork or template the repository.
2. Change the templates, add skills or adjust procedures.
3. Run `npm ci` in the repository, then build with `VERSION=1.4.0 npm run build:release`, using your intended template version.
4. Inspect the ZIPs and `apm-release.json` in `dist/`, and test changed instructions in a separate project.
5. Create a version tag and GitHub Release, and attach the ZIPs and manifest. Adapt the repository's release workflow before using it.
6. Install with `apm custom -r owner/repo`.

[`CUSTOMISATION.md`](https://github.com/sdi2200262/agentic-project-management/blob/main/CUSTOMISATION.md) in the source repository gives the technical reference for contributors and coding agents: source layout, target mappings, build placeholders, manifest validation rules and release checks.

For a working example, [apm-atlassian](https://github.com/sdi2200262/apm-atlassian) adds Confluence session pages with Spec and Plan review, Jira Session and Stage tracking, teammate handoffs, and shared APM session documents in Bitbucket.

## What You Can Change

| What | Where | Effect |
| :--- | :--- | :--- |
| **Procedures** | `templates/guides/` | How each procedure runs, from Context Gathering to Task Review |
| **Commands** | `templates/skills/apm-<N>-<action>/SKILL.md` | Each agent's role, what it reads, and how it starts |
| **Shared skills** | `templates/skills/apm-communication/` and `apm-help/` | Message Bus rules, how agents address you, and built-in APM help |
| **Initial documents** | `templates/apm/` | The starting structure of the Spec, the Plan, the Tracker, and the Index |
| **New skills** | `templates/skills/<name>/SKILL.md` | Protocols your agents can load (mapped in `build/processors/paths.js` for single-skill targets) |
| **Targets and build** | `build/build-config.json` | Target IDs, directories, minimum CLI version, replacements and conflicts |

For example, a team that wants authentication changes checked for security can add that requirement to `templates/guides/task-review.md`. State which Tasks need the review and what evidence the Manager should check. If the assistant supports native subagents, the Manager can delegate the review and verify its findings.

Follow the authoring standards in `templates/_standards/`; they are not shipped in bundles. For workflow changes, update `WORKFLOW.md` there first, then the affected skills, guides, formats and examples. See [`CUSTOMISATION.md`](https://github.com/sdi2200262/agentic-project-management/blob/main/CUSTOMISATION.md) for details.

## Installing and Sharing

`apm update` uses the installed repository. Custom releases have no major-version filter, but manifest and minimum-CLI checks still apply. Custom templates used with `--session-dir` must support keeping the APM directory separate from the workspace. Private repositories need `GITHUB_TOKEN` or a signed-in `gh` CLI. See the [CLI Guide](CLI_Guide.md#apm-custom) for release selection and saved repositories.

When you share a repository, describe in its README what you changed, why, and how its behaviour differs from the official release.

:::warning[Security]
Custom bundles can overwrite project files and change agent instructions. Review them before installing; see the [Security Guide](Security_Guide.md) for the trust model and CLI safeguards.
:::
