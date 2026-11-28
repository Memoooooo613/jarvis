#!/bin/bash
# Tum derleme adimlari burada. Calisma akisi (workflow) sadece bunu cagirir.
set -e
mkdir -p www/mp
cp index.html hands.js core.js ai.js voice.js www/
npm install --legacy-peer-deps
cp node_modules/@mediapipe/tasks-vision/vision_bundle.mjs www/mp/
cp -r node_modules/@mediapipe/tasks-vision/wasm www/mp/
curl -fL --retry 3 -o www/mp/hand_landmarker.task https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task
test "$(stat -c%s www/mp/hand_landmarker.task)" -gt 1000000 || { echo "MODEL INDIRILEMEDI"; exit 1; }
npx cap add android
M=android/app/src/main/AndroidManifest.xml
sed -i 's#</manifest>#<uses-permission android:name="android.permission.CAMERA"/><uses-permission android:name="android.permission.RECORD_AUDIO"/><uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS"/><uses-feature android:name="android.hardware.camera" android:required="false"/><queries><intent><action android:name="android.speech.RecognitionService"/></intent></queries></manifest>#' $M
npx cap sync android
cd android; chmod +x gradlew
ok=0
for i in 1 2 3; do
  if ./gradlew assembleDebug; then ok=1; break; fi
  echo "Gradle deneme $i basarisiz, tekrar denenecek"; sleep 45
done
[ "$ok" = 1 ]
