# The Nacre Expanse for Google TV

The TV launcher opens an immersive landscape WebView. The APK includes the game and artwork, so local campaigns work offline. It serves the assets inside the app under the game's HTTPS origin. Android keeps the app's local saves separate from a browser's. The WebView permits network traffic to the game's cloud save API for optional transfers.

Use a Google TV or Android TV device running Android 8 or later with a current Android System WebView. Pair a Bluetooth mouse or attach a USB mouse. JSON import and export use the system document picker if the TV includes one.

## Build a signed APK

Use Python 3.9+, Node.js 20+, JDK 17 or 21, Android SDK Platform 35 and Build Tools 35.0.0. Set `ANDROID_HOME` to the SDK directory. Run these commands from the repository root.

```sh
python3 tv/build_tv.py
python3 tv/android/build_apk.py \
  --keystore /private/tv.p12 \
  --password-file /private/password \
  --output /tmp/Nacre-Expanse-TV.apk
```

The keystore must hold one signing identity. Supply its password as a single line in the private password file. A new independent build can create its own key using this command.

```sh
keytool -genkeypair -storetype PKCS12 -keystore /private/tv.p12 \
  -alias nacre-tv -keyalg RSA -keysize 3072 -validity 10000 \
  -dname "CN=The Nacre Expanse TV" -storepass:file /private/password
```

Keep both files outside the project. In-place updates require the original signing identity and an increased `versionCode` in `AndroidManifest.xml`. Export or sync campaigns before uninstalling because uninstalling erases the app's storage.

Packaging verifies the APK signature, alignment and every bundled game file, and prints the Android package information and SHA-256 digest. With an authorized Android Debug Bridge connection, install and launch using these commands.

```sh
adb install -r /tmp/Nacre-Expanse-TV.apk
adb shell am start -n io.github.maximmikhasev.nacreexpanse.tv/.GameActivity
```

## Test the bundled game offline

With Playwright and Chromium installed, run the following from the repository root.
The first command tests the development build. The second pair checks the game
files extracted from the APK. Set `CHROME_PATH` to use an existing Chromium binary.

```sh
node tv/qa.cjs
unzip -q /tmp/Nacre-Expanse-TV.apk 'assets/*' -d /tmp/nacre-apk-test
node tv/qa.cjs /tmp/nacre-apk-test/assets
```

The test blocks external requests, uses the Android content security policy, checks
texture uniqueness and decoding, switches display and motion modes, selects
research with a mouse, enlarges its model, advances a turn, and restores a save
after reload at both resolutions. Test installation, the Android file picker,
cloud transfers and frame pacing separately on the target TV.

## Display and input

The app requests a supported 3840 × 2160 mode when the current frame rate can be preserved. Android controls the final rendering surface. The page receives `tv=1&mode=auto&width=W&height=H&density=D`, with measured dimensions in pixels. TV quality preferences and campaign data share the same local storage across display profiles.

Mouse and directional input pass through to the game. Android Back calls `window.nacreTVBack()`, with an exit confirmation when the game returns false. `window.nacreTVExport()` requests the Android save picker for a user-initiated campaign export.

Open **Display & motion** on the title screen or under **Menu → Game and saves**. Automatic uses Full HD detail on an HD app surface and Ultra HD detail on a 3840 × 2160 surface. The manual choices change texture detail, effect buffers and layout. Select **Reduced motion** on slower devices. In **Research**, select an application and choose **Enlarge** to inspect its model.

## Technology art

The three texture archives in `tv/studio/` contain the rendered HD and UHD models. The app builder reads them directly. To change a model, edit its Python modelling function. Rebuild the browser edition first if the research catalogue changed. Run the following from the repository root with Blender 4.3, ImageMagick 7 and Open Image Denoise 2.3.3 on PATH. Use an empty render directory for a full redraw. The renderer skips existing PNGs so a partial run can resume.

```sh
node tv/studio/catalog.cjs
blender -b --python-exit-code 1 -P tv/studio/render.py -- /tmp/nacre-renders
python3 tv/studio/finish.py /tmp/nacre-renders
python3 tv/studio/pack.py
python3 tv/build_tv.py
node qa/refitEngine27.cjs tv/dist/index.html
node qa/stress.cjs tv/dist/index.html --quick
```
