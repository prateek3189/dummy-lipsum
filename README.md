# Lorem Ipsum — Chrome extension

Insert dummy Lorem ipsum text into inputs, textareas, and contenteditable fields using the right‑click menu.

## Install in Chrome (Load unpacked)

These steps match installing any unpacked extension during development.

1. **Open the Extensions page**  
   In Chrome’s address bar, go to:  
   `chrome://extensions`

2. **Turn on Developer mode**  
   Use the **Developer mode** toggle in the top‑right corner of the page.

3. **Load the extension**  
   Click **Load unpacked**.

4. **Choose this folder**  
   Select the folder that contains **`manifest.json`** for this project — the `chrome-extension` directory in this repository:

   ```
   …/dummy-lipsum/chrome-extension
   ```

   You must pick the folder itself, not a parent folder.

5. **Confirm**  
   The extension **“Lorem Ipsum — fill inputs”** should appear in the list and show as enabled.

### After you change the code

On `chrome://extensions`, find this extension and click **Reload** so Chrome picks up changes to `manifest.json`, `background.js`, or `content.js`.

## How to use

1. Open any website with a text field.
2. **Right‑click** inside an input, textarea, or editable area.
3. Open **Lorem ipsum** in the context menu, then choose:
   - **Short paragraph**
   - **Multiple paragraphs**
   - **Custom…** (opens a prompt for your own text)

The menu appears under the **editable** context (same class of targets Chrome uses for spelling and similar items).

## Limitations

- Built‑in Chrome pages (`chrome://`, the Chrome Web Store, etc.) do not run extensions; try a normal website to test.
- If the menu never appears, reload the extension and confirm you loaded the correct folder.

## Publishing to the Chrome Web Store

To distribute publicly, package a ZIP of **only** the contents of this `chrome-extension` folder (including `manifest.json`) and upload it in the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole). A one‑time developer registration fee applies.
