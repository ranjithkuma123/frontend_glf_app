package com.givelaurelsfoundation.app;

import android.Manifest;
import android.app.AlertDialog;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import androidx.activity.OnBackPressedCallback;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/**
 * Native Capacitor Android Activity for Give Laurels Foundation.
 *
 * Copy into android/app/src/main/java/com/givelaurelsfoundation/app/MainActivity.java
 * after running `npx cap add android`.
 *
 * Why top-level same-WebView navigation fixes X-Frame-Options: DENY on Android:
 * - The GTST Main Exam Portal (https://13.235.49.247.sslip.io/) sends
 *   `X-Frame-Options: DENY`, which blocks web iframes but NEVER blocks top-level
 *   navigation inside the single Capacitor Android WebView.
 * - Camera, Microphone, WebRTC, Fullscreen, and WebSockets operate natively at
 *   top-level HTTPS origin without launching Chrome, Custom Tabs, or ACTION_VIEW.
 * - Hardware Back confirms before leaving an open exam and returns the SAME
 *   WebView cleanly to https://localhost/gtst/dashboard/online-exam.
 */
public class MainActivity extends BridgeActivity {

    private static final int PERMISSION_REQUEST_CODE = 4091;
    private static final String DASHBOARD_ONLINE_EXAM_URL =
        "https://localhost/gtst/dashboard/online-exam";

    private static final Set<String> APPROVED_EXAM_HOSTS = new HashSet<>(
        Arrays.asList(
            "13.235.49.247.sslip.io",
            "givelaurelsfoundation.com",
            "www.givelaurelsfoundation.com"
        )
    );

    private View customFullscreenView;
    private WebChromeClient.CustomViewCallback customViewCallback;
    private PermissionRequest pendingWebPermissionRequest;

    private class ExamHostBridge {
        private final WebView webView;

        ExamHostBridge(WebView webView) {
            this.webView = webView;
        }

        @JavascriptInterface
        public void returnToDashboard() {
            runOnUiThread(() -> {
                String currentUrl = webView.getUrl();
                Uri uri = currentUrl != null ? Uri.parse(currentUrl) : null;
                if (isApprovedHttpsOrigin(uri)) {
                    webView.loadUrl(DASHBOARD_ONLINE_EXAM_URL);
                }
            });
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        WebView webView = getBridge().getWebView();
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);

        webView.addJavascriptInterface(new ExamHostBridge(webView), "GLFExamHost");

        // Keep all approved foundation & GTST Exam Portal HTTPS navigation inside this WebView
        webView.setWebViewClient(new BridgeWebViewClient(getBridge()) {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (isApprovedHttpsOrigin(uri) || isLocalCapacitorOrigin(uri)) {
                    return false; // Load top-level inside the same Capacitor Android WebView
                }
                // Block insecure HTTP / unverified schemes rather than launching Chrome
                return !"https".equalsIgnoreCase(uri.getScheme());
            }
        });

        // Exam-safe Android hardware back handler when top-level exam portal is loaded
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                String currentUrl = webView.getUrl();
                Uri currentUri = currentUrl != null ? Uri.parse(currentUrl) : null;
                if (isExamPortalHost(currentUri)) {
                    new AlertDialog.Builder(MainActivity.this)
                        .setTitle("Return to Student Dashboard?")
                        .setMessage(
                            "Your exam session is open inside the app. Returning now will not automatically submit your exam, and proctoring policies may log leaving the screen."
                        )
                        .setPositiveButton("Stay in Exam", (dialog, which) -> dialog.dismiss())
                        .setNegativeButton(
                            "Return to Dashboard",
                            (dialog, which) -> webView.loadUrl(DASHBOARD_ONLINE_EXAM_URL)
                        )
                        .show();
                    return;
                }

