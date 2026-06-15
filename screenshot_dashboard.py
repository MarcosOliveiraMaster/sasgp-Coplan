#!/usr/bin/env python3
"""
Captura screenshots das seções "Análise Mensal dos Atendimentos"
e "Estoque por Ano" do dashboard, interceptando as APIs com dados mockados.
"""
import asyncio
import json
import os
from pathlib import Path

from playwright.async_api import async_playwright

BASE_URL = "http://localhost:3000"
SCREENSHOTS_DIR = Path("/home/user/sasgp-Coplan/screenshots")
SCREENSHOTS_DIR.mkdir(exist_ok=True)

# ── Dados mockados ──────────────────────────────────────────────────────────

MOCK_HOME = {
    "averageServiceTime": "38.4",
    "averageServiceTimeGrowthRate": -5.2,
    "servicesRatedPercent": "42.0",
    "last30DaysServicesQuantity": 312,
    "servicesQuantityGrowthRate": 8.7,
    "last7DaysServicesQuantity": 74,
    "last12MonthsServicesQuantity": 3840,
    "last30DaysFinishedServicesQuantity": 278,
    "finishedServicesGrowthRate": 12.3,
    "last7DaysFinishedServicesQuantity": 61,
    "last12MonthsFinishedServicesQuantity": 3210,
    "activeEmployees": 18,
    "averageIncome": "4850.00",
    "last30DaysStock": 34,
    "stockGrowthRate": -15.8,
    "last7DaysStock": 13,
    "last12MonthsStock": 630,
    "last30DaysAverageRates": "4.3",
    "averageRateGrowthRate": 2.1,
    "totalAccumulatedServices": 1247,
    "last30DaysServicesQuantityByDay": [],
    "last30DaysFinishedServicesQuantityByDay": [],
    "last30DaysServicesStockByDay": [],
    "last7DaysServicesQuantityByDay": [],
    "last7DaysFinishedServicesQuantityByDay": [],
    "last12MonthsServicesQuantityByMonth": [],
    "last12MonthsFinishedServicesQuantityByMonth": [],
    "last12MonthsServicesStockByMonth": [],
    "last3YearsServicesQuantityByYear": [],
    "last3YearsFinishedServicesQuantityByYear": [],
    "last3yearsServicesStockByYear": [],
    "servicesQuantityByClient": [],
    "employeesBySector": [],
    "employeesAbsencesByReason": [],
    "servicesByChannel": [
        {"channel": "OS", "quantity": 198},
        {"channel": "Chat", "quantity": 114},
    ],
}

