import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

type Recipe = {
  id: number;
  title: string;
  slug: string;
  description: string;
  category: string;
  difficulty: string;
  time: string;
  image: string | null;
};

function useRecipes() {
  return useQuery<Recipe[]>({
    queryKey: ["recipes"],
    queryFn: async () => {
      const res = await fetch(
        `https://${process.env.EXPO_PUBLIC_DOMAIN}/palacsinta-api/recipes`
      );
      if (!res.ok) throw new Error("Nem sikerult betolteni");
      return res.json();
    },
  });
}

function RecipeRow({ recipe }: { recipe: Recipe }) {
  const colors = useColors();
  const router = useRouter();

  return (
    <Pressable
      testID={`recipe-row-${recipe.slug}`}
      onPress={() => router.push(`/receptek/${recipe.slug}`)}
      style={({ pressed }) => [
        styles.recipeRow,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      {recipe.image ? (
        <Image
          source={{
            uri: `https://${process.env.EXPO_PUBLIC_DOMAIN}${recipe.image}`,
          }}
          style={styles.rowImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.rowImagePlaceholder, { backgroundColor: colors.muted }]}>
          <Feather name="image" size={20} color={colors.mutedForeground} />
        </View>
      )}
      <View style={styles.rowContent}>
        <Text style={[styles.rowTitle, { color: colors.foreground }]} numberOfLines={2}>
          {recipe.title}
        </Text>
        <View style={styles.rowMeta}>
          <View style={[styles.diffBadge, { backgroundColor: colors.primary + "18" }]}>
            <Text style={[styles.diffText, { color: colors.primary }]}>
              {recipe.difficulty}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Feather name="clock" size={11} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {recipe.time}
            </Text>
          </View>
        </View>
      </View>
      <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
    </Pressable>
  );
}

type Section = { title: string; data: Recipe[] };

export default function ReceptekScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { data: recipes, isLoading, isError, refetch, isFetching } = useRecipes();
  const [search, setSearch] = useState("");

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const sections = useMemo<Section[]>(() => {
    if (!recipes) return [];
    const filtered = search.trim()
      ? recipes.filter((r) =>
          r.title.toLowerCase().includes(search.toLowerCase()) ||
          r.category.toLowerCase().includes(search.toLowerCase())
        )
      : recipes;

    const grouped: Record<string, Recipe[]> = {};
    for (const r of filtered) {
      if (!grouped[r.category]) grouped[r.category] = [];
      grouped[r.category].push(r);
    }
    return Object.entries(grouped).map(([title, data]) => ({ title, data }));
  }, [recipes, search]);

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background, paddingTop: topPadding }]}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
          Receptek betoltese...
        </Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background, paddingTop: topPadding }]}>
        <Feather name="alert-circle" size={40} color={colors.mutedForeground} />
        <Text style={[styles.errorTitle, { color: colors.foreground }]}>
          Hiba tortent
        </Text>
        <Text style={[styles.errorSub, { color: colors.mutedForeground }]}>
          Nem sikerult betolteni a recepteket
        </Text>
        <Pressable
          onPress={() => refetch()}
          style={[styles.retryBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.retryText}>Ujraprobalkozas</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPadding + 16, backgroundColor: colors.background }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Receptek
        </Text>
        <View style={[styles.searchBar, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Receptek keresese..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
            testID="recipe-search"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.slug}
        contentContainerStyle={{ paddingBottom: bottomPadding + 100 }}
        stickySectionHeadersEnabled={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
        renderSectionHeader={({ section: { title } }) => (
          <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {title}
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.rowWrapper}>
            <RecipeRow recipe={item} />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="search" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              Nem talalhato recept
            </Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              Probaljon mas kulcsszot
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: "center" as const, justifyContent: "center" as const, gap: 12, padding: 24 },
  loadingText: { fontSize: 15 },
  errorTitle: { fontSize: 20, fontWeight: "700" as const },
  errorSub: { fontSize: 14, textAlign: "center" as const },
  retryBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  retryText: { color: "#fff", fontWeight: "600" as const, fontSize: 15 },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  headerTitle: { fontSize: 32, fontWeight: "800" as const, marginBottom: 14 },
  searchBar: { flexDirection: "row" as const, alignItems: "center" as const, gap: 10, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 14, borderWidth: 1 },
  searchInput: { flex: 1, fontSize: 15 },
  sectionHeader: { paddingHorizontal: 20, paddingVertical: 10 },
  sectionTitle: { fontSize: 18, fontWeight: "700" as const },
  rowWrapper: { paddingHorizontal: 20, marginBottom: 10 },
  recipeRow: { flexDirection: "row" as const, alignItems: "center" as const, borderRadius: 14, borderWidth: 1, overflow: "hidden" as const, gap: 14, paddingRight: 14 },
  rowImage: { width: 80, height: 80 },
  rowImagePlaceholder: { width: 80, height: 80, alignItems: "center" as const, justifyContent: "center" as const },
  rowContent: { flex: 1, paddingVertical: 12, gap: 6 },
  rowTitle: { fontSize: 15, fontWeight: "600" as const, lineHeight: 20 },
  rowMeta: { flexDirection: "row" as const, alignItems: "center" as const, gap: 10 },
  diffBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  diffText: { fontSize: 11, fontWeight: "600" as const },
  metaItem: { flexDirection: "row" as const, alignItems: "center" as const, gap: 3 },
  metaText: { fontSize: 12 },
  emptyState: { alignItems: "center" as const, paddingTop: 60, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: "700" as const },
  emptySub: { fontSize: 14 },
});