                if (webView.canGoBack()) {
                    webView.goBack();
                } else {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                    setEnabled(true);
                }
            }
        });

        // Origin-validated WebView Camera, Microphone, Geolocation & Fullscreen handler
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                Uri origin = request.getOrigin();
                if (!isApprovedHttpsOrigin(origin)) {
                    request.deny();
                    return;
                }

                runOnUiThread(() -> {
                    boolean hasCamera = ContextCompat.checkSelfPermission(
                        MainActivity.this,
                        Manifest.permission.CAMERA
                    ) == PackageManager.PERMISSION_GRANTED;
                    boolean hasAudio = ContextCompat.checkSelfPermission(
                        MainActivity.this,
                        Manifest.permission.RECORD_AUDIO
                    ) == PackageManager.PERMISSION_GRANTED;

                    if (hasCamera && hasAudio) {
                        request.grant(request.getResources());
                    } else {
                        pendingWebPermissionRequest = request;
                        ActivityCompat.requestPermissions(
                            MainActivity.this,
                            new String[] {
                                Manifest.permission.CAMERA,
                                Manifest.permission.RECORD_AUDIO
                            },
                            PERMISSION_REQUEST_CODE
                        );
                    }
                });
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(
                String origin,
                GeolocationPermissions.Callback callback
            ) {
                Uri uri = origin != null ? Uri.parse(origin) : null;
                boolean hasLocation = ContextCompat.checkSelfPermission(
                    MainActivity.this,
                    Manifest.permission.ACCESS_FINE_LOCATION
                ) == PackageManager.PERMISSION_GRANTED;
                callback.invoke(origin, isApprovedHttpsOrigin(uri) && hasLocation, false);
            }

            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (customFullscreenView != null) {
                    onHideCustomView();
                }
                customFullscreenView = view;
                customViewCallback = callback;
                FrameLayout decor = (FrameLayout) getWindow().getDecorView();
                decor.addView(
                    customFullscreenView,
                    new FrameLayout.LayoutParams(
                        FrameLayout.LayoutParams.MATCH_PARENT,
                        FrameLayout.LayoutParams.MATCH_PARENT
                    )
                );
                getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }

            @Override
            public void onHideCustomView() {
                if (customFullscreenView == null) return;
                FrameLayout decor = (FrameLayout) getWindow().getDecorView();
                decor.removeView(customFullscreenView);
                customFullscreenView = null;
                if (customViewCallback != null) {
                    customViewCallback.onCustomViewHidden();
                    customViewCallback = null;
                }
                getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
        });
    }

    @Override
    public void onRequestPermissionsResult(
        int requestCode,
        String[] permissions,
        int[] grantResults
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == PERMISSION_REQUEST_CODE && pendingWebPermissionRequest != null) {
            boolean allGranted = grantResults.length > 0;
            for (int result : grantResults) {
                if (result != PackageManager.PERMISSION_GRANTED) {
                    allGranted = false;
                    break;
                }
            }
            if (allGranted) {
                pendingWebPermissionRequest.grant(pendingWebPermissionRequest.getResources());
            } else {
                pendingWebPermissionRequest.deny();
            }
            pendingWebPermissionRequest = null;
        }
    }

    private boolean isLocalCapacitorOrigin(Uri uri) {
        if (uri == null) return false;
        String host = uri.getHost();
        return "https".equalsIgnoreCase(uri.getScheme()) &&
            host != null &&
            "localhost".equalsIgnoreCase(host);
    }

    private boolean isExamPortalHost(Uri uri) {
        if (uri == null || !"https".equalsIgnoreCase(uri.getScheme())) {
            return false;
        }
        String host = uri.getHost();
        return host != null && "13.235.49.247.sslip.io".equalsIgnoreCase(host);
    }

    private boolean isApprovedHttpsOrigin(Uri uri) {
        if (uri == null || !"https".equalsIgnoreCase(uri.getScheme())) {
            return false;
        }
        String host = uri.getHost();
        if (host == null) return false;
        String normalized = host.toLowerCase();
        return APPROVED_EXAM_HOSTS.contains(normalized) ||
            normalized.endsWith(".givelaurelsfoundation.com");
    }
}
