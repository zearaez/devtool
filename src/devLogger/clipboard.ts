import { getConfig } from './config';
import type { ClipboardSetter } from './types';

const WARNED_KEY = '__ZEARA_DEVLOGGER_CLIPBOARD_WARNED__';

// `undefined` = not resolved yet, `null` = resolved and none available.
let cachedBackend: ClipboardSetter | null | undefined;

// NOTE: Each `require` below is a *string literal inside a try block*. Metro
// treats such a call as an optional dependency, so it (a) bundles the package
// when it's installed and (b) degrades gracefully at runtime instead of failing
// the build when it's absent. Do not refactor these into a helper that takes
// the module name as a variable — a dynamic `require(variable)` is not bundled
// by Metro, which would break auto-detection even when the package is present.
function resolveAutoBackend(): ClipboardSetter | null {
  // 1) expo-clipboard (Expo SDK).
  try {
    const expo = require('expo-clipboard');
    if (expo && typeof expo.setStringAsync === 'function') {
      return (text: string) => expo.setStringAsync(text);
    }
  } catch {
    // expo-clipboard not installed.
  }

  // 2) @react-native-clipboard/clipboard (bare / community).
  try {
    const community = require('@react-native-clipboard/clipboard');
    const communityModule = community?.default ?? community;
    if (communityModule && typeof communityModule.setString === 'function') {
      return (text: string) => communityModule.setString(text);
    }
  } catch {
    // @react-native-clipboard/clipboard not installed.
  }

  return null;
}

function getBackend(): ClipboardSetter | null {
  // A user-provided override always wins and is re-read on every call, so a
  // late `DevLogger.init({ clipboard })` takes effect immediately.
  const override = getConfig().clipboard;
  if (typeof override === 'function') return override;

  // The auto-detected backend is resolved once and cached.
  if (cachedBackend === undefined) {
    cachedBackend = resolveAutoBackend();
  }
  return cachedBackend;
}

function warnNoBackendOnce(): void {
  if (typeof __DEV__ !== 'undefined' && !__DEV__) return;
  if ((globalThis as any)[WARNED_KEY]) return;
  (globalThis as any)[WARNED_KEY] = true;
  console.warn(
    '[DevLogger] Copy-to-clipboard is unavailable. Install `expo-clipboard` ' +
      '(Expo) or `@react-native-clipboard/clipboard` (bare React Native), or ' +
      'pass a clipboard function via DevLogger.init({ clipboard }).'
  );
}

export const clipboard = {
  setString(text: string): void {
    try {
      const backend = getBackend();
      if (!backend) {
        warnNoBackendOnce();
        return;
      }
      const result = backend(text);
      // Swallow async rejections from async backends (e.g. expo-clipboard).
      if (result && typeof (result as Promise<void>).then === 'function') {
        (result as Promise<void>).catch(() => {
          // Ignore clipboard errors in dev tooling.
        });
      }
    } catch {
      // If the clipboard backend throws, ignore in the dev tool.
    }
  },
};
