import { Ionicons } from "@expo/vector-icons";
import { useListRecipes } from "@workspace/api-client-react";
import type { Recipe } from "@workspace/api-client-react";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useFavorites } from "@/hooks/useFavorites";

const CATEGORIES = ["Mind", "Tejszínes", "Gyümölcsös", "Vegán", "Szorbé", "Krém"];

function StarRating({ rating, count }: { rating: number; count: number }) {
  const colors = useColors();
  if (count === 0) return null;
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <View style={starStyles.row}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={i <= full ? "star" : i === full + 1 && half ? "star-half" : "star-outline"}
          size={10}
          color="#F5A83D"
        />
      ))}
      <Text style={[starStyles.label, { color: colors.mutedForeground }]}>
        {rating.toFixed(1)} ({count})
      </Text>
    </View>
  );
}

const starStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 1 },
  label: { fontSize: 10, fontFamily: "Inter_400Regular", marginLeft: 3 },
});

export default function RecipesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Mind");
  const [refreshing, setRefreshing] = useState(false);

  const queryParams: Record<string, string> = {};
  if (search) queryParams.search = search;
  if (selectedCategory !== "Mind") queryParams.category = selectedCategory;

  const {
    data: recipes,
    isLoading,
    refetch,
    isError,
  } = useListRecipes(Object.keys(queryParams).length > 0 ? queryParams : undefined);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const domain = process.env.EXPO_PUBLIC_DOMAIN;

  const renderRecipe = ({ item }: { item: Recipe }) => {
    const imageUrl =
      item.image && domain ? `https://${domain}${item.image}` : null;
    const favorited = isFavorite(item.slug);
    return (
      <Pressable
        style={[
          styles.listCard,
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
            style={styles.listCardImage}
            contentFit="cover"
          />
        ) : (
          <LinearGradient
            colors={["#EB4770", "#F5A83D"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.listCardImage}
          >
            <Ionicons
              name="ice-cream"
              size={28}
              color="rgba(255,255,255,0.6)"
              style={{ alignSelf: "center", marginTop: 30 }}
            />
          </LinearGradient>
        )}
        <View style={styles.listCardContent}>
          <Text
            style={[styles.listCardCategory, { color: colors.primary }]}
            numberOfLines={1}
          >
            {item.category}
          </Text>
          <Text
            style={[styles.listCardTitle, { color: colors.foreground }]}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <Text
            style={[styles.listCardDesc, { color: colors.mutedForeground }]}
            numberOfLines={2}
          >
            {item.description}
          </Text>
          <View style={styles.metaRow}>
            <View style={[styles.metaChip, { backgroundColor: colors.muted }]}>
              <Ionicons
                name="time-outline"
                size={10}
                color={colors.mutedForeground}
              />
              <Text
                style={[
                  styles.metaChipText,
                  { color: colors.mutedForeground },
                ]}
              >
                {item.time}
              </Text>
            </View>
            <View style={[styles.metaChip, { backgroundColor: colors.muted }]}>
              <Ionicons
                name="people-outline"
                size={10}
                color={colors.mutedForeground}
              />
              <Text
                style={[
                  styles.metaChipText,
                  { color: colors.mutedForeground },
                ]}
              >
                {item.servings} adag
              </Text>
            </View>
            <View style={[styles.metaChip, { backgroundColor: colors.muted }]}>
              <Text
                style={[
                  styles.metaChipText,
                  { color: colors.mutedForeground },
                ]}
              >
                {item.difficulty}
              </Text>
            </View>
          </View>
          <StarRating rating={item.averageRating} count={item.ratingCount} />
        </View>
        <Pressable
          style={{ alignSelf: "center", paddingHorizontal: 12 }}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            toggleFavorite(item);
          }}
          hitSlop={8}
        >
          <Ionicons
            name={favorited ? "heart" : "heart-outline"}
            size={22}
            color={favorited ? colors.primary : colors.mutedForeground}
          />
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
          Receptek
        </Text>
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: colors.muted,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons name="search-outline" size={18} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Receptek keresése..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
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
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              style={[
                styles.categoryChip,
                {
                  backgroundColor:
                    selectedCategory === cat ? colors.primary : colors.card,
                  borderColor:
                    selectedCategory === cat ? colors.primary : colors.border,
                },
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedCategory(cat);
              }}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  {
                    color:
                      selectedCategory === cat
                        ? "#FFFFFF"
                        : colors.mutedForeground,
                  },
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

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
      ) : (
        <FlatList
          data={recipes ?? []}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderRecipe}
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
                Nincs találat
              </Text>
              <Text
                style={[
                  styles.emptySubtitle,
                  { color: colors.mutedForeground },
                ]}
              >
                Próbálj más keresési feltételt
              </Text>
            </View>
          }
          scrollEnabled={!!(recipes && recipes.length > 0)}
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
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    fontWeight: "800",
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  categoriesRow: {
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  list: {
    padding: 16,
    gap: 12,
  },
  listCard: {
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
  listCardImage: {
    width: 90,
    height: 90,
  },
  listCardContent: {
    flex: 1,
    padding: 10,
    gap: 3,
  },
  listCardCategory: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  listCardTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    lineHeight: 18,
  },
  listCardDesc: {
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
