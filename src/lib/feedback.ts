type HapticStyle = "LIGHT" | "MEDIUM";

type NativeHaptics = {
  impact: (options: { style: HapticStyle }) => Promise<void>;
};

type CapacitorWindow = Window & {
  Capacitor?: {
    Plugins?: { Haptics?: NativeHaptics };
  };
};

/**
 * Keep device feedback in one place. Capacitor's native bridge can be added
 * here later; browsers with vibration support already get a subtle fallback.
 */
export function giveFeedback(weight: "light" | "firm" = "light") {
  if (typeof window === "undefined") return;

  const haptics = (window as CapacitorWindow).Capacitor?.Plugins?.Haptics;
  if (haptics) {
    void haptics.impact({ style: weight === "firm" ? "MEDIUM" : "LIGHT" }).catch(() => {});
    return;
  }

  if ("vibrate" in navigator) {
    navigator.vibrate(weight === "firm" ? 14 : 8);
  }
}
