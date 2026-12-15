// Jump to one setting row (id="setting-<key>") and flash it, as the quick search does.

let timer = 0;

/** Waits up to 4s for the row to mount (the page may still be loading), then scrolls and flashes it. */
export function flashSetting(key: string) {
  const until = Date.now() + 4000;
  window.clearTimeout(timer);
  const tick = () => {
    const el = document.getElementById(`setting-${key}`);
    if (!el) {
      if (Date.now() < until) timer = window.setTimeout(tick, 50);
      return;
    }
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.remove("setting-flash");
    void el.offsetWidth;
    el.classList.add("setting-flash");
  };
  tick();
}
