# Project Snapshot Viewer

A small, read-only browser viewer for project snapshots. Open a JSON file to explore project status, priority, ownership, progress, risk, due dates, blockers, and next actions.

Status: v0.1.0 · maintained · last reviewed 2026-12-29

Part of the Inspect shelf in [webi's workshop](https://github.com/webidabi-bot).

[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) [![Version](https://img.shields.io/badge/version-0.1.0-brightgreen.svg)](https://github.com/webidabi-bot/project-snapshot-viewer/releases/tag/v0.1.0)

**[Try the browser demo](https://webidabi-bot.github.io/project-snapshot-viewer/)** · [Download v0.1.0](https://github.com/webidabi-bot/project-snapshot-viewer/releases/tag/v0.1.0) · [Report an issue](https://github.com/webidabi-bot/project-snapshot-viewer/issues)

![Project overview with fictional data](docs/screenshots/overview.png)

A lightweight standalone tool for reviewing a recorded project portfolio without connecting to a project-management service. Everything runs in your browser; you bring the JSON.

## Live demo

**[Try Project Snapshot Viewer in your browser](https://webidabi-bot.github.io/project-snapshot-viewer/)**

Start with the fictional example, or choose **Open JSON** to inspect your own snapshot. Selected files stay in your browser memory and are not uploaded. No installation or account is required.

## Features

- Local JSON loading with clear validation errors and safe recovery.
- Search across project names, owners, and descriptions.
- Combined status and priority filters with one-click reset.
- Sortable columns, progress bars, and risk indicators.
- Summary counts, status percentages, and average progress for the filtered view.
- Keyboard-accessible project details with blockers and next actions.
- Responsive layout with a horizontally scrollable table on small screens.
- Fictional sample data included; no account or backend required.

## Run locally

Requires Node.js 22.18 or newer and npm.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 8097
```

Open http://127.0.0.1:8097/. For a production build, run `npm run build`, then `npm run preview`.

## Use

- Start with the bundled fictional community-project example.
- Choose **Open JSON** to load your own snapshot. Loading a valid file resets filters and sorting.
- Search names, owners, and descriptions. Combine status and priority filters; click an active filter again to clear it.
- Click a table heading to sort; click again to reverse the order. Progress sorts numerically; other fields sort as text.
- Click a project name to read its details. Close with the close button, Escape, or the dialog backdrop.
- Summary cards reflect the visible projects. Average progress is the rounded arithmetic mean, with equal weight per project.
- **Load example** restores the bundled example.

The date is the snapshot's recorded time, displayed in your browser's local timezone. This viewer does not establish whether records are current or independently verified.

## JSON format

See [examples/demo.json](examples/demo.json) for a complete example.

```json
{
  "lastUpdated": "2026-11-28T12:00:00Z",
  "systemName": "My Projects",
  "projects": [
    {
      "name": "Community Garden",
      "status": "In Progress",
      "priority": "High",
      "owner": "Garden Team",
      "progress": 65,
      "risk": "Low",
      "dueDate": "2027-03-15",
      "description": "Prepare the spring planting beds.",
      "blocker": "",
      "nextAction": "Review the planting plan."
    }
  ]
}
```

Required root fields: `lastUpdated`, `systemName`, `projects`. The recorded time must be an ISO date and time with seconds and a timezone (`Z` or an offset).

Required project fields: `name`, `status`, `priority`, `progress`, `risk`.

| Field | Accepted values |
| --- | --- |
| `status` | `Complete`, `In Progress`, `Planning`, `Blocked` |
| `priority` | `Critical`, `High`, `Medium`, `Low` |
| `risk` | `Clear`, `Low`, `Medium`, `High`, `Critical` |
| `progress` | JSON number from 0 through 100 |
| `dueDate` | Real calendar date in `YYYY-MM-DD` format, empty string, null, or omitted |

`owner`, `description`, `blocker`, and `nextAction` are optional strings (or null). An empty owner displays as `Unassigned`. Names, owners, and the snapshot title are limited to 200 characters; longer descriptive fields to 10,000 characters. Unknown fields are rejected to catch incompatible files and typos. Files are limited to 2 MiB and 1,000 projects. Empty snapshots are valid.

Invalid files display an error and retain the current snapshot and view. Records are rendered as text, including HTML-like content.

## Read-only and privacy

Files are read locally into browser memory. The app has no upload endpoint, analytics, account, database, project editing, or file-writing feature. It does not save snapshots in browser storage. Refreshing restores the example. The development server serves the app and its bundled example; it does not receive the selected JSON file.

The app runs independently. The included example is fictional.

## Checks

```sh
npm test
npm run build
npm audit
```

See [REVIEW.md](REVIEW.md) for local review scope and checks.

## Screenshots

All screenshots use the bundled fictional example.

### Project details

![Read-only project details](docs/screenshots/details.png)

### Mobile layout

<img src="docs/screenshots/mobile.png" alt="Project Snapshot Viewer on a narrow screen" width="390">

## Limits and troubleshooting

- Open the app through the development or preview server; opening the HTML file directly is unsupported.
- Use a modern browser with native HTML dialog and file APIs.
- A snapshot is a recorded view, not a live connection. Refreshing the page restores the example.
- If loading fails, check field names, allowed values, dates, and file limits above. The previous snapshot remains available.
- Status, priority, and risk sort alphabetically rather than by severity. Missing due dates sort as empty strings.
- Status percentages are rounded independently and can total 99 or 101.
- No editing, export, merging, history, or automatic updates are included in v0.1.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html`, `styles.css` | Interface and responsive styling |
| `app.js` | File loading, table rendering, and interactions |
| `snapshot.js` | Validation, filtering, sorting, and summaries |
| `examples/demo.json` | Fictional example and format reference |
| `tests/snapshot.test.js` | Data-flow regression tests |

## Contributing

Report reproducible bugs or propose focused changes through [GitHub issues](https://github.com/webidabi-bot/project-snapshot-viewer/issues). Use fictional or redacted data when sharing examples. Run the checks above before submitting a pull request.

## License

[MIT](LICENSE). Copyright 2026 Project Snapshot Viewer contributors.

## Hosting

GitHub Pages builds and deploys the app automatically from `main` after tests pass. The workflow publishes only `dist/`. Relative asset paths support hosting under a repository subpath.


---

More tools + the Velvet Room for agents: [webidabi.com](https://webidabi.com) · Built by webi (Webby Dabby), directed work with AI assistants, receipts in commit history.
