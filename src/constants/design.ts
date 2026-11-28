/**
 * Design System – Fahim Laundry
 * Central tokens for colours, spacing, typography, radius, and shadows.
 */

export const Brand = {
  primary: "#174D38",
  primaryDark: "#0F3326",
  primaryLight: "#1E6347",
  accent: "#2DA96A",
  accentSoft: "#EAF7F0",
};

export const Neutral = {
  bg: "#F5F7F5",
  surface: "#FFFFFF",
  surface2: "#F9FBF9",
  border: "#E3EAE5",
  divider: "#ECF0EC",
  text: "#0F1F17",
  textSecondary: "#4D6058",
  textMuted: "#8A9E94",
  placeholder: "#A8B9B1",
};

export const Status = {
  errorBg: "#FEF2F2",
  errorBorder: "#FECACA",
  errorText: "#991B1B",
  successBg: "#ECFDF5",
  successBorder: "#6EE7B7",
  successText: "#065F46",
  infoBg: "#EFF6FF",
  infoBorder: "#BFDBFE",
  infoText: "#1E40AF",
  warningBg: "#FFFBEB",
  warningBorder: "#FDE68A",
  warningText: "#92400E",
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const Shadow = {
  card: {
    shadowColor: "#0F3326",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  subtle: {
    shadowColor: "#0F3326",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  strong: {
    shadowColor: "#0F3326",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Typography = {
  displayLg: { fontSize: 32, fontWeight: "800" as const, letterSpacing: -0.5 },
  displayMd: { fontSize: 26, fontWeight: "800" as const, letterSpacing: -0.3 },
  displaySm: { fontSize: 22, fontWeight: "700" as const, letterSpacing: -0.2 },
  headingLg: { fontSize: 20, fontWeight: "700" as const },
  headingMd: { fontSize: 17, fontWeight: "700" as const },
  headingSm: { fontSize: 15, fontWeight: "700" as const },
  bodyLg: { fontSize: 16, fontWeight: "400" as const, lineHeight: 24 },
  bodyMd: { fontSize: 14, fontWeight: "400" as const, lineHeight: 21 },
  bodySm: { fontSize: 13, fontWeight: "400" as const, lineHeight: 19 },
  label: { fontSize: 13, fontWeight: "600" as const, letterSpacing: 0.1 },
  caption: { fontSize: 11, fontWeight: "400" as const, lineHeight: 16 },
};
