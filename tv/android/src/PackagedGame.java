package io.github.maximmikhasev.nacreexpanse.tv;

import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URLConnection;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

/** Serve only the bundled site under the game's own HTTPS origin. */
final class PackagedGame {
    static final String DOMAIN = "maximmikhasev-art.github.io";
    static final String PREFIX = "/nacre-expanse/";
    static final String ENTRY = "https://" + DOMAIN + PREFIX + "index.html";
    static final String CLOUD = "nacre-expanse-saves.animatedbasil32.chatgpt.site";
    private final AssetManager assets;

    PackagedGame(AssetManager assets) {
        this.assets = assets;
    }

    WebResourceResponse open(WebResourceRequest request) {
        Uri uri = request.getUrl();
        String path = uri.getPath();
        if (!"https".equals(uri.getScheme()) || path == null) return missing();
        if (!request.isForMainFrame() && CLOUD.equals(uri.getAuthority())
                && (path.equals("/api/saves") || path.startsWith("/api/saves/"))) {
            return null; // WebView handles CORS, authentication and TLS for cloud slots.
        }
        if (!"GET".equals(request.getMethod()) || !DOMAIN.equals(uri.getAuthority())
                || !path.startsWith(PREFIX) || path.contains("..") || path.contains("\\")) {
            return missing();
        }
        String name = path.substring(PREFIX.length());
        if (request.isForMainFrame() && !"index.html".equals(name)) return missing();
        String mime = mimeType(name);
        if (mime == null) return missing();
        try {
            InputStream data = assets.open(name, AssetManager.ACCESS_STREAMING);
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-store");
            headers.put("X-Content-Type-Options", "nosniff");
            if ("text/html".equals(mime)) {
                headers.put("Content-Security-Policy", "default-src 'none'; "
                        + "script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; "
                        + "img-src 'self' data: blob:; font-src 'self' data:; "
                        + "media-src 'self' blob: data:; connect-src 'self' https://" + CLOUD
                        + "/api/saves https://" + CLOUD + "/api/saves/; "
                        + "base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
            }
            return new WebResourceResponse(mime, mime.startsWith("text/") ? "UTF-8" : null,
                    200, "OK", headers, data);
        } catch (IOException missingAsset) {
            return missing();
        }
    }

    private static String mimeType(String name) {
        if (name.endsWith(".html")) return "text/html";
        if (name.endsWith(".js")) return "text/javascript";
        if (name.endsWith(".css")) return "text/css";
        if (name.endsWith(".webp")) return "image/webp";
        if (name.endsWith(".avif")) return "image/avif";
        if (name.endsWith(".svg")) return "image/svg+xml";
        if (name.endsWith(".woff2")) return "font/woff2";
        if (name.endsWith(".json")) return "application/json";
        return URLConnection.guessContentTypeFromName(name);
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }
}
