#!/usr/bin/env python3
"""
Gera o PDF da documentação dos indicadores com screenshots reais do frontend.
"""
import base64
import markdown
import weasyprint
from pathlib import Path

MD_PATH   = Path("/home/user/sasgp-Coplan/DOCUMENTACAO_INDICADORES.md")
PDF_PATH  = Path("/home/user/sasgp-Coplan/DOCUMENTACAO_INDICADORES.pdf")
SHOTS_DIR = Path("/home/user/sasgp-Coplan/screenshots")


def img_b64(filename: str) -> str:
    """Converte imagem PNG para base64 inline."""
    data = (SHOTS_DIR / filename).read_bytes()
    b64  = base64.b64encode(data).decode()
    return f"data:image/png;base64,{b64}"


# ── CSS ───────────────────────────────────────────────────────────────────────
CSS = """
@page {
    size: A4;
    margin: 18mm 16mm 18mm 16mm;
    @top-center {
        content: "Documentação de Indicadores — BI SAS Datahub";
        font-family: 'Segoe UI', Arial, sans-serif;
        font-size: 7.5pt;
        color: #94a3b8;
    }
    @bottom-right {
        content: "Pág. " counter(page) " de " counter(pages);
        font-family: 'Segoe UI', Arial, sans-serif;
        font-size: 7.5pt;
        color: #94a3b8;
    }
}

* { box-sizing: border-box; }

body {
    font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
    font-size: 9.5pt;
    line-height: 1.65;
    color: #1e293b;
}

/* ── Headings ── */
h1 {
    font-size: 19pt; font-weight: 700; color: #0f172a;
    border-bottom: 3px solid #2563eb;
    padding-bottom: 8px; margin: 0 0 20px 0;
}
h2 {
    font-size: 13pt; font-weight: 700; color: #1e40af;
    border-left: 4px solid #3b82f6; padding-left: 10px;
    margin: 26px 0 10px 0; page-break-after: avoid;
}
h3 {
    font-size: 11pt; font-weight: 600; color: #1d4ed8;
    margin: 18px 0 6px 0; page-break-after: avoid;
}
h4 { font-size: 10pt; font-weight: 600; color: #374151; margin: 12px 0 4px 0; }

p   { margin: 0 0 7px 0; }
strong { color: #0f172a; font-weight: 600; }

/* ── Código ── */
code {
    font-family: 'Cascadia Code', 'Fira Code', 'Courier New', monospace;
    font-size: 8pt;
    background: #f1f5f9; color: #c026d3;
    padding: 1px 5px; border-radius: 3px; border: 1px solid #e2e8f0;
}
pre {
    background: #0f172a; color: #e2e8f0;
    border-radius: 6px; padding: 12px 14px;
    margin: 8px 0 12px 0; overflow-x: auto;
    font-family: 'Cascadia Code', 'Fira Code', monospace;
    font-size: 7.6pt; line-height: 1.5;
    page-break-inside: avoid;
    border-left: 3px solid #3b82f6;
}
pre code { background: transparent; color: #e2e8f0; padding: 0; border: none; }

/* ── Tabelas ── */
table {
    width: 100%; border-collapse: collapse;
    margin: 10px 0 14px 0; font-size: 8.8pt;
    page-break-inside: avoid;
}
thead tr { background: #1e40af; color: #fff; }
thead th { padding: 6px 10px; text-align: left; font-size: 8.5pt; font-weight: 600; }
tbody tr:nth-child(even) { background: #f8fafc; }
tbody tr:nth-child(odd)  { background: #fff; }
tbody td {
    padding: 5px 10px; border-bottom: 1px solid #e2e8f0;
    color: #334155; vertical-align: top;
}
tbody td:first-child { font-weight: 500; color: #1e293b; }

/* ── Listas ── */
ul, ol { margin: 5px 0 8px 0; padding-left: 18px; }
li { margin-bottom: 2px; }

/* ── Blockquote ── */
blockquote {
    background: #fef9c3; border-left: 4px solid #eab308;
    margin: 8px 0; padding: 7px 12px;
    border-radius: 0 4px 4px 0; font-size: 9pt; color: #713f12;
    page-break-inside: avoid;
}
blockquote p { margin: 0; }

hr { border: none; border-top: 1px solid #e2e8f0; margin: 18px 0; }

/* ── Imagens ── */
.screenshot-block {
    margin: 12px 0 16px 0;
    page-break-inside: avoid;
}
.screenshot-block img {
    width: 100%;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    box-shadow: 0 2px 8px rgba(0,0,0,.12);
    display: block;
}
.screenshot-caption {
    text-align: center;
    font-size: 8pt;
    color: #64748b;
    margin-top: 4px;
    font-style: italic;
}
"""

# ── Lê o markdown ─────────────────────────────────────────────────────────────
with open(MD_PATH, encoding="utf-8") as f:
    md_content = f.read()

md_ext = ["tables", "fenced_code", "codehilite", "toc", "extra"]
html_body = markdown.markdown(md_content, extensions=md_ext)

# ── Blocos de screenshot ──────────────────────────────────────────────────────
def screenshot_block(filename: str, caption: str) -> str:
    src = img_b64(filename)
    return f"""
<div class="screenshot-block">
  <img src="{src}" alt="{caption}" />
  <p class="screenshot-caption">{caption}</p>
</div>"""

# Injeta screenshots no HTML após os títulos de cada seção
SCREENSHOTS = [
    (
        "## 3. Seção: Análise Mensal dos Atendimentos",
        screenshot_block("05_viewport_topo.png",
                         "Figura 1 — Visão geral da página inicial: seção 'Análise Mensal dos Atendimentos' e início do gráfico 'Estoque por Ano'")
        + screenshot_block("02_analise_mensal_card.png",
                           "Figura 2 — Carrossel de indicadores: Duração Média, Nota Média, Atendimentos Mensais e Finalizados Mensais")
        + screenshot_block("07_carrossel_estoque_acumulado.png",
                           "Figura 3 — Carrossel (continuação): Estoque Mensal e Total Acumulado"),
    ),
    (
        "## 4. Seção: Estoque por Ano",
        screenshot_block("04_estoque_por_ano.png",
                         "Figura 4 — Gráfico 'Estoque por Ano' com as 4 séries: Estoque (laranja), Acumulado (laranja escuro), Novos (verde), Finalizados (azul)"),
    ),
]

for marker, block_html in SCREENSHOTS:
    # Localiza a tag <h2> correspondente no HTML renderizado
    # e injeta o bloco de screenshots logo após o próximo <hr>
    anchor_text = marker.replace("## ", "").strip()
    # Tenta inserir após o primeiro <hr> seguinte à seção
    insert_after = f">{anchor_text}</h2>"
    if insert_after in html_body:
        html_body = html_body.replace(
            insert_after,
            f"{insert_after}\n{block_html}",
            1,
        )

# ── Template HTML final ───────────────────────────────────────────────────────
HTML = f"""<!DOCTYPE html>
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

# ── Gera o PDF ────────────────────────────────────────────────────────────────
font_config = weasyprint.text.fonts.FontConfiguration()
weasyprint.HTML(string=HTML, base_url="/").write_pdf(
    PDF_PATH,
    stylesheets=[weasyprint.CSS(string=CSS, font_config=font_config)],
    font_config=font_config,
    presentational_hints=True,
)

print(f"PDF gerado: {PDF_PATH}")
print(f"Tamanho: {PDF_PATH.stat().st_size / 1024:.0f} KB")
