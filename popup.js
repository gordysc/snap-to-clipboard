const statusEl = document.getElementById("status");
const thumbEl = document.getElementById("thumb");

async function captureToClipboard() {
  try {
    // Captures the rendered page area of the active tab: everything below
    // the toolbar / bookmark bar. Browser UI is never included.
    const dataUrl = await chrome.tabs.captureVisibleTab(
      chrome.windows.WINDOW_ID_CURRENT,
      { format: "png" }
    );

    const blob = await (await fetch(dataUrl)).blob();
    window.focus();
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);

    statusEl.textContent = "✓ Copied to clipboard";
    thumbEl.src = dataUrl;
    thumbEl.style.display = "block";
    setTimeout(() => window.close(), 1200);
  } catch (err) {
    statusEl.className = "error";
    const msg = String(err && err.message ? err.message : err);
    statusEl.textContent = /cannot be captured|chrome:\/\/|edge:\/\/|extensions gallery/i.test(msg)
      ? "Chrome doesn't allow screenshots of this page (chrome:// pages, Web Store, etc)."
      : "Couldn't take screenshot: " + msg;
  }
}

captureToClipboard();
