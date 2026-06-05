import { Ionicons } from "@expo/vector-icons";
import { useListStores } from "@workspace/api-client-react";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

export default function StoreDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { data: stores, isLoading } = useListStores();
  const store = stores?.find((s) => String(s.id) === id);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!store) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={colors.destructive}
        />
        <Text style={[styles.errorText, { color: colors.foreground }]}>
          Fagyizó nem található
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.linkText, { color: colors.primary }]}>
            Vissza
          </Text>
        </Pressable>
      </View>
    );
  }

  const rating = parseFloat(store.rating);
  const hasRating = !isNaN(rating);

  function openUrl(url: string) {
    const href = url.startsWith("http") ? url : `https://${url}`;
    Linking.openURL(href);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topInset + 8,
            backgroundColor: colors.primary,
          },
        ]}
      >
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </Pressable>
        <View style={styles.headerBody}>
          <View style={styles.iconCircle}>
            <Ionicons name="ice-cream" size={36} color="#FFFFFF" />
          </View>
          <Text style={styles.storeName}>{store.name}</Text>
          <View style={styles.locationRow}>
            <Ionicons
              name="location-outline"
              size={13}
              color="rgba(255,255,255,0.8)"
            />
            <Text style={styles.locationText}>
              {store.city}, {store.county}
            </Text>
          </View>
          {hasRating && (
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={14} color="#F5A83D" />
              <Text style={styles.ratingText}>{store.rating}</Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: bottomInset + 60 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Address */}
        <InfoCard
          icon="location-outline"
          label="Cím"
          value={store.address}
          colors={colors}
        />

        {/* Hours */}
        {store.hours ? (
          <InfoCard
            icon="time-outline"
            label="Nyitvatartás"
            value={store.hours}
            colors={colors}
          />
        ) : null}

        {/* Description */}
        {store.description ? (
          <View
            style={[
              styles.descCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={[styles.infoLabel, { color: colors.mutedForeground }]}
            >
              Leírás
            </Text>
            <Text
              style={[styles.descText, { color: colors.foreground }]}
            >
              {store.description}
            </Text>
          </View>
        ) : null}

        {/* Contact section */}
        {(store.phone ||
          store.email ||
          store.website ||
          store.facebook ||
          store.instagram) && (
          <View
            style={[
              styles.contactSection,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={[styles.contactSectionTitle, { color: colors.foreground }]}
            >
              Kapcsolat
            </Text>

            {store.phone && (
              <ContactRow
                icon="call-outline"
                iconBg={colors.secondary + "30"}
                iconColor={colors.secondary}
                label={store.phone}
                colors={colors}
                onPress={() => Linking.openURL(`tel:${store.phone}`)}
              />
            )}

            {store.email && (
              <ContactRow
                icon="mail-outline"
                iconBg={colors.accent + "30"}
                iconColor={colors.accent}
                label={store.email}
                colors={colors}
                onPress={() => Linking.openURL(`mailto:${store.email}`)}
              />
            )}

            {store.website && (
              <ContactRow
                icon="globe-outline"
                iconBg={colors.primary + "18"}
                iconColor={colors.primary}
                label={store.website}
                colors={colors}
                onPress={() => openUrl(store.website!)}
              />
            )}

            {store.facebook && (
              <ContactRow
                icon="logo-facebook"
                iconBg="#1877F218"
                iconColor="#1877F2"
                label="Facebook"
                colors={colors}
                onPress={() => openUrl(store.facebook!.includes("facebook") ? store.facebook! : `https://facebook.com/${store.facebook}`)}
              />
            )}

            {store.instagram && (
              <ContactRow
                icon="logo-instagram"
                iconBg="#C1358418"
                iconColor="#C13584"
                label="Instagram"
                colors={colors}
                onPress={() => openUrl(store.instagram!.includes("instagram") ? store.instagram! : `https://instagram.com/${store.instagram}`)}
              />
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function InfoCard({
  icon,
  label,
  value,
  colors,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  value: string;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  return (
    <View
      style={[
        styles.infoCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.infoIconWrap,
          { backgroundColor: colors.primary + "15" },
        ]}
      >
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.infoCardContent}>
        <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>
          {label}
        </Text>
        <Text style={[styles.infoValue, { color: colors.foreground }]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

function ContactRow({
  icon,
  iconBg,
  iconColor,
  label,
  colors,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  iconBg: string;
  iconColor: string;
  label: string;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.contactRow} onPress={onPress}>
      <View style={[styles.contactIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <Text
        style={[styles.contactLabel, { color: colors.foreground }]}
        numberOfLines={1}
      >
        {label}
      </Text>
      <Ionicons
        name="chevron-forward"
        size={16}
        color={colors.mutedForeground}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 24,
  },
  errorText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  linkText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.2)",
    marginBottom: 16,
  },
  headerBody: {
    alignItems: "center",
    gap: 6,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  storeName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    textAlign: "center",
    fontWeight: "800",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  locationText: {
    fontSize: 14,
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_400Regular",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  ratingText: {
    fontSize: 14,
    color: "#FFFFFF",
    fontFamily: "Inter_600SemiBold",
  },
  scroll: {
    padding: 16,
    gap: 10,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    marginBottom: 10,
  },
  infoIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  infoCardContent: { flex: 1 },
  infoLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  descCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
    marginBottom: 10,
  },
  descText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  contactSection: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 10,
  },
  contactSectionTitle: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    padding: 14,
    paddingBottom: 8,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  contactIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  contactLabel: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
