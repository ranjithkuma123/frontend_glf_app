# Give Laurels Foundation of India — Google Play Release Readiness Guide

**Organization**: Give Laurels Foundation of India  
**Legal Identity**: A Section 8 Company & Non-Profitable Organization - ISO Certified  
**Tagline**: Honoring Excellence, Inspiring Future.  
**Current App Version (`package.json`)**: `1.0.0`  
**Current Runtime**: Mobile-first React 19 + TypeScript + Vite 8 Web Application (no `android/` Gradle project or Capacitor wrapper initialized in this repository yet).

---

## 1. Android Application Identity (Pre-Initialization Specification)

Because no native `android/` project exists yet, confirm these values before generating the first Google Play upload:

- **App Display Name**: `Give Laurels Foundation`
- **Recommended Application ID (`applicationId`)**: `org.givelaurelsfoundation.app` or `com.givelaurelsfoundation.app` *(Confirm official domain ownership first. Once published on Google Play, `applicationId` **cannot** be changed without listing a brand-new app and losing existing installs/reviews.)*
- **Version Name (`versionName`)**: `1.0.0` (SemVer)
- **Version Code (`versionCode`)**: `1` (strictly increment integer for every Play Console upload; automate via CI or `android/version.properties`)
- **Minimum SDK (`minSdk`)**: `24` (Android 7.0 — modern WebView & TLS 1.2+ support)
- **Target SDK (`targetSdk`)**: `35` (Android 15 — verify current Google Play target API mandate at submission time; Google Play requires new apps/updates to target within 1 year of the latest major Android release)
- **Compile SDK (`compileSdk`)**: `35`
- **Status Bar & Navigation Bar**: Light status bar icons dark on `#F4F0FF` lavender background; `viewport-fit=cover` already configured in `index.html`.
- **Android Hardware Back Button**: When wrapped with Capacitor (`@capacitor/app`), bind `App.addListener('backButton', ...)` to `window.history.back()` when sub-views or detail screens are active, and minimize/exit only on the root `Home` tab.

---

## 2. Secure Android Signing Configuration (Release AAB)

Never commit `.jks` / `.keystore` files, passwords, or `keystore.properties` to Git (protected in `.gitignore`).

