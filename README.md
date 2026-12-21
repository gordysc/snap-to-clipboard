# Snap to Clipboard

A Chrome extension for copying a visible tab as a PNG or saving up to 30 seconds of silent video as a WebM file. Captures stay on your device. The extension doesn't upload them.

## Install

You'll need Chrome 116 or later. There's no build step.

1. Clone the repository with `git clone https://github.com/gordysc/snap-to-clipboard.git`, or download and extract the ZIP from GitHub.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`.
4. Open Chrome's **Extensions** menu and pin **Snap to Clipboard** for easy access.

## Capture a tab

| Action | Windows / Linux | macOS | Toolbar |
| --- | --- | --- | --- |
| Copy a screenshot | Alt+Shift+S | Option+Shift+S | Click the extension icon |
| Start recording | Alt+Shift+V | Option+Shift+V | Right-click the icon and choose **Record tab video (30 seconds max)** |
| Stop and save | Alt+Shift+V | Option+Shift+V | Right-click the icon and choose **Stop and save video** |

**Screenshots** include only the visible part of the page. Chrome's toolbar and anything you'd need to scroll to see are excluded. When the preview appears, paste the PNG into an app that accepts images.

**Recordings** show a red **REC** badge on the extension icon. Stop early or let the recording finish automatically after 30 seconds. Chrome downloads a timestamped `snap-*.webm` file. Video is capped at 1280 × 720 and 15 frames per second, with no microphone or tab audio.

## Troubleshooting

- If a shortcut doesn't work, open `chrome://extensions/shortcuts` and assign an available key combination.
- If Chrome blocks a capture, try a regular webpage. Some internal pages and the Chrome Web Store restrict capture.
- If a **!** badge appears, hover over the icon to read the recording error.

## Development

The popup (`popup.js`) captures screenshots and writes them to the clipboard. The service worker (`background.js`) handles recording shortcuts, menu actions, and badge updates. An offscreen document (`recorder.html` and `recorder.js`) keeps recording even when Chrome suspends the worker.

After editing the extension, click **Reload** on its card at `chrome://extensions`. To check both capture paths, paste a screenshot into an image editor, then record a few seconds of scrolling and play the downloaded WebM.

## License

[MIT](LICENSE)
