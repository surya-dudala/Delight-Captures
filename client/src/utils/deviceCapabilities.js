const INTRO_SESSION_KEY = 'dc_intro_played_v2';

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isWebGLSupported() {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Detects slower phones / constrained devices so the 3D intro switches to a lighter mode
 * (lower DPR, simpler materials, no heavy post-processing DOF).
 */
export function isSlowOrConstrainedDevice() {
  if (typeof window === 'undefined') return false;

  const nav = window.navigator;
  const connection = nav.connection || nav.mozConnection || nav.webkitConnection;

  if (connection?.saveData) return true;
  if (connection?.effectiveType && ['slow-2g', '2g', '3g'].includes(connection.effectiveType)) {
    return true;
  }

  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4) {
    return true;
  }

  const isMobileViewport = window.innerWidth <= 768;
  if (isMobileViewport && typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4) {
    return true;
  }

  return isMobileViewport && window.matchMedia?.('(pointer: coarse)').matches;
}

export function hasPlayedIntroThisSession() {
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroPlayedThisSession() {
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore storage quota / privacy mode blocks
  }
}
