import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { FeedbackBanner } from "../components/FeedbackBanner";
import {
  apiRequest,
  isValidDate,
  isValidPhone,
  normalizePhone,
} from "../config/api";

type Service = {
  _id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
};

type PlacedOrder = {
  _id: string;
  serviceName: string;
  quantity: number;
  totalPrice: number;
  pickupDate: string;
};

function getOffsetDate(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function PlaceOrderScreen() {
  const params = useLocalSearchParams();

  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [pickupDate, setPickupDate] = useState(() => getOffsetDate(1));
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<PlacedOrder | null>(
    null
  );

  const datePresets = useMemo(
    () => [
      { label: "Today", value: getOffsetDate(0) },
      { label: "Tomorrow", value: getOffsetDate(1) },
      { label: "+2 Days", value: getOffsetDate(2) },
    ],
    []
  );

  useEffect(() => {
    loadServices();
    loadSavedProfile();
  }, []);

  async function loadServices() {
    setErrorMsg(null);
    try {
      const data = await apiRequest("/services");
      const list: Service[] = Array.isArray(data)
        ? data
        : data.services || [];
      setServices(list);

      if (params.service) {
        const matchingService = list.find(
          (service) =>
            service.name.toLowerCase() ===
            String(params.service).toLowerCase()
        );
        if (matchingService) {
          setSelectedService(matchingService._id);
        }
      }
    } catch (error: any) {
      setErrorMsg(error.message || "Unable to load services.");
    } finally {
      setLoading(false);
    }
  }

  async function loadSavedProfile() {
    try {
      const saved = await AsyncStorage.getItem("laundry_profile");
      if (saved) {
        const profile = JSON.parse(saved);
        setCustomerName(profile.name || "");
        setPhone(profile.phone || "");
        setAddress(profile.address || "");
      }
    } catch (error) {
      console.log("Could not load saved profile:", error);
    }
  }

  const activeService = useMemo(
    () => services.find((s) => s._id === selectedService) || null,
    [services, selectedService]
  );

  const numericQty = useMemo(() => {
    const parsed = Number(quantity);
    return Number.isInteger(parsed) && parsed >= 1 ? parsed : 0;
  }, [quantity]);

  const estimatedTotal = activeService
    ? activeService.price * numericQty
    : 0;

  function stepQuantity(delta: number) {
    setErrorMsg(null);
    const current = parseInt(quantity, 10);
    const base = Number.isNaN(current) || current < 1 ? 1 : current;
    const next = Math.max(1, Math.min(999, base + delta));
    setQuantity(String(next));
  }

  async function submitOrder() {
    setErrorMsg(null);

    if (
      !customerName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !selectedService ||
      !pickupDate.trim()
    ) {
      setErrorMsg(
        "Please fill in all required fields (Name, Phone, Address, Service, and Pickup Date)."
      );
      return;
    }

    if (!isValidPhone(phone)) {
      setErrorMsg(
        "Please enter a valid Pakistani mobile number (e.g. 03001234567)."
      );
      return;
    }

    if (!isValidDate(pickupDate.trim())) {
      setErrorMsg(
        "Please enter a valid pickup date in YYYY-MM-DD format (e.g. 2026-11-28)."
      );
      return;
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      setErrorMsg("Quantity must be a whole number of at least 1.");
      return;
    }

    setSubmitting(true);

    try {
      const cleanPhone = normalizePhone(phone);
      const response = await apiRequest<{ message: string; order: PlacedOrder }>(
        "/orders",
        {
          method: "POST",
          body: JSON.stringify({
            customerName: customerName.trim(),
            phone: cleanPhone,
            address: address.trim(),
            serviceId: selectedService,
            quantity: qty,
            pickupDate: pickupDate.trim(),
            notes: notes.trim(),
          }),
        }
      );

      // Persist contact details so "My Orders" auto-fills the user's phone number.
      try {
        await AsyncStorage.setItem(
          "laundry_profile",
          JSON.stringify({
            name: customerName.trim(),
            phone: cleanPhone,
            address: address.trim(),
          })
        );
      } catch {
        // Non-blocking storage error
      }

      setConfirmedOrder(response.order);
    } catch (error: any) {
      setErrorMsg(error.message || "Unable to place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function resetForNewOrder() {
    setConfirmedOrder(null);
    setSelectedService("");
    setQuantity("1");
    setPickupDate(getOffsetDate(1));
    setNotes("");
    setErrorMsg(null);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#174D38" />
        <Text style={styles.loadingText}>Loading laundry services...</Text>
      </View>
    );
  }

  if (confirmedOrder) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <View style={styles.inner}>
          <View style={styles.successCard}>
            <View style={styles.successIconCircle}>
              <Text style={styles.successIcon}>✓</Text>
            </View>

            <Text style={styles.successTitle}>Order Confirmed!</Text>
            <Text style={styles.successSubtitle}>
              Your laundry pickup has been scheduled successfully.
            </Text>

            <View style={styles.receiptBox}>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Order Reference</Text>
                <Text style={styles.receiptValue}>
                  #{confirmedOrder._id.slice(-8).toUpperCase()}
                </Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Service</Text>
                <Text style={styles.receiptValue}>
                  {confirmedOrder.serviceName}
                </Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Quantity</Text>
                <Text style={styles.receiptValue}>
                  {confirmedOrder.quantity} item(s)
                </Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Pickup Date</Text>
                <Text style={styles.receiptValue}>
                  {confirmedOrder.pickupDate}
                </Text>
              </View>
              <View style={[styles.receiptRow, styles.receiptTotalRow]}>
                <Text style={styles.receiptTotalLabel}>Estimated Total</Text>
                <Text style={styles.receiptTotalValue}>
                  Rs. {confirmedOrder.totalPrice}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.submitButton}
              onPress={() => router.replace("/orders")}
            >
              <Text style={styles.submitText}>View My Orders</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.outlineButton}
              onPress={resetForNewOrder}
            >
              <Text style={styles.outlineButtonText}>Book Another Pickup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.inner}>
        <Text style={styles.heading}>Book a Laundry Pickup</Text>
        <Text style={styles.subtitle}>
          Complete your details below to schedule a convenient doorstep pickup.
        </Text>

        {/* Section 1: Customer Details */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>1. Contact & Pickup Details</Text>

          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Ali Khan"
            placeholderTextColor="#9AA59F"
            value={customerName}
            onChangeText={(val) => {
              setCustomerName(val);
              if (errorMsg) setErrorMsg(null);
            }}
          />

          <Text style={styles.label}>Phone Number *</Text>
          <TextInput
            style={styles.input}
            placeholder="03001234567"
            placeholderTextColor="#9AA59F"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={(val) => {
              setPhone(val);
              if (errorMsg) setErrorMsg(null);
            }}
          />

          <Text style={styles.label}>Pickup Address *</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="House #, Street, Sector / Area"
            placeholderTextColor="#9AA59F"
            value={address}
            onChangeText={(val) => {
              setAddress(val);
              if (errorMsg) setErrorMsg(null);
            }}
            multiline
          />
        </View>

        {/* Section 2: Service Selection */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>2. Choose Service *</Text>

          {services.length === 0 ? (
            <View style={styles.emptyServices}>
              <Text style={styles.emptyServicesText}>
                Could not load services.
              </Text>
              <TouchableOpacity style={styles.retryBtn} onPress={loadServices}>
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            services.map((service) => {
              const isSelected = selectedService === service._id;
              return (
                <TouchableOpacity
                  key={service._id}
                  style={[
                    styles.serviceOption,
                    isSelected && styles.selectedOption,
                  ]}
                  onPress={() => {
                    setSelectedService(service._id);
                    if (errorMsg) setErrorMsg(null);
                  }}
                >
                  <View
                    style={[
                      styles.radioCircle,
                      isSelected && styles.radioCircleSelected,
                    ]}
                  >
                    {isSelected ? <View style={styles.radioDot} /> : null}
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.serviceName}>{service.name}</Text>
                    <Text style={styles.serviceDescription}>
                      {service.description}
                    </Text>
                  </View>

                  <View style={styles.priceColumn}>
                    <Text style={styles.price}>Rs. {service.price}</Text>
                    <Text style={styles.unit}>
                      {service.unit || "per item"}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* Section 3: Quantity & Schedule */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>3. Quantity & Schedule</Text>

          <Text style={styles.label}>Quantity (Items) *</Text>
          <View style={styles.stepperRow}>
            <TouchableOpacity
              style={styles.stepperButton}
              onPress={() => stepQuantity(-1)}
            >
              <Text style={styles.stepperSymbol}>−</Text>
            </TouchableOpacity>

            <TextInput
              style={styles.stepperInput}
              keyboardType="number-pad"
              value={quantity}
              onChangeText={(val) => {
                setQuantity(val.replace(/[^0-9]/g, ""));
                if (errorMsg) setErrorMsg(null);
              }}
              textAlign="center"
            />

            <TouchableOpacity
              style={styles.stepperButton}
              onPress={() => stepQuantity(1)}
            >
              <Text style={styles.stepperSymbol}>+</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Preferred Pickup Date *</Text>
          <View style={styles.presetRow}>
            {datePresets.map((preset) => {
              const isPresetActive = pickupDate === preset.value;
              return (
                <TouchableOpacity
                  key={preset.label}
                  style={[
                    styles.presetChip,
                    isPresetActive && styles.presetChipActive,
                  ]}
                  onPress={() => {
                    setPickupDate(preset.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                >
                  <Text
                    style={[
                      styles.presetText,
                      isPresetActive && styles.presetTextActive,
                    ]}
                  >
                    {preset.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#9AA59F"
            value={pickupDate}
            onChangeText={(val) => {
              setPickupDate(val);
              if (errorMsg) setErrorMsg(null);
            }}
          />

          <Text style={styles.label}>Special Instructions (Optional)</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="e.g. Delicate fabric, use mild detergent, call before arrival..."
            placeholderTextColor="#9AA59F"
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </View>

        {/* Order Summary Card */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Selected Service</Text>
            <Text style={styles.summaryValue}>
              {activeService ? activeService.name : "Not selected"}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Calculation</Text>
            <Text style={styles.summaryValue}>
              {activeService
                ? `Rs. ${activeService.price} × ${numericQty}`
                : "—"}
            </Text>
          </View>
          <View style={[styles.summaryRow, styles.summaryTotalRow]}>
            <Text style={styles.summaryTotalLabel}>Estimated Total</Text>
            <Text style={styles.summaryTotalValue}>
              Rs. {estimatedTotal}
            </Text>
          </View>
        </View>

        {errorMsg ? (
          <FeedbackBanner
            type="error"
            title="Could not place order"
            message={errorMsg}
            onDismiss={() => setErrorMsg(null)}
          />
        ) : null}

        <TouchableOpacity
          style={[
            styles.submitButton,
            submitting && styles.submitButtonDisabled,
          ]}
          onPress={submitOrder}
          disabled={submitting}
          activeOpacity={0.85}
        >
          {submitting ? (
            <View style={styles.submittingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={styles.submitText}>Placing Order...</Text>
            </View>
          ) : (
            <Text style={styles.submitText}>
              {activeService && numericQty > 0
                ? `Confirm Order • Rs. ${estimatedTotal}`
                : "Confirm Order"}
            </Text>
          )}
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          Educational demo: submitting an order stores it in the demo database.
          It does not notify the actual laundry business.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9F7",
  },
  content: {
    padding: 20,
    paddingBottom: 48,
  },
  inner: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F7F9F7",
  },
  loadingText: {
    marginTop: 12,
    color: "#174D38",
    fontWeight: "500",
  },
  heading: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#174D38",
  },
  subtitle: {
    color: "#68756E",
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 20,
  },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E1EAE3",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#174D38",
    marginBottom: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2B3D32",
    marginBottom: 7,
    marginTop: 14,
  },
  input: {
    backgroundColor: "#FAFDFB",
    borderWidth: 1,
    borderColor: "#D6E1D9",
    borderRadius: 10,
    padding: 13,
    fontSize: 15,
    color: "#1E2A23",
  },
  multiline: {
    minHeight: 82,
    textAlignVertical: "top",
  },
  emptyServices: {
    alignItems: "center",
    paddingVertical: 16,
  },
  emptyServicesText: {
    color: "#68756E",
    marginBottom: 10,
  },
  retryBtn: {
    backgroundColor: "#EAF2EC",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryText: {
    color: "#174D38",
    fontWeight: "700",
  },
  serviceOption: {
    backgroundColor: "#FAFDFB",
    borderWidth: 1,
    borderColor: "#DCE5DE",
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  selectedOption: {
    borderColor: "#174D38",
    borderWidth: 2,
    backgroundColor: "#EDF5EF",
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#A6B5AC",
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircleSelected: {
    borderColor: "#174D38",
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#174D38",
  },
  serviceName: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#174D38",
  },
  serviceDescription: {
    color: "#6C7871",
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  priceColumn: {
    alignItems: "flex-end",
  },
  price: {
    color: "#174D38",
    fontWeight: "bold",
    fontSize: 15,
  },
  unit: {
    color: "#7E8A83",
    fontSize: 11,
    marginTop: 2,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  stepperButton: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: "#EAF2EC",
    borderWidth: 1,
    borderColor: "#D1E0D6",
    alignItems: "center",
    justifyContent: "center",
  },
  stepperSymbol: {
    fontSize: 20,
    fontWeight: "700",
    color: "#174D38",
  },
  stepperInput: {
    flex: 1,
    height: 46,
    backgroundColor: "#FAFDFB",
    borderWidth: 1,
    borderColor: "#D6E1D9",
    borderRadius: 10,
    fontSize: 16,
    fontWeight: "700",
    color: "#174D38",
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F0F5F1",
    borderWidth: 1,
    borderColor: "#D6E1D9",
  },
  presetChipActive: {
    backgroundColor: "#174D38",
    borderColor: "#174D38",
  },
  presetText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#385243",
  },
  presetTextActive: {
    color: "#FFFFFF",
  },
  summaryCard: {
    backgroundColor: "#EAF2EC",
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: "#CFE0D3",
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#174D38",
    marginBottom: 10,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  summaryLabel: {
    fontSize: 13,
    color: "#4F6458",
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#174D38",
  },
  summaryTotalRow: {
    borderTopWidth: 1,
    borderTopColor: "#C5D8CA",
    paddingTop: 10,
    marginTop: 6,
    marginBottom: 0,
  },
  summaryTotalLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#174D38",
  },
  summaryTotalValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#174D38",
  },
  submitButton: {
    backgroundColor: "#174D38",
    padding: 17,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 18,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submittingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  submitText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  outlineButton: {
    borderWidth: 1.5,
    borderColor: "#174D38",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  outlineButtonText: {
    color: "#174D38",
    fontWeight: "bold",
    fontSize: 15,
  },
  disclaimer: {
    color: "#7B847E",
    fontSize: 11,
    textAlign: "center",
    marginTop: 15,
    lineHeight: 17,
  },
  successCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#DCE5DE",
    alignItems: "center",
  },
  successIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#174D38",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  successIcon: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "bold",
  },
  successTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#174D38",
  },
  successSubtitle: {
    color: "#5D6D63",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 20,
  },
  receiptBox: {
    width: "100%",
    backgroundColor: "#F7F9F7",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E1EAE3",
    marginBottom: 10,
  },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  receiptLabel: {
    color: "#68756E",
    fontSize: 13,
  },
  receiptValue: {
    color: "#174D38",
    fontWeight: "600",
    fontSize: 13,
  },
  receiptTotalRow: {
    borderTopWidth: 1,
    borderTopColor: "#DCE5DE",
    paddingTop: 10,
    marginTop: 4,
    marginBottom: 0,
  },
  receiptTotalLabel: {
    color: "#174D38",
    fontWeight: "700",
    fontSize: 15,
  },
  receiptTotalValue: {
    color: "#174D38",
    fontWeight: "800",
    fontSize: 17,
  },
});
