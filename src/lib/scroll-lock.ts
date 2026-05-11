/**
 * Scroll Lock Manager
 * 
 * A reference-counted scroll lock system to prevent multiple components
 * from conflicting when managing body scroll.
 * 
 * Usage:
 *   const unlock = lockScroll();
 *   // ... later
 *   unlock();
 *   
 *   // For modals that need to maintain scroll position:
 *   const unlock = lockScrollWithPosition();
 *   // ... later
 *   unlock();
 */

let lockCount = 0;
let positionLockCount = 0;
let originalOverflow = '';
let originalTouchAction = '';
let originalPosition = '';
let originalWidth = '';
let originalTop = '';
let savedScrollY = 0;

/**
 * Lock body scroll (simple). Returns an unlock function.
 * Multiple calls increment a counter; scroll is only unlocked
 * when all locks are released.
 *
 * NOTE: We only set overflow:hidden, NOT touchAction:none.
 * touchAction:none blocks ALL touch scrolling including inside modals/sheets.
 * The modal's scrollable content should use overscroll-behavior:contain
 * to prevent scroll propagation to background.
 */
export function lockScroll(): () => void {
  // Save original styles on first lock
  if (lockCount === 0 && positionLockCount === 0) {
    originalOverflow = document.body.style.overflow;

    // Apply lock - overflow only, no touchAction
    document.body.style.overflow = 'hidden';
  }

  lockCount++;

  // Return unlock function
  return () => {
    lockCount--;

    // Restore original styles when all locks are released
    if (lockCount <= 0) {
      lockCount = 0; // Safety: never go negative

      // Only restore if no position locks either
      if (positionLockCount === 0) {
        document.body.style.overflow = originalOverflow;
      }
    }
  };
}

/**
 * Lock body scroll with position preservation (for modals).
 * Uses position:fixed to prevent background scroll while maintaining scroll position.
 * Returns an unlock function.
 */
export function lockScrollWithPosition(): () => void {
  // Save original styles on first lock
  if (positionLockCount === 0 && lockCount === 0) {
    originalOverflow = document.body.style.overflow;
    originalPosition = document.body.style.position;
    originalWidth = document.body.style.width;
    originalTop = document.body.style.top;
    savedScrollY = window.scrollY;

    // Apply lock with position fixed - overflow only, no touchAction
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.width = '100%';
  }

  positionLockCount++;

  // Return unlock function
  return () => {
    positionLockCount--;

    // Restore original styles when all locks are released
    if (positionLockCount <= 0) {
      positionLockCount = 0; // Safety: never go negative

      // Only restore if no simple locks either
      if (lockCount === 0) {
        document.body.style.overflow = originalOverflow;
      }

      // Always restore position-related styles
      document.body.style.position = originalPosition;
      document.body.style.top = originalTop;
      document.body.style.width = originalWidth;

      // Restore scroll position
      if (savedScrollY > 0) {
        window.scrollTo(0, savedScrollY);
      }
    }
  };
}

/**
 * Force unlock all scroll locks.
 * Use sparingly - only for emergency cleanup.
 */
export function forceUnlockScroll(): void {
  lockCount = 0;
  positionLockCount = 0;
  document.body.style.overflow = '';
  document.body.style.position = '';
  document.body.style.width = '';
  document.body.style.top = '';
}

/**
 * Check if scroll is currently locked
 */
export function isScrollLocked(): boolean {
  return lockCount > 0 || positionLockCount > 0;
}
