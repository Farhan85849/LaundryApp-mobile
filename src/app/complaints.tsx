import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { FeedbackBanner } from "../components/FeedbackBanner";
import { apiRequest, isValidPhone, normalizePhone } from "../config/api";
import {
  Brand,
  Neutral,
  Radius,
  Shadow,
  Spacing,
  Typography,
} from "../constants/design";

export default function ComplaintsScreen() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [orderId, setOrderId] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    title: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const saved = await AsyncStorage.getItem("laundry_profile");
      if (saved) {
        const profile = JSON.parse(saved);
        setName(profile.name || "");
        setPhone(profile.phone || "");
      }
    } catch {}
  }

  async function submitComplaint() {
    setFeedback(null);
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanMessage = message.trim();
    const cleanOrderId = orderId.trim();

    if (!cleanName || !cleanPhone || !cleanMessage) {
      setFeedback({
        type: "error",
        title: "Missing Information",
        message: "Please fill in your name, phone number, and complaint.",
      });
      return;
    }

    if (!isValidPhone(cleanPhone)) {
      setFeedback({
        type: "error",
        title: "Invalid Phone Number",
        message: "Enter a valid Pakistani mobile number, e.g. 03001234567.",
      });
      return;
    }

    setLoading(true);

    try {
      const payload: any = {
        customerName: cleanName,
        phone: normalizePhone(cleanPhone),
        message: cleanMessage,
      };
      if (cleanOrderId) payload.orderId = cleanOrderId;

      await apiRequest("/complaints", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setFeedback({
        type: "success",
        title: "Complaint Submitted",
        message:
          "Thank you for your feedback! Our team will review your complaint within 24 hours.",
      });

      setMessage("");
      setOrderId("");
    } catch (error: any) {
      setFeedback({
        type: "error",
        title: "Submission Failed",
        message: error.message || "Unable to submit your complaint. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.inner}>
        {/* Page Header */}
        <Text style={styles.heading}>Complaints & Feedback</Text>
        <Text style={styles.subtitle}>
          Help us improve by sharing your experience.
        </Text>

        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <View style={styles.infoBannerIcon}>
            <Text style={styles.infoBannerEmoji}>💬</Text>
          </View>
          <View style={styles.infoBannerContent}>
            <Text style={styles.infoBannerTitle}>We're Here to Help</Text>
            <Text style={styles.infoBannerText}>
              Report damaged garments, delays, or any service issue. We respond within 24 hours.
            </Text>
          </View>
        </View>

        {/* Form Card */}
        <View style={styles.formCard}>
          <Text style={styles.sectionLabel}>Contact Information</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Full Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your name"
              placeholderTextColor={Neutral.placeholder}
              value={name}
              onChangeText={(v) => { setName(v); setFeedback(null); }}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Phone Number *</Text>
            <TextInput
              style={styles.input}
              placeholder="03001234567"
              placeholderTextColor={Neutral.placeholder}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={(v) => { setPhone(v); setFeedback(null); }}
            />
          </View>

          <View style={styles.sectionSpacer} />
          <Text style={styles.sectionLabel}>Complaint Details</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Order ID (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. A1B2C3D4"
              placeholderTextColor={Neutral.placeholder}
              value={orderId}
              onChangeText={setOrderId}
              autoCapitalize="characters"
            />
            <Text style={styles.fieldHint}>
              Found in My Orders — helps us locate your specific order.
            </Text>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Describe Your Issue *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Please describe your complaint or feedback in detail..."
              placeholderTextColor={Neutral.placeholder}
              value={message}
              onChangeText={(v) => { setMessage(v); setFeedback(null); }}
              multiline
              textAlignVertical="top"
            />
            <Text style={styles.fieldHint}>{message.length} characters</Text>
          </View>
        </View>

        {/* Feedback Banner */}
        {feedback ? (
          <FeedbackBanner
            type={feedback.type}
            title={feedback.title}
            message={feedback.message}
            onDismiss={() => setFeedback(null)}
          />
        ) : null}

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={submitComplaint}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={styles.submitBtnText}>Submitting...</Text>
            </View>
          ) : (
            <Text style={styles.submitBtnText}>Submit Complaint</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.backBtnText}>← Go Back</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Fahim Laundry  •  F-8/2, Islamabad</Text>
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

  heading: {
    ...Typography.displaySm,
    color: Neutral.text,
  },
  subtitle: {
    ...Typography.bodyMd,
    color: Neutral.textSecondary,
    marginTop: 4,
    marginBottom: Spacing.md,
  },

  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    backgroundColor: Brand.accentSoft,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: "#C8EDD8",
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  infoBannerIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  infoBannerEmoji: {
    fontSize: 24,
  },
  infoBannerContent: {
    flex: 1,
  },
  infoBannerTitle: {
    ...Typography.headingSm,
    color: Brand.primaryDark,
  },
  infoBannerText: {
    ...Typography.caption,
    color: Neutral.textSecondary,
    marginTop: 4,
    lineHeight: 17,
  },

  formCard: {
    backgroundColor: Neutral.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Neutral.border,
    padding: Spacing.md,
    ...Shadow.card,
  },
  sectionLabel: {
    ...Typography.label,
    color: Brand.primary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
  },
  sectionSpacer: {
    height: Spacing.md,
  },
  fieldGroup: {
    marginBottom: Spacing.md,
  },
  fieldLabel: {
    ...Typography.label,
    color: Neutral.textSecondary,
    marginBottom: 7,
  },
  input: {
    backgroundColor: Neutral.surface2,
    borderWidth: 1.5,
    borderColor: Neutral.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 13,
    ...Typography.bodyLg,
    color: Neutral.text,
  },
  textArea: {
    minHeight: 130,
    paddingTop: Spacing.md,
  },
  fieldHint: {
    ...Typography.caption,
    color: Neutral.textMuted,
    marginTop: 5,
  },

  submitBtn: {
    backgroundColor: Brand.primary,
    borderRadius: Radius.md,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: Spacing.md,
    ...Shadow.card,
  },
  submitBtnDisabled: {
    opacity: 0.65,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  submitBtnText: {
    ...Typography.headingMd,
    color: "#FFFFFF",
  },

  backBtn: {
    paddingVertical: 14,
    alignItems: "center",
    marginTop: Spacing.xs,
  },
  backBtnText: {
    ...Typography.headingSm,
    color: Brand.primary,
  },

  footer: {
    marginTop: Spacing.xl,
    alignItems: "center",
  },
  footerText: {
    ...Typography.caption,
    color: Neutral.textMuted,
  },
});
