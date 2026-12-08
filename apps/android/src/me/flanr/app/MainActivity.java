package me.flanr.app;

import android.app.Activity;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.text.InputType;
import android.util.Log;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.webkit.ConsoleMessage;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * The whole app: one WebView with Flanr's web client. In the emulator it opens localhost, which
 * `adb reverse` (see run-emulator.sh) forwards to the computer's dev server. Not 10.0.2.2: only
 * localhost is a secure context over plain HTTP, and Clerk does not load without one.
 *
 * On a phone it opens the dev server's address. A local build has it built in from .env; the
 * APK of a GitHub release has none, since the repository is public, so the app asks for it once
 * and remembers it. When the address cannot be opened, the app asks again.
 */
public class MainActivity extends Activity {
    private static final String EMULATOR_URL = "http://localhost:3000/";
    private static final String PREFERENCES = "flanr";
    private static final String SERVER_URL = "server_url";

    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        String address = serverAddress();
        if (address == null) {
            showSetup(null);
        } else {
            showWeb(address, savedInstanceState);
        }
    }

    /** Where the app opens Flanr, or null when it still has to ask. */
    private String serverAddress() {
        if (isEmulator()) return EMULATOR_URL;
        String saved = preferences().getString(SERVER_URL, null);
        if (saved != null) return saved;
        String builtIn = getString(R.string.device_url);
        return builtIn.isEmpty() ? null : builtIn;
    }

    private SharedPreferences preferences() {
        return getSharedPreferences(PREFERENCES, MODE_PRIVATE);
    }

    private void showWeb(String address, Bundle savedInstanceState) {
        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        // Clerk's development instance keeps its session in cookies of its own domain.
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);
        // Every link stays in the app, as in a browser tab.
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(
                    WebView view, WebResourceRequest request, WebResourceError error) {
                // A phone that cannot reach the address gets the chance to enter another one.
                if (request.isForMainFrame() && !isEmulator()) {
                    showSetup(getString(R.string.setup_failed, address));
                }
            }
        });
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
            webView.loadUrl(address);
        }
    }

    /** The one native screen: a field for the server address, with the problem above it if any. */
    private void showSetup(String problem) {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        int padding = dp(24);
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setGravity(Gravity.CENTER_VERTICAL);
        layout.setPadding(padding, padding, padding, padding);

        TextView title = new TextView(this);
        title.setText(R.string.setup_title);
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 22);
        layout.addView(title);

        TextView text = new TextView(this);
        text.setText(problem != null ? problem : getString(R.string.setup_text));
        text.setPadding(0, dp(8), 0, dp(16));
        layout.addView(text);

        EditText field = new EditText(this);
        field.setSingleLine(true);
        field.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        field.setImeOptions(EditorInfo.IME_ACTION_GO);
        field.setHint(R.string.setup_hint);
        String current = preferences().getString(SERVER_URL, getString(R.string.device_url));
        field.setText(current.isEmpty() ? "https://" : current);
        field.setSelection(field.getText().length());
        layout.addView(field);

        TextView invalid = new TextView(this);
        invalid.setText(R.string.setup_invalid);
        invalid.setVisibility(View.GONE);
        layout.addView(invalid);

        Button open = new Button(this);
        open.setText(R.string.setup_open);
        Runnable submit = () -> {
            String address = normalise(field.getText().toString());
            if (address == null) {
                invalid.setVisibility(View.VISIBLE);
                return;
            }
            preferences().edit().putString(SERVER_URL, address).apply();
            showWeb(address, null);
        };
        open.setOnClickListener(view -> submit.run());
        field.setOnEditorActionListener((view, action, event) -> {
            submit.run();
            return true;
        });
        layout.addView(open);

        setContentView(layout);
    }

    /** An http(s) address with a host and a trailing slash, or null. HTTPS when none is given. */
    private static String normalise(String input) {
        String text = input.trim();
        if (text.isEmpty()) return null;
        if (!text.contains("://")) text = "https://" + text;
        Uri uri = Uri.parse(text);
        String scheme = uri.getScheme();
        boolean web = "https".equals(scheme) || "http".equals(scheme);
        String host = uri.getHost();
        if (!web || host == null || host.isEmpty()) return null;
        return text.endsWith("/") ? text : text + "/";
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    /** Back goes back in the page's history before it leaves the app. */
    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) webView.destroy();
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
