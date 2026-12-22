#!/usr/bin/env bash
# Lägger upp Jarling som SwiftPM-projekt för xtool i WSL
# (~/xt/<APPNAMN>, se variant.sh). Mallen är ios-linux/mall/ (@BUNDLE@, @APPNAMN@ … byts här).
# Före: på Windows i repot  cd app && npm ci && node build.mjs && npx cap sync ios
# (bygg.sh gör allt i ordning).
#   bash ios-linux/forbered.sh <version> <byggnummer> [jarling]      (t.ex. 1.0 1)
set -euo pipefail
VERSION=${1:?version}
BUILD=${2:?byggnummer}
HAR=$(cd "$(dirname "$0")" && pwd)
. "$HAR/variant.sh" "${3:-jarling}"
REPO=$(cd "$HAR/.." && pwd)
APP="$REPO/app"
UT="${UT:-$HOME/xt/$APPNAMN}"
IOS="$APP/ios/App/App"
MALL="$HAR/mall"
fyll() { sed -e "s/@VERSION@/$VERSION/g" -e "s/@BUILD@/$BUILD/g" -e "s/@BUNDLE@/$BUNDLE/g" -e "s/@APPNAMN@/$APPNAMN/g" \
             -e "s/@NAMN@/$NAMN/g" -e "s/@SCHEMA@/$SCHEMA/g" "$1" | tr -d '\r'; }

[ -f "$IOS/public/index.html" ] || { echo "saknar $IOS/public – kör npx cap sync ios först"; exit 1; }
grep -q "\"$BUNDLE\"" "$IOS/capacitor.config.json" || { echo "capacitor.config.json är inte $BUNDLE – kör npx cap sync ios"; exit 1; }

mkdir -p "$UT"
# behåll .build (SwiftPM-cachen), byt allt annat
find "$UT" -mindepth 1 -maxdepth 1 ! -name .build ! -name xtool -exec rm -rf {} +
for f in Package.swift xtool.yml Info.plist; do fyll "$MALL/$f" > "$UT/$f"; done
grep -q '@[A-Z]*@' "$UT/Package.swift" "$UT/xtool.yml" "$UT/Info.plist" && { echo "mallen har kvar @…@"; exit 1; }
# entitlements: app/ios/App/App/App.entitlements (aps-environment = production för push, 1.0); mallens tomma som reserv
if [ -f "$IOS/App.entitlements" ]; then tr -d '\r' < "$IOS/App.entitlements" > "$UT/App.entitlements"; else tr -d '\r' < "$MALL/App.entitlements" > "$UT/App.entitlements"; fi

mkdir -p "$UT/Sources/$APPNAMN"
# @UIApplicationMain fungerar inte i ett bibliotek (xtool länkar appen som SwiftPM-bibliotek) → @main.
# Första raden i didFinishLaunching rör XtoolPluginer.klasser så att lld inte tar bort pluginerna.
tr -d '\r' < "$IOS/AppDelegate.swift" | sed -e 's/^@UIApplicationMain/@main/' \
  -e '/didFinishLaunchingWithOptions launchOptions/a\        _ = XtoolPluginer.klasser' > "$UT/Sources/$APPNAMN/AppDelegate.swift"
grep -q 'XtoolPluginer.klasser' "$UT/Sources/$APPNAMN/AppDelegate.swift" || { echo "hittade inte didFinishLaunching i AppDelegate.swift"; exit 1; }
cp "$MALL/XtoolPluginer.swift" "$UT/Sources/$APPNAMN/"
tr -d '\r' < "$IOS/SceneDelegate.swift" > "$UT/Sources/$APPNAMN/SceneDelegate.swift"
# appens egna tillägg (inga i Jarling 1.0) ligger bredvid AppDelegate och registreras i packageClassList nedan
# 1.2: Stats8Brygga (CAPBridgeViewController som säger kanalen, testflight/appstore, till stats8.js; SceneDelegate använder den)
[ -f "$IOS/Stats8Brygga.swift" ] && tr -d '\r' < "$IOS/Stats8Brygga.swift" > "$UT/Sources/$APPNAMN/Stats8Brygga.swift"
for f in "$IOS"/*Plugin.swift; do [ -f "$f" ] && tr -d '\r' < "$f" > "$UT/Sources/$APPNAMN/$(basename "$f")"; done

mkdir -p "$UT/plugins"
for p in @capacitor-community/in-app-review @capacitor/app @capacitor/local-notifications @capacitor/push-notifications @capacitor/share @capacitor/filesystem \
         @capgo/capacitor-updater @capgo/native-purchases; do
  n=${p#*/}
  rsync -a --exclude android --exclude node_modules "$APP/node_modules/$p/" "$UT/plugins/$n/"
  # npm-paketen saknar ibland testmappar som deras Package.swift pekar på (capgo-updater) – SwiftPM vägrar då
  grep -oE 'path: *"[^"]+"' "$UT/plugins/$n/Package.swift" | sed -E 's/path: *"([^"]+)"/\1/' | while read -r d; do
    if [ ! -e "$UT/plugins/$n/$d" ]; then mkdir -p "$UT/plugins/$n/$d"; echo "// tom (saknas i npm-paketet)" > "$UT/plugins/$n/$d/Tom.swift"; fi
  done
done

mkdir -p "$UT/res"
rsync -a "$IOS/public" "$IOS/capacitor.config.json" "$IOS/config.xml" "$UT/res/"
python3 - "$UT/res/capacitor.config.json" "$IOS" <<'PY'
import json, sys, glob, os
p, ios = sys.argv[1], sys.argv[2]
d = json.load(open(p))
egna = [os.path.basename(f)[:-6] for f in glob.glob(os.path.join(ios, '*Plugin.swift'))]
lst = d.setdefault('packageClassList', [])
for k in egna:
    if k not in lst: lst.append(k)
json.dump(d, open(p, 'w'), indent=2)
print('packageClassList:', ', '.join(lst))
PY
echo "klart: $UT ($NAMN, $BUNDLE, version $VERSION, bygge $BUILD)"
