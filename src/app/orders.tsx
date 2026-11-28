import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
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

type Order = {
  _id: string;
  customerName: string;
  phone: string;
  serviceName: string;
  quantity: number;
  totalPrice: number;
  pickupDate: string;
  status: string;
  notes?: string;
};

const STATUS_CONFIG: Record<
  string,
  { bg: string; text: string; dot: string }
> = {
  Delivered:   { bg: "#ECFDF5", text: "#065F46", dot: "#059669" },
  Completed:   { bg: "#ECFDF5", text: "#065F46", dot: "#059669" },
  Processing:  { bg: "#FFFBEB", text: "#92400E", dot: "#D97706" },
  "Picked Up": { bg: "#EFF6FF", text: "#1E40AF", dot: "#2563EB" },
  Cancelled:   { bg: "#FEF2F2", text: "#991B1B", dot: "#DC2626" },
  Pending:     { bg: "#F3F4F6", text: "#374151", dot: "#6B7280" },
};

function getStatusConfig(status: string) {
  return STATUS_CONFIG[status] || { bg: "#F3F4F6", text: "#374151", dot: "#6B7280" };
}

export default function OrdersScreen() {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    loadSavedPhone();
  }, []);

  async function loadSavedPhone() {
    try {
      const saved = await AsyncStorage.getItem("laundry_profile");
      if (saved) {
        const profile = JSON.parse(saved);
        if (profile.phone) {
          setPhone(profile.phone);
          fetchOrders(profile.phone);
        }
      }
    } catch {}
  }

  async function fetchOrders(targetPhone: string) {
    setErrorMsg(null);
    if (!isValidPhone(targetPhone)) {
      setErrorMsg("Enter a valid Pakistani mobile number, e.g. 03001234567.");
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      const cleanPhone = normalizePhone(targetPhone);
      const data = await apiRequest(
        `/orders?phone=${encodeURIComponent(cleanPhone)}`
      );
      setOrders(Array.isArray(data) ? data : data.orders || []);
    } catch (error: any) {
      setErrorMsg(error.message || "Unable to load orders.");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  function reorder(order: Order) {
    router.push({ pathname: "/place-order", params: { service: order.serviceName } });
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.inner}>
        <Text style={styles.heading}>My Orders</Text>
        <Text style={styles.subtitle}>
          Track your laundry orders using your registered phone number.
        </Text>

        {/* Search Card */}
        <View style={styles.searchCard}>
          <View style={styles.searchCardHeader}>
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchCardTitle}>Find Your Orders</Text>
          </View>

          <Text style={styles.inputLabel}>Registered Phone Number</Text>
          <TextInput
            style={styles.input}
            placeholder="03001234567"
            placeholderTextColor={Neutral.placeholder}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={(v) => {
              setPhone(v);
              if (errorMsg) setErrorMsg(null);
            }}
          />

          <TouchableOpacity
            style={[styles.searchBtn, loading && styles.disabledBtn]}
            onPress={() => fetchOrders(phone)}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text style={styles.searchBtnText}>Searching...</Text>
              </View>
            ) : (
              <Text style={styles.searchBtnText}>Find Orders</Text>
            )}
          </TouchableOpacity>
        </View>

        {errorMsg ? (
          <FeedbackBanner
            type="error"
            title="Could not find orders"
            message={errorMsg}
            onDismiss={() => setErrorMsg(null)}
          />
        ) : null}

        {/* Empty State */}
        {!loading && searched && !errorMsg && orders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>📦</Text>
            <Text style={styles.emptyTitle}>No Orders Found</Text>
            <Text style={styles.emptyText}>
              We couldn't find any orders for this phone number.
            </Text>
            <TouchableOpacity
              style={styles.newOrderBtn}
              onPress={() => router.push("/place-order")}
              activeOpacity={0.85}
            >
              <Text style={styles.newOrderBtnText}>Place New Order</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Order Cards */}
        {!loading && orders.length > 0 ? (
          <View style={styles.orderList}>
            <Text style={styles.resultsLabel}>
              {orders.length} order{orders.length !== 1 ? "s" : ""} found
            </Text>

            {orders.map((order) => {
              const statusCfg = getStatusConfig(order.status);
              return (
                <View key={order._id} style={styles.orderCard}>
                  {/* Card Header */}
                  <View style={styles.orderCardHeader}>
                    <View style={styles.orderCardHeaderLeft}>
                      <Text style={styles.orderServiceName}>{order.serviceName}</Text>
                      <Text style={styles.orderIdText}>
                        #{order._id.slice(-8).toUpperCase()}
                      </Text>
                    </View>

                    <View style={[styles.statusPill, { backgroundColor: statusCfg.bg }]}>
                      <View style={[styles.statusDot, { backgroundColor: statusCfg.dot }]} />
                      <Text style={[styles.statusText, { color: statusCfg.text }]}>
                        {order.status}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardDivider} />

                  {/* Detail Grid */}
                  <View style={styles.detailGrid}>
                    <DetailItem label="Customer" value={order.customerName} />
                    <DetailItem label="Quantity" value={`${order.quantity} item(s)`} />
                    <DetailItem label="Pickup Date" value={order.pickupDate} />
                    <DetailItem label="Phone" value={order.phone} />
                  </View>

                  {order.notes ? (
                    <View style={styles.notesBox}>
                      <Text style={styles.notesLabel}>Special Instructions</Text>
                      <Text style={styles.notesText}>{order.notes}</Text>
                    </View>
                  ) : null}

                  <View style={styles.cardFooter}>
                    <View>
                      <Text style={styles.totalLabel}>Total Amount</Text>
                      <Text style={styles.totalValue}>Rs. {order.totalPrice}</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.reorderBtn}
                      onPress={() => reorder(order)}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.reorderBtnText}>↺  Reorder</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        ) : null}

        <Text style={styles.note}>
          Order status is managed via the backend admin panel.
        </Text>
      </View>
    </ScrollView>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={detailStyles.row}>
      <Text style={detailStyles.label}>{label}</Text>
      <Text style={detailStyles.value}>{value}</Text>
    </View>
  );
}

