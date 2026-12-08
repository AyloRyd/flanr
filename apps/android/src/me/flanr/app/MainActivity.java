package me.flanr.app;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.webkit.ConsoleMessage;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * The whole app: one WebView with Flanr's web client. Nothing is native. On a phone it opens
 * the dev server over Tailscale; in the emulator it opens localhost, which `adb reverse` (see
 * run-emulator.sh) forwards to the computer's dev server. Not 10.0.2.2: only localhost is a
 * secure context over plain HTTP, and Clerk does not load without one.
 */
public class MainActivity extends Activity {
    private static final String EMULATOR_URL = "http://localhost:3000/";

    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        // Clerk's development instance keeps its session in cookies of its own domain.
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);
        // Every link stays in the app, as in a browser tab.
        webView.setWebViewClient(new WebViewClient());
        // The app only ever opens the dev server, so its pages can be inspected from the computer
        // (chrome://inspect), and their console goes to logcat under the tag Flanr.
        WebView.setWebContentsDebuggingEnabled(true);
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage message) {
                Log.i("Flanr", message.messageLevel() + " " + message.message()
                        + " (" + message.sourceId() + ":" + message.lineNumber() + ")");
                return true;
            }
        });

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(isEmulator() ? EMULATOR_URL : getString(R.string.device_url));
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }

    /** Back goes back in the page's history before it leaves the app. */
    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        webView.destroy();
        super.onDestroy();
    }

    /** The Android emulator's images say so in their build properties. */
    private static boolean isEmulator() {
        return Build.FINGERPRINT.startsWith("generic")
                || Build.FINGERPRINT.contains("emulator")
                || Build.HARDWARE.equals("goldfish")
                || Build.HARDWARE.equals("ranchu")
                || Build.PRODUCT.contains("sdk");
    }
}
