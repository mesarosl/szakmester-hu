import { Ionicons } from "@expo/vector-icons";
import type { Recipe } from "@workspace/api-client-react";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useFavorites } from "@/hooks/useFavorites";

export default function FavoritesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { favorites, toggleFavorite } = useFavorites();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;
  const domain = process.env.EXPO_PUBLIC_DOMAIN;

  const renderItem = ({ item }: { item: Recipe }) => {
    const imageUrl =
      item.image && domain ? `https://${domain}${item.image}` : null;

    return (
      <Pressable
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        onPress={() => {
          Haptics.selectionAsync();
          router.push(`/recipe/${item.slug}`);
        }}
      >
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.cardImage}
            contentFit="cover"
          />
        ) : (
          <LinearGradient
            colors={["#EB4770", "#F5A83D"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardImage}
          >
            <Ionicons
              name="ice-cream"
              size={28}
              color="rgba(255,255,255,0.6)"
              style={{ alignSelf: "center", marginTop: 30 }}
            />
          </LinearGradient>
        )}
        <View style={styles.cardContent}>
          <Text
            style={[styles.cardCategory, { color: colors.primary }]}
            numberOfLines={1}
          >
            {item.category}
          </Text>
          <Text
            style={[styles.cardTitle, { color: colors.foreground }]}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <Text
            style={[styles.cardDesc, { color: colors.mutedForeground }]}
            numberOfLines={2}
          >
            {item.description}
          </Text>
          <View style={styles.metaRow}>
            <View style={[styles.metaChip, { backgroundColor: colors.muted }]}>
              <Ionicons name="time-outline" size={10} color={colors.mutedForeground} />
              <Text style={[styles.metaChipText, { color: colors.mutedForeground }]}>
                {item.time}
              </Text>
            </View>
            <View style={[styles.metaChip, { backgroundColor: colors.muted }]}>
              <Ionicons name="people-outline" size={10} color={colors.mutedForeground} />
              <Text style={[styles.metaChipText, { color: colors.mutedForeground }]}>
                {item.servings} adag
              </Text>
            </View>
            <View style={[styles.metaChip, { backgroundColor: colors.muted }]}>
              <Text style={[styles.metaChipText, { color: colors.mutedForeground }]}>
                {item.difficulty}
              </Text>
            </View>
          </View>
        </View>
        <Pressable
          style={styles.heartBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            toggleFavorite(item);
          }}
          hitSlop={8}
        >
          <Ionicons name="heart" size={22} color={colors.primary} />
        </Pressable>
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
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Kedvenceim
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>
          {favorites.length > 0
            ? `${favorites.length} mentett recept`
            : "Még nincsenek mentett receptjeid"}
        </Text>
      </View>

      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottomInset + 80 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="heart-outline" size={72} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              Még nincs kedvenced
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              Nyomd meg a szív ikont bármely receptnél, és itt találod majd
            </Text>
            <Pressable
              style={[styles.browseBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push("/recipes")}
            >
              <Text style={styles.browseBtnText}>Receptek böngészése</Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    fontWeight: "800",
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    flexDirection: "row",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardImage: {
    width: 90,
    height: 90,
  },
  cardContent: {
    flex: 1,
    padding: 10,
    gap: 3,
  },
  cardCategory: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cardTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    lineHeight: 18,
  },
  cardDesc: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: "Inter_400Regular",
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 4,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
  },
  metaChipText: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
  },
  heartBtn: {
    alignSelf: "center",
    paddingHorizontal: 12,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    gap: 12,
    marginTop: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  browseBtn: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  browseBtnText: {
    color: "#FFFFFF",
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
});
