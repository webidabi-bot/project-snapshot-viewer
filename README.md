# Project Snapshot Viewer

A small, read-only browser viewer for project snapshots. Open a JSON file to explore project status, priority, ownership, progress, risk, due dates, blockers, and next actions.

**v0.1 clean release candidate — not published.** A distribution license must be selected before publication.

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
