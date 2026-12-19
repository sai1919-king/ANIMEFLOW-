# AnimeFlow AI Studio

An Android-friendly installable web app for assembling original anime-style short videos.

## Current MVP
- Story idea to editable four-scene outline using a local template helper.
- Editable scene titles and subtitles.
- Upload original or licensed scene artwork.
- Preview narration with voices available on the device/browser.
- Upload narration audio to include voiceover in the video.
- Preview scene motion with gentle pan and zoom.
- Approval checkbox required before export.
- Export a vertical WebM video to the device.
- PWA shell can be installed from a supported mobile browser.

## Android use
Open the deployed site in Chrome on Android, open the browser menu, then choose Add to Home screen or Install app when offered.

## Important limitations
- This starter does not generate anime images or write scripts using a remote AI model. It organises your idea locally; add artwork you own or are licensed to use.
- Browser speech synthesis is only a preview and is not embedded in the exported video. Upload a narration audio file to include voiceover.
- Export format is WebM, not MP4. Browser support varies; use a current Chromium-based browser.
- Nothing is uploaded or published automatically. Export stays under creator control.
- No API keys or paid subscriptions are required for this MVP. Future AI generation features may have free-tier quotas and must be configured separately.

## Run locally
Serve this folder with any static HTTP server. Service-worker installation requires HTTPS or localhost.

## GitHub Actions
The workflow validates JavaScript syntax and packages the static site as an artifact on pushes to the main branch and pull requests.