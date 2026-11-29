#!/usr/bin/env bash
# Construit l'APK Android « Application éducative » sans Gradle : aapt2 + javac + d8 + zipalign + apksigner.
# Prérequis : JDK 17+ et un SDK Android avec platforms;android-34 et build-tools;35.0.0.
#   ANDROID_HOME=/chemin/vers/sdk ./android/build-apk.sh
# Signature : par défaut une clé de développement créée dans android/build/ (suffisant pour installer l'APK
# sur un téléphone). Pour le Play Store, fournir sa propre clé : KEYSTORE=… KS_PASS=… KEY_ALIAS=… ./android/build-apk.sh
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Définir ANDROID_HOME (dossier du SDK Android)}"
BT="$ANDROID_HOME/build-tools/35.0.0"
JAR="$ANDROID_HOME/platforms/android-34/android.jar"
OUT=build
rm -rf "$OUT/gen" "$OUT/obj" "$OUT/res" "$OUT/assets" "$OUT"/*.apk "$OUT/classes.dex"
mkdir -p "$OUT/gen" "$OUT/obj" "$OUT/res" "$OUT/assets"

# 1. Version livrée (obscurcie) -> assets embarqués
../tools/build-release.sh
cp ../release/index.html "$OUT/assets/index.html"
cp -r ../release/maps "$OUT/assets/maps"
cp -r ../release/data "$OUT/assets/data"
cp -r ../release/ecole "$OUT/assets/ecole"
cp -r ../release/qr "$OUT/assets/qr"
cp -r ../release/fonts "$OUT/assets/fonts"

# 2. Ressources (nom, icônes) et manifeste
"$BT/aapt2" compile --dir res -o "$OUT/res/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml -A "$OUT/assets" --java "$OUT/gen" \
  --min-sdk-version 21 --target-sdk-version 34 -o "$OUT/unsigned.apk" "$OUT/res/res.zip"

# 3. Code Java -> bytecode -> dex
javac -source 8 -target 8 -Xlint:-options -encoding UTF-8 -classpath "$JAR" -d "$OUT/obj" \
  $(find src "$OUT/gen" -name '*.java' ! -name 'Ocr*.java' ! -name 'Qr*.java' ! -name 'Sync*.java')   # OCR, QR (Google) et synchro (AndroidX) : seulement avec Gradle
"$BT/d8" --min-api 21 --lib "$JAR" --output "$OUT" $(find "$OUT/obj" -name '*.class')
(cd "$OUT" && zip -q -j unsigned.apk classes.dex)

# 4. Alignement et signature
"$BT/zipalign" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
KEYSTORE="${KEYSTORE:-$OUT/debug.keystore}"; KS_PASS="${KS_PASS:-android}"; KEY_ALIAS="${KEY_ALIAS:-jeux}"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -keystore "$KEYSTORE" -storepass "$KS_PASS" -keypass "$KS_PASS" -alias "$KEY_ALIAS" \
    -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Application educative, C=FR" >/dev/null 2>&1
fi
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass "pass:$KS_PASS" --ks-key-alias "$KEY_ALIAS" \
  --out "$OUT/application-educative.apk" "$OUT/aligned.apk"
"$BT/apksigner" verify --verbose "$OUT/application-educative.apk"
echo "APK : $(pwd)/$OUT/application-educative.apk ($(du -k "$OUT/application-educative.apk" | cut -f1) Ko)"
