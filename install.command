#!/bin/sh
# Install into one existing Firefox profile. Never modify Firefox.app or prefs.js.
set -eu
umask 077

fail() {
  printf '%s\n' "$*" >&2
  exit 1
}

exists() {
  [ -e "$1" ] || [ -L "$1" ]
}

root=$(CDPATH= cd -P "$(dirname "$0")" && pwd)
if [ "$#" -eq 1 ] && [ -n "$1" ]; then
  selected=$1
elif [ "$#" -eq 0 ] && [ "$(uname -s)" = Darwin ]; then
  selected=$(osascript <<'APPLESCRIPT'
set profiles to (POSIX path of (path to application support from user domain)) & "Firefox/Profiles/"
try
  set startHere to (POSIX file profiles) as alias
on error
  set startHere to path to home folder
end try
return POSIX path of (choose folder with prompt "選取 about:support 顯示的 Firefox 設定檔資料夾（內含 prefs.js）。將備份並更新 Second Sidebar 和兩個 CSS。" default location startHere)
APPLESCRIPT
  ) || exit 1
else
  fail '用法：sh install.command "/Firefox 設定檔資料夾的路徑"'
fi

profile=$(CDPATH= cd -P "$selected" && pwd) || fail '找不到設定檔資料夾。'
[ -f "$profile/prefs.js" ] || fail '找不到 prefs.js。請選取設定檔資料夾本身，不要選 chrome。'
live=$profile/chrome
[ -f "$live/utils/boot.sys.mjs" ] || fail '找不到 fx-autoconfig。請先按 README 完成安裝。'
[ -f "$root/chrome/JS/second_sidebar/patchers/urlbar_input_patcher.mjs" ] || fail '缺少 Second Sidebar 檔案。請先完整解壓縮。'

# Stage all files before touching the current installation. Backups live outside
# chrome/JS so fx-autoconfig will never load two copies of a startup script.
backup=$(mktemp -d "$profile/second-sidebar-backup-$(date +%Y%m%d-%H%M%S)-XXXXXX")
saved=$backup/chrome
stage=$backup/stage
mkdir -p "$saved/JS" "$stage/JS" "$live/JS"
cp "$root/chrome/userChrome.css" "$root/chrome/userContent.css" "$stage/"
cp "$root/chrome/JS/second_sidebar.uc.mjs" "$stage/JS/"
cp -R "$root/chrome/JS/second_sidebar" "$stage/JS/"

files='userChrome.css userContent.css JS/second_sidebar JS/second_sidebar.uc.mjs'
legacy=JS/second_sidebar_navbar.uc.mjs

rollback() {
  trap - EXIT HUP INT TERM
  set +e
  for item in $files; do
    if ! exists "$stage/$item" && exists "$live/$item"; then
      mv "$live/$item" "$stage/$item"
    fi
  done
  for item in $files $legacy; do
    if exists "$saved/$item" && ! exists "$live/$item"; then
      mv "$saved/$item" "$live/$item"
    fi
  done
  fail "安裝中斷。已嘗試還原，請檢查 $backup"
}

trap rollback EXIT
trap 'exit 1' HUP INT TERM
for item in $files $legacy; do
  if exists "$live/$item"; then
    mv "$live/$item" "$saved/$item"
  fi
done
for item in $files; do
  mv "$stage/$item" "$live/$item"
done
trap - EXIT HUP INT TERM
rmdir "$stage/JS" "$stage"
printf '安裝完成。\n設定檔：%s\n原檔備份：%s\n請開啟 about:support，按「清除啟動快取」並重新啟動 Firefox。\n' "$profile" "$saved"
