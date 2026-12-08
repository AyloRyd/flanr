package me.flanr.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.util.Log;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Offers a newer release of the app: on start it reads the releases of Flanr's repository on
 * GitHub, and when the newest android-v* release has a higher version than the installed app, it
 * asks whether to update. The APK is downloaded with Android's download manager and handed to
 * the system's installer, which asks the user to confirm.
 */
final class Updates {
    private static final String RELEASES =
            "https://api.github.com/repos/AyloRyd/flanr/releases?per_page=20";
    private static final String TAG_PREFIX = "android-v";
    private static final String APK_TYPE = "application/vnd.android.package-archive";

    private Updates() {}

    /** The newest release: its version and the address of its APK. */
    private static final class Release {
        final String version;
        final String apkUrl;

        Release(String version, String apkUrl) {
            this.version = version;
            this.apkUrl = apkUrl;
        }
    }

    /** Looks for a newer release in the background and asks on the screen if there is one. */
    static void offer(Activity activity) {
        String installed = installedVersion(activity);
        new Thread(() -> {
            Release newest = newestRelease();
            if (newest == null || compareVersions(newest.version, installed) <= 0) return;
            activity.runOnUiThread(() -> ask(activity, newest));
        }).start();
    }

    private static String installedVersion(Context context) {
        try {
            return context.getPackageManager()
                    .getPackageInfo(context.getPackageName(), 0).versionName;
        } catch (PackageManager.NameNotFoundException e) {
            return "0";
        }
    }

    /** The newest published android-v* release with an APK, or null when there is none or no network. */
    private static Release newestRelease() {
        try {
            HttpURLConnection connection = (HttpURLConnection) new URL(RELEASES).openConnection();
            connection.setRequestProperty("Accept", "application/vnd.github+json");
            connection.setConnectTimeout(10_000);
            connection.setReadTimeout(10_000);
            try (InputStream in = connection.getInputStream()) {
                JSONArray releases = new JSONArray(readAll(in));
                // GitHub lists the newest first.
                for (int i = 0; i < releases.length(); i++) {
                    JSONObject release = releases.getJSONObject(i);
                    String tag = release.optString("tag_name");
                    if (!tag.startsWith(TAG_PREFIX) || release.optBoolean("draft")
                            || release.optBoolean("prerelease")) {
                        continue;
                    }
                    String apk = apkUrl(release.optJSONArray("assets"));
                    if (apk != null) return new Release(tag.substring(TAG_PREFIX.length()), apk);
                }
            } finally {
                connection.disconnect();
            }
        } catch (Exception e) {
            Log.i("Flanr", "Could not check for an update: " + e);
        }
        return null;
    }

    private static String apkUrl(JSONArray assets) throws org.json.JSONException {
        if (assets == null) return null;
        for (int i = 0; i < assets.length(); i++) {
            JSONObject asset = assets.getJSONObject(i);
            if (asset.optString("name").endsWith(".apk")) {
                return asset.optString("browser_download_url");
            }
        }
        return null;
    }

    private static String readAll(InputStream in) throws java.io.IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        for (int read; (read = in.read(buffer)) != -1; ) out.write(buffer, 0, read);
        return out.toString("UTF-8");
    }

    /** Compares versions such as 0.2.0 and 0.10.1 part by part, as numbers. */
    static int compareVersions(String a, String b) {
        String[] left = a.split("\\.");
        String[] right = b.split("\\.");
        for (int i = 0; i < Math.max(left.length, right.length); i++) {
            int difference = Integer.compare(part(left, i), part(right, i));
            if (difference != 0) return difference;
        }
        return 0;
    }

    private static int part(String[] parts, int index) {
        if (index >= parts.length) return 0;
        try {
            return Integer.parseInt(parts[index].replaceAll("[^0-9].*$", ""));
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    private static void ask(Activity activity, Release release) {
        if (activity.isFinishing()) return;
        new AlertDialog.Builder(activity)
                .setTitle(activity.getString(R.string.update_title, release.version))
                .setMessage(R.string.update_text)
                .setPositiveButton(R.string.update_install, (dialog, which) ->
                        download(activity, release))
                .setNegativeButton(R.string.update_later, null)
                .show();
    }

    /** Downloads the APK, then opens it in the system's installer. */
    private static void download(Activity activity, Release release) {
        Context context = activity.getApplicationContext();
        DownloadManager downloads = context.getSystemService(DownloadManager.class);
        DownloadManager.Request request = new DownloadManager.Request(Uri.parse(release.apkUrl))
                .setTitle(context.getString(R.string.update_downloading, release.version))
                .setMimeType(APK_TYPE)
                .setDestinationInExternalFilesDir(context, Environment.DIRECTORY_DOWNLOADS,
                        "flanr-" + release.version + ".apk");
        long id = downloads.enqueue(request);
        Toast.makeText(context, context.getString(R.string.update_downloading, release.version),
                Toast.LENGTH_SHORT).show();

        BroadcastReceiver done = new BroadcastReceiver() {
            @Override
            public void onReceive(Context receiverContext, Intent intent) {
                if (intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1) != id) return;
                context.unregisterReceiver(this);
                Uri apk = downloads.getUriForDownloadedFile(id);
                if (apk == null) {
                    Toast.makeText(context, R.string.update_failed, Toast.LENGTH_LONG).show();
                    return;
                }
                Intent install = new Intent(Intent.ACTION_VIEW)
                        .setDataAndType(apk, APK_TYPE)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION
                                | Intent.FLAG_ACTIVITY_NEW_TASK);
                context.startActivity(install);
            }
        };
        IntentFilter filter = new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE);
        // The download manager is another app, so the receiver has to be open to it.
        if (Build.VERSION.SDK_INT >= 33) {
            context.registerReceiver(done, filter, Context.RECEIVER_EXPORTED);
        } else {
            context.registerReceiver(done, filter);
        }
    }
}
