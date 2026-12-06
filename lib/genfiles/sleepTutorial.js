export const SLEEP_TUTORIAL_EVENT = 'nora:open-sleep-tutorial';

const storageKey = (userId) => `nora_sleep_tutorial_seen:${userId || 'guest'}`;

export function hasSeenSleepTutorial(userId) {
  try {
    return localStorage.getItem(storageKey(userId)) === '1';
  } catch {
    return false;
  }
}

export function markSleepTutorialSeen(userId) {
  try {
    localStorage.setItem(storageKey(userId), '1');
  } catch {
    /* storage unavailable: tutorial will simply show again next visit */
  }
}

export function openSleepTutorial() {
  window.dispatchEvent(new Event(SLEEP_TUTORIAL_EVENT));
}
