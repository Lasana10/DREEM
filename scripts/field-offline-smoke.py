"""Run after npm run build with Playwright, Chromium and poppler-utils."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright

with TemporaryDirectory() as temp, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page()
    page.set_default_timeout(10000)
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory="dist")) as server:
        url = "http://127.0.0.1:" + str(server.server_port)
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            page.goto(url)
            page.wait_for_function("navigator.serviceWorker.controller !== null")
        finally:
            server.shutdown()
    page.context.set_offline(True)
    page.reload(wait_until="domcontentloaded")
    page.wait_for_selector("#root > *")
    page.goto(url + "/field.html")
    for width in (360, 768, 1280):
        page.set_viewport_size({"width": width, "height": 800})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    pdf = Path(temp) / "sheets.pdf"
    for choice, count in [("", 10), ("1", 1)]:
        page.select_option("select", choice)
        assert page.locator("section:visible").count() == count
        page.pdf(path=str(pdf), format="A4")
        text = subprocess.check_output(["pdftotext", str(pdf), "-"]).decode()
        assert text.count("\f") == count
        assert "Equal groups" in text
        assert ("coaching" in text) == (count == 10)
    page.evaluate("""async () => {
        const name = (await caches.keys()).find(n => n.startsWith('dreem-shell'));
        const cache = await caches.open(name);
        const path = (await cache.keys()).find(r => r.url.endsWith('.js'));
        if (!await cache.delete(path)) throw Error('cache eviction failed');
    }""")
    page.goto(url + "/offline-check")
    page.wait_for_selector('a[href="/field.html"]')
    browser.close()
    print("Offline shell, print selection, layout and eviction fallback passed")