MOCK_NEW_VS_FINISHED = {
    "totalYears": [2022, 2023, 2024, 2025],
    "servicesQuantityByMonthByYear": [
        {"date": "2024-01-01T00:00:00Z", "quantity": 210},
        {"date": "2024-02-01T00:00:00Z", "quantity": 195},
        {"date": "2024-03-01T00:00:00Z", "quantity": 280},
        {"date": "2024-04-01T00:00:00Z", "quantity": 260},
        {"date": "2024-05-01T00:00:00Z", "quantity": 320},
        {"date": "2024-06-01T00:00:00Z", "quantity": 298},
        {"date": "2024-07-01T00:00:00Z", "quantity": 275},
        {"date": "2024-08-01T00:00:00Z", "quantity": 310},
        {"date": "2024-09-01T00:00:00Z", "quantity": 290},
        {"date": "2024-10-01T00:00:00Z", "quantity": 340},
        {"date": "2024-11-01T00:00:00Z", "quantity": 325},
        {"date": "2024-12-01T00:00:00Z", "quantity": 280},
    ],
    "finishedServicesQuantityByMonth": [
        {"date": "2024-01-01T00:00:00Z", "quantity": 185},
        {"date": "2024-02-01T00:00:00Z", "quantity": 170},
        {"date": "2024-03-01T00:00:00Z", "quantity": 250},
        {"date": "2024-04-01T00:00:00Z", "quantity": 240},
        {"date": "2024-05-01T00:00:00Z", "quantity": 295},
        {"date": "2024-06-01T00:00:00Z", "quantity": 278},
        {"date": "2024-07-01T00:00:00Z", "quantity": 255},
        {"date": "2024-08-01T00:00:00Z", "quantity": 288},
        {"date": "2024-09-01T00:00:00Z", "quantity": 270},
        {"date": "2024-10-01T00:00:00Z", "quantity": 315},
        {"date": "2024-11-01T00:00:00Z", "quantity": 302},
        {"date": "2024-12-01T00:00:00Z", "quantity": 260},
    ],
    "stockServicesQuantityByMonthByYear": [
        {"date": "2024-01-01T00:00:00Z", "quantity": 25},
        {"date": "2024-02-01T00:00:00Z", "quantity": 25},
        {"date": "2024-03-01T00:00:00Z", "quantity": 30},
        {"date": "2024-04-01T00:00:00Z", "quantity": 20},
        {"date": "2024-05-01T00:00:00Z", "quantity": 25},
        {"date": "2024-06-01T00:00:00Z", "quantity": 20},
        {"date": "2024-07-01T00:00:00Z", "quantity": 20},
        {"date": "2024-08-01T00:00:00Z", "quantity": 22},
        {"date": "2024-09-01T00:00:00Z", "quantity": 20},
        {"date": "2024-10-01T00:00:00Z", "quantity": 25},
        {"date": "2024-11-01T00:00:00Z", "quantity": 23},
        {"date": "2024-12-01T00:00:00Z", "quantity": 20},
    ],
    "accumulatedServicesQuantityByMonth": [
        {"date": "2024-01-01T00:00:00Z", "quantity": 980},
        {"date": "2024-02-01T00:00:00Z", "quantity": 1005},
        {"date": "2024-03-01T00:00:00Z", "quantity": 1035},
        {"date": "2024-04-01T00:00:00Z", "quantity": 1055},
        {"date": "2024-05-01T00:00:00Z", "quantity": 1080},
        {"date": "2024-06-01T00:00:00Z", "quantity": 1100},
        {"date": "2024-07-01T00:00:00Z", "quantity": 1120},
        {"date": "2024-08-01T00:00:00Z", "quantity": 1142},
        {"date": "2024-09-01T00:00:00Z", "quantity": 1162},
        {"date": "2024-10-01T00:00:00Z", "quantity": 1187},
        {"date": "2024-11-01T00:00:00Z", "quantity": 1210},
        {"date": "2024-12-01T00:00:00Z", "quantity": 1230},
    ],
    "last7DaysServicesQuantityByDay": [],
    "last7DaysFinishedServicesQuantityByDay": [],
    "last7DaysServicesStockByDay": [],
    "last7DaysAccumulatedServicesQuantityByDay": [],
    "last30DaysServicesQuantityByDay": [],
    "last30DaysFinishedServicesQuantityByDay": [],
    "last30DaysServicesStockByDay": [],
    "last30DaysAccumulatedServicesQuantityByDay": [],
    "last12MonthsServicesQuantityByMonth": [
        {"date": "2024-07-01T00:00:00Z", "quantity": 275},
        {"date": "2024-08-01T00:00:00Z", "quantity": 310},
        {"date": "2024-09-01T00:00:00Z", "quantity": 290},
        {"date": "2024-10-01T00:00:00Z", "quantity": 340},
        {"date": "2024-11-01T00:00:00Z", "quantity": 325},
        {"date": "2024-12-01T00:00:00Z", "quantity": 280},
    ],
    "last12MonthsFinishedServicesQuantityByMonth": [],
    "last12MonthsServicesStockByMonth": [],
    "last12MonthsAccumulatedServicesQuantityByMonth": [],
    "last3YearsServicesQuantityByYear": [
        {"date": "2022-01-01T00:00:00Z", "quantity": 2800},
        {"date": "2023-01-01T00:00:00Z", "quantity": 3200},
        {"date": "2024-01-01T00:00:00Z", "quantity": 3583},
    ],
    "last3YearsFinishedServicesQuantityByYear": [
        {"date": "2022-01-01T00:00:00Z", "quantity": 2500},
        {"date": "2023-01-01T00:00:00Z", "quantity": 2900},
        {"date": "2024-01-01T00:00:00Z", "quantity": 3308},
    ],
    "last3YearsServicesStockByYear": [
        {"date": "2022-01-01T00:00:00Z", "quantity": 300},
        {"date": "2023-01-01T00:00:00Z", "quantity": 300},
        {"date": "2024-01-01T00:00:00Z", "quantity": 275},
    ],
    "last3YearsAccumulatedServicesQuantityByYear": [
        {"date": "2022-01-01T00:00:00Z", "quantity": 720},
        {"date": "2023-01-01T00:00:00Z", "quantity": 900},
        {"date": "2024-01-01T00:00:00Z", "quantity": 1247},
    ],
}

