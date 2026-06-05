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
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useFavorites } from "@/hooks/useFavorites";

const CATEGORIES = ["Mind", "Tejszínes", "Gyümölcsös", "Vegán", "Szorbé", "Krém"];

function RecipeCard({ recipe }: { recipe: Recipe }) {
  const colors = useColors();
  const router = useRouter();
  const { isFavorite, toggleFavorite } = useFavorites();
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  const imageUrl =
    recipe.image && domain ? `https://${domain}${recipe.image}` : null;
  const favorited = isFavorite(recipe.slug);

  return (
    <Pressable
      style={[styles.recipeCard, { backgroundColor: colors.card }]}
      onPress={() => {
        Haptics.selectionAsync();
        router.push(`/recipe/${recipe.slug}`);
      }}
    >
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.recipeCardImage}
          contentFit="cover"
        />
      ) : (
        <LinearGradient
          colors={["#EB4770", "#F5A83D"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.recipeCardImage}
        >
          <Ionicons
            name="ice-cream"
            size={36}
            color="rgba(255,255,255,0.6)"
            style={{ alignSelf: "center", marginTop: 28 }}
          />
        </LinearGradient>
      )}
      <Pressable
        style={styles.heartOverlay}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          toggleFavorite(recipe);
        }}
        hitSlop={6}
      >
        <Ionicons
          name={favorited ? "heart" : "heart-outline"}
          size={18}
          color={favorited ? colors.primary : "rgba(255,255,255,0.9)"}
        />
      </Pressable>
      <View style={styles.recipeCardContent}>
        <Text
          style={[styles.recipeCardCategory, { color: colors.primary }]}
          numberOfLines={1}
        >
          {recipe.category}
        </Text>
        <Text
          style={[styles.recipeCardTitle, { color: colors.foreground }]}
          numberOfLines={2}
        >
          {recipe.title}
        </Text>
        <View style={styles.recipeCardMeta}>
          <Ionicons
            name="time-outline"
            size={11}
            color={colors.mutedForeground}
          />
          <Text
            style={[styles.recipeCardMetaText, { color: colors.mutedForeground }]}
          >
            {recipe.time}
          </Text>
          <Text
            style={[
              styles.recipeCardMetaText,
              { color: colors.mutedForeground, marginLeft: 6 },
            ]}
          >
            · {recipe.difficulty}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState("Mind");
  const [refreshing, setRefreshing] = useState(false);

  const queryParams =
    selectedCategory !== "Mind" ? { category: selectedCategory } : undefined;
  const { data: recipes, isLoading, refetch } = useListRecipes(queryParams);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Hero */}
        <LinearGradient
          colors={["#EB4770", "#F0852A"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: topInset + 20 }]}
        >
          <Text style={styles.heroEyebrow}>🍦 fagyi.com</Text>
          <Text style={styles.heroTitle}>Fagylalt{"\n"}Receptek</Text>
          <Text style={styles.heroSubtitle}>
            Fedezd fel a legjobb fagylalt recepteket
          </Text>
          <Pressable
            style={styles.heroBtn}
            onPress={() => {
              Haptics.selectionAsync();
              router.push("/recipes");
            }}
          >
            <Text style={styles.heroBtnText}>Összes recept →</Text>
          </Pressable>
        </LinearGradient>

        {/* Category filter */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Kategóriák
          </Text>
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

        {/* Recipes */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {selectedCategory === "Mind"
              ? "Kiemelt receptek"
              : selectedCategory}
          </Text>
          <Pressable onPress={() => router.push("/recipes")}>
            <Text style={[styles.seeAllText, { color: colors.primary }]}>
              Összes →
            </Text>
          </Pressable>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : recipes && recipes.length > 0 ? (
          <FlatList
            data={recipes.slice(0, 12)}
            keyExtractor={(item) => String(item.id)}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => <RecipeCard recipe={item} />}
            scrollEnabled={!!(recipes && recipes.length > 1)}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="ice-cream-outline"
              size={48}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Nincs recept ebben a kategóriában
            </Text>
          </View>
        )}

        <View style={{ height: bottomInset + 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: {
    paddingHorizontal: 24,
    paddingBottom: 36,
  },
  heroEyebrow: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginBottom: 10,
  },
  heroTitle: {
    fontSize: 44,
    fontFamily: "Inter_700Bold",
    fontWeight: "800",
    color: "#FFFFFF",
    lineHeight: 48,
    marginBottom: 10,
  },
  heroSubtitle: {
    fontSize: 15,
    color: "rgba(255,255,255,0.85)",
    marginBottom: 20,
  },
  heroBtn: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  heroBtnText: {
    color: "#FFFFFF",
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
  },
  seeAllText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  categoriesRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  horizontalList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  recipeCard: {
    width: 180,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  heartOverlay: {
    position: "absolute",
    top: 8,
    right: 8,
    zIndex: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(0,0,0,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  recipeCardImage: {
    width: "100%",
    height: 120,
  },
  recipeCardContent: {
    padding: 12,
  },
  recipeCardCategory: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  recipeCardTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    lineHeight: 18,
    marginBottom: 8,
  },
  recipeCardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  recipeCardMetaText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  loadingContainer: {
    height: 200,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyContainer: {
    height: 200,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
