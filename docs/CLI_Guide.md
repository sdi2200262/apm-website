---
id: cli-guide
slug: /cli
sidebar_label: CLI Guide
sidebar_position: 8
---

# CLI Guide

The `agentic-pm` CLI installs APM templates, updates them and manages session archives. This guide covers its commands, options and installation files.

## Installation

Requires Node.js 18.17 or newer in the 18.x series, or Node.js 20.5 or later.

**Global install (recommended):**

```bash
npm install -g agentic-pm
```

**Local install:**

```bash
npm install agentic-pm
```

Then run `apm init` in your project directory (with a local install, `npx apm init`).

## Commands

Run `apm --help` for commands and shared options, or `apm <command> --help` for one command. Commands use `./.apm/` in your workspace as the APM directory by default. Pass `--session-dir <dir>` (or `--dir <dir>`) with the parent of `.apm/` to target `<dir>/.apm/`; workspace instructions still install in the current directory. See [Selecting an APM Directory](#selecting-an-apm-directory).

### apm init

Starts a session with official templates in an APM directory without an active session. If a session is already initialised there, it shows the current state and suggests `apm add`, `apm update`, or `apm archive`.

```bash
apm init
apm init -a claude -n my-feature
apm init -a agents claude -t v1.4.0
```

| Flag | Description |
| :--- | :--- |
| `-t, --tag <tag>` | Choose a template release |
| `-a, --assistant <id...>` | Choose targets to install |
| `-n, --name <name>` | Name the session |
| `-f, --force` | Skip confirmation before replacing instructions |

Without `--tag`, it selects the newest stable official release matching the CLI's major version, then checks the release's minimum CLI requirement. Each new session gets a generated session ID in `YYYY-MM-DD-<6-hex>` format and an optional name so you and your agents can distinguish active and archived sessions. Without `--name` or `-f` in an interactive terminal, the CLI prompts for the target and an optional session name (press `Esc` to step back). The CLI installs:

- The `.apm/` directory with planning and tracking templates, the Memory Index, `.gitignore` for linked worktrees, and session metadata with SHA-256 hashes of workspace instructions.
- Command skills, shared skills (`apm-communication` and `apm-help`) and procedure guides in the selected target's directories in the current workspace.

Unchanged skills and guides in the workspace are left untouched. If an incoming file differs from an existing file in the workspace, the CLI lists the affected paths, warns that other sessions may use them, and asks for confirmation before replacing them. Pass `-f` to skip the prompt.

| Target | For | Skills | Guides |
| :--- | :--- | :--- | :--- |
| `agents` | Agents supporting `AGENTS.md` and `.agents/skills/` | `.agents/skills/` | `.agents/apm-guides/` |
| `claude` | Claude Code | `.claude/skills/` | `.claude/apm-guides/` |
| `agents-single-skill` | Research preview of `agents` with one `apm` skill | `.agents/skills/apm/` | `.agents/skills/apm/guides/` |
| `claude-single-skill` | Research preview of `claude` with one `apm` skill | `.claude/skills/apm/` | `.claude/skills/apm/guides/` |

All targets share `.apm/`. For assistants that use `.agents/skills/`, choose `agents` or `agents-single-skill`. For Claude Code, choose `claude` or `claude-single-skill`. Install several with `-a`, for example `-a agents claude-single-skill`, or add one later with `apm add`. The CLI rejects conflicting targets before changing any files.

After installing, the CLI shows the session ID, any session name, and the release's startup steps. It does not change workspace-root `AGENTS.md`; the Planner reviews it during planning.

### apm custom

Installs APM from a custom repository, and manages saved custom repositories.

```bash
apm custom
apm custom -r owner/repo
apm custom -r owner/repo -t v1.0.0 -a claude -n my-feature
```

| Flag | Description |
| :--- | :--- |
| `-r, --repo <repo>` | Repository in `owner/repo` format |
| `-t, --tag <tag>` | Install specific release version (requires `--repo`) |
| `-a, --assistant <id...>` | Pre-select installation target(s) |
| `-n, --name <name>` | Optional name for the new session |
| `--add-repo <repos...>` | Save custom repositories for later use |
| `--remove-repo <repos...>` | Remove saved repositories |
| `--list` | List saved custom repositories |
| `--clear` | Clear all saved custom repositories |
| `-f, --force` | Skip confirmation when replacing differing skills and guides or removing/clearing saved repositories |

Without `--repo`, choose a saved repository or enter another. Custom installation asks for a [security acknowledgement](Security_Guide.md#the-security-disclaimer) unless you saved the repository with that prompt disabled.

### apm update

Updates the installed templates from the same source repository. Run it between sessions: the current session moves to the archive, and `.apm/` returns to blank templates.

```bash
apm update
apm update -f
apm update -n pre-update-backup
```

| Flag | Description |
| :--- | :--- |
| `-f, --force` | Skip confirmation prompt |
| `-n, --name <name>` | Custom archive folder name for the outgoing session |

Pause active agents with their work preserved before updating. The CLI:

1. Downloads and validates the new template bundles and checks for obsolete or differing skills and guides. If a download fails, or active metadata changes during confirmation, the active session stays intact.
2. [Archives the session](#apm-archive), including linked Git worktrees under `.apm/worktrees/` and their uncommitted contents.
3. Removes only obsolete installed skills and guides that are absent from the incoming release.
4. Installs the new release, skipping unchanged files, consolidating targets it replaces and dropping unsupported targets.
5. Writes fresh session metadata with a new session ID.

Stable official installations update to the newest stable release. Pre-release installations offer available newer stable or pre-release versions. Custom installations offer newer releases from the same repository. To install a specific version, including a pre-release, use `apm init --tag <tag>` in an APM directory without an active session.

### apm archive

Archives the selected APM session or manages its existing archives.

```bash
apm archive
apm archive --dry-run
apm archive -n horse-tinder
apm archive -l
apm archive --delete horse-tinder
apm archive --clear
```

| Flag | Description |
| :--- | :--- |
| `--dry-run` | Preview archiving a session without changing files |
| `-l, --list` | List archived sessions |
| `-n, --name <name>` | Name the archive folder |
| `--delete <name>` | Delete an archive by name |
| `--clear` | Delete all archives |
| `-f, --force` | Skip confirmation for destructive changes |

Pause active agents with their work preserved before archiving. The archive folder defaults to the session name, then the session ID, or `session-YYYY-MM-DD-NNN` for older sessions without either. Run `apm archive --dry-run` first to preview the destination path, session files and linked worktree moves. Without `--name` or `-f` in an interactive terminal, the CLI lets you edit the default archive name before confirming (press `Esc` to go back). The CLI:

1. Copies session files into `.apm/archives/<archive-name>/` and moves linked Git worktrees from `.apm/worktrees/` there, including uncommitted contents.
2. Writes archive metadata and verifies preservation.
3. Clears active session files and session metadata.

Installed skills and guides, existing archives and `AGENTS.md` remain. To remove installation targets, run `apm remove` before archiving. Git worktrees stay attached to their source repositories and rely on them for history. Git must be able to move each linked worktree. Locked worktrees and worktrees with submodules can block archival. Keep other working copies outside `.apm/` and arrange their preservation separately. Task completion, commits and merges are separate decisions. If archiving fails, inspect the paths the error identifies before continuing.

Run `apm init` to start a new session. The next Planner checks relevant archives against the current workspace and asks you if it is unclear which sources to use.

Deleting an archive also removes its worktrees and their uncommitted, untracked and ignored files. The confirmation describes what will be deleted; `-f` skips it. If deletion fails, the CLI stops and warns that cleanup may be partial. Branches remain.

### apm add

Adds installation targets for the selected session without affecting active session files.

```bash
apm add
apm add -a agents
apm add -a claude -f
```

| Flag | Description |
| :--- | :--- |
| `-a, --assistant <id...>` | Targets to add |
| `-f, --force` | Replace differing installed skills and guides without confirmation |

It fetches the recorded release and offers only the targets not yet recorded for the session. Unchanged workspace files stay untouched; differing files prompt before replacement. To switch an assistant's format, remove its current target first, for example `apm remove -a claude` then `apm add -a claude-single-skill`. For custom installations, it shows the security disclaimer unless the repository skips it.

### apm remove

Removes installation targets for the selected session.

```bash
apm remove
apm remove -a agents
apm remove -a agents claude -f
```

| Flag | Description |
| :--- | :--- |
| `-a, --assistant <id...>` | Targets to remove |
| `-f, --force` | Skip confirmation prompt |

It deletes the installed skills and guides for those targets and updates the session's metadata. Files also used by remaining targets are kept, and the `.apm/` files stay.

### apm restore

Restores or repairs installed skills and guides from the release and targets recorded in `.apm/metadata.json`, without changing active session files or metadata. Use it after cloning a repository that tracks `.apm/` or when `apm status` reports missing files.

```bash
apm restore
apm restore --session-dir team
apm restore -f
```

| Flag | Description |
| :--- | :--- |
| `-f, --force` | Replace differing installed skills and guides without confirmation |

The CLI downloads the recorded release's bundles. When `metadata.json` includes `instructionHashes`, it verifies the downloaded files against those hashes and stops if the release contents changed. It then compares those files with the workspace, leaves matches untouched, and restores missing files without prompting. If any workspace file differs, the CLI lists the differing paths, warns that other sessions may share them, and asks before replacing them; declining cancels the restore. Sessions without hashes still restore without modifying `metadata.json`. Custom repositories show the security disclaimer unless saved with `skipDisclaimer`.

### apm status

Inspects an APM directory and checks workspace instructions offline.

```bash
apm status
apm status --session-dir my-apm-dir
apm status --verbose
apm status --json
```

| Flag | Description |
| :--- | :--- |
| `--verbose` | Show affected files, template repository, start time and recorded CLI version |
| `--json` | Print the status as JSON |

It shows the workspace, APM directory, archive count, immediate contents of `.apm/`, and any active session name and ID. With active session metadata, it checks workspace instructions against recorded SHA-256 hashes and reports matching, differing, missing and unverified file counts (older sessions without hashes show existing files as unverified). Pass `--verbose` to list affected paths and extra metadata, or `--json` for JSON output. When files are missing or differ, it suggests `apm status --verbose` and `apm restore`.

## Selecting an APM Directory

APM separates workspace instructions from session files. Every CLI command treats your working directory as the **workspace** where skills and guides install, and uses `./.apm/` as the **APM directory** by default. Pass `--session-dir <dir>` (or `--dir <dir>`) with the parent of `.apm/` inside the workspace to use `<dir>/.apm/` instead:

```bash
apm init --session-dir team -a claude -n auth-refresh
apm status --session-dir team
apm restore --session-dir team
```

This lets you keep `.apm/` in its own repository checkout while agents still discover skills and sibling code repositories from the parent workspace, or run more than one active APM session from the same workspace. The CLI refuses to run inside `.apm/` or use `~/.apm/` as a session or workspace. Using a separate APM directory with official releases requires Templates v1.3.0 or later.

Multiple sessions managed from the same workspace share its installed instructions; commands that would overwrite or remove shared files warn before changing them. Pass the same `--session-dir` to later CLI commands for that session, and tell your agent the APM directory path (such as `team/.apm/`) in new chats.

You can track `.apm/` in Git, either inside your project repository or in a separate repository checkout. The included `.apm/.gitignore` excludes active and archived linked worktrees, and on a fresh clone or another machine you only need `apm restore`, with `--session-dir` if used, to recreate the workspace instructions.

## Directory Structure

The `agents` target installs this layout:

```text
project/
├── .apm/
│   ├── .gitignore             # Excludes active and archived Git worktrees
│   ├── spec.md                # Design decisions and constraints
│   ├── plan.md                # Stages, Tasks and dependencies
│   ├── tracker.md             # Progress, next actions and blockers
│   ├── memory/
│   │   └── index.md           # Lasting findings and summary links
│   └── metadata.json          # Session metadata
└── .agents/
    ├── skills/                # Command, communication and help skills
    └── apm-guides/            # Procedure guides
```

The other targets use the directories in the [target table](#apm-init). During the session, agents create the Message Bus, Task Logs and summaries under `.apm/`. APM-managed Git worktrees go under `.apm/worktrees/`. See [Quick Reference](Quick_Reference.md#project-structure) for the full session layout.

## Versioning

The CLI and templates follow Semantic Versioning separately and share a major version.

| Track | Distribution | Update method |
| :--- | :--- | :--- |
| **CLI** (`agentic-pm`) | npm | `npm install -g agentic-pm@latest` |
| **Template releases** | GitHub Releases | `apm update` |

CLI v1.x fetches only v1.x.x releases from the official repository. Custom repositories have no version filter. A release's optional `minCliVersion` applies to both sources. The CLI refuses installation when it is older than that minimum. Update the CLI before installing newer templates. Templates v1.4.0 require CLI v1.1.0 or later.

The [changelog](https://github.com/sdi2200262/agentic-project-management/blob/main/CHANGELOG.md) labels changes by track. See [Troubleshooting](Troubleshooting_Guide.md#upgrading-to-templates-v140) for the v1.4.0 upgrade steps.

## Terminal Input

Interactive choices need a terminal. For scripts, supply the target with `-a` and a release with `--tag` where required. `-f` skips destructive-action confirmations and interactive name prompts; it does not choose a release or accept a custom repository's security disclaimer.

## Global Configuration

The CLI keeps global settings in `~/.apm/config.json`: your saved custom repositories and their settings, such as whether to skip the disclaimer. `apm custom` and its flags manage the file.

## Session Metadata

Each session has `.apm/metadata.json`. Every command reads it for the current state; `apm init` and `apm custom` read it to detect an existing session.

| Field | Type | Description |
| :--- | :--- | :--- |
| `sessionId` | string | Generated session ID in `YYYY-MM-DD-<6-hex>` format; absent in sessions created before CLI 1.0.5 |
| `sessionName` | string | Optional session name; omitted when unset |
| `source` | string | `"official"` or `"custom"` |
| `repository` | string | Repository in `owner/repo` format |
| `releaseVersion` | string | Release tag (e.g. `"v1.4.0"`) |
| `cliVersion` | string | CLI version last used to install or update the templates, or to add or remove a target |
| `assistants` | string[] | Recorded target IDs (e.g. `["agents", "claude"]`) |
| `assistantNames` | object | Display names by target ID; absent in older installations |
| `installedFiles` | object | Map of target ID to installed file paths; `_apm` records shared session templates |
| `instructionHashes` | object | SHA-256 hashes by workspace-relative instruction path; absent in sessions created before CLI 1.1.0 |
| `installedAt` | string | ISO 8601 timestamp of installation |

### Archive Metadata

Each archive in `.apm/archives/` contains its own `metadata.json` with the same fields as the session metadata plus:

| Field | Type | Description |
| :--- | :--- | :--- |
| `archivedAt` | string | ISO 8601 timestamp of archival |
| `reason` | string | Why the archive was created: `"archive"` or `"update"`. Archives migrated by hand from older versions may show other values |

`archivedWorktrees` records moved worktree paths, source repositories, branches and whether unfinished files were present. `apm archive --list` reads the metadata and shows the worktree count.
