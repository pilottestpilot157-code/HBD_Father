# HBD--Father

## Google Drive photo gallery

The album lists public images and videos from the Drive folder configured in `album-config.js`. Uploading opens the Google Picker from the page and sends files directly to that folder.

1. In Google Cloud Console, enable both the Google Drive API and Google Picker API.
2. Create an API key and restrict it to both APIs and these website referrers:
   - `https://pilottestpilot157-code.github.io/*`
   - `http://localhost:8000/*` for local preview
   - `https://docs.google.com/*` for the Picker dialog
3. Create a Web application OAuth client ID. Add these authorized JavaScript origins:
   - `https://pilottestpilot157-code.github.io`
   - `http://localhost:8000`
4. Set `apiKey`, `clientId`, and the Cloud project number as `appId` in `album-config.js`. A client secret is not used in this browser app.
5. If the OAuth consent screen is in testing mode, add the uploading Google account as a test user.
6. Set the Drive folder to **Anyone with the link — Viewer**. The Google account uploading files needs Editor access.

The API key and OAuth client ID are visible in the public website, so keep the API and referrer restrictions enabled. The API key reads the public gallery; OAuth requests only the `drive.file` scope for uploads. If the gallery returns 403, check that the Drive API is enabled and the key's referrer/API restrictions match the settings above.
