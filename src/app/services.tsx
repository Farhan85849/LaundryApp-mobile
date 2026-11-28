import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { FeedbackBanner } from "../components/FeedbackBanner";
import { apiRequest } from "../config/api";
import {
  Brand,
  Neutral,
  Radius,
  Shadow,
  Spacing,
  Typography,
} from "../constants/design";

type Service = {
  _id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
};

const SERVICE_ICONS: Record<string, string> = {
  "Dry Cleaning": "👔",
  "Regular Laundry": "👕",
  "Curtain Cleaning": "🏠",
  Ironing: "🧺",
  "Special Garments": "✨",
};

const SERVICE_COLORS: Record<string, string> = {
  "Dry Cleaning": "#EEF3FD",
  "Regular Laundry": "#EAF7F0",
  "Curtain Cleaning": "#FDF5EE",
  Ironing: "#FEF2F2",
  "Special Garments": "#F5F0FE",
};

export default function ServicesScreen() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    loadServices();
  }, []);

  async function loadServices() {
    setErrorMsg(null);
    setLoading(true);
    try {
      const data = await apiRequest("/services");
      setServices(Array.isArray(data) ? data : data.services || []);
    } catch (error: any) {
      setErrorMsg(error.message || "Unable to load services.");
    } finally {
      setLoading(false);
    }
  }

  function bookService(service: Service) {
    router.push({ pathname: "/place-order", params: { service: service.name } });
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.inner}>
        {/* Page Header */}
        <View style={styles.pageHeader}>
          <Text style={styles.heading}>Our Services</Text>
          <Text style={styles.subtitle}>
            Professional garment care tailored for your everyday needs.
          </Text>
        </View>

        {/* Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerEyebrow}>QUALITY GUARANTEED</Text>
            <Text style={styles.bannerTitle}>Expert Garment{"\n"}Care, Every Time</Text>
            <Text style={styles.bannerSubtitle}>
              Select a service below and book your doorstep pickup in minutes.
            </Text>
          </View>
          <Text style={styles.bannerEmoji}>✨</Text>
        </View>

        {errorMsg ? (
          <FeedbackBanner
            type="error"
            title="Connection Error"
            message={errorMsg}
            actionLabel="Try Again"
            onAction={loadServices}
          />
        ) : null}

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={Brand.primary} />
            <Text style={styles.loadingText}>Loading services...</Text>
          </View>
        ) : services.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>🧺</Text>
            <Text style={styles.emptyTitle}>No Services Available</Text>
            <Text style={styles.emptySubtitle}>
              Please check your connection and try again.
            </Text>
            <TouchableOpacity style={styles.retryBtn} onPress={loadServices}>
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.serviceList}>
            {services.map((service) => {
              const icon = SERVICE_ICONS[service.name] || "🧺";
              const iconBg = SERVICE_COLORS[service.name] || Brand.accentSoft;
              return (
                <View key={service._id} style={styles.serviceCard}>
                  <View style={styles.cardTop}>
                    <View style={[styles.serviceIconBg, { backgroundColor: iconBg }]}>
                      <Text style={styles.serviceIcon}>{icon}</Text>
                    </View>

                    <View style={styles.serviceInfo}>
                      <Text style={styles.serviceName}>{service.name}</Text>
                      <Text style={styles.serviceDesc}>{service.description}</Text>
                    </View>
                  </View>

                  <View style={styles.cardDivider} />

                  <View style={styles.cardBottom}>
                    <View>
                      <Text style={styles.priceFrom}>Starting from</Text>
                      <Text style={styles.price}>Rs. {service.price}</Text>
                      <Text style={styles.unit}>{service.unit || "per item"}</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.bookBtn}
                      onPress={() => bookService(service)}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.bookBtnText}>Book Now</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.disclaimerBox}>
          <Text style={styles.disclaimer}>
            ℹ️  Prices shown are illustrative demo rates and may differ from actual business pricing.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Neutral.bg,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  inner: {
    maxWidth: 640,
    width: "100%",
    alignSelf: "center",
  },

  pageHeader: {
    marginBottom: Spacing.md,
  },
  heading: {
    ...Typography.displaySm,
    color: Neutral.text,
  },
  subtitle: {
    ...Typography.bodyMd,
    color: Neutral.textSecondary,
    marginTop: 4,
  },

  banner: {
    backgroundColor: Brand.primary,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
    overflow: "hidden",
  },
  bannerContent: {
    flex: 1,
  },
  bannerEyebrow: {
    color: Brand.accent,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  bannerTitle: {
    ...Typography.headingLg,
    color: "#FFFFFF",
    lineHeight: 26,
  },
  bannerSubtitle: {
    ...Typography.bodySm,
    color: "#C6DDD4",
    marginTop: 8,
    lineHeight: 18,
  },
  bannerEmoji: {
    fontSize: 44,
    marginLeft: Spacing.md,
  },

  loadingBox: {
    alignItems: "center",
    paddingVertical: Spacing.xxl,
  },
  loadingText: {
    ...Typography.bodyMd,
    color: Neutral.textMuted,
    marginTop: Spacing.sm,
  },

  emptyBox: {
    alignItems: "center",
    paddingVertical: Spacing.xxl,
    backgroundColor: Neutral.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Neutral.border,
    marginTop: Spacing.md,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    ...Typography.headingMd,
    color: Neutral.text,
  },
  emptySubtitle: {
    ...Typography.bodyMd,
    color: Neutral.textMuted,
    marginTop: 4,
    textAlign: "center",
    paddingHorizontal: Spacing.lg,
  },
  retryBtn: {
    marginTop: Spacing.md,
    backgroundColor: Brand.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 11,
    borderRadius: Radius.md,
  },
  retryText: {
    ...Typography.headingSm,
    color: "#FFFFFF",
  },

  serviceList: {
    gap: Spacing.sm,
  },
  serviceCard: {
    backgroundColor: Neutral.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Neutral.border,
    overflow: "hidden",
    ...Shadow.card,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    gap: Spacing.md,
  },
  serviceIconBg: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  serviceIcon: {
    fontSize: 28,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    ...Typography.headingMd,
    color: Neutral.text,
  },
  serviceDesc: {
    ...Typography.bodySm,
    color: Neutral.textSecondary,
    marginTop: 4,
  },
  cardDivider: {
    height: 1,
    backgroundColor: Neutral.divider,
    marginHorizontal: Spacing.md,
  },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.md,
  },
  priceFrom: {
    ...Typography.caption,
    color: Neutral.textMuted,
  },
  price: {
    ...Typography.headingLg,
    color: Brand.primary,
    marginTop: 2,
  },
  unit: {
    ...Typography.caption,
    color: Neutral.textMuted,
  },
  bookBtn: {
    backgroundColor: Brand.primary,
    paddingVertical: 12,
    paddingHorizontal: Spacing.md + 4,
    borderRadius: Radius.md,
  },
  bookBtnText: {
    ...Typography.headingSm,
    color: "#FFFFFF",
  },

  disclaimerBox: {
    marginTop: Spacing.lg,
    backgroundColor: Neutral.surface2,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Neutral.border,
    padding: Spacing.md,
  },
  disclaimer: {
    ...Typography.caption,
    color: Neutral.textMuted,
    textAlign: "center",
    lineHeight: 17,
  },
});
