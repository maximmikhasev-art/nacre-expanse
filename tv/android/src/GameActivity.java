package io.github.maximmikhasev.nacreexpanse.tv;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.Display;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public final class GameActivity extends Activity {
    private static final int IMPORT = 1;
    private static final int EXPORT = 2;
    private static final String EXPORT_EVENT = "nacre-export:campaign";
    private WebView game;
    private ValueCallback<Uri[]> importResult;
    private byte[] pendingExport;
    private boolean handlingBack;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        hideSystemBars();
        preferHighResolution();
        if (WebView.getCurrentWebViewPackage() == null) {
            showLaunchError();
            return;
        }
        game = new WebView(this);
        game.setBackgroundColor(0xff06111e);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setSupportZoom(false);
        settings.setTextZoom(100);
        game.setWebChromeClient(new GameChrome());
        game.setWebViewClient(new GameClient());
        setContentView(game);
        game.requestFocus();
        // Use the measured app surface. Some 4K panels expose a 1080p UI.
        game.getViewTreeObserver().addOnGlobalLayoutListener(
                new android.view.ViewTreeObserver.OnGlobalLayoutListener() {
                    @Override public void onGlobalLayout() {
                        if (game.getWidth() == 0 || game.getHeight() == 0) return;
                        game.getViewTreeObserver().removeOnGlobalLayoutListener(this);
                        game.loadUrl(PackagedGame.ENTRY + "?tv=1&mode=auto&width=" + game.getWidth()
                                + "&height=" + game.getHeight()
                                + "&density=" + getResources().getDisplayMetrics().density);
                    }
                });
    }

    private void preferHighResolution() {
        Display display = getWindowManager().getDefaultDisplay();
        Display.Mode current = display.getMode();
        if (current.getPhysicalWidth() >= 3840) return;
        // Avoid trading the current frame rate for a slow Ultra HD mode.
        for (Display.Mode mode : display.getSupportedModes()) {
            if (mode.getPhysicalWidth() == 3840 && mode.getPhysicalHeight() == 2160
                    && Math.abs(mode.getRefreshRate() - current.getRefreshRate()) < 0.2f) {
                WindowManager.LayoutParams attributes = getWindow().getAttributes();
                attributes.preferredDisplayModeId = mode.getModeId();
                getWindow().setAttributes(attributes);
                return;
            }
        }
    }

    private void hideSystemBars() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (game != null) game.onResume();
    }

    @Override
    protected void onPause() {
        if (game != null) game.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        finishImport(null);
        if (game != null) {
            ((android.view.ViewGroup) game.getParent()).removeView(game);
            game.destroy();
        }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (game == null) {
            finish();
            return;
        }
        if (handlingBack) return;
        handlingBack = true;
        game.evaluateJavascript("typeof window.nacreTVBack === 'function' && window.nacreTVBack()",
                consumed -> {
                    handlingBack = false;
                    if ("true".equals(consumed) || isFinishing() || isDestroyed()) return;
                    new AlertDialog.Builder(this)
                            .setTitle("Exit The Nacre Expanse?")
                            .setNegativeButton("Continue playing", null)
                            .setPositiveButton("Exit", (dialog, button) -> finish())
                            .show();
                });
    }

    private void showLaunchError() {
        new AlertDialog.Builder(this)
                .setTitle("The game could not start")
                .setMessage("Update Android System WebView on this TV, then open the game again.")
                .setPositiveButton("Exit", (dialog, button) -> finish())
                .setOnCancelListener(dialog -> finish())
                .show();
    }

    private final class GameClient extends WebViewClient {
        private final PackagedGame site = new PackagedGame(getAssets());

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            return site.open(request);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            if (request.isForMainFrame() && request.hasGesture()
                    && EXPORT_EVENT.equals(request.getUrl().toString())) {
                beginExport();
            }
            // The packaged game is a single document. Never navigate to external content.
            return true;
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            if (!url.startsWith(PackagedGame.ENTRY + "?")) return;
            view.evaluateJavascript("window.nacreTVExport = function () { location.href = '"
                    + EXPORT_EVENT + "'; }; typeof G === 'object' && G !== null",
                    ready -> {
                        if (!"true".equals(ready) && !isFinishing() && !isDestroyed()) {
                            showLaunchError();
                        }
                    });
        }
    }

    // The Android system file picker grants access only to a player-selected document.
    private final class GameChrome extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                         FileChooserParams params) {
            finishImport(null);
            importResult = callback;
            Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*");
            if (!openPicker(intent, IMPORT)) finishImport(null);
            return true;
        }
    }

    private void finishImport(Uri source) {
        if (importResult == null) return;
        importResult.onReceiveValue(source == null ? null : new Uri[]{source});
        importResult = null;
    }

    private void beginExport() {
        if (pendingExport != null) return;
        game.evaluateJavascript("JSON.parse(JSON.stringify(G))", result -> {
            if (isFinishing() || isDestroyed()) return;
            if (result == null || !result.startsWith("{") || !result.endsWith("}")) {
                message("Could not export this campaign.");
                return;
            }
            pendingExport = result.getBytes(StandardCharsets.UTF_8);
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json")
                    .putExtra(Intent.EXTRA_TITLE, "Nacre-Expanse.json");
            if (!openPicker(intent, EXPORT)) pendingExport = null;
        });
    }

    private boolean openPicker(Intent intent, int requestCode) {
        try {
            startActivityForResult(intent, requestCode);
            return true;
        } catch (ActivityNotFoundException | SecurityException unavailable) {
            message("This TV has no compatible file picker. Use a local slot or Cloud saves.");
            return false;
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        Uri document = resultCode == RESULT_OK && data != null ? data.getData() : null;
        if (document != null && !"content".equals(document.getScheme())) document = null;
        if (requestCode == IMPORT) finishImport(document);
        if (requestCode == EXPORT) {
            byte[] bytes = pendingExport;
            pendingExport = null;
            if (document == null) return;
            if (bytes == null) {
                message("Export interrupted. Please export the campaign again.");
                return;
            }
            Uri destination = document;
            new Thread(() -> writeCampaign(destination, bytes), "nacre-export").start();
        }
    }

    private void writeCampaign(Uri destination, byte[] bytes) {
        try (OutputStream stream = getContentResolver().openOutputStream(destination, "wt")) {
            if (stream == null) throw new IOException("Document provider unavailable");
            stream.write(bytes);
        } catch (IOException | SecurityException error) {
            runOnUiThread(() -> message("Could not write the save. Choose another location."));
            return;
        }
        runOnUiThread(() -> message("Campaign exported."));
    }

    private void message(String text) {
        Toast.makeText(this, text, Toast.LENGTH_LONG).show();
    }
}
