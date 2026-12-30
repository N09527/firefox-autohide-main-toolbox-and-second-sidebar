# Firefox Autohide Main Toolbox and Second Sidebar

把 Firefox 的自動隱藏工具列、Second Sidebar 和 Nova 圓角設定放進同一個 [`chrome/`](chrome) 資料夾。[下載完整 ZIP](https://github.com/N09527/firefox-autohide-main-toolbox-and-second-sidebar/archive/refs/heads/master.zip) 後就能安裝，之後更新也用同一套流程。

- **主視窗**保留分頁列。滑鼠移到分頁列或聚焦網址列時，工具列會滑出。移開後等待 1.8 秒，再用 400 毫秒收起。
- **Second Sidebar** 常駐網址列和工具按鈕。在面板的網址列輸入網址並按 Enter，網頁會在該面板開啟，主分頁維持原樣。
- **網站與擴充套件彈窗**沿用 Firefox 原生的工具列配置和內容位置。開啟登入、授權等獨立小視窗時，頂端不會套用主視窗的 34px 位移。
- **Nova 佈景**讓側欄、面板和工具列跟著 Firefox 的淺色或深色佈景變色。浮動面板使用不透明底色。
- **內建頁面**沿用 `userContent.css` 的 8px 圓角，範圍限於 `about:` 頁面。

## 在 Mac 上安裝或更新

已經能使用 Second Sidebar 和 `userChrome.css` 的設定檔可以直接照以下步驟操作。

1. 從 GitHub 的 **Code → Download ZIP** 下載整個專案並解壓縮。
2. 在要使用的 Firefox 開啟 `about:support`，找到「設定檔資料夾」，按「在 Finder 中顯示」，確認資料夾名稱。
3. 開啟解壓縮後的 [`install.command`](install.command)，選取上一步的設定檔資料夾。請選含有 `prefs.js` 的那一層。
4. 看到「安裝完成」後，回到 `about:support`，按「清除啟動快取」並確認重新啟動。

安裝程式會先備份同名檔案，再一起更新兩份 CSS、Second Sidebar 啟動檔和整個 `second_sidebar/` 模組資料夾。若以前裝過 `second_sidebar_navbar.uc.mjs`，它會移到備份中。新版已內建這項功能。

程式保留其他腳本、fx-autoconfig、面板清單和設定，不會改動 Firefox.app 或 `prefs.js`。若自行改過兩份 CSS，更新後可從備份取回差異。

<details>
<summary>使用終端機或其他平台</summary>

在 macOS 或 Linux，可在解壓縮後的目錄下執行以下指令，將引號中的內容換成設定檔的完整路徑。

```sh
sh ./install.command "/完整路徑/Firefox 設定檔資料夾"
```

手動安裝時，先備份設定檔中的 `chrome/`，再合併本專案的 `chrome/` 內容。請保留原有的 `chrome/utils/` 和其他腳本。若有舊的 `chrome/JS/second_sidebar_navbar.uc.mjs`，請先移出 `chrome/JS/`。最後清除啟動快取。

</details>

<details>
<summary>第一次在全新 Firefox 設定檔使用</summary>

Second Sidebar 透過 [fx-autoconfig](https://github.com/MrOtherGuy/fx-autoconfig#install) 載入，具有瀏覽器介面的執行權限。請先依該專案說明安裝載入器，確認設定檔已有 `chrome/utils/boot.sys.mjs`。只安裝信任的腳本。

在 `about:config` 確認以下兩個偏好設定均為 `true`，然後照上面的步驟安裝。

- `toolkit.legacyUserProfileCustomizations.stylesheets`
- `dom.allow_scripts_to_close_windows`，這是 Second Sidebar 上游列出的設定，會影響整個設定檔中網頁使用腳本關閉視窗的權限。

</details>

## 安裝後確認

1. 滑鼠移到主分頁列再移開，確認主工具列會出現和收起。Mac 上也可以按 ⌘L 叫出主網址列。
2. 點開一個側欄面板，在**面板內**的網址列輸入 `https://example.org/`，按 Enter 後確認只有面板換頁。切換面板，再切回來，網址應跟著更新。
3. 在深色和淺色佈景下各開啟一次浮動面板，確認底下網頁不會透出。
4. 分別從網站及擴充套件開啟獨立彈窗，確認最上方的按鈕可以點擊。將滑鼠移到頂端再移開，按 Tab 切換焦點，確認內容不會上下跳動。Firefox 可能為網站保留唯讀網址列。

面板寬度小於 410px 時，上一頁、下一頁和重新載入沿用 Second Sidebar 上方的按鈕。若要使用這排按鈕，請在面板設定中取消勾選 `Hide toolbar`。

有些 Firefox 版本無法在內嵌視窗載入原生網址列，此時會改用簡易網址欄。它只接受 HTTP 或 HTTPS 網址，沒有搜尋建議或網站資訊按鈕，按 Esc 可放棄輸入。Firefox 155.0.1 在測試中無法返回開啟網頁前的 `about:mozilla`，可按面板的首頁按鈕回到起始頁。

## 檔案與設定

| 檔案                                                                 | 用途                                                                                             |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [`chrome/userChrome.css`](chrome/userChrome.css)                     | 主視窗自動隱藏、工具列高度 34px、網址列高度 28px、分頁及介面圓角、側欄配色                       |
| [`chrome/userContent.css`](chrome/userContent.css)                   | 原有的 Firefox 內建頁面樣式                                                                      |
| [`chrome/JS/second_sidebar.uc.mjs`](chrome/JS/second_sidebar.uc.mjs) | Second Sidebar 啟動檔                                                                            |
| [`chrome/JS/second_sidebar/`](chrome/JS/second_sidebar)              | 完整面板功能，包含內建的[網址列處理](chrome/JS/second_sidebar/patchers/urlbar_input_patcher.mjs) |
| [`install.command`](install.command)                                 | 選擇設定檔、備份與安裝                                                                           |

`userChrome.css` 依視窗類型決定版面。外層 `@scope` 透過新版的 `popup-window`、`web-extension-popup-window`、`chromeless-window` 等屬性及舊版的 `chromehidden` 標記，讓彈窗避開自訂高度、動畫及內容區的負邊距。內層再排除 `.sb2-webpanels-window`，讓面板保留自訂高度和常駐網址列。

網址列接到目前面板後才會顯示。Nova 的半透明工具列色下方會再疊上視窗底色與 `Canvas`。

調整滑鼠移開後的等待時間可搜尋 `--uc-autohide-toolbar-delay`，調整高度請搜尋 `--uc-navbar-height`。瀏覽器介面和內建頁面的 `--uc-radius` 分別在兩份 CSS 裡。

## 備份與還原

每次安裝都會在設定檔內建立 `second-sidebar-backup-日期-時間-隨機碼/chrome/`，終端機會列出完整路徑。要還原時，先移出本版的兩份 CSS、`JS/second_sidebar.uc.mjs` 和 `JS/second_sidebar/`，再把該次備份中的內容放回原路徑，清除啟動快取並重新啟動。

## 版本與來源

| 來源                                                                                                                                                                   | 整合內容                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [aminought/firefox-second-sidebar · 3474838](https://github.com/aminought/firefox-second-sidebar/tree/347483860682a1d20859c73a6acc0fb74614f0a0)                        | 完整 Second Sidebar。保留上游功能，將網址列接到側欄自己的瀏覽視窗。                                                                                                                                                                                                                                                                                                                                  |
| [MrOtherGuy/firefox-csshacks · 464aa61](https://github.com/MrOtherGuy/firefox-csshacks/blob/464aa6187de3414aff7bb1c9770bf90553065fb2/chrome/autohide_main_toolbar.css) | `autohide_main_toolbar.css` 的本地副本，套用範圍已調整，無需額外下載或匯入。                                                                                                                                                                                                                                                                                                                         |
| 原有的兩份 CSS                                                                                                                                                         | `userChrome.css` 前 139 行對應 [b00b254](https://github.com/MrOtherGuy/firefox-csshacks/blob/b00b2545f485faaf49a327dd2b26e16fcd425075/chrome/autohide_main_toolbar.css)。保留後段的個人設定值與整份 `userContent.css`。可在 Git 歷史的 [`1f1f017`](https://github.com/N09527/firefox-autohide-main-toolbox-and-second-sidebar/tree/1f1f0172684886288b9272d8281a0bfa3d854845/chrome) 找到這兩份原檔。 |

整合版已在 Linux 的獨立 Firefox 設定檔測試。153.9.0 ESR 與 162.0.2 使用原生網址列，155.0.1 使用簡易網址欄。測試涵蓋滑鼠與鍵盤顯示主工具列、固定與浮動面板、網址跳轉、切換與重新開啟。另用網站的 `window.open()` 與擴充套件的 `browser.windows.create({ type: "popup" })` 驗證彈窗頂部按鈕可操作。macOS 的 Finder 選取視窗、原生佈景與彈窗尚待實機確認。

採用 [Mozilla Public License 2.0](LICENSE)。原作者與授權註記保留在來源檔內。
