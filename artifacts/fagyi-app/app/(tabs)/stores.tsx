import { Ionicons } from "@expo/vector-icons";
import { useListStores } from "@workspace/api-client-react";
import type { Store } from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import StoreMapView from "@/components/StoreMapView";
import { useColors } from "@/hooks/useColors";

type ViewMode = "list" | "map";

export default function StoresScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { data: stores, isLoading, refetch, isError } = useListStores();

  const filtered = stores?.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.city.toLowerCase().includes(q) ||
      s.county.toLowerCase().includes(q) ||
      s.address.toLowerCase().includes(q)
    );
  });

  const mappable = filtered?.filter(
    (s) => typeof s.latitude === "number" && typeof s.longitude === "number"
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const toggleViewMode = () => {
    Haptics.selectionAsync();
    setSelectedId(null);
    setViewMode((v) => (v === "list" ? "map" : "list"));
  };

  const renderStore = ({ item }: { item: Store }) => {
    const rating = parseFloat(item.rating);
    const hasRating = !isNaN(rating);
    return (
      <Pressable
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        onPress={() => {
          Haptics.selectionAsync();
          router.push(`/store/${item.id}`);
        }}
      >
        <View
          style={[
            styles.cardIcon,
            { backgroundColor: colors.primary + "18" },
          ]}
        >
          <Ionicons name="ice-cream" size={24} color={colors.primary} />
        </View>
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text
              style={[styles.cardName, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {item.name}
            </Text>
            {hasRating && (
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={11} color="#F5A83D" />
                <Text style={[styles.ratingText, { color: colors.foreground }]}>
                  {item.rating}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.locationRow}>
            <Ionicons
              name="location-outline"
              size={12}
              color={colors.mutedForeground}
            />
            <Text
              style={[styles.locationText, { color: colors.mutedForeground }]}
              numberOfLines={1}
            >
              {item.city}, {item.county}
            </Text>
          </View>
          <Text
            style={[styles.addressText, { color: colors.mutedForeground }]}
            numberOfLines={1}
          >
            {item.address}
          </Text>
          {item.hours ? (
            <View style={styles.hoursRow}>
              <Ionicons
                name="time-outline"
                size={11}
                color={colors.primary}
              />
              <Text
                style={[styles.hoursText, { color: colors.primary }]}
                numberOfLines={1}
              >
                {item.hours}
              </Text>
            </View>
          ) : null}
        </View>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={colors.mutedForeground}
          style={{ alignSelf: "center" }}
        />
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topInset + 12,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            Fagyizók
          </Text>
          <Pressable
            style={[
              styles.toggleBtn,
              {
                backgroundColor:
                  viewMode === "map" ? colors.primary : colors.muted,
                borderColor: colors.border,
              },
            ]}
            onPress={toggleViewMode}
          >
            <Ionicons
              name={viewMode === "map" ? "list" : "map-outline"}
              size={18}
              color={viewMode === "map" ? "#FFFFFF" : colors.foreground}
            />
            <Text
              style={[
                styles.toggleBtnText,
                {
                  color: viewMode === "map" ? "#FFFFFF" : colors.foreground,
                },
              ]}
            >
              {viewMode === "map" ? "Lista" : "Térkép"}
            </Text>
          </Pressable>
        </View>
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.muted, borderColor: colors.border },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={18}
            color={colors.mutedForeground}
          />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Keresés város, megye alapján..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.mutedForeground}
              />
            </Pressable>
          )}
        </View>
      </View>

      {!isLoading && stores && (
        <View style={styles.countRow}>
          <Text style={[styles.countText, { color: colors.mutedForeground }]}>
            {filtered?.length ?? 0} fagyizó
            {viewMode === "map" &&
              mappable &&
              mappable.length < (filtered?.length ?? 0) && (
                <Text> · {mappable.length} a térképen</Text>
              )}
          </Text>
        </View>
      )}

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : isError ? (
        <View style={styles.centered}>
          <Ionicons
            name="alert-circle-outline"
            size={48}
            color={colors.destructive}
          />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            Hiba történt
          </Text>
          <Pressable
            style={[styles.retryBtn, { backgroundColor: colors.primary }]}
            onPress={() => refetch()}
          >
            <Text style={styles.retryBtnText}>Újrapróbálás</Text>
          </Pressable>
        </View>
      ) : viewMode === "map" ? (
        <StoreMapView
          stores={filtered ?? []}
          mappable={mappable ?? []}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          colors={colors}
          bottomInset={bottomInset}
          router={router}
        />
      ) : (
        <FlatList
          data={filtered ?? []}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderStore}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: bottomInset + 80 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.centered}>
              <Ionicons
                name="ice-cream-outline"
                size={64}
                color={colors.border}
              />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                {search ? "Nincs találat" : "Nincsenek fagyizók"}
              </Text>
              {search ? (
                <Text
                  style={[
                    styles.emptySubtitle,
                    { color: colors.mutedForeground },
                  ]}
                >
                  Próbálj más keresési feltételt
                </Text>
              ) : null}
            </View>
          }
          scrollEnabled={!!(filtered && filtered.length > 0)}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    fontWeight: "800",
  },
  toggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  toggleBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  countRow: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  countText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  list: {
    padding: 16,
    gap: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: { flex: 1, gap: 2 },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cardName: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  ratingText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  locationText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  addressText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    paddingLeft: 15,
  },
  hoursRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  hoursText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  retryBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 8,
  },
  retryBtnText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 15,
  },
});
