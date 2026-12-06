
let active = null;

export function setDemoOverride(override) {
  active = override;
}

export function clearDemoOverride() {
  active = null;
}

export function getDemoOverride() {
  return active;
}

export function isDemoActive() {
  return active !== null;
}
