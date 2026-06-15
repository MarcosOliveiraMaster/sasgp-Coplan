#!/usr/bin/env python3
import markdown
import weasyprint
from pathlib import Path

md_path = Path("/home/user/sasgp-Coplan/DOCUMENTACAO_INDICADORES.md")
pdf_path = Path("/home/user/sasgp-Coplan/DOCUMENTACAO_INDICADORES.pdf")

with open(md_path, encoding="utf-8") as f:
    md_content = f.read()

md_ext = ["tables", "fenced_code", "codehilite", "toc", "extra"]
html_body = markdown.markdown(md_content, extensions=md_ext)

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

@page {
    size: A4;
    margin: 20mm 18mm 20mm 18mm;
    @top-center {
        content: "Documentação de Indicadores — BI SAS Datahub";
        font-family: 'Inter', sans-serif;
        font-size: 8pt;
        color: #94a3b8;
    }
    @bottom-right {
        content: "Pág. " counter(page) " de " counter(pages);
        font-family: 'Inter', sans-serif;
        font-size: 8pt;
        color: #94a3b8;
    }
}

* { box-sizing: border-box; }

body {
    font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
    font-size: 9.5pt;
    line-height: 1.65;
    color: #1e293b;
    background: #ffffff;
}

/* ── Cabeçalhos ─────────────────────────────────── */
h1 {
    font-size: 20pt;
    font-weight: 700;
    color: #0f172a;
    border-bottom: 3px solid #3b82f6;
    padding-bottom: 8px;
    margin-top: 0;
    margin-bottom: 18px;
}

h2 {
    font-size: 14pt;
    font-weight: 700;
    color: #1e40af;
    border-left: 4px solid #3b82f6;
    padding-left: 10px;
    margin-top: 28px;
    margin-bottom: 10px;
    page-break-after: avoid;
}

h3 {
    font-size: 11.5pt;
    font-weight: 600;
    color: #1d4ed8;
    margin-top: 20px;
    margin-bottom: 6px;
    page-break-after: avoid;
}

h4 {
    font-size: 10pt;
    font-weight: 600;
    color: #374151;
    margin-top: 14px;
    margin-bottom: 4px;
}

/* ── Parágrafos e texto ─────────────────────────── */
p { margin: 0 0 8px 0; }

strong { color: #0f172a; font-weight: 600; }
em { color: #475569; }

a { color: #2563eb; text-decoration: none; }

/* ── Código inline ──────────────────────────────── */
code {
    font-family: 'JetBrains Mono', 'Cascadia Code', 'Fira Code', monospace;
    font-size: 8.2pt;
    background: #f1f5f9;
    color: #c026d3;
    padding: 1px 5px;
    border-radius: 3px;
    border: 1px solid #e2e8f0;
}

/* ── Blocos de código ───────────────────────────── */
pre {
    background: #0f172a;
    color: #e2e8f0;
    border-radius: 6px;
    padding: 12px 14px;
    margin: 10px 0 14px 0;
    overflow-x: auto;
    font-family: 'JetBrains Mono', 'Cascadia Code', monospace;
    font-size: 7.8pt;
    line-height: 1.55;
    page-break-inside: avoid;
    border-left: 3px solid #3b82f6;
}

pre code {
    background: transparent;
    color: #e2e8f0;
    padding: 0;
    border: none;
    font-size: inherit;
}

/* Syntax highlight classes (codehilite) */
.codehilite .k  { color: #93c5fd; font-weight: 600; }  /* keyword */
.codehilite .s  { color: #86efac; }                    /* string */
.codehilite .c  { color: #64748b; font-style: italic; }/* comment */
.codehilite .n  { color: #e2e8f0; }                    /* name */
.codehilite .m  { color: #fca5a5; }                    /* number */
.codehilite .o  { color: #7dd3fc; }                    /* operator */
.codehilite .na { color: #fde68a; }                    /* name.attribute */
.codehilite .nb { color: #a5b4fc; }                    /* name.builtin */
.codehilite .kn { color: #93c5fd; font-weight: 600; }  /* keyword.namespace */

/* ── Tabelas ────────────────────────────────────── */
table {
    width: 100%;
    border-collapse: collapse;
    margin: 12px 0 16px 0;
    font-size: 8.8pt;
    page-break-inside: avoid;
}

thead tr {
    background: #1e40af;
    color: #ffffff;
}

thead th {
    padding: 7px 10px;
    text-align: left;
    font-weight: 600;
    font-size: 8.5pt;
    letter-spacing: 0.3px;
}

tbody tr:nth-child(even) { background: #f8fafc; }
tbody tr:nth-child(odd)  { background: #ffffff; }

tbody tr:hover { background: #eff6ff; }

tbody td {
    padding: 6px 10px;
    border-bottom: 1px solid #e2e8f0;
    color: #334155;
    vertical-align: top;
}

tbody td:first-child { font-weight: 500; color: #1e293b; }

/* ── Listas ─────────────────────────────────────── */
ul, ol {
    margin: 6px 0 10px 0;
    padding-left: 20px;
}

li { margin-bottom: 3px; }
li p { margin: 0; }

/* ── Blockquote (> texto) ───────────────────────── */
blockquote {
    background: #fef9c3;
    border-left: 4px solid #eab308;
    margin: 10px 0;
    padding: 8px 12px;
    border-radius: 0 4px 4px 0;
    font-size: 9pt;
    color: #713f12;
    page-break-inside: avoid;
}

blockquote p { margin: 0; }

/* ── Linha horizontal ───────────────────────────── */
hr {
    border: none;
    border-top: 1px solid #e2e8f0;
    margin: 20px 0;
}

/* ── Quebra de página forçada ───────────────────── */
h2 { page-break-before: auto; }
h2:first-of-type { page-break-before: avoid; }

/* ── Capa / título principal ────────────────────── */
.cover {
    text-align: center;
    padding: 40px 0 30px 0;
    margin-bottom: 10px;
}
"""

HTML_TEMPLATE = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Documentação dos Indicadores — BI SAS Datahub</title>
<style>{CSS}</style>
</head>
<body>
{html_body}
</body>
</html>"""

# Gera o PDF
font_config = weasyprint.text.fonts.FontConfiguration()
html_doc = weasyprint.HTML(string=HTML_TEMPLATE, base_url="/")
css_obj = weasyprint.CSS(string=CSS, font_config=font_config)

html_doc.write_pdf(
    pdf_path,
    stylesheets=[css_obj],
    font_config=font_config,
    presentational_hints=True
)

print(f"PDF gerado: {pdf_path}")
print(f"Tamanho: {pdf_path.stat().st_size / 1024:.1f} KB")
