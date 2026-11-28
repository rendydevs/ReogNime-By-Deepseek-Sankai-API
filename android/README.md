# ReogNime Android

ReogNime is a **Trusted Web Activity (TWA)** app. It opens the production PWA
inside Chrome, so video embeds, popups, cookies, history, and browser
caching behave exactly as they do in the browser. There is no `WebView` shell.

## Build

Prerequisites: JDK 21 and Android SDK 36 with build-tools 36.0.0.

```bash
export JAVA_HOME=/path/to/jdk-21
export ANDROID_HOME=/path/to/Android/sdk
npm run android:release
```

The signed release APK is written to:

```text
android/app/build/outputs/apk/release/app-release.apk
```

For a quick debug build:

```bash
npm run android:build
```

## Full-screen mode

Chrome only hides its toolbar when the site proves ownership of the app through
Digital Asset Links. The file is already included at:

```text
public/.well-known/assetlinks.json
```

Deploy it with the website. It must be publicly reachable at:

```text
https://www.reognime.site/.well-known/assetlinks.json
```

The file contains the debug and release certificate fingerprints and the
package name `site.reognime.app`. Until it is deployed, the app still works as a
Chrome Custom Tab, but the URL bar remains visible. After deployment, relaunch
the app and Chrome verifies it automatically.

## Signing

The local release keystore and `android/keystore.properties` are intentionally
not committed. Back them up; losing the key prevents Play Store updates. To use
your own key, replace both files and update the SHA-256 fingerprint in
`public/.well-known/assetlinks.json`.
