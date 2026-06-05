import { Ionicons } from "@expo/vector-icons";
import type { Store } from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import type { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";

import type { useColors } from "@/hooks/useColors";

type Colors = ReturnType<typeof useColors>;
type Router = ReturnType<typeof useRouter>;

export default function StoreMapView({
  stores,
  mappable,
  selectedId,
  setSelectedId,
  colors,
  bottomInset,
  router,
}: {
  stores: Store[];
  mappable: Store[];
  selectedId: number | null;
  setSelectedId: (id: number | null) => void;
  colors: Colors;
  bottomInset: number;
  router: Router;
}) {
  const selectedStore = mappable.find((s) => s.id === selectedId) ?? null;

  const HUNGARY_CENTER = { latitude: 47.165, longitude: 19.503 };
  const initialRegion =
    mappable.length > 0
      ? {
          latitude:
            mappable.reduce((sum, s) => sum + s.latitude!, 0) / mappable.length,
          longitude:
            mappable.reduce((sum, s) => sum + s.longitude!, 0) /
            mappable.length,
          latitudeDelta: 3.5,
          longitudeDelta: 3.5,
        }
      : { ...HUNGARY_CENTER, latitudeDelta: 4.5, longitudeDelta: 4.5 };

  if (mappable.length === 0) {
    return (
      <View style={styles.centered}>
        <Ionicons name="map-outline" size={64} color={colors.border} />
        <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
          Nincs térképen jeleníthető fagyizó
        </Text>
        <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
          A fagyizók koordinátái még nem elérhetők
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.mapContainer}>
      <MapView
        style={StyleSheet.absoluteFillObject}
        initialRegion={initialRegion}
        onPress={() => setSelectedId(null)}
      >
        {mappable.map((store) => (
          <Marker
            key={store.id}
            coordinate={{
              latitude: store.latitude!,
              longitude: store.longitude!,
            }}
            onPress={() => setSelectedId(store.id)}
            pinColor={selectedId === store.id ? colors.primary : undefined}
          />
        ))}
      </MapView>

      {selectedStore && (
        <Pressable
          style={[
            styles.calloutCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              bottom: bottomInset + 90,
            },
          ]}
          onPress={() => {
            Haptics.selectionAsync();
            router.push(`/store/${selectedStore.id}`);
          }}
        >
          <View style={styles.calloutCardInner}>
            <View
              style={[
                styles.calloutIcon,
                { backgroundColor: colors.primary + "18" },
              ]}
            >
              <Ionicons name="ice-cream" size={22} color={colors.primary} />
            </View>
            <View style={styles.calloutContent}>
              <Text
                style={[styles.calloutName, { color: colors.foreground }]}
                numberOfLines={1}
              >
                {selectedStore.name}
              </Text>
              <Text
                style={[
                  styles.calloutAddress,
                  { color: colors.mutedForeground },
                ]}
                numberOfLines={1}
              >
                {selectedStore.city}, {selectedStore.county}
              </Text>
              {selectedStore.hours ? (
                <View style={styles.calloutHoursRow}>
                  <Ionicons
                    name="time-outline"
                    size={11}
                    color={colors.primary}
                  />
                  <Text
                    style={[styles.calloutHours, { color: colors.primary }]}
                    numberOfLines={1}
                  >
                    {selectedStore.hours}
                  </Text>
                </View>
              ) : null}
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={colors.mutedForeground}
            />
          </View>
          <View style={[styles.calloutHint, { borderTopColor: colors.border }]}>
            <Text
              style={[styles.calloutHintText, { color: colors.mutedForeground }]}
            >
              Koppints a részletekért
            </Text>
          </View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  mapContainer: { flex: 1 },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700" },
  emptySubtitle: { fontSize: 14, textAlign: "center" },
  calloutCard: {
    position: "absolute",
    left: 16,
    right: 16,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
    overflow: "hidden",
  },
  calloutCardInner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  calloutIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  calloutContent: { flex: 1, gap: 2 },
  calloutName: { fontSize: 15, fontFamily: "Inter_700Bold" },
  calloutAddress: { fontSize: 12, fontFamily: "Inter_400Regular" },
  calloutHoursRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  calloutHours: { fontSize: 11, fontFamily: "Inter_500Medium" },
  calloutHint: { borderTopWidth: 1, paddingVertical: 8, alignItems: "center" },
  calloutHintText: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
