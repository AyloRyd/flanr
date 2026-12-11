package me.flanr.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowManager;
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
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * The whole app: one WebView with Flanr's web client. In the emulator it opens localhost, which
 * `adb reverse` (see run-emulator.sh) forwards to the computer's dev server. Not 10.0.2.2: only
 * localhost is a secure context over plain HTTP, and Clerk does not load without one.
 *
 * On a phone it opens the dev server's address. A local build has it built in from .env; the
 * APK of a GitHub release has none, since the repository is public, so the app asks for it once
 * and remembers it. When the address cannot be opened, the app asks again, with the likely
 * cause in red at the bottom: no internet, Tailscale off on the phone, the computer asleep or
 * offline, the dev server not running, or something else (ConnectionProblem).
 *
 * The page runs under the status and navigation bars, and gets their heights as the CSS
 * variables --android-inset-*, which the web client keeps its bars and buttons clear of. The
 * keyboard does not cover it: the WebView ends where the keyboard starts. Links that the user
 * opens to other sites go to the phone's browser; sign-in stays in the app. A newer release on
 * GitHub is offered on start (Updates).
 */
public class MainActivity extends Activity {
    private static final String EMULATOR_URL = "http://localhost:3000/";
    private static final String PREFERENCES = "flanr";
    private static final String SERVER_URL = "server_url";

