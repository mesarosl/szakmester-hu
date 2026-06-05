import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useColors } from "@/hooks/useColors";

type FormState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type FormErrors = Partial<FormState>;

export default function KapcsolatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [form, setForm] = useState<FormState>({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.name.trim()) newErrors.name = "A nev megadasa kotelezo";
    if (!form.email.trim()) newErrors.email = "Az e-mail cim megadasa kotelezo";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = "Ervenytelen e-mail cim";
    if (!form.subject.trim()) newErrors.subject = "A targy megadasa kotelezo";
    if (!form.message.trim()) newErrors.message = "Az uzenet megadasa kotelezo";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `https://${process.env.EXPO_PUBLIC_DOMAIN}/palacsinta-api/contact`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      if (res.ok) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setSent(true);
        setForm({ name: "", email: "", subject: "", message: "" });
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  const InputField = ({
    label,
    field,
    placeholder,
    keyboardType = "default",
    multiline = false,
    testID,
  }: {
    label: string;
    field: keyof FormState;
    placeholder: string;
    keyboardType?: "default" | "email-address";
    multiline?: boolean;
    testID?: string;
  }) => (
    <View style={styles.fieldContainer}>
      <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          multiline && styles.multilineInput,
          {
            backgroundColor: colors.card,
            borderColor: errors[field] ? colors.destructive : colors.border,
            color: colors.foreground,
          },
        ]}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        value={form[field]}
        onChangeText={(text) => {
          setForm((prev) => ({ ...prev, [field]: text }));
          if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
        }}
        keyboardType={keyboardType}
        autoCapitalize={field === "email" ? "none" : "sentences"}
        multiline={multiline}
        numberOfLines={multiline ? 5 : 1}
        textAlignVertical={multiline ? "top" : "center"}
        testID={testID}
      />
      {errors[field] && (
        <Text style={[styles.errorText, { color: colors.destructive }]}>
          {errors[field]}
        </Text>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={{ paddingBottom: bottomPadding + 100 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            Kapcsolat
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            Kuldjeon uzenetet es hamarosan valaszolunk
          </Text>
        </View>

        <View style={styles.form}>
          {sent ? (
            <View style={[styles.successCard, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "40" }]}>
              <Feather name="check-circle" size={36} color={colors.primary} />
              <Text style={[styles.successTitle, { color: colors.foreground }]}>
                Uzenet elkuldve
              </Text>
              <Text style={[styles.successSub, { color: colors.mutedForeground }]}>
                Koszonjuk megkeresesedet. Hamarosan felveszik Onnel a kapcsolatot.
              </Text>
              <Pressable
                onPress={() => setSent(false)}
                style={[styles.newMsgBtn, { borderColor: colors.primary }]}
              >
                <Text style={[styles.newMsgText, { color: colors.primary }]}>
                  Uj uzenet
                </Text>
              </Pressable>
            </View>
          ) : (
            <>
              <InputField
                label="Neve"
                field="name"
                placeholder="Teljes neve"
                testID="contact-name"
              />
              <InputField
                label="E-mail cim"
                field="email"
                placeholder="pelda@email.com"
                keyboardType="email-address"
                testID="contact-email"
              />
              <InputField
                label="Targy"
                field="subject"
                placeholder="Miben segithetunk?"
                testID="contact-subject"
              />
              <InputField
                label="Uzenet"
                field="message"
                placeholder="Irjon uzenetet..."
                multiline
                testID="contact-message"
              />

              <Pressable
                onPress={handleSubmit}
                disabled={loading}
                style={({ pressed }) => [
                  styles.submitBtn,
                  {
                    backgroundColor: colors.primary,
                    opacity: pressed || loading ? 0.85 : 1,
                    transform: [{ scale: pressed ? 0.98 : 1 }],
                  },
                ]}
                testID="contact-submit"
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <Feather name="send" size={18} color="#fff" />
                    <Text style={styles.submitBtnText}>Uzenet kuldese</Text>
                  </>
                )}
              </Pressable>

              <View style={[styles.infoCard, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                <View style={styles.infoRow}>
                  <Feather name="mail" size={16} color={colors.primary} />
                  <Text style={[styles.infoText, { color: colors.foreground }]}>
                    info@palacsinta.com
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Feather name="clock" size={16} color={colors.primary} />
                  <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
                    Hetfotol pentekig, 9:00 – 17:00
                  </Text>
                </View>
              </View>
            </>
          )}
        </View>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 16 },
  headerTitle: { fontSize: 32, fontWeight: "800" as const },
  headerSub: { fontSize: 14, marginTop: 4, lineHeight: 20 },
  form: { paddingHorizontal: 24, gap: 20 },
  fieldContainer: { gap: 6 },
  label: { fontSize: 14, fontWeight: "600" as const },
  input: { height: 50, borderRadius: 14, borderWidth: 1.5, paddingHorizontal: 16, fontSize: 15 },
  multilineInput: { height: 120, paddingTop: 14 },
  errorText: { fontSize: 12, marginTop: 2 },
  submitBtn: { height: 54, borderRadius: 16, flexDirection: "row" as const, alignItems: "center" as const, justifyContent: "center" as const, gap: 10 },
  submitBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" as const },
  successCard: { borderRadius: 20, borderWidth: 1.5, padding: 28, alignItems: "center" as const, gap: 12 },
  successTitle: { fontSize: 22, fontWeight: "800" as const },
  successSub: { fontSize: 14, textAlign: "center" as const, lineHeight: 20 },
  newMsgBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, marginTop: 8 },
  newMsgText: { fontWeight: "700" as const, fontSize: 14 },
  infoCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12, marginTop: 4 },
  infoRow: { flexDirection: "row" as const, alignItems: "center" as const, gap: 10 },
  infoText: { fontSize: 14 },
});
