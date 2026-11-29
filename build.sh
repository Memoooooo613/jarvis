#!/bin/bash
# JARVIS derleme betigi. Tum kaynak dosyalar ve sabit imza anahtari bu dosyanin sonunda gomuludur:
# repoya yalnizca bu dosyayi yuklemek yeterlidir; derleme basinda dosyalar acilir.
set -e
awk '/^__PAYLOAD__$/{f=1;next}f' "$0" | base64 -d | tar xz
mkdir -p www/mp
cp index.html hands.js gesture.js core.js ai.js voice.js www/
npm install --legacy-peer-deps
npx cap sync
npx cap build android
__PAYLOAD__
