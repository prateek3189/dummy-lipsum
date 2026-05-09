const MENU_ROOT = "lorem-ipsum-root";
const MENU_SHORT = "lorem-ipsum-short";
const MENU_MULTI = "lorem-ipsum-multi";
const MENU_CUSTOM = "lorem-ipsum-custom";

const VARIANT_BY_MENU_ID = {
  [MENU_SHORT]: "short",
  [MENU_MULTI]: "multi",
  [MENU_CUSTOM]: "custom",
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ROOT,
      title: "Lorem ipsum",
      contexts: ["editable"],
    });
    chrome.contextMenus.create({
      id: MENU_SHORT,
      parentId: MENU_ROOT,
      title: "Short paragraph",
      contexts: ["editable"],
    });
    chrome.contextMenus.create({
      id: MENU_MULTI,
      parentId: MENU_ROOT,
      title: "Multiple paragraphs",
      contexts: ["editable"],
    });
    chrome.contextMenus.create({
      id: MENU_CUSTOM,
      parentId: MENU_ROOT,
      title: "Custom…",
      contexts: ["editable"],
    });
  });
});

function sendInsertMessage(tabId, variant, frameId) {
  const payload = { type: "INSERT_LOREM", variant };
  const onDone = () => {
    const err = chrome.runtime.lastError;
    if (err) {
      console.warn("[Lorem ipsum]", err.message);
    }
  };

  // Never pass `undefined` as the options argument — Chrome can treat it like
  // the response callback and skip delivering the message.
  if (typeof frameId === "number") {
    chrome.tabs.sendMessage(tabId, payload, { frameId }, onDone);
  } else {
    chrome.tabs.sendMessage(tabId, payload, onDone);
  }
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const variant = VARIANT_BY_MENU_ID[info.menuItemId];
  if (!variant || tab?.id == null) {
    return;
  }

  sendInsertMessage(tab.id, variant, info.frameId);
});
