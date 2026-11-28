# v0.1 review

## Scope

Independent, read-only JSON snapshot viewer. No publication or deployment is included in this checkout. Review the interface and your own compatible data locally before choosing a license and publishing.

## Automated checks

The Node test suite covers validation, optional defaults, invalid JSON and fields, calendar dates, size/count limits, combined filters, search, sorting, summaries, and input immutability.

## Browser checks

Checked the fictional example, status toggle reset, numeric progress sorting, details dialog and Escape/focus restoration, valid JSON import, HTML-like text escaping, invalid-file retention, empty snapshots, example reset, and mobile document width.

## Try it yourself

1. Open the example and compare summary counts with the table.
2. Combine search, status, and priority filters, then sort progress in both directions.
3. Open project details using keyboard navigation and close with Escape.
4. Open your own JSON using the documented format.
5. Try an invalid file; the current view should remain available.
6. Reload the page; the fictional example should return.

## Deliberate limits

Single snapshot at a time; no editing, merging, live refresh, export, persistence, or service connections. Summary percentages may total 99 or 101 after rounding. Priority, risk, status, and dates sort as text. The supplied timestamp and project claims are not independently verified.
