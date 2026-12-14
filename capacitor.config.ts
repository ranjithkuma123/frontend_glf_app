/**
 * Capacitor Android configuration for the Give Laurels Foundation mobile app.
 *
 * Keeps all Give Laurels Foundation and GTST Main Exam Portal navigation
 * strictly inside the single Capacitor Android WebView over HTTPS secure origin
 * (required for Camera, Microphone, WebRTC, Fullscreen, and Geolocation APIs).
 * Never launches Chrome, Chrome Custom Tabs, or external ACTION_VIEW browsers.
 */
const config = {
  appId: 'com.givelaurelsfoundation.app',
  appName: 'Give Laurels Foundation',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    allowNavigation: [
      '13.235.49.247.sslip.io',
      'givelaurelsfoundation.com',
      '*.givelaurelsfoundation.com',
    ],
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
} as const;

export default config;
