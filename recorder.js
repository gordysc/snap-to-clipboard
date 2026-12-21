let current;
// Allow an in-progress download to pick up its blob before closing the page.
let idleTimer;
closeWhenIdle();

function closeWhenIdle() {
  idleTimer = setTimeout(() => window.close(), 60_000);
}

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message.type === "stopIfRecording") {
    if (current?.state === "recording") current.stop();
    respond(Boolean(current));
  } else if (message.type === "start") {
    clearTimeout(idleTimer);
    startRecording(message.streamId).then(
      () => respond({}),
      error => {
        closeWhenIdle();
        respond({ error: error.message });
      },
    );
    return true;
  }
});

async function startRecording(streamId) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      mandatory: {
        chromeMediaSource: "tab",
        chromeMediaSourceId: streamId,
        maxWidth: 1280,
        maxHeight: 720,
        maxFrameRate: 15,
      },
    },
  });

  const release = () => stream.getTracks().forEach(track => track.stop());
  try {
    const mimeType = ["video/webm;codecs=av1", "video/webm;codecs=vp9", "video/webm"]
      .find(type => MediaRecorder.isTypeSupported(type));
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 400_000 });
    const chunks = [];
    let error;
    recorder.ondataavailable = event => {
      if (event.data.size) chunks.push(event.data);
    };
    recorder.onerror = event => { error = event.error.message; };
    recorder.onstop = () => {
      clearTimeout(timeout);
      release();
      current = undefined;
      closeWhenIdle();
      if (chunks.length) download(new Blob(chunks, { type: "video/webm" }));
      else error ||= "No video was captured.";
      chrome.runtime.sendMessage({ type: "finished", error });
    };
    recorder.start();
    current = recorder;
    const timeout = setTimeout(() => {
      if (recorder.state === "recording") recorder.stop();
    }, 30_000);
  } catch (error) {
    release();
    throw error;
  }
}

function download(blob) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "snap-" + new Date().toISOString().replaceAll(":", "-") + ".webm";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