MOCK_PRODUCTS = {
    "1": "Fiscal",
    "2": "Contabil",
    "3": "Folha de Pagamento",
    "4": "Patrimônio",
    "5": "Outros",
}

MOCK_QUANTITIES = {
    "totalServicesQuantity": 312,
    "finishedServicesQuantity": 278,
    "totalServicesStock": 34,
    "totalAccumulated": 1247,
    "servicesQuantityByChannel": [
        {"channel": "OS", "quantity": 198},
        {"channel": "Chat", "quantity": 114},
    ],
    "servicesQuantityByProduct": [
        {"product": "Fiscal", "quantity": 98},
        {"product": "Contábil", "quantity": 87},
        {"product": "Folha", "quantity": 65},
        {"product": "Patrimônio", "quantity": 42},
        {"product": "Outros", "quantity": 20},
    ],
}

import base64

def make_jwt():
    header = base64.urlsafe_b64encode(
        json.dumps({"alg": "HS256", "typ": "JWT"}).encode()
    ).rstrip(b"=").decode()
    payload = base64.urlsafe_b64encode(
        json.dumps({
            "id": 1, "name": "Admin",
            "email": "admin@coplan.com.br",
            "permission": "D",
            "iat": 1700000000, "exp": 9999999999,
        }).encode()
    ).rstrip(b"=").decode()
    return f"{header}.{payload}.fakesignature"

FAKE_JWT = make_jwt()
FAKE_TOKEN_OBJ = {"token": FAKE_JWT, "user": {"name": "Admin", "permission": "D"}}
FAKE_TOKEN = json.dumps(FAKE_TOKEN_OBJ)


