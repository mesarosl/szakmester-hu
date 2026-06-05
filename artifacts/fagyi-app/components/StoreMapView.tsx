import { Ionicons } from "@expo/vector-icons";
import type { Store } from "@workspace/api-client-react";
import type { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import type { useColors } from "@/hooks/useColors";

type Colors = ReturnType<typeof useColors>;
type Router = ReturnType<typeof useRouter>;

export default function StoreMapView({
  stores: _stores,
  mappable: _mappable,
  selectedId: _selectedId,
  setSelectedId: _setSelectedId,
  colors,
  bottomInset: _bottomInset,
  router: _router,
}: {
  stores: Store[];
  mappable: Store[];
  selectedId: number | null;
  setSelectedId: (id: number | null) => void;
  colors: Colors;
  bottomInset: number;
  router: Router;
}) {
  return (
    <View style={styles.centered}>
      <Ionicons name="map-outline" size={64} color={colors.border} />
      <Text style={[styles.title, { color: colors.foreground }]}>
        A térkép nézet csak mobilon elérhető
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  title: { fontSize: 16, textAlign: "center", fontFamily: "Inter_500Medium" },
});
