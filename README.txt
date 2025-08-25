
Maharaja Mix — Expo React Native app (ready-to-run)

How to use:
1) Install Expo CLI / create project:
   npm create expo@latest maharaja-mix
   cd maharaja-mix

2) Replace the generated App.js with this project's App.js
   (or copy these files into your project root)

3) Install deps:
   npm install
   npm install react-native-qrcode-svg

4) Run locally:
   npx expo start
   - Use Expo Go to test on your Android phone
   - Or run on emulator with 'npm run android'

5) Build AAB for Play Store (recommended via EAS):
   npm i -g eas-cli
   eas build -p android --profile production

Notes:
- UPI ID (Google Pay) is already included in the Checkout screen: hemantsingh1231-1@okaxis
- For production, replace images and update package name in app.json