async def run():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(
            executable_path="/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
            args=[
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-dev-shm-usage",
                "--disable-gpu",
            ],
        )
        context = await browser.new_context(
            viewport={"width": 1600, "height": 900},
            locale="pt-BR",
        )

        # ── Injeta token para bypassar login ──────────────────────────────
        # useLocalStorage de @uidotdev/usehooks lê JSON.parse do localStorage
        _token_js = FAKE_TOKEN  # sem aspas simples no valor, seguro usar direto
        await context.add_init_script(
            f"window.localStorage.setItem('@datahub-token', {json.dumps(FAKE_TOKEN)});"
        )

        # ── Intercepta todas as chamadas de API ────────────────────────────
        async def mock_route(route):
            url = route.request.url
            if "/indices/home" in url:
                await route.fulfill(
                    status=200,
                    content_type="application/json",
                    body=json.dumps(MOCK_HOME),
                )
            elif "/services/new_vs_finished" in url:
                await route.fulfill(
                    status=200,
                    content_type="application/json",
                    body=json.dumps(MOCK_NEW_VS_FINISHED),
                )
            elif "/products" in url:
                await route.fulfill(
                    status=200,
                    content_type="application/json",
                    body=json.dumps(MOCK_PRODUCTS),
                )
            elif "/services/quantities" in url:
                await route.fulfill(
                    status=200,
                    content_type="application/json",
                    body=json.dumps(MOCK_QUANTITIES),
                )
            elif "/services/quantities/channel" in url:
                await route.fulfill(
                    status=200,
                    content_type="application/json",
                    body=json.dumps({"servicesQuantityByChannel": MOCK_QUANTITIES["servicesQuantityByChannel"]}),
                )
            elif "/services/quantities/product" in url:
                await route.fulfill(
                    status=200,
                    content_type="application/json",
                    body=json.dumps({"servicesQuantityByProduct": MOCK_QUANTITIES["servicesQuantityByProduct"]}),
                )
            elif "users/login" in url or "users/me" in url:
                await route.fulfill(
                    status=200,
                    content_type="application/json",
                    body=FAKE_TOKEN,
                )
            else:
                await route.continue_()

        await context.route("**/*", mock_route)

        page = await context.new_page()

        # ── Navega para o dashboard ────────────────────────────────────────
        print("Navegando para o dashboard...")
        await page.goto(f"{BASE_URL}/", wait_until="domcontentloaded", timeout=30000)

        # Garante que o token está no localStorage e recarrega
        await page.evaluate(
            f"window.localStorage.setItem('@datahub-token', {json.dumps(FAKE_TOKEN)});"
        )
        print("Token injetado. Recarregando...")
        await page.reload(wait_until="networkidle", timeout=30000)
        await page.wait_for_timeout(6000)

        print(f"URL após reload: {page.url}")

        # Se ainda estiver no login, força navegação
        if "sign-in" in page.url or page.url == f"{BASE_URL}/sign-in":
            await page.evaluate(
                f"window.localStorage.setItem('@datahub-token', {json.dumps(FAKE_TOKEN)});"
            )
            await page.goto(f"{BASE_URL}/", wait_until="networkidle", timeout=30000)
            await page.wait_for_timeout(6000)

        print(f"URL final: {page.url}")

        # Aguarda elementos críticos ou timeout
        try:
            await page.wait_for_selector(".card", timeout=10000)
        except:
            print("  → .card não encontrado, continuando mesmo assim")

        await page.wait_for_timeout(4000)

        # ── Screenshot 1: Página completa do dashboard ─────────────────────
        print("Capturando página completa...")
        await page.screenshot(
            path=str(SCREENSHOTS_DIR / "01_dashboard_completo.png"),
            full_page=True,
        )
        print("✓ Screenshot 1: Dashboard completo")

        # ── Screenshot 2: Seção Análise Mensal (carrossel) ─────────────────
        print("Buscando seção Análise Mensal...")
        try:
            # Tenta localizar pelo título
            card = page.locator("text=Análise Mensal dos Atendimentos").first
            await card.wait_for(timeout=8000)
            card_parent = page.locator(".card").filter(has=page.locator("text=Análise Mensal dos Atendimentos")).first
            await card_parent.screenshot(path=str(SCREENSHOTS_DIR / "02_analise_mensal_card.png"))
            print("✓ Screenshot 2: Seção Análise Mensal")
        except Exception as e:
            print(f"  → Fallback para viewport: {e}")
            # Rola até encontrar e captura viewport
            await page.evaluate("document.querySelector('h5')?.scrollIntoView()")
            await page.screenshot(
                path=str(SCREENSHOTS_DIR / "02_analise_mensal_card.png"),
                clip={"x": 0, "y": 0, "width": 1600, "height": 500},
            )

        # ── Screenshot 3: Cada cartão do carrossel ─────────────────────────
        print("Capturando cartões individuais...")
        await page.evaluate("window.scrollTo(0, 0)")
        await page.wait_for_timeout(1000)
        # Captura a área dos cartões Swiper
        try:
            swiper = page.locator(".swiper").first
            await swiper.screenshot(path=str(SCREENSHOTS_DIR / "03_carrossel_indicadores.png"))
            print("✓ Screenshot 3: Carrossel de indicadores")
        except Exception as e:
            print(f"  → Erro no carrossel: {e}")

        # ── Screenshot 4: Seção Estoque por Ano ───────────────────────────
        print("Buscando seção Estoque por Ano...")
        try:
            estoque_title = page.locator("text=Estoque por ano").first
            await estoque_title.wait_for(timeout=8000)
            await estoque_title.scroll_into_view_if_needed()
            await page.wait_for_timeout(2000)
            estoque_card = page.locator(".card").filter(has=page.locator("text=Estoque por ano")).first
            await estoque_card.screenshot(path=str(SCREENSHOTS_DIR / "04_estoque_por_ano.png"))
            print("✓ Screenshot 4: Estoque por Ano")
        except Exception as e:
            print(f"  → Fallback para scroll: {e}")
            await page.evaluate("window.scrollTo(0, 600)")
            await page.wait_for_timeout(1500)
            await page.screenshot(
                path=str(SCREENSHOTS_DIR / "04_estoque_por_ano.png"),
                clip={"x": 0, "y": 0, "width": 1600, "height": 700},
            )

        # ── Screenshot 5: Dashboard acima da dobra (header + carrossel) ────
        await page.evaluate("window.scrollTo(0, 0)")
        await page.wait_for_timeout(1000)
        await page.screenshot(
            path=str(SCREENSHOTS_DIR / "05_viewport_topo.png"),
            clip={"x": 0, "y": 0, "width": 1600, "height": 900},
        )
        print("✓ Screenshot 5: Viewport topo (1600×900)")

        # ── Screenshot 6: Região do gráfico Estoque por Ano ───────────────
        await page.evaluate("window.scrollTo(0, 550)")
        await page.wait_for_timeout(1500)
        await page.screenshot(
            path=str(SCREENSHOTS_DIR / "06_viewport_grafico.png"),
            clip={"x": 0, "y": 0, "width": 1600, "height": 900},
        )
        print("✓ Screenshot 6: Viewport gráfico")

        await browser.close()

    # Lista os screenshots gerados
    shots = sorted(SCREENSHOTS_DIR.glob("*.png"))
    print(f"\n{'='*50}")
    print(f"Screenshots gerados em: {SCREENSHOTS_DIR}")
    for s in shots:
        print(f"  {s.name}  ({s.stat().st_size // 1024} KB)")


