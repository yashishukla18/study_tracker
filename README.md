# Study Tracker Chrome Extension

A lightweight Chrome extension for tracking your study subjects and topics. Use it to add subjects, manage topics, and mark your progress as complete.

## Features

- Add and rename subjects
- Add topics for each subject
- Mark topics as done
- Delete subjects and topics
- Persist data using `chrome.storage.local`

## Installation

1. Open Chrome and go to `chrome://extensions/`.
2. Toggle on `Developer mode` in the top-right corner.
3. Click `Load unpacked`.
4. Select the `chrome_extension` folder in this project.
5. The extension should appear in the toolbar.

## Usage

1. Click the extension icon in the Chrome toolbar.
2. Add a new subject using the input field.
3. Add topics inside each subject card.
4. Click the checkbox to mark topics as complete.
5. Use the edit and delete buttons to manage subjects and topics.

## Files

- `manifest.json` — Chrome extension manifest
- `popup.html` — extension popup UI
- `popup.css` — popup styling
- `popup.js` — extension logic

## Notes

- This extension uses Manifest V3.
- Data is saved locally in the browser storage.
