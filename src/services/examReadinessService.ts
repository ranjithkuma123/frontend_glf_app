/**
 * Real device and browser readiness checks for GTST+ Online Examinations.
 *
 * Strictly evaluates each capability dynamically via browser/WebView APIs
 * (Permissions API, MediaDevices, Geolocation, Fullscreen API, Network,
 * Battery Status API, and feature detection). Never marks checks as "Ready"
 * without performing the corresponding verification.
 */

export type ExamReadinessStatus =
  | 'ready'
  | 'not_ready'
  | 'checking'
  | 'permission_required';

export type ExamReadinessCheckId =
  | 'camera'
  | 'microphone'
  | 'location'
  | 'fullscreen'
  | 'internet'
  | 'battery'
  | 'browser';

export interface ExamReadinessCheckItem {
  id: ExamReadinessCheckId;
  label: string;
  status: ExamReadinessStatus;
  detail: string;
}

interface BatteryManagerLike {
  charging: boolean;
  level: number;
}

interface NavigatorWithBattery extends Navigator {
  getBattery?: () => Promise<BatteryManagerLike>;
}

interface DocumentWithWebkitFullscreen extends Document {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
}

export function createInitialReadinessChecks(): ExamReadinessCheckItem[] {
  return [
    {
      id: 'camera',
      label: 'Camera Access',
      status: 'checking',
      detail: 'Checking camera hardware and permission status...',
    },
    {
      id: 'microphone',
      label: 'Microphone Access',
      status: 'checking',
      detail: 'Checking microphone hardware and permission status...',
    },
    {
      id: 'location',
      label: 'Location Permission',
      status: 'checking',
      detail: 'Checking geolocation permission status...',
    },
    {
      id: 'fullscreen',
      label: 'Fullscreen Mode',
      status: 'checking',
      detail: 'Checking fullscreen capability...',
    },
    {
      id: 'internet',
      label: 'Internet Connection',
      status: 'checking',
      detail: 'Checking network connectivity...',
    },
    {
      id: 'battery',
      label: 'Battery & Power Status',
      status: 'checking',
      detail: 'Checking device battery level and power status...',
    },
    {
      id: 'browser',
      label: 'Browser Compatibility',
      status: 'checking',
      detail: 'Checking WebView/browser compatibility for proctoring...',
    },
  ];
}

async function queryPermissionState(
  name: 'camera' | 'microphone' | 'geolocation',
): Promise<PermissionState | 'unsupported'> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.permissions ||
    typeof navigator.permissions.query !== 'function'
  ) {
    return 'unsupported';
  }
  try {
    const status = await navigator.permissions.query({
      name: name as PermissionName,
    });
    return status.state;
  } catch {
    return 'unsupported';
  }
}

/**
 * Evaluates all 7 system readiness items using real browser/WebView APIs.
 * When `requestPermissions` is true (triggered by user tap), actively prompts
 * for camera, microphone, and location permissions and stops media tracks
 * immediately after verification.
 */
