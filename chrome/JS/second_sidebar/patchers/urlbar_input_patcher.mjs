// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. https://mozilla.org/MPL/2.0/

export class UrlbarInputPatcher {
  /**
   * Keep Firefox from trying to format URLs before the panel has a layout.
   * @param {Window} panel
   */
  static patch(panel) {
    const input = panel.document.querySelector("#urlbar-input");
    if (input) ChromeUtils.defineLazyGetter(input, "editor", () => null);
    const urlbar = panel.gURLBar;
    if (!urlbar) return;
    const afterTabSelectAndFocusChange = urlbar._afterTabSelectAndFocusChange;
    if (typeof afterTabSelectAndFocusChange !== "function") return;

    urlbar._afterTabSelectAndFocusChange = function (...args) {
      // The nested urlbar may have no view. Its focus handler must not
      // interrupt tab removal before the temporary panel is deleted.
      if (!this.view) return;
      return afterTabSelectAndFocusChange.apply(this, args);
    };
  }

  /**
   * Bind navigation only after this panel's own delayed startup has finished.
   * @param {Window} panel
   */
  static enableNavigation(panel) {
    const root = panel.document.documentElement;
    if (!root.classList.contains("sb2-webpanels-window")) return;
    if (root.hasAttribute("sb2-navbar-ready")) return;

    const bar = panel.gURLBar;
    if (!bar?.inputField || bar.readOnly || bar === window.gURLBar) return;
    if (!bar.view) {
      addAddressField(panel, bar);
    } else {
      const controller = parentController(bar);
      if (controller && controller === parentController(window.gURLBar)) return;
      connectAddressBar(panel, bar, controller);
    }

    panel.document
      .getElementById("navigator-toolbox")
      .removeAttribute("hidden");
    root.setAttribute("sb2-navbar-ready", "");
  }
}

function parentController(bar) {
  return bar?.controller?.parentController ?? bar?.parentController;
}

// Firefox 155 can create the input but fail to initialize its Urlbar actor
// in a subframe. Offer plain navigation without relying on that broken view.
function addAddressField(panel, bar) {
  const tabs = panel.gBrowser;
  const field = panel.document.createElementNS(
    "http://www.w3.org/1999/xhtml",
    "input",
  );
  field.id = "sb2-panel-url";
  field.type = "text";
  field.inputMode = "url";
  field.spellcheck = false;
  field.autocomplete = "off";
  field.setAttribute("aria-label", "面板網址");
  bar.after(field);

  const refresh = () => {
    field.value = Services.io.createExposableURI(tabs.currentURI).displaySpec;
    field.scrollLeft = 0;
  };
  const listener = { onLocationChange: refresh };
  tabs.addProgressListener(listener);
  tabs.tabContainer.addEventListener("TabSelect", refresh);
  panel.addEventListener(
    "unload",
    () => {
      tabs.removeProgressListener(listener);
      tabs.tabContainer.removeEventListener("TabSelect", refresh);
    },
    { once: true },
  );
  field.addEventListener("focus", () => field.select());
  field.addEventListener("blur", refresh);
  field.addEventListener("keydown", (event) => {
    if (!event.isTrusted || event.isComposing) return;
    if (event.key === "Escape") {
      field.blur();
      return;
    }
    if (event.key !== "Enter" || !field.value.trim()) return;
    event.preventDefault();
    let flags = Ci.nsIURIFixup.FIXUP_FLAG_FIX_SCHEME_TYPOS;
    if (bar.isPrivate) flags |= Ci.nsIURIFixup.FIXUP_FLAG_PRIVATE_CONTEXT;
    try {
      const { preferredURI } = Services.uriFixup.getFixupURIInfo(
        field.value.trim(),
        flags,
      );
      if (!["http", "https"].includes(preferredURI?.scheme)) {
        field.select();
        return;
      }
      panel.openWebLinkIn(preferredURI.spec, "current", {
        targetBrowser: tabs.selectedBrowser,
        allowInheritPrincipal: false,
      });
    } catch {
      field.select();
    }
  });
  refresh();
}

function connectAddressBar(panel, bar, controller) {
  const input = bar.inputField;
  // Undo the temporary editor override from patch() on this input only.
  if (Object.hasOwn(input, "editor") && input.editor === null) {
    delete input.editor;
  }

  // Recent Firefox builds initialize both the input and its controller with
  // topChromeWindow. Keep the native URL handling, including search and IME,
  // but move the panel's tab listeners and current-tab loads to its own window.
  const moveListeners = bar.browserWindow === window;
  const moveController = controller?.browserWindow === window;
  if (moveListeners) bar.disconnectedCallback();
  try {
    if (moveListeners) bar.browserWindow = panel;
    if (moveController) {
      Object.defineProperty(controller, "browserWindow", {
        configurable: true,
        value: panel,
      });
    }
  } finally {
    if (moveListeners) bar.connectedCallback();
  }

  // Closing a panel removes the editor's selection controller from layout.
  // Wait for the next visible tab before applying URL highlighting again.
  const box = panel.frameElement.closest("#sb2-box");
  const formatValue = bar.formatValue;
  if (box && typeof formatValue === "function") {
    bar.formatValue = function (...args) {
      if (!box.hidden) return formatValue.apply(this, args);
    };
  }
}