asyncio.run(run())

async def capture_remaining_cards():
    """Captura os cartões restantes do carrossel navegando com as setas."""
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(
            executable_path="/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
            args=["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
        )
        context = await browser.new_context(viewport={"width": 1600, "height": 900}, locale="pt-BR")

        import base64, json as _json
        def _jwt():
            h = base64.urlsafe_b64encode(_json.dumps({"alg":"HS256","typ":"JWT"}).encode()).rstrip(b"=").decode()
            p = base64.urlsafe_b64encode(_json.dumps({"id":1,"name":"Admin","email":"admin@coplan.com.br","permission":"D","iat":1700000000,"exp":9999999999}).encode()).rstrip(b"=").decode()
            return f"{h}.{p}.fakesig"
        tok = _json.dumps({"token": _jwt(), "user": {"name": "Admin", "permission": "D"}})

        await context.add_init_script(
            f"window.localStorage.setItem('@datahub-token', {_json.dumps(tok)});"
        )

        async def _mock(route):
            url = route.request.url
            if "/indices/home" in url:
                await route.fulfill(status=200, content_type="application/json", body=_json.dumps(MOCK_HOME))
            elif "/services/new_vs_finished" in url:
                await route.fulfill(status=200, content_type="application/json", body=_json.dumps(MOCK_NEW_VS_FINISHED))
            elif "/products" in url:
                await route.fulfill(status=200, content_type="application/json", body=_json.dumps(MOCK_PRODUCTS))
            elif "/services/quantities" in url:
                await route.fulfill(status=200, content_type="application/json", body=_json.dumps(MOCK_QUANTITIES))
            else:
                await route.continue_()

        await context.route("**/*", _mock)
        page = await context.new_page()

        await page.goto(f"{BASE_URL}/", wait_until="domcontentloaded", timeout=30000)
        await page.evaluate(f"window.localStorage.setItem('@datahub-token', {_json.dumps(tok)});")
        await page.reload(wait_until="networkidle", timeout=30000)
        await page.wait_for_timeout(6000)

        # Navega o carrossel 2x para ver Estoque Mensal e Total Acumulado
        try:
            next_btn = page.locator(".swiper-button-next").first
            await next_btn.click()
            await page.wait_for_timeout(800)
            await next_btn.click()
            await page.wait_for_timeout(800)
            card = page.locator(".card").filter(has=page.locator("text=Análise Mensal dos Atendimentos")).first
            await card.screenshot(path=str(SCREENSHOTS_DIR / "07_carrossel_estoque_acumulado.png"))
            print("✓ Screenshot 7: Estoque Mensal + Total Acumulado visíveis")
        except Exception as e:
            print(f"Erro no carrossel extra: {e}")

        await browser.close()

asyncio.run(capture_remaining_cards())
