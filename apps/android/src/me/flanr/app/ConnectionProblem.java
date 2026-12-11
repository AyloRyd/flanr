package me.flanr.app;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.webkit.WebViewClient;

/**
 * Says in words why the dev server could not be opened, from the WebView's error and the phone's
 * own network: no internet, Tailscale off on the phone, an address that is not found, the
 * computer asleep or offline, or something else, with the WebView's own words for it.
 */
final class ConnectionProblem {
    private ConnectionProblem() {}

    static String ofError(Context context, String address, int code, String description) {
        ConnectivityManager connectivity = context.getSystemService(ConnectivityManager.class);
        if (!hasInternet(connectivity)) return context.getString(R.string.problem_offline);

        boolean tailnet = isTailnet(address);
        // Tailscale runs as the phone's VPN: without one a Tailscale address cannot be reached.
        if (tailnet && !hasVpn(connectivity)) {
            return context.getString(R.string.problem_tailscale_off);
        }
        switch (code) {
            case WebViewClient.ERROR_HOST_LOOKUP:
                return context.getString(tailnet
                        ? R.string.problem_tailnet_unknown
                        : R.string.problem_host_unknown);
            case WebViewClient.ERROR_TIMEOUT:
            case WebViewClient.ERROR_CONNECT:
                return context.getString(R.string.problem_asleep);
            case WebViewClient.ERROR_FAILED_SSL_HANDSHAKE:
                return context.getString(R.string.problem_tls);
            default:
                return context.getString(R.string.problem_other, description);
        }
    }

    /** Whether any network of the phone reaches the internet, Wi-Fi or mobile data. */
    private static boolean hasInternet(ConnectivityManager connectivity) {
        for (Network network : connectivity.getAllNetworks()) {
            NetworkCapabilities capabilities = connectivity.getNetworkCapabilities(network);
            if (capabilities != null
                    && capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                    && !capabilities.hasTransport(NetworkCapabilities.TRANSPORT_VPN)) {
                return true;
            }
        }
        return false;
    }

    private static boolean hasVpn(ConnectivityManager connectivity) {
        for (Network network : connectivity.getAllNetworks()) {
            NetworkCapabilities capabilities = connectivity.getNetworkCapabilities(network);
            if (capabilities != null
                    && capabilities.hasTransport(NetworkCapabilities.TRANSPORT_VPN)) {
                return true;
            }
        }
        return false;
    }

    /** A MagicDNS name of a tailnet, or an address of Tailscale's range 100.64.0.0/10. */
    private static boolean isTailnet(String address) {
        String host = Uri.parse(address).getHost();
        if (host == null) return false;
        if (host.endsWith(".ts.net")) return true;
        String[] parts = host.split("\\.");
        if (parts.length != 4) return false;
        try {
            int first = Integer.parseInt(parts[0]);
            int second = Integer.parseInt(parts[1]);
            return first == 100 && second >= 64 && second <= 127;
        } catch (NumberFormatException notAnAddress) {
            return false;
        }
    }
}
