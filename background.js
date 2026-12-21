const menuId = "toggle-video";
const startTitle = "Record tab video (30 seconds max)";
const stopTitle = "Stop and save video";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: menuId, contexts: ["action"], title: startTitle });
});

chrome.commands.onCommand.addListener((command, tab) => {
  if (command === menuId) toggleVideo(tab);
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === menuId) toggleVideo(tab);
});

async function showStatus(recording, error) {
  const title = error || (recording ? stopTitle : startTitle);
  await Promise.all([
    chrome.action.setBadgeBackgroundColor({ color: "#ba1525" }),
    chrome.action.setBadgeText({ text: error ? "!" : recording ? "REC" : "" }),
    chrome.action.setTitle({ title: "Screenshot to clipboard • " + title }),
    chrome.contextMenus.update(menuId, { title: recording ? stopTitle : startTitle }),
  ]);
}

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "finished") showStatus(false, message.error);
});

// Keep the actual recording in the offscreen page so it survives worker suspension.
let busy = false;
async function toggleVideo(tab) {
  if (busy) return;
  busy = true;
  try {
    const contexts = await chrome.runtime.getContexts({ contextTypes: ["OFFSCREEN_DOCUMENT"] });
    if (!contexts.length) {
      await chrome.offscreen.createDocument({
        url: "recorder.html",
        reasons: ["USER_MEDIA", "BLOBS"],
        justification: "Record a silent tab video and download it as a WebM file.",
      });
    } else if (await chrome.runtime.sendMessage({ type: "stopIfRecording" })) {
      return;
    }

    const streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId: tab.id });
    const result = await chrome.runtime.sendMessage({ type: "start", streamId });
    if (result.error) throw new Error(result.error);
    await showStatus(true);
  } catch (error) {
    console.error(error);
    await showStatus(false, "Recording failed. " + error.message);
  } finally {
    busy = false;
  }
}
