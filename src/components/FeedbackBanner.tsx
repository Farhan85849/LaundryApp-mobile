import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Brand, Neutral, Radius, Shadow, Spacing, Typography, Status } from "../constants/design";

type FeedbackType = "error" | "success" | "info" | "warning";

type FeedbackBannerProps = {
  type: FeedbackType;
  title?: string;
  message: string;
  onDismiss?: () => void;
  actionLabel?: string;
  onAction?: () => void;
};

const PALETTE: Record<
  FeedbackType,
  { bg: string; border: string; titleColor: string; textColor: string; badge: string; badgeBg: string }
> = {
  error: {
    bg: Status.errorBg,
    border: Status.errorBorder,
    titleColor: Status.errorText,
    textColor: "#B91C1C",
    badge: "!",
    badgeBg: "#DC2626",
  },
  success: {
    bg: Status.successBg,
    border: Status.successBorder,
    titleColor: Status.successText,
    textColor: "#047857",
    badge: "✓",
    badgeBg: "#059669",
  },
  info: {
    bg: Status.infoBg,
    border: Status.infoBorder,
    titleColor: Status.infoText,
    textColor: "#1D4ED8",
    badge: "i",
    badgeBg: "#2563EB",
  },
  warning: {
    bg: Status.warningBg,
    border: Status.warningBorder,
    titleColor: Status.warningText,
    textColor: "#B45309",
    badge: "!",
    badgeBg: "#D97706",
  },
};

export function FeedbackBanner({
  type,
  title,
  message,
  onDismiss,
  actionLabel,
  onAction,
}: FeedbackBannerProps) {
  const c = PALETTE[type];

  return (
    <View style={[styles.container, { backgroundColor: c.bg, borderColor: c.border }]}>
      <View style={[styles.badge, { backgroundColor: c.badgeBg }]}>
        <Text style={styles.badgeText}>{c.badge}</Text>
      </View>

      <View style={styles.body}>
        {title ? (
          <Text style={[styles.title, { color: c.titleColor }]}>{title}</Text>
        ) : null}
        <Text style={[styles.message, { color: c.textColor }]}>{message}</Text>

        {actionLabel && onAction ? (
          <TouchableOpacity style={styles.actionBtn} onPress={onAction}>
            <Text style={[styles.actionText, { color: c.titleColor }]}>
              {actionLabel} →
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {onDismiss ? (
        <TouchableOpacity
          onPress={onDismiss}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.dismissBtn}
        >
          <Text style={[styles.dismiss, { color: c.titleColor }]}>✕</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1.5,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
    gap: Spacing.sm + 2,
  },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
    flexShrink: 0,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  body: {
    flex: 1,
  },
  title: {
    ...Typography.headingSm,
    marginBottom: 3,
  },
  message: {
    ...Typography.bodySm,
  },
  actionBtn: {
    marginTop: 8,
    alignSelf: "flex-start",
  },
  actionText: {
    ...Typography.label,
  },
  dismissBtn: {
    flexShrink: 0,
    marginTop: 1,
  },
  dismiss: {
    fontSize: 15,
    fontWeight: "700",
    paddingHorizontal: 2,
  },
});
