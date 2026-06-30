/* =========================================================================
   Locale: en-US (default).
   `flag` is inline SVG (clipped to rounded corners by the .lang__flag box),
   chosen over flag emoji because Windows does not render emoji flags.
   ========================================================================= */

export default {
  code: "en-US",
  name: "English",
  flag: `<svg viewBox="0 0 24 16" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="16" fill="#b22234"/>
    <g fill="#fff">
      <rect y="1.231" width="24" height="1.231"/>
      <rect y="3.692" width="24" height="1.231"/>
      <rect y="6.154" width="24" height="1.231"/>
      <rect y="8.615" width="24" height="1.231"/>
      <rect y="11.077" width="24" height="1.231"/>
      <rect y="13.538" width="24" height="1.231"/>
    </g>
    <rect width="9.6" height="8.615" fill="#3c3b6e"/>
    <g fill="#fff">
      <circle cx="1.6" cy="1.4" r="0.45"/><circle cx="3.6" cy="1.4" r="0.45"/><circle cx="5.6" cy="1.4" r="0.45"/><circle cx="7.6" cy="1.4" r="0.45"/>
      <circle cx="2.6" cy="2.9" r="0.45"/><circle cx="4.6" cy="2.9" r="0.45"/><circle cx="6.6" cy="2.9" r="0.45"/>
      <circle cx="1.6" cy="4.4" r="0.45"/><circle cx="3.6" cy="4.4" r="0.45"/><circle cx="5.6" cy="4.4" r="0.45"/><circle cx="7.6" cy="4.4" r="0.45"/>
      <circle cx="2.6" cy="5.9" r="0.45"/><circle cx="4.6" cy="5.9" r="0.45"/><circle cx="6.6" cy="5.9" r="0.45"/>
      <circle cx="1.6" cy="7.4" r="0.45"/><circle cx="3.6" cy="7.4" r="0.45"/><circle cx="5.6" cy="7.4" r="0.45"/><circle cx="7.6" cy="7.4" r="0.45"/>
    </g>
  </svg>`,
  messages: {
    "app.documentTitle": "DS Vector — Image Converter",
    "app.tagline": "Load, preview and convert your images",

    "toolbar.add": "Add images",
    "toolbar.convert": "Convert",
    "toolbar.clear": "Clear",

    "dropzone.title": "Drag images here",
    "dropzone.description": "or click <strong>Add images</strong> to select from your computer",

    "card.remove": "Remove image",
    "card.removeHint": "Remove",
    "card.download": "Download SVG",
    "card.converted": "Converted",
    "card.skipped": "Skipped",
    "card.skippedHint": "Not a BW line art",

    "status.empty": "No images loaded",
    "status.loading": "Loading…",
    "status.converting": "Converting…",
    "status.count.one": "{count} image loaded",
    "status.count.other": "{count} images loaded",

    "notice.one": "{count} image skipped — {reason}",
    "notice.other": "{count} images skipped — {reason}",
    "reason.memory": "memory limit reached",
    "reason.format": "format not supported by the browser",
    "reason.size": "file too large",
    "reason.notLineArt": "not black-and-white line art",
    "reason.generic": "limit reached",

    "lang.switch": "Change language",
  },
};
