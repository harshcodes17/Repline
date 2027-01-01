#!/bin/zsh -il
# Builds the Android app with Expo's cloud, downloads the APK, and shares it on your Wi-Fi.
# To share the last APK again without building:  get-android-app.command share
cd "$(dirname "$0")" || exit 1
export LANG=en_US.UTF-8
LOG="android-log.txt"
say() { print -r -- ""; print -r -- "==> $1" | tee -a "$LOG"; }
stop() { say "STOPPED: $1"; print -r -- "Tell Claude it stopped. The details are in android-log.txt."; exit 1; }
run() { print -r -- "\$ $*" >> "$LOG"; script -q -a "$LOG" "$@"; }
EAS=(npx --yes eas-cli@latest)

if [ "$1" != "share" ]; then
  : > "$LOG"
  command -v node >/dev/null || stop "Node.js is missing."
  say "Checking your Expo account"
  if ! "${EAS[@]}" whoami >/dev/null 2>&1; then
    print -r -- "Make a free account at expo.dev if you have none, then sign in here."
    "${EAS[@]}" login || stop "Expo sign-in did not finish."
  fi
  say "Building the Android app in Expo's cloud. This can take 10 to 30 minutes"
  print -r -- "Answer Y if it asks to create a project, and Y to generate a new Android keystore."
  run "${EAS[@]}" build --platform android --profile preview || stop "The Android build failed."
  say "Downloading the APK"
  URL=$("${EAS[@]}" build:list --platform android --build-profile preview --status finished --limit 1 --json --non-interactive 2>>"$LOG" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const a=JSON.parse(s.slice(s.indexOf("[")))[0]?.artifacts;console.log(a?.applicationArchiveUrl||a?.buildUrl||"")})')
  [ -n "$URL" ] || stop "The build finished, but its download link was not found."
  mkdir -p apk
  curl -fL --progress-bar -o apk/new.apk "$URL" || stop "The APK did not download."
  mv -f apk/new.apk apk/repline.apk
  say "APK saved in the apk folder"
fi
exec node share-apk.mjs
