import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

type Store = {
  id: number;
  name: string;
  county: string;
  city: string;
  address: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  rating: string | null;
  image: string | null;
  facebook: string | null;
  instagram: string | null;
};

function useStores() {
  return useQuery<Store[]>({
    queryKey: ["stores"],
    queryFn: async () => {
      const res = await fetch(
        `https://${process.env.EXPO_PUBLIC_DOMAIN}/palacsinta-api/stores`
      );
      if (!res.ok) throw new Error("Nem sikerult betolteni");
      return res.json();
    },
  });
}

function StoreCard({ store }: { store: Store }) {
  const colors = useColors();

  const handlePhone = () => {
    if (store.phone) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      Linking.openURL(`tel:${store.phone}`);
    }
  };

  const handleWebsite = () => {
    if (store.website) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      Linking.openURL(
        store.website.startsWith("http") ? store.website : `https://${store.website}`
      );
    }
  };

  const handleMaps = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const query = encodeURIComponent(`${store.name}, ${store.city}, ${store.address}`);
    Linking.openURL(`https://maps.google.com/?q=${query}`);
  };

  const ratingNum = store.rating ? parseFloat(store.rating) : null;

  return (
    <View
      style={[
        styles.storeCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {store.image ? (
        <Image
          source={{
            uri: `https://${process.env.EXPO_PUBLIC_DOMAIN}${store.image}`,
          }}
          style={styles.storeImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.storeImagePlaceholder, { backgroundColor: colors.muted }]}>
          <Feather name="map-pin" size={32} color={colors.primary} />
        </View>
      )}

      <View style={styles.storeContent}>
        <View style={styles.storeHeader}>
          <Text style={[styles.storeName, { color: colors.foreground }]} numberOfLines={1}>
            {store.name}
          </Text>
          {ratingNum && (
            <View style={[styles.ratingBadge, { backgroundColor: colors.primary }]}>
              <Feather name="star" size={11} color="#fff" />
              <Text style={styles.ratingText}>{ratingNum.toFixed(1)}</Text>
            </View>
          )}
        </View>

        <View style={styles.addressRow}>
          <Feather name="map-pin" size={13} color={colors.mutedForeground} />
          <Text style={[styles.addressText, { color: colors.mutedForeground }]} numberOfLines={2}>
            {store.county}, {store.city} – {store.address}
          </Text>
        </View>

        <View style={styles.actionRow}>
          <Pressable
            onPress={handleMaps}
            style={({ pressed }) => [
              styles.actionBtn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Feather name="navigation" size={14} color="#fff" />
            <Text style={styles.actionBtnText}>Utvonal</Text>
          </Pressable>

          {store.phone && (
            <Pressable
              onPress={handlePhone}
              style={({ pressed }) => [
                styles.actionBtnOutline,
                { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Feather name="phone" size={14} color={colors.primary} />
            </Pressable>
          )}

          {store.website && (
            <Pressable
              onPress={handleWebsite}
              style={({ pressed }) => [
                styles.actionBtnOutline,
                { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Feather name="globe" size={14} color={colors.primary} />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

export default function PalacsintazokScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { data: stores, isLoading, isError, refetch, isFetching } = useStores();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPadding + 16, backgroundColor: colors.background }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Palacsintazok
        </Text>
        <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
          Palacsintazok az egesz orszagban
        </Text>
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
            Palacsintazok betoltese...
          </Text>
        </View>
      ) : isError ? (
        <View style={styles.centered}>
          <Feather name="alert-circle" size={40} color={colors.mutedForeground} />
          <Text style={[styles.errorTitle, { color: colors.foreground }]}>Hiba tortent</Text>
          <Pressable
            onPress={() => refetch()}
            style={[styles.retryBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.retryText}>Ujraprobalkozas</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={stores ?? []}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 20, paddingBottom: bottomPadding + 100, gap: 16 }}
          scrollEnabled={!!(stores && stores.length > 0)}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={refetch}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item }) => <StoreCard store={item} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="map-pin" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                Nincsenek palacsintazok
              </Text>
              <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
                Hamarosan tobb uzlet kovetkozik
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  headerTitle: { fontSize: 32, fontWeight: "800" as const },
  headerSub: { fontSize: 14, marginTop: 4 },
  centered: { flex: 1, alignItems: "center" as const, justifyContent: "center" as const, gap: 12, padding: 24 },
  loadingText: { fontSize: 15 },
  errorTitle: { fontSize: 18, fontWeight: "700" as const },
  retryBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  retryText: { color: "#fff", fontWeight: "600" as const, fontSize: 15 },
  storeCard: { borderRadius: 18, borderWidth: 1, overflow: "hidden" as const },
  storeImage: { width: "100%", height: 160 },
  storeImagePlaceholder: { width: "100%", height: 140, alignItems: "center" as const, justifyContent: "center" as const },
  storeContent: { padding: 16, gap: 10 },
  storeHeader: { flexDirection: "row" as const, justifyContent: "space-between" as const, alignItems: "center" as const },
  storeName: { fontSize: 18, fontWeight: "700" as const, flex: 1, marginRight: 8 },
  ratingBadge: { flexDirection: "row" as const, alignItems: "center" as const, gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  ratingText: { color: "#fff", fontWeight: "700" as const, fontSize: 12 },
  addressRow: { flexDirection: "row" as const, gap: 6, alignItems: "flex-start" as const },
  addressText: { fontSize: 13, flex: 1, lineHeight: 18 },
  actionRow: { flexDirection: "row" as const, gap: 8, marginTop: 4 },
  actionBtn: { flexDirection: "row" as const, alignItems: "center" as const, gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10 },
  actionBtnText: { color: "#fff", fontWeight: "600" as const, fontSize: 13 },
  actionBtnOutline: { width: 38, height: 38, borderRadius: 10, borderWidth: 1, alignItems: "center" as const, justifyContent: "center" as const },
  emptyState: { alignItems: "center" as const, paddingTop: 40, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: "700" as const },
  emptySub: { fontSize: 14, textAlign: "center" as const },
});
