const LOREM_SHORT =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";

const LOREM_MULTI = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
].join("\n\n");

let lastContextEditable = null;
let lastFocusedEditable = null;

function isTextLikeInput(input) {
  if (input?.tagName !== "INPUT") return false;
  const t = (input.type || "text").toLowerCase();
  return (
    t === "text" ||
    t === "search" ||
    t === "url" ||
    t === "tel" ||
    t === "email" ||
    t === "password" ||
    t === "number" ||
    t === ""
  );
}

function isEditableElement(el) {
  if (!el?.nodeType || el.nodeType !== Node.ELEMENT_NODE) return false;
  if (el.closest?.("[contenteditable=false]")) return false;
  if (el.tagName === "TEXTAREA") return true;
  if (isTextLikeInput(el)) return true;
  if (el.isContentEditable) return true;
  return false;
}

function isSingleLineField(el) {
  return el.tagName === "INPUT" && isTextLikeInput(el);
}

/** Single-line inputs collapse newlines so multi-line content stays usable. */
function textForElement(el, text) {
  if (isSingleLineField(el)) {
    return text.replaceAll(/\s*\n\s*/g, " ").trim();
  }
  return text;
}

function setNativeValue(el, value) {
  const proto =
    el.tagName === "TEXTAREA"
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  if (setter) setter.call(el, value);
  else el.value = value;
}

function insertIntoInputOrTextarea(el, text) {
  const adjusted = textForElement(el, text);
  el.focus();
  setNativeValue(el, adjusted);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

function insertIntoContentEditable(el, text) {
  el.focus();
  const selection = globalThis.getSelection();
  if (
    selection?.rangeCount > 0 &&
    selection.anchorNode &&
    el.contains(selection.anchorNode)
  ) {
    const range = selection.getRangeAt(0);
    range.deleteContents();
    range.insertNode(document.createTextNode(text));
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }
  el.textContent = text;
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

function resolveText(variant) {
  if (variant === "short") return LOREM_SHORT;
  if (variant === "multi") return LOREM_MULTI;
  if (variant === "custom") {
    const entered = globalThis.prompt(
      "Enter text to insert:",
      LOREM_SHORT
    );
    if (entered === null) return null;
    return entered;
  }
  return null;
}

function insertText(target, text) {
  if (!target || !isEditableElement(target)) return false;
  if (target.isContentEditable) {
    insertIntoContentEditable(target, text);
  } else {
    insertIntoInputOrTextarea(target, text);
  }
  return true;
}

function pickEditableFromEvent(e) {
  const path = typeof e.composedPath === "function" ? e.composedPath() : [];
  for (const node of path) {
    if (node?.nodeType === Node.ELEMENT_NODE && isEditableElement(node)) {
      return node;
    }
  }
  return isEditableElement(e.target) ? e.target : null;
}

document.addEventListener(
  "focusin",
  (e) => {
    if (isEditableElement(e.target)) {
      lastFocusedEditable = e.target;
    }
  },
  true
);

document.addEventListener(
  "contextmenu",
  (e) => {
    const el = pickEditableFromEvent(e);
    if (el) {
      lastContextEditable = el;
      lastFocusedEditable = el;
    }
  },
  true
);

function resolveInsertTarget() {
  const candidates = [
    lastContextEditable,
    lastFocusedEditable,
    document.activeElement,
  ];
  for (const el of candidates) {
    if (el?.isConnected && isEditableElement(el)) {
      return el;
    }
  }
  return null;
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type !== "INSERT_LOREM") return;

  const target = resolveInsertTarget();

  const raw = resolveText(msg.variant);
  if (raw === null) {
    sendResponse({
      ok: false,
      cancelled: msg.variant === "custom",
    });
    return;
  }

  const ok = insertText(target, raw);
  sendResponse({ ok });
});
