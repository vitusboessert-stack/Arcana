// Mobile Safari has no Vibration API. The iOS wrapper supplies a soft impact.
type HapticWindow = Window & {
  webkit?: { messageHandlers?: { gearImpact?: { postMessage(value: string): void } } };
};

export function gearImpact() {
  const native = (window as HapticWindow).webkit?.messageHandlers?.gearImpact;
  if (native) native.postMessage('equip');
  else navigator.vibrate?.(12);
}
