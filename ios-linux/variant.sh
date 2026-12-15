# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux via Kitebell Tower). Jarling har bara en variant.
#   . ios-linux/variant.sh [jarling]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut-<APPNAMN>/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect. NAMN = CFBundleDisplayName (namnet under ikonen på hemskärmen).
VARIANT=${1:-jarling}
case "$VARIANT" in
  jarling) APPNAMN=JarlingPocketCritter; BUNDLE=io.eightbitcat.jarling; APPID=6847475800; NAMN="Jarling"; SCHEMA=jarling ;;
  *) echo "okänd variant «$VARIANT» (jarling)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
