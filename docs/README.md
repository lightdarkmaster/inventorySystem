# Documentation Index

This folder contains the complete submission package for the IT 233 final project.

| Document | What it contains |
| --- | --- |
| [RUNNING-THE-SYSTEM.md](RUNNING-THE-SYSTEM.md) · [PDF](Inventory-Management-System-How-to-Run.pdf) | Detailed step-by-step guide to install, set up the database, start the server, use every tab, reset the data, and troubleshoot. Rebuild with `npm run docs:guide`. |
| [DOCUMENTATION.md](DOCUMENTATION.md) | Main PDF-ready report: introduction, architecture, ER/class diagrams, business rules, API, screenshots, testing, conclusion, appendices. |
| [OOP-MATRIX.md](OOP-MATRIX.md) | Class inventory and a detailed matrix of encapsulation, inheritance, polymorphism, abstraction, composition, static members, and exception handling. |
| [DEMO-SCRIPT.md](DEMO-SCRIPT.md) | Timed 5–7 minute live demonstration script with expected results and recovery plan. |
| [VIVA-CHEATSHEET.md](VIVA-CHEATSHEET.md) | Short defense answers with exact file/method references. |
| [TESTING.md](TESTING.md) | Automated results (45 model, 37 API, 30 browser checks) and 67 manual test cases. |
| [COMPLIANCE-CHECKLIST.md](COMPLIANCE-CHECKLIST.md) | Every IT 233 requirement mapped to concrete evidence and a sign-off sheet. |
| [SCREENSHOTS.md](SCREENSHOTS.md) | Figure captions, captured screenshot list, optional screenshots, quality checklist, re-capture steps. |
| [SOURCE-LISTINGS.md](SOURCE-LISTINGS.md) | Generated full source code listings (42 files, 6,298 lines). Rebuild with `npm run docs:source`. |
| [screenshots/](screenshots/) | PNG screenshots used in the report and README. |

## Suggested submission order

1. `README.md` (project root) — how to run the system.
2. `DOCUMENTATION.md` — main report exported to PDF.
3. `OOP-MATRIX.md` — OOP evidence.
4. `TESTING.md` — test results and manual table.
5. `COMPLIANCE-CHECKLIST.md` — signed requirement checklist.
6. `SOURCE-LISTINGS.md` — appendix / separate PDF.
7. `DEMO-SCRIPT.md` and `VIVA-CHEATSHEET.md` — defense preparation.

## Exporting the report to PDF

Open `DOCUMENTATION.md` in a Markdown viewer that renders Mermaid diagrams
(for example VS Code with a Markdown preview extension), then print to PDF.
Check that the diagrams and screenshots render before exporting. If your viewer
does not support Mermaid, take a screenshot of each rendered diagram and replace
the diagram block with the image before exporting.