const detailStyles = StyleSheet.create({
  row: {
    width: "50%",
    paddingVertical: 5,
    paddingRight: Spacing.sm,
  },
  label: {
    ...Typography.caption,
    color: Neutral.textMuted,
  },
  value: {
    ...Typography.bodySm,
    color: Neutral.text,
    fontWeight: "600",
    marginTop: 2,
  },
});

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

  /* Search Card */
  searchCard: {
    backgroundColor: Neutral.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Neutral.border,
    padding: Spacing.md,
    ...Shadow.card,
  },
  searchCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  searchIcon: {
    fontSize: 20,
  },
  searchCardTitle: {
    ...Typography.headingMd,
    color: Neutral.text,
  },
  inputLabel: {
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
  searchBtn: {
    backgroundColor: Brand.primary,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: Spacing.sm + 4,
  },
  disabledBtn: {
    opacity: 0.65,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  searchBtnText: {
    ...Typography.headingMd,
    color: "#FFFFFF",
  },

  /* Empty State */
  emptyCard: {
    backgroundColor: Neutral.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Neutral.border,
    padding: Spacing.xl,
    alignItems: "center",
    marginTop: Spacing.md,
    ...Shadow.subtle,
  },
  emptyEmoji: {
    fontSize: 52,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    ...Typography.headingLg,
    color: Neutral.text,
  },
  emptyText: {
    ...Typography.bodyMd,
    color: Neutral.textSecondary,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 20,
  },
  newOrderBtn: {
    backgroundColor: Brand.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    borderRadius: Radius.md,
    marginTop: Spacing.md,
  },
  newOrderBtnText: {
    ...Typography.headingSm,
    color: "#FFFFFF",
  },

  /* Order List */
  orderList: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  resultsLabel: {
    ...Typography.label,
    color: Neutral.textMuted,
    marginBottom: 4,
  },
  orderCard: {
    backgroundColor: Neutral.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Neutral.border,
    overflow: "hidden",
    ...Shadow.card,
  },
  orderCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: Spacing.md,
  },
  orderCardHeaderLeft: {
    flex: 1,
    paddingRight: Spacing.sm,
  },
  orderServiceName: {
    ...Typography.headingMd,
    color: Neutral.text,
  },
  orderIdText: {
    ...Typography.caption,
    color: Neutral.textMuted,
    marginTop: 3,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  cardDivider: {
    height: 1,
    backgroundColor: Neutral.divider,
    marginHorizontal: Spacing.md,
  },
  detailGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  notesBox: {
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    backgroundColor: Neutral.surface2,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Neutral.border,
    padding: Spacing.sm,
  },
  notesLabel: {
    ...Typography.caption,
    color: Neutral.textMuted,
  },
  notesText: {
    ...Typography.bodySm,
    color: Neutral.textSecondary,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.md,
    backgroundColor: Neutral.surface2,
    borderTopWidth: 1,
    borderTopColor: Neutral.divider,
  },
  totalLabel: {
    ...Typography.caption,
    color: Neutral.textMuted,
  },
  totalValue: {
    ...Typography.headingLg,
    color: Brand.primary,
    marginTop: 2,
  },
  reorderBtn: {
    backgroundColor: Brand.accentSoft,
    borderWidth: 1,
    borderColor: "#C8EDD8",
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderRadius: Radius.md,
  },
  reorderBtnText: {
    ...Typography.headingSm,
    color: Brand.primary,
    fontSize: 13,
  },

  note: {
    ...Typography.caption,
    color: Neutral.textMuted,
    textAlign: "center",
    marginTop: Spacing.lg,
  },
});
