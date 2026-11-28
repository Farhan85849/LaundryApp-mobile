import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { FeedbackBanner } from "../components/FeedbackBanner";
import { isValidPhone, normalizePhone } from "../config/api";
import {
  Brand,
  Neutral,
  Radius,
  Shadow,
  Spacing,
  Typography,
} from "../constants/design";

const MENU_ITEMS = [
  {
    icon: "📦",
    title: "My Orders",
    subtitle: "View and track your orders",
    route: "/orders",
  },
  {
    icon: "💬",
    title: "Complaints & Feedback",
    subtitle: "Share your experience with us",
    route: "/complaints",
  },
];

export default function ProfileScreen() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);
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
        const p = JSON.parse(saved);
        setName(p.name || "");
        setPhone(p.phone || "");
        setAddress(p.address || "");
      }
    } catch {
      setFeedback({ type: "error", title: "Error", message: "Could not load your profile." });
    }
  }

  async function saveProfile() {
    setFeedback(null);

    if (!name.trim() || !phone.trim() || !address.trim()) {
      setFeedback({
        type: "error",
        title: "Missing Information",
        message: "Please complete all fields before saving.",
      });
      return;
    }

    if (!isValidPhone(phone)) {
      setFeedback({
        type: "error",
        title: "Invalid Phone Number",
        message: "Enter a valid Pakistani mobile number, e.g. 03001234567.",
      });
      return;
    }

    setSaving(true);
    try {
      await AsyncStorage.setItem(
        "laundry_profile",
        JSON.stringify({
          name: name.trim(),
          phone: normalizePhone(phone),
          address: address.trim(),
        })
      );
      setFeedback({
        type: "success",
        title: "Profile Saved",
        message: "Your details will auto-fill on future orders.",
      });
    } catch {
      setFeedback({ type: "error", title: "Error", message: "Could not save your profile." });
    } finally {
      setSaving(false);
    }
  }

  const initials = name
    .trim()
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("") || "FL";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.inner}>
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarRing}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          </View>
          <Text style={styles.avatarName}>{name || "My Profile"}</Text>
          <Text style={styles.avatarSub}>Manage your personal information</Text>
        </View>

        {/* Form Card */}
        <View style={styles.formCard}>
          <Text style={styles.sectionLabel}>Personal Details</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              placeholderTextColor={Neutral.placeholder}
              value={name}
              onChangeText={(v) => { setName(v); setFeedback(null); }}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="03001234567"
              placeholderTextColor={Neutral.placeholder}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={(v) => { setPhone(v); setFeedback(null); }}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Home Address</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="House #, Street, Sector / Area"
              placeholderTextColor={Neutral.placeholder}
              value={address}
              onChangeText={(v) => { setAddress(v); setFeedback(null); }}
              multiline
            />
          </View>

          {feedback ? (
            <FeedbackBanner
              type={feedback.type}
              title={feedback.title}
              message={feedback.message}
              onDismiss={() => setFeedback(null)}
            />
          ) : null}

          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={saveProfile}
            disabled={saving}
            activeOpacity={0.85}
          >
            <Text style={styles.saveBtnText}>
              {saving ? "Saving..." : "Save Profile"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick Links */}
        <Text style={styles.menuSectionTitle}>My Account</Text>

        <View style={styles.menuCard}>
          {MENU_ITEMS.map((item, index) => (
            <View key={item.route}>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => router.push(item.route as any)}
                activeOpacity={0.7}
              >
                <View style={styles.menuIconBox}>
                  <Text style={styles.menuIcon}>{item.icon}</Text>
                </View>
                <View style={styles.menuTextGroup}>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                </View>
                <Text style={styles.menuChevron}>›</Text>
              </TouchableOpacity>

              {index < MENU_ITEMS.length - 1 ? (
                <View style={styles.menuDivider} />
              ) : null}
            </View>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerBrand}>Fahim Laundry</Text>
          <Text style={styles.footerSub}>F-8/2, Islamabad</Text>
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

  /* Avatar */
  avatarSection: {
    alignItems: "center",
    paddingVertical: Spacing.md,
    marginBottom: Spacing.md,
  },
  avatarRing: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 3,
    borderColor: Brand.accent,
    padding: 3,
    marginBottom: Spacing.sm + 2,
  },
  avatarCircle: {
    flex: 1,
    borderRadius: 40,
    backgroundColor: Brand.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: 1,
  },
  avatarName: {
    ...Typography.headingLg,
    color: Neutral.text,
  },
  avatarSub: {
    ...Typography.bodyMd,
    color: Neutral.textMuted,
    marginTop: 4,
  },

  /* Form */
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
    marginBottom: Spacing.md,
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
    minHeight: 90,
    textAlignVertical: "top",
    paddingTop: Spacing.md,
  },
  saveBtn: {
    backgroundColor: Brand.primary,
    borderRadius: Radius.md,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: Spacing.xs,
    ...Shadow.card,
  },
  saveBtnDisabled: {
    opacity: 0.65,
  },
  saveBtnText: {
    ...Typography.headingMd,
    color: "#FFFFFF",
  },

  /* Menu */
  menuSectionTitle: {
    ...Typography.headingLg,
    color: Neutral.text,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  menuCard: {
    backgroundColor: Neutral.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Neutral.border,
    overflow: "hidden",
    ...Shadow.subtle,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  menuIconBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.sm,
    backgroundColor: Brand.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  menuIcon: {
    fontSize: 20,
  },
  menuTextGroup: {
    flex: 1,
  },
  menuTitle: {
    ...Typography.headingSm,
    color: Neutral.text,
  },
  menuSubtitle: {
    ...Typography.caption,
    color: Neutral.textMuted,
    marginTop: 3,
  },
  menuChevron: {
    fontSize: 24,
    color: Neutral.textMuted,
    fontWeight: "300",
  },
  menuDivider: {
    height: 1,
    backgroundColor: Neutral.divider,
    marginLeft: Spacing.md + 42 + Spacing.md,
  },

  /* Footer */
  footer: {
    alignItems: "center",
    marginTop: Spacing.xl + Spacing.md,
  },
  footerBrand: {
    ...Typography.headingSm,
    color: Brand.primary,
  },
  footerSub: {
    ...Typography.caption,
    color: Neutral.textMuted,
    marginTop: 4,
  },
});
