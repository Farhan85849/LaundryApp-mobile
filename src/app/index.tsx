import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Brand, Neutral, Radius, Shadow, Spacing, Typography } from "../constants/design";

const SERVICES = [
  { icon: "👔", label: "Dry\nCleaning",   abbr: "DC" },
  { icon: "👕", label: "Regular\nLaundry", abbr: "RL" },
  { icon: "🏠", label: "Curtain\nCleaning", abbr: "CC" },
  { icon: "🧺", label: "Ironing",           abbr: "IR" },
];

const STATS = [
  { value: "2000+", label: "Happy Customers" },
  { value: "5★",    label: "Average Rating" },
  { value: "24h",   label: "Turnaround Time" },
];

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" backgroundColor={Neutral.bg} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>FL</Text>
            </View>
            <View>
              <Text style={styles.brandName}>FAHIM LAUNDRY</Text>
              <Text style={styles.brandSub}>📍 F-8/2, Islamabad</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.ordersBadge}
            onPress={() => router.push("/orders" as any)}
          >
            <Text style={styles.ordersBadgeText}>My Orders</Text>
          </TouchableOpacity>
        </View>

        {/* ── Hero Banner ── */}
        <View style={styles.heroBg}>
          <View style={styles.heroDecorCircle1} />
          <View style={styles.heroDecorCircle2} />

          <Text style={styles.heroEyebrow}>PROFESSIONAL CARE</Text>
          <Text style={styles.heroTitle}>Fresh Clothes,{"\n"}Fresh Confidence.</Text>
          <Text style={styles.heroSubtitle}>
            Expert laundry & dry cleaning delivered to your door.
          </Text>

          <View style={styles.heroActions}>
            <TouchableOpacity
              style={styles.heroCta}
              onPress={() => router.push("/place-order" as any)}
              activeOpacity={0.85}
            >
              <Text style={styles.heroCtaText}>Book a Pickup  →</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.heroSecondary}
              onPress={() => router.push("/services" as any)}
              activeOpacity={0.85}
            >
              <Text style={styles.heroSecondaryText}>View Services</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>
          {STATS.map((s, i) => (
            <View
              key={s.value}
              style={[styles.statCell, i < STATS.length - 1 && styles.statDivider]}
            >
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Services Section ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Our Services</Text>
            <TouchableOpacity onPress={() => router.push("/services" as any)}>
              <Text style={styles.seeAll}>See all →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.serviceGrid}>
            {SERVICES.map((svc) => (
              <TouchableOpacity
                key={svc.abbr}
                style={styles.serviceCard}
                onPress={() => router.push("/services" as any)}
                activeOpacity={0.8}
              >
                <View style={styles.serviceIconBox}>
                  <Text style={styles.serviceIcon}>{svc.icon}</Text>
                </View>
                <Text style={styles.serviceLabel}>{svc.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Promo Banner ── */}
        <View style={styles.promoBanner}>
          <View style={styles.promoContent}>
            <Text style={styles.promoEyebrow}>FREE PICKUP</Text>
            <Text style={styles.promoTitle}>Doorstep Laundry{"\n"}Pickup & Delivery</Text>
            <TouchableOpacity
              style={styles.promoCta}
              onPress={() => router.push("/place-order" as any)}
              activeOpacity={0.85}
            >
              <Text style={styles.promoCtaText}>Schedule Now</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.promoDecorBox}>
            <Text style={styles.promoDecorText}>🧺</Text>
          </View>
        </View>

        {/* ── Quick Access ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Access</Text>
          <View style={styles.quickRow}>
            <QuickCard
              icon="📦"
              title="My Orders"
              subtitle="Track & reorder"
              onPress={() => router.push("/orders" as any)}
            />
            <QuickCard
              icon="💬"
              title="Feedback"
              subtitle="Share your review"
              onPress={() => router.push("/complaints" as any)}
            />
            <QuickCard
              icon="👤"
              title="Profile"
              subtitle="Manage account"
              onPress={() => router.push("/profile" as any)}
            />
          </View>
        </View>

        {/* ── Footer ── */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2026 Fahim Laundry, Islamabad</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function QuickCard({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.quickCard} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.quickIcon}>{icon}</Text>
      <Text style={styles.quickTitle}>{title}</Text>
      <Text style={styles.quickSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Neutral.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 48,
  },

  /* ── Header ── */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    backgroundColor: Brand.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  brandName: {
    ...Typography.label,
    color: Brand.primary,
    letterSpacing: 1.2,
    fontSize: 12,
    fontWeight: "900",
  },
  brandSub: {
    ...Typography.caption,
    color: Neutral.textMuted,
    marginTop: 1,
  },
  ordersBadge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Brand.primary,
  },
  ordersBadgeText: {
    ...Typography.label,
    color: Brand.primary,
    fontSize: 12,
  },

  /* ── Hero ── */
  heroBg: {
    marginHorizontal: Spacing.md,
    backgroundColor: Brand.primary,
    borderRadius: Radius.xl,
    padding: Spacing.lg + 4,
    overflow: "hidden",
    minHeight: 230,
  },
  heroDecorCircle1: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Brand.primaryLight,
    opacity: 0.4,
    right: -40,
    top: -50,
  },
  heroDecorCircle2: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Brand.primaryDark,
    opacity: 0.3,
    right: 30,
    bottom: -20,
  },
  heroEyebrow: {
    color: Brand.accent,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 10,
  },
  heroTitle: {
    ...Typography.displayMd,
    color: "#FFFFFF",
    lineHeight: 36,
  },
  heroSubtitle: {
    ...Typography.bodyMd,
    color: "#C6DDD4",
    marginTop: 10,
    lineHeight: 20,
  },
  heroActions: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.md + 4,
    flexWrap: "wrap",
  },
  heroCta: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderRadius: Radius.md,
  },
  heroCtaText: {
    ...Typography.headingSm,
    color: Brand.primary,
  },
  heroSecondary: {
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.4)",
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderRadius: Radius.md,
  },
  heroSecondaryText: {
    ...Typography.headingSm,
    color: "#FFFFFF",
  },

  /* ── Stats ── */
  statsRow: {
    flexDirection: "row",
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    backgroundColor: Neutral.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Neutral.border,
    overflow: "hidden",
    ...Shadow.subtle,
  },
  statCell: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: "center",
  },
  statDivider: {
    borderRightWidth: 1,
    borderRightColor: Neutral.divider,
  },
  statValue: {
    ...Typography.displaySm,
    color: Brand.primary,
  },
  statLabel: {
    ...Typography.caption,
    color: Neutral.textMuted,
    marginTop: 3,
    textAlign: "center",
  },

  /* ── Sections ── */
  section: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.headingLg,
    color: Neutral.text,
    marginBottom: Spacing.md,
  },
  seeAll: {
    ...Typography.label,
    color: Brand.accent,
    marginBottom: Spacing.md,
  },

  /* ── Service Grid ── */
  serviceGrid: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  serviceCard: {
    flex: 1,
    backgroundColor: Neutral.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Neutral.border,
    ...Shadow.subtle,
  },
  serviceIconBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.sm,
    backgroundColor: Brand.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  serviceIcon: {
    fontSize: 24,
  },
  serviceLabel: {
    ...Typography.caption,
    color: Neutral.textSecondary,
    textAlign: "center",
    fontWeight: "600",
    lineHeight: 16,
  },

  /* ── Promo Banner ── */
  promoBanner: {
    marginHorizontal: Spacing.md,
    marginTop: Spacing.lg,
    backgroundColor: Brand.accentSoft,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: "#C8EDD8",
    padding: Spacing.md + 4,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  promoContent: {
    flex: 1,
  },
  promoEyebrow: {
    color: Brand.accent,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  promoTitle: {
    ...Typography.headingMd,
    color: Brand.primaryDark,
    lineHeight: 23,
  },
  promoCta: {
    marginTop: Spacing.sm + 4,
    backgroundColor: Brand.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderRadius: Radius.md,
    alignSelf: "flex-start",
  },
  promoCtaText: {
    ...Typography.headingSm,
    color: "#FFFFFF",
    fontSize: 13,
  },
  promoDecorBox: {
    width: 72,
    height: 72,
    borderRadius: Radius.full,
    backgroundColor: "rgba(255,255,255,0.7)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: Spacing.md,
  },
  promoDecorText: {
    fontSize: 36,
  },

  /* ── Quick Access ── */
  quickRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  quickCard: {
    flex: 1,
    backgroundColor: Neutral.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Neutral.border,
    ...Shadow.subtle,
  },
  quickIcon: {
    fontSize: 26,
    marginBottom: 6,
  },
  quickTitle: {
    ...Typography.headingSm,
    color: Neutral.text,
    textAlign: "center",
  },
  quickSubtitle: {
    ...Typography.caption,
    color: Neutral.textMuted,
    textAlign: "center",
    marginTop: 3,
  },

  /* ── Footer ── */
  footer: {
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.md,
    alignItems: "center",
  },
  footerText: {
    ...Typography.caption,
    color: Neutral.textMuted,
  },
});