### Step A — Generate Upload Keystore Locally (Outside Git Repo)
```bash
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore ~/secure-keys/give-laurels-upload.jks \
  -alias give-laurels-upload \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

### Step B — Separate Release Signing in `android/app/build.gradle`
```groovy
def keystorePropertiesFile = rootProject.file("keystore.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}

android {
    signingConfigs {
        release {
            def storePath = System.getenv("ANDROID_KEYSTORE_PATH") ?: keystoreProperties['storeFile']
            if (storePath) {
                storeFile file(storePath)
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD") ?: keystoreProperties['storePassword']
                keyAlias System.getenv("ANDROID_KEY_ALIAS") ?: keystoreProperties['keyAlias']
                keyPassword System.getenv("ANDROID_KEY_PASSWORD") ?: keystoreProperties['keyPassword']
            }
        }
    }

    buildTypes {
        debug {
            debuggable true
            applicationIdSuffix ".debug"
            versionNameSuffix "-debug"
        }
        release {
            debuggable false
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
            if (signingConfigs.release.storeFile != null) {
                signingConfig signingConfigs.release
            }
        }
    }
}
```

### Step C — Google Play App Signing
1. Enroll in **Google Play App Signing** in Google Play Console (mandatory for new apps).
2. Google holds the production **App Signing Key** securely; your local keystore serves strictly as the **Upload Key**.
3. Build a signed Android App Bundle locally:
   ```bash
   cd android && ./gradlew bundleRelease
   ```
   Output path: `android/app/build/outputs/bundle/release/app-release.aab`

---

## 3. Android Network Security Configuration (HTTPS Only)

Place at `android/app/src/main/res/xml/network_security_config.xml` and reference via `android:networkSecurityConfig="@xml/network_security_config"` on `<application>`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="false">
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>
</network-security-config>
```

---

## 4. Permissions Inventory (Minimum Necessary)

| Permission | Required? | Purpose | Runtime Prompt? | Play Store Declaration |
|---|---|---|---|---|
| `android.permission.INTERNET` | Yes | Firebase Auth sign-in, external registration portals, API calls | No (normal) | None |
| `android.permission.ACCESS_NETWORK_STATE` | Optional (Recommended) | Accurate offline banner detection in native shell | No (normal) | None |
| `android.permission.POST_NOTIFICATIONS` | Only once FCM push backend is live | Deliver foundation announcements & exam reminders on Android 13+ | Yes (API 33+) — prompt only after user explanation, never on first launch | None beyond standard disclosure |
| Camera / Microphone / Location / Storage / Contacts | **No** | Not used anywhere in the application; must **not** be declared | N/A | N/A |

---

## 5. Evidence-Based Privacy & Data Safety Matrix

| Category | Verified Code Evidence | Optional/Required | Shared with 3rd Parties? | Storage |
|---|---|---|---|---|
| Name & Email (`displayName`, `email`, `photoURL`) | Firebase Auth (`src/services/authProfileService.ts`) | Optional (only if user signs in via Google) | Processed by Google Firebase Auth | Google Firebase Auth |
| User Preferences | `showNotificationIndicator` in `localStorage` (`src/services/preferencesService.ts`) | Optional | No | Device local storage only |
| CSR Enquiry Fields | Validated in client (`src/services/csrService.ts`) and handed to user's own email client via `mailto:info@givelaurelsfoundation.com` | Optional | Not transmitted to any app server | User's email client |
| External Program Registrations | Opens external HTTPS portals (`beautician.givelaurelsfoundation.com`, `rangoli.givelaurelsfoundation.com`) | Optional | Handled by foundation web portals | External web portals (must be covered by Privacy Policy) |
| Push Tokens / Analytics / Crashlytics / Camera / Location | **None currently collected** (`notificationsService.ts` does not register tokens until FCM + backend exist) | N/A | No | N/A |

### Account Deletion Policy Requirement
Because the app allows users to sign in and create a Firebase Auth account, **Google Play requires**:
1. An **in-app account deletion mechanism** (currently ProfileScreen provides an email assistance link, not an automated self-service delete flow or backend purge).
2. A **public web URL** outside the app where users can request account and data deletion (entered in Play Console Data Safety).

---

## 6. Google Play Store Listing Draft (Verified Features Only)

- **App Title (<= 30 chars)**: `Give Laurels Foundation` (23 chars)
- **Short Description (<= 80 chars)**: `Explore Give Laurels scholarships, skill courses, cultural events & CSR impact.` (79 chars)
- **Full Description**:
  > Give Laurels Foundation of India (A Section 8 Company & Non-Profitable Organization - ISO Certified) — *"Honoring Excellence, Inspiring Future."*
  >
  > Discover foundation initiatives supporting education, merit scholarships, skill development, women empowerment, teacher mentorship, science innovation, and cultural heritage:
  >
  > - **Programs Directory**: Browse GTST+ 2026 (Classes 6–9 scholarship exam), Free Beautician Training (women's vocational skill course), Teachers Academy, Science Project Program, Scienceware, and Rangavallika.
  > - **Events**: Explore cultural and community events with verified registration links.
  > - **Updates & Notifications**: View published foundation announcements and stay informed.
  > - **Our Impact**: Learn about the foundation's mission pillars and active programs.
  > - **CSR Sponsorship**: Explore partnership focus areas and prepare corporate sponsorship enquiries directly with the foundation.
  > - **Account & Preferences**: Sign in with Google via Firebase Authentication to manage your display name and app preferences.
- **Recommended Category**: `Education` (alternative: `Social` / `Events`)
- **Verified Contact Email**: `info@givelaurelsfoundation.com`
- **Official Website**: Confirm primary canonical HTTPS URL (verified subdomains in code: `www.beautician.givelaurelsfoundation.com`, `rangoli.givelaurelsfoundation.com`; root `https://www.givelaurelsfoundation.com` requires confirmation).
- **Privacy Policy URL**: **MISSING — Release Blocker** (must be hosted on a public HTTPS URL).
- **Required Store Graphic Assets (All Missing)**:
  - App Icon: `512 x 512 px` PNG (32-bit, alpha allowed)
  - Feature Graphic: `1024 x 500 px` PNG or JPEG
  - Phone Screenshots: Minimum 2 (recommended 4–8), 16:9 or 9:16 aspect ratio, min 320px / max 3840px per side

---

## 7. Real-Device QA Checklist (Execute Before Internal/Closed Testing)

- [ ] Fresh install from signed release AAB via `bundletool` / Play Internal Testing
- [ ] Existing-user Google sign-in and sign-out session persistence across cold app restarts
- [ ] Profile editing (`displayName` save + validation) and privacy email reveal toggle
- [ ] All 6 bottom tabs (`Home`, `Programs`, `Events`, `Updates`, `Impact`, `CSR`) render cleanly without clipping
- [ ] All program detail screens (`GTST+`, `Beautician Training`, `Rangavallika`, `Teachers Academy`, `Science Project Program`, `Scienceware`)
- [ ] External registration HTTPS links & `mailto:` links open system browser/email app safely
- [ ] Notifications Centre empty state, unread filter, and notification indicator toggle
- [ ] Offline banner appears on Airplane Mode and clears automatically on reconnect
- [ ] Android hardware/gesture back button steps back through detail screens and exits cleanly from Home
- [ ] Notification permission denial and re-enabling in Android Settings (once FCM is added)
- [ ] Small (360px wide) and large/tablet Android screens + 200% font scaling & TalkBack accessibility
- [ ] Upgrade install from `versionCode 1` to `versionCode 2` preserves user session and preferences
- [ ] StrictMode / Android Profiler check for memory leaks, frame drops, and cold-start latency

---

## 8. Google Play 11-Step Release Plan

1. **Configure Production Environment**: Host official logo/program assets, deploy backend APIs (Updates, Notifications, CSR, Account Deletion), configure Firebase Auth production domains, and set production server secrets (`JWT_SECRET`, `TOKEN_ENCRYPTION_KEY`, `CORS_ALLOWED_ORIGINS`).
2. **Initialize Android Wrapper & Secure Signing**: Initialize Capacitor Android (`minSdk 24`, `targetSdk 35`), add adaptive icons, splash screen, HTTPS-only `network_security_config.xml`, and local/CI upload keystore.
3. **Generate Signed AAB**: Run `./gradlew bundleRelease` and verify `app-release.aab` signature with `jarsigner -verify`.
4. **Verify Installation on Real Devices**: Install APKs extracted from the AAB via `bundletool` across Android 11–15 devices and complete Section 7 QA checklist.
5. **Upload to Internal Testing**: Upload signed AAB to Google Play Console Internal Testing track (enrolled in Google Play App Signing).
6. **Invite Internal Testers**: Share opt-in link with Give Laurels staff and QA reviewers.
7. **Collect Feedback & Pre-Launch Report**: Review Google Play Pre-Launch Report (crashes, accessibility, security scans) and tester feedback.
8. **Resolve Critical Issues**: Fix any crashes, broken links, or policy warnings and bump `versionCode`.
9. **Complete Play Console Declarations**: Privacy Policy URL, Data Safety form, Account Deletion URL, Target Audience/Age Group (confirm Families Policy requirements for student-facing content!), Content Rating (IARC), Ads declaration (`No ads`), App Access instructions.
10. **Closed Testing (if required)**: Personal Play Console accounts created after Nov 2023 require 12+ testers opted in for 14 days before production access; organization accounts with D-U-N-S verification follow standard review.
11. **Submit for Production Review**: Only after explicit authorization from Give Laurels Foundation leadership.
