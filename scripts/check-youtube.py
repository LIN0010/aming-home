"""Live YouTube smoke test. Requires Playwright, Chromium and YouTube access."""
import sys
from shutil import which
from playwright.sync_api import sync_playwright

url = sys.argv[1]
video = sys.argv[2] if len(sys.argv) > 2 else "https://youtu.be/M7lc1UVf-VE"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"),
                                 args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 1130, "height": 764})
    page.set_default_timeout(120000)
    page.on("requestfailed", lambda r: print(r.url.split("?")[0], r.failure))
    page.goto(url)
    page.locator('[aria-label="沙發左席・坐下"]').evaluate("button => button.click()")
    page.wait_for_function("!remote.hidden")
    page.evaluate("remote.click()")
    page.evaluate("url => videoLink.value = url", video)
    page.evaluate("watch.click()")
    page.wait_for_function("""() => !playTV.disabled || !externalTV.hidden""")
    if page.locator("#externalTV").is_visible():
        raise RuntimeError(page.locator("#tvMessage").inner_text())
    page.evaluate("""() => {
      window.original = document.querySelector('#display iframe')
      window.player = YT.get(original.id)
    }""")
    if page.locator("#playTV").inner_text() != "暫停":
        page.click("#playTV")
    previous = 0
    for step, mode in [('inline', 'screen'), ('expanded', 'cinema'), ('return', 'screen')]:
        if previous:
            page.evaluate("tvSize.click()")
        page.wait_for_function("""([mode, t]) => {
          const rect = original.getBoundingClientRect()
          return display.classList.contains(mode) && rect.width >= 200 &&
            rect.height >= 200 && document.elementFromPoint(
              rect.x + rect.width / 2, rect.y + rect.height / 2) === original &&
            player.getPlayerState() === 1 && player.getCurrentTime() > t + 2
        }""", arg=[mode, previous])
        assert page.evaluate("original === document.querySelector('#display iframe')")
        previous = page.evaluate("player.getCurrentTime()")
        print(step, previous)
        page.screenshot(path="youtube-" + step + ".png")
    browser.close()