export async function runExamSystemReadinessChecks(
  options: { requestPermissions?: boolean } = {},
): Promise<ExamReadinessCheckItem[]> {
  const hasNav = typeof navigator !== 'undefined';
  const hasDoc = typeof document !== 'undefined';

  // 1. Camera Access
  let cameraItem: ExamReadinessCheckItem;
  if (!hasNav || !navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
    cameraItem = {
      id: 'camera',
      label: 'Camera Access',
      status: 'not_ready',
      detail: 'Camera API is unavailable in this environment.',
    };
  } else if (options.requestPermissions) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach((track) => track.stop());
      cameraItem = {
        id: 'camera',
        label: 'Camera Access',
        status: 'ready',
        detail: 'Camera permission granted and device accessible.',
      };
    } catch {
      cameraItem = {
        id: 'camera',
        label: 'Camera Access',
        status: 'permission_required',
        detail: 'Camera permission was denied or unavailable. Please allow access in device settings.',
      };
    }
  } else {
    const perm = await queryPermissionState('camera');
    if (perm === 'granted') {
      cameraItem = {
        id: 'camera',
        label: 'Camera Access',
        status: 'ready',
        detail: 'Camera permission is granted.',
      };
    } else if (perm === 'denied') {
      cameraItem = {
        id: 'camera',
        label: 'Camera Access',
        status: 'not_ready',
        detail: 'Camera access is blocked. Enable camera permission before starting.',
      };
    } else {
      cameraItem = {
        id: 'camera',
        label: 'Camera Access',
        status: 'permission_required',
        detail: 'Tap "Verify Permissions" to allow and test camera access.',
      };
    }
  }

  // 2. Microphone Access
  let micItem: ExamReadinessCheckItem;
  if (!hasNav || !navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
    micItem = {
      id: 'microphone',
      label: 'Microphone Access',
      status: 'not_ready',
      detail: 'Microphone API is unavailable in this environment.',
    };
  } else if (options.requestPermissions) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      micItem = {
        id: 'microphone',
        label: 'Microphone Access',
        status: 'ready',
        detail: 'Microphone permission granted and device accessible.',
      };
    } catch {
      micItem = {
        id: 'microphone',
        label: 'Microphone Access',
        status: 'permission_required',
        detail: 'Microphone permission was denied or unavailable. Please allow access.',
      };
    }
  } else {
    const perm = await queryPermissionState('microphone');
    if (perm === 'granted') {
      micItem = {
        id: 'microphone',
        label: 'Microphone Access',
        status: 'ready',
        detail: 'Microphone permission is granted.',
      };
    } else if (perm === 'denied') {
      micItem = {
        id: 'microphone',
        label: 'Microphone Access',
        status: 'not_ready',
        detail: 'Microphone access is blocked. Enable microphone permission before starting.',
      };
    } else {
      micItem = {
        id: 'microphone',
        label: 'Microphone Access',
        status: 'permission_required',
        detail: 'Tap "Verify Permissions" to allow and test microphone access.',
      };
    }
  }

  // 3. Location Permission
  let locationItem: ExamReadinessCheckItem;
  if (!hasNav || !navigator.geolocation) {
    locationItem = {
      id: 'location',
      label: 'Location Permission',
      status: 'not_ready',
      detail: 'Location services are unavailable on this device.',
    };
  } else if (options.requestPermissions) {
    locationItem = await new Promise<ExamReadinessCheckItem>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        () => {
          resolve({
            id: 'location',
            label: 'Location Permission',
            status: 'ready',
            detail: 'Location permission granted for exam verification.',
          });
        },
        (err) => {
          resolve({
            id: 'location',
            label: 'Location Permission',
            status: err.code === 1 ? 'permission_required' : 'not_ready',
            detail:
              err.code === 1
                ? 'Location permission is required. Please allow location access.'
                : 'Unable to determine location right now. Ensure GPS/location is turned on.',
          });
        },
        { timeout: 6000, maximumAge: 60000 },
      );
    });
  } else {
    const perm = await queryPermissionState('geolocation');
    if (perm === 'granted') {
      locationItem = {
        id: 'location',
        label: 'Location Permission',
        status: 'ready',
        detail: 'Location permission is granted.',
      };
    } else if (perm === 'denied') {
      locationItem = {
        id: 'location',
        label: 'Location Permission',
        status: 'not_ready',
        detail: 'Location permission is blocked. Enable location in settings.',
      };
    } else {
      locationItem = {
        id: 'location',
        label: 'Location Permission',
        status: 'permission_required',
        detail: 'Tap "Verify Permissions" to grant location permission.',
      };
    }
  }

  // 4. Fullscreen Mode
  const docFs = hasDoc ? (document as DocumentWithWebkitFullscreen) : null;
  const fullscreenSupported = Boolean(
    docFs && (docFs.fullscreenEnabled || docFs.webkitFullscreenEnabled),
  );
  const fullscreenActive = Boolean(
    docFs && (docFs.fullscreenElement || docFs.webkitFullscreenElement),
  );
  const fullscreenItem: ExamReadinessCheckItem = fullscreenActive
    ? {
        id: 'fullscreen',
        label: 'Fullscreen Mode',
        status: 'ready',
        detail: 'Fullscreen mode is active.',
      }
    : fullscreenSupported
      ? {
          id: 'fullscreen',
          label: 'Fullscreen Mode',
          status: 'ready',
          detail: 'Fullscreen mode is supported and will be enforced during the exam.',
        }
      : {
          id: 'fullscreen',
          label: 'Fullscreen Mode',
          status: 'not_ready',
          detail: 'Fullscreen API is restricted in this view. Keep the app in full screen during the exam.',
        };

  // 5. Internet Connection
  const isOnline = hasNav ? navigator.onLine : false;
  const internetItem: ExamReadinessCheckItem = isOnline
    ? {
        id: 'internet',
        label: 'Internet Connection',
        status: 'ready',
        detail: 'Active internet connection detected.',
      }
    : {
        id: 'internet',
        label: 'Internet Connection',
        status: 'not_ready',
        detail: 'Device appears offline. Connect to stable Wi-Fi or mobile data.',
      };

  // 6. Battery & Power Status
  let batteryItem: ExamReadinessCheckItem;
  const navBattery = hasNav ? (navigator as NavigatorWithBattery) : null;
  if (navBattery && typeof navBattery.getBattery === 'function') {
    try {
      const battery = await navBattery.getBattery();
      const pct = Math.round(battery.level * 100);
      if (battery.charging || pct >= 25) {
        batteryItem = {
          id: 'battery',
          label: 'Battery & Power Status',
          status: 'ready',
          detail: battery.charging
            ? `Charging (${pct}% battery).`
            : `Battery at ${pct}% (sufficient for 60-minute exam).`,
        };
      } else {
        batteryItem = {
          id: 'battery',
          label: 'Battery & Power Status',
          status: 'not_ready',
          detail: `Low battery (${pct}%). Connect a charger before starting the exam.`,
        };
      }
    } catch {
      batteryItem = {
        id: 'battery',
        label: 'Battery & Power Status',
        status: 'not_ready',
        detail: 'Battery status could not be verified automatically. Ensure at least 30% charge.',
      };
    }
  } else {
    batteryItem = {
      id: 'battery',
      label: 'Battery & Power Status',
      status: 'not_ready',
      detail: 'Battery telemetry is unavailable on this WebView. Ensure your device is well charged.',
    };
  }

  // 7. Browser Compatibility
  const hasCoreApis =
    typeof window !== 'undefined' &&
    typeof fetch === 'function' &&
    typeof Promise !== 'undefined' &&
    typeof WebSocket !== 'undefined' &&
    Boolean(hasNav && navigator.mediaDevices);

  const browserItem: ExamReadinessCheckItem = hasCoreApis
    ? {
        id: 'browser',
        label: 'Browser Compatibility',
        status: 'ready',
        detail: 'Modern secure WebView/browser features verified.',
      }
    : {
        id: 'browser',
        label: 'Browser Compatibility',
        status: 'not_ready',
        detail: 'Required browser/WebView capabilities for online proctoring are missing.',
      };

  return [
    cameraItem,
    micItem,
    locationItem,
    fullscreenItem,
    internetItem,
    batteryItem,
    browserItem,
  ];
}
