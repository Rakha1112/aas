# Database diagram (Mermaid)

This folder contains a Mermaid ER diagram of the Digital Library schema.

Files:

- `database-er.mmd` — Mermaid ER diagram describing tables, columns, PKs, and FKs.

How to preview locally

- VS Code (recommended):
  - Install a Mermaid preview extension such as **"Markdown Preview Mermaid Support"** or **"Mermaid Preview"**.
  - Open `docs/database-er.mmd` and use the extension to preview the diagram.

- Command line (export to PNG/SVG) using mermaid-cli:

  PowerShell commands:

```powershell
npm install -g @mermaid-js/mermaid-cli
mmdc -i docs/database-er.mmd -o docs/database-er.png
```

Notes
- The diagram is generated from `database.sql` in the repository root. If you modify the schema, please update `docs/database-er.mmd` to keep the diagram accurate.
- Mermaid ER diagrams support basic relationships; for more advanced diagrams consider using a dedicated ER tool (dbdiagram.io, MySQL Workbench, or draw.io).