    private WebView webView;
    /** The system bars' heights as CSS, set on every page; empty until Android reports them. */
    private String insetsScript = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        drawUnderSystemBars();
        String address = serverAddress();
        if (address == null) {
            showSetup(null);
        } else {
            showWeb(address, savedInstanceState);
        }
        Updates.offer(this);
    }

    /** Transparent status and navigation bars, with the app's content under them. */
    private void drawUnderSystemBars() {
        Window window = getWindow();
        window.setStatusBarColor(Color.TRANSPARENT);
        window.setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 28) {
            window.getAttributes().layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        if (Build.VERSION.SDK_INT >= 29) {
            window.setStatusBarContrastEnforced(false);
            window.setNavigationBarContrastEnforced(false);
        }
        if (Build.VERSION.SDK_INT >= 30) {
            window.setDecorFitsSystemWindows(false);
        } else {
            window.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    /**
     * Hands the heights of the system bars (and a display cutout) to the page, in CSS pixels, and
     * ends the WebView above the keyboard while it is open. The window draws under the system
     * bars, so Android no longer resizes it for the keyboard by itself.
     */
    private WindowInsets passInsets(View view, WindowInsets insets) {
        int top;
        int right;
        int bottom;
        int left;
        if (Build.VERSION.SDK_INT >= 30) {
            android.graphics.Insets bars = insets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            int keyboard = insets.getInsets(WindowInsets.Type.ime()).bottom;
            fitAboveKeyboard(view, keyboard);
            top = bars.top;
            right = bars.right;
            // The keyboard covers the navigation bar, and the page ends above both.
            bottom = keyboard > 0 ? 0 : bars.bottom;
            left = bars.left;
        } else {
            top = insets.getSystemWindowInsetTop();
            right = insets.getSystemWindowInsetRight();
            bottom = insets.getSystemWindowInsetBottom();
            left = insets.getSystemWindowInsetLeft();
        }
        float density = getResources().getDisplayMetrics().density;
        insetsScript = "(function(s){"
                + "s.setProperty('--android-inset-top','" + Math.round(top / density) + "px');"
                + "s.setProperty('--android-inset-right','" + Math.round(right / density) + "px');"
                + "s.setProperty('--android-inset-bottom','" + Math.round(bottom / density) + "px');"
                + "s.setProperty('--android-inset-left','" + Math.round(left / density) + "px');"
                + "})(document.documentElement.style)";
        applyInsets();
        return insets;
    }

    /** Ends the view where the keyboard starts, or at the bottom of the screen without one. */
    private static void fitAboveKeyboard(View view, int keyboard) {
        View parent = (View) view.getParent();
        if (parent == null) return;
        int height = parent.getHeight() - keyboard;
        android.view.ViewGroup.LayoutParams params = view.getLayoutParams();
        int wanted = keyboard > 0 ? height : android.view.ViewGroup.LayoutParams.MATCH_PARENT;
        if (params.height != wanted) {
            params.height = wanted;
            view.setLayoutParams(params);
        }
    }

    private void applyInsets() {
        if (webView != null && !insetsScript.isEmpty()) {
            webView.evaluateJavascript(insetsScript, null);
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
        webView.setOnApplyWindowInsetsListener(this::passInsets);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        // Clerk's development instance keeps its session in cookies of its own domain.
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);
        String serverHost = Uri.parse(address).getHost();
        webView.setWebViewClient(new WebViewClient() {
            // Links that the user opens to other sites go to the phone's browser. Flanr's own
            // pages, redirects and the sign-in, which goes through Clerk and Google, stay here.
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (isWeb(uri) && (!request.hasGesture() || staysInApp(uri, serverHost))) {
                    return false;
                }
                openOutside(uri);
                return true;
            }

            // Every new page gets the insets as soon as it shows, and again once it has loaded.
            @Override
            public void onPageCommitVisible(WebView view, String url) {
                applyInsets();
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                applyInsets();
            }

            @Override
            public void onReceivedError(
                    WebView view, WebResourceRequest request, WebResourceError error) {
                if (!request.isForMainFrame()) return;
                failed(ConnectionProblem.ofError(
                        MainActivity.this, address, error.getErrorCode(),
                        String.valueOf(error.getDescription())));
            }

            // Tailscale Serve answers for the computer, with 502 when nothing listens behind it.
            @Override
            public void onReceivedHttpError(
                    WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (!request.isForMainFrame()) return;
                int status = response.getStatusCode();
                if (status == 502 || status == 503 || status == 504) {
                    failed(getString(R.string.problem_server_down));
                }
            }

            /** A phone that cannot reach the address gets the chance to enter another one. */
            private void failed(String problem) {
                if (isEmulator()) return;
                // Not inside the WebView's own callback, which showSetup destroys it in.
                getWindow().getDecorView().post(() -> {
                    // Only the first error of a page: the rest come from the same failure.
                    if (webView != null) showSetup(problem);
                });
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

    /** The one native screen: a field for the server address, with the problem in red below. */
    private void showSetup(String problem) {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        // The frame keeps clear of the system bars, which the window draws under: fitting them
        // replaces a view's own padding, so the form inside it has its padding apart.
        FrameLayout frame = new FrameLayout(this);
        frame.setFitsSystemWindows(true);
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setGravity(Gravity.CENTER_VERTICAL);
        layout.setPadding(dp(32), dp(24), dp(32), dp(24));
        frame.addView(layout, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));

        TextView title = new TextView(this);
        title.setText(R.string.setup_title);
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 22);
        layout.addView(title);

        TextView text = new TextView(this);
        text.setText(R.string.setup_text);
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
        LinearLayout.LayoutParams openParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        openParams.topMargin = dp(16);
        layout.addView(open, openParams);

        if (problem != null) {
            TextView error = new TextView(this);
            error.setText(problem);
            error.setTextColor(getColor(R.color.problem));
            error.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
            error.setPadding(dp(32), dp(16), dp(32), dp(24));
            frame.addView(error, new FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT,
                    Gravity.BOTTOM));
        }

        setContentView(frame);
    }

    private static boolean isWeb(Uri uri) {
        return "https".equals(uri.getScheme()) || "http".equals(uri.getScheme());
    }

    /** Flanr's own server, and the hosts of signing in. */
    private static boolean staysInApp(Uri uri, String serverHost) {
        String host = uri.getHost();
        if (host == null) return true;
        return host.equals(serverHost)
                || host.endsWith(".accounts.dev")
                || host.endsWith(".clerk.com")
                || host.equals("accounts.google.com");
    }

    /** Opens a link in the app that handles it, the browser for a web page. */
    private void openOutside(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (ActivityNotFoundException nothingOpensIt) {
            Log.i("Flanr", "Nothing opens " + uri);
        }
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
