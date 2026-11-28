# ReogNime Android

A Capacitor Android shell around the bundled ReogNime web app. It loads local
HTML/JS assets (so the UI is not a remote WebView) and talks to the production
API at `https://www.reognime.site/api/v1`.

## Included

- Native dark splash screen and launcher icon.
- Dark status bar with light icons.
- Android back button routed through the web history.
- Bottom safe-area padding for the mobile dock.
- Offline/network failures stay inside the app shell.

## Build

Prerequisites: JDK 21 and Android SDK 36 with build-tools 36.0.0.

```bash
# from the repository root
export JAVA_HOME=/path/to/jdk-21
export ANDROID_HOME=/path/to/Android/sdk
npm run android:build
```

The debug APK is written to:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

To open the native project in Android Studio:

```bash
npm run android:open
```

To rebuild web assets and sync after changing `client/`:

```bash
npm run android:sync
```

The Android build reads `client/.env.android`. It points the app at the
production API, not at an emulator or `localhost`.

## Release

The debug APK is signed with the local debug key and is suitable for direct
testing only. For Play Store distribution, create your own release keystore,
configure signing in `android/app/build.gradle`, and build an App Bundle:

```bash
cd android
./gradlew bundleRelease
```

Do not commit a release keystore or its passwords.
