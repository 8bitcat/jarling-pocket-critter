# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Kitebell Tower har bara en variant.
#   . ios-linux/variant.sh [kitebell]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-kitebell}
case "$VARIANT" in
  kitebell) APPNAMN=KitebellTower; BUNDLE=io.eightbitcat.kitebelltower; APPID=6846888788; NAMN="Kitebell Tower"; SCHEMA=kitebell ;;
  *) echo "okänd variant «$VARIANT» (kitebell)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
