#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ANDROID_DIR="$ROOT_DIR/android"
SDK_DIR="$HOME/Library/Android/sdk"
BUILD_TOOLS="$SDK_DIR/build-tools/36.0.0"
ANDROID_JAR="$SDK_DIR/platforms/android-34/android.jar"
JAVA_HOME="/opt/homebrew/opt/openjdk@25/libexec/openjdk.jdk/Contents/Home"
export PATH="$JAVA_HOME/bin:$BUILD_TOOLS:$PATH"

OUT_DIR="$ROOT_DIR/public/downloads"
mkdir -p "$OUT_DIR"

python3 - <<PY
import math, os, struct, zlib
out_png = "$ANDROID_DIR/variants/erp/res/mipmap-xxxhdpi/ic_launcher.png"
os.makedirs(os.path.dirname(out_png), exist_ok=True)
size = 192
radius = 40
pixels = bytearray(size * size * 4)
c1, c2 = (15, 23, 42), (37, 99, 235)
for y in range(size):
    ny = y / (size - 1)
    for x in range(size):
        nx = x / (size - 1)
        dx = max(0, radius - x, x - (size - 1 - radius))
        dy = max(0, radius - y, y - (size - 1 - radius))
        dist = math.hypot(dx, dy)
        alpha = 0 if dist > radius + 0.5 else (int(255 * (radius + 0.5 - dist)) if dist > radius - 0.5 else 255)
        t = 0.5 * (nx + ny)
        r, g, b = int(c1[0]*(1-t)+c2[0]*t), int(c1[1]*(1-t)+c2[1]*t), int(c1[2]*(1-t)+c2[2]*t)
        # Bold "SU" crest block
        if 0.28 <= nx <= 0.72 and 0.28 <= ny <= 0.72:
            if (0.34 <= nx <= 0.44 and 0.34 <= ny <= 0.66) or (0.56 <= nx <= 0.66 and 0.34 <= ny <= 0.66) or (0.34 <= nx <= 0.66 and 0.58 <= ny <= 0.66):
                r, g, b = 255, 255, 255
        idx = (y * size + x) * 4
        pixels[idx:idx+4] = bytes((r, g, b, alpha))

raw = bytearray()
for y in range(size):
    raw.append(0)
    raw.extend(pixels[y*size*4:(y+1)*size*4])
def chunk(tag, data):
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
with open(out_png, "wb") as f:
    f.write(b"\x89PNG\r\n\x1a\n")
    f.write(chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)))
    f.write(chunk(b"IDAT", zlib.compress(bytes(raw), 9)))
    f.write(chunk(b"IEND", b""))
PY

KEYSTORE="$ANDROID_DIR/sandip-erp.keystore"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -storepass sandip123 \
    -alias sandiperp \
    -keypass sandip123 \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Sandip University ERP, OU=SOCSE, O=Sandip University, L=Nashik, ST=Maharashtra, C=IN"
fi

WORK="$ANDROID_DIR/build/erp"
rm -rf "$WORK"
mkdir -p "$WORK/res/values" "$WORK/res/mipmap-xxxhdpi" "$WORK/java/com/sandip/erp/portal" "$WORK/classes" "$WORK/dex" "$WORK/assets/www"

cp "$ANDROID_DIR/variants/erp/res/mipmap-xxxhdpi/ic_launcher.png" "$WORK/res/mipmap-xxxhdpi/ic_launcher.png"

cat > "$WORK/res/values/strings.xml" <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<resources>
  <string name="app_name">Sandip ERP</string>
</resources>
EOF

cat > "$WORK/AndroidManifest.xml" <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.sandip.erp.portal"
    android:versionCode="1"
    android:versionName="1.0.0">

    <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="34" />
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

    <application
        android:label="@string/app_name"
        android:icon="@mipmap/ic_launcher"
        android:usesCleartextTraffic="true"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
EOF

cat > "$WORK/java/com/sandip/erp/portal/MainActivity.java" <<'EOF'
package com.sandip.erp.portal;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Window;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private static final String LIVE_URL = "https://sandip-university-erp-portal.netlify.app/";
    private static final String OFFLINE_URL = "file:///android_asset/www/index.html";
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Window window = getWindow();
        window.setStatusBarColor(Color.parseColor("#0F172A"));

        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setDatabaseEnabled(true);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);

        webView.setWebViewClient(new WebViewClient() {
            private boolean loadedFallback = false;

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String host = uri.getHost();
                if (host == null || host.endsWith("netlify.app") || "file".equals(uri.getScheme())) {
                    return false;
                }
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame() && !loadedFallback) {
                    loadedFallback = true;
                    view.loadUrl(OFFLINE_URL);
                }
            }
        });

        webView.loadUrl(LIVE_URL);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
EOF

cp -R "$ROOT_DIR/dist/." "$WORK/assets/www/"

aapt2 compile --dir "$WORK/res" -o "$WORK/res.zip"
aapt2 link -I "$ANDROID_JAR" --manifest "$WORK/AndroidManifest.xml" -A "$WORK/assets" --auto-add-overlay --java "$WORK/java" -o "$WORK/unaligned.apk" "$WORK/res.zip"

javac --release 11 -classpath "$ANDROID_JAR" -d "$WORK/classes" "$WORK/java/com/sandip/erp/portal/MainActivity.java"
jar cf "$WORK/app.jar" -C "$WORK/classes" .
d8 --min-api 24 --lib "$ANDROID_JAR" --output "$WORK/dex" "$WORK/app.jar"

(cd "$WORK/dex" && zip -q "$WORK/unaligned.apk" classes.dex)
zipalign -p -f 4 "$WORK/unaligned.apk" "$WORK/aligned.apk"
apksigner sign --ks "$KEYSTORE" --ks-key-alias sandiperp --ks-pass pass:sandip123 --key-pass pass:sandip123 --out "$OUT_DIR/sandip-erp.apk" "$WORK/aligned.apk"
apksigner verify --print-certs "$OUT_DIR/sandip-erp.apk"
ls -lh "$OUT_DIR/sandip-erp.apk"
echo "ERP_APK_OK"
