#!/bin/zsh -il
# Builds Repline and installs it on a connected iPhone. Run it again every 7 days with a free Apple ID.
cd "$(dirname "$0")" || exit 1
export LANG=en_US.UTF-8
LOG="install-log.txt"
: > "$LOG"
say() { print -r -- ""; print -r -- "==> $1" | tee -a "$LOG"; }
stop() { say "STOPPED: $1"; print -r -- "Tell Claude it stopped. The details are in install-log.txt."; exit 1; }
run() { print -r -- "\$ $*" >> "$LOG"; script -q -a "$LOG" "$@"; }

say "Checking your Mac"
command -v node >/dev/null || stop "Node.js is missing. Install the LTS version from nodejs.org, then run this again."
NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]')
print -r -- "node $(node -v), macOS $(sw_vers -productVersion)" | tee -a "$LOG"
[ "$NODE_MAJOR" -ge 22 ] || stop "Node.js is too old. Install version 22 or newer from nodejs.org."
if ! xcodebuild -version >/dev/null 2>&1; then
  # Use full Xcode for this script only. The Mac's own setting stays as it is.
  XC="/Applications/Xcode.app"
  [ -d "$XC" ] || XC=$(mdfind "kMDItemCFBundleIdentifier == 'com.apple.dt.Xcode'" | head -1)
  [ -d "$XC/Contents/Developer" ] && export DEVELOPER_DIR="$XC/Contents/Developer"
  print -r -- "Using Xcode at: ${XC:-not found}" | tee -a "$LOG"
fi
xcodebuild -version 2>&1 | tee -a "$LOG"
xcodebuild -version >/dev/null 2>&1 || stop "Xcode could not be used. Open Xcode once, accept its licence, and let it finish installing."
xcodebuild -license check >/dev/null 2>&1 || stop "Xcode's licence is not accepted yet. Open Xcode and click Agree, then run this again."
xcodebuild -showsdks 2>/dev/null | grep -q iphoneos || stop "Xcode has no iOS support installed. In Xcode, open Settings, then Components, and get iOS."
if ! command -v pod >/dev/null; then
  command -v brew >/dev/null || stop "CocoaPods is missing, and so is Homebrew, which installs it. Install Homebrew from brew.sh, then run this again."
  say "Installing CocoaPods"
  run brew install cocoapods || stop "CocoaPods did not install."
fi

say "Installing the app's packages"
run npm install || stop "npm install failed."

if [ ! -d ios/Pods ]; then
  say "Creating the iPhone project (this can take several minutes)"
  run npx expo prebuild --platform ios || stop "The iPhone project could not be created."
  [ -d ios/Pods ] || stop "CocoaPods did not finish setting up the iPhone project."
fi

# When the app's libraries change, refresh the iPhone project and start the build clean.
DD="ios/build/phone"
DEPS=$(shasum package-lock.json | cut -d" " -f1)
if [ "$(cat ios/.deps 2>/dev/null)" != "$DEPS" ]; then
  say "Updating the iPhone project"
  (cd ios && run_in_ios() { script -q -a "../$LOG" "$@"; } && run_in_ios pod install) || stop "pod install failed."
  rm -rf "$DD"
  print -r -- "$DEPS" > ios/.deps
fi

has_team() { grep -qE 'DEVELOPMENT_TEAM = "?[A-Z0-9]{6,}' ios/Repline.xcodeproj/project.pbxproj; }
if ! has_team; then
  open ios/Repline.xcworkspace
  say "One step for you in Xcode, which is opening now"
  cat <<'T'
  1. In Xcode's menu bar: Xcode, Settings, Accounts (or Apple Accounts). Add your Apple ID if it is not there.
  2. Click the blue Repline icon at the top of the left sidebar.
  3. Under TARGETS, click Repline, then the Signing & Capabilities tab.
  4. Tick "Automatically manage signing".
  5. Under Team, choose your name (Personal Team). Then press Command and S.
T
  while ! has_team; do
    print -n "When your name shows under Team, press Return here: "; read -r
    sleep 1
    has_team || print -r -- "No Team is saved yet. Check steps 2 to 5 and try again. Control and C quits."
  done
fi
print -r -- "Team saved" | tee -a "$LOG"

find_phone() { xcrun xctrace list devices 2>/dev/null | awk '/^== /{on=($0=="== Devices ==")} on' | grep -i iphone | grep -oE '[0-9A-F]{8}-[0-9A-F]{16}' | head -1; }
PHONE=$(find_phone)
while [ -z "$PHONE" ]; do
  print -n "No iPhone found. Connect it, unlock it, tap Trust, then press Return: "; read -r
  PHONE=$(find_phone)
done

say "Building Repline. The first build can take 10 minutes or more"
print -r -- "If your Mac asks for a password to use a signing key, type your Mac login password there and choose Always Allow."
xcodebuild -workspace ios/Repline.xcworkspace -scheme Repline -configuration Release -destination "id=$PHONE" -derivedDataPath "$DD" -allowProvisioningUpdates -allowProvisioningDeviceRegistration build >> "$LOG" 2>&1 &
BUILD=$!
trap 'kill $BUILD 2>/dev/null; exit 130' INT
while kill -0 $BUILD 2>/dev/null; do print -n "."; sleep 5; done
wait $BUILD; OK=$?; trap - INT; print -r -- ""
[ $OK -eq 0 ] || { grep -E "error:|requires a development team|No Account|No profiles" "$LOG" | sort -u | tail -8; stop "The build failed."; }

APP="$DD/Build/Products/Release-iphoneos/Repline.app"
[ -d "$APP" ] || stop "The built app was not found."
say "Installing on your iPhone. Keep it unlocked"
xcrun devicectl device install app --device "$PHONE" "$APP" 2>&1 | tee -a "$LOG"
[ ${pipestatus[1]} -eq 0 ] || stop "The app was built, but it could not be installed on the iPhone."
say "DONE. Repline is on your iPhone"
print -r -- "If it says Untrusted Developer: Settings, General, VPN & Device Management, your Apple ID, Trust."
