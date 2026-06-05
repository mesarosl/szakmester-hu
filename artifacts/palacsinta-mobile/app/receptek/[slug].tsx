import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

type RecipeDetail = {
  id: number;
  title: string;
  slug: string;
  description: string;
  category: string;
  difficulty: string;
  time: string;
  servings: number;
  image: string | null;
  ingredients: string[];
  steps: string[];
  keywords: string[];
};

export default function RecipeDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const { data: recipe, isLoading, isError } = useQuery<RecipeDetail>({
    queryKey: ["recipe", slug],
    queryFn: async () => {
      const res = await fetch(
        `https://${process.env.EXPO_PUBLIC_DOMAIN}/palacsinta-api/recipes/${slug}`
      );
      if (!res.ok) throw new Error("Nem sikerult betolteni a receptet");
      return res.json();
    },
    enabled: !!slug,
  });

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background, paddingTop: topPadding }]}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
          Recept betoltese...
        </Text>
      </View>
    );
  }

  if (isError || !recipe) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background, paddingTop: topPadding }]}>
        <Feather name="alert-circle" size={40} color={colors.mutedForeground} />
        <Text style={[styles.errorText, { color: colors.foreground }]}>
          A recept nem talalhato
        </Text>
        <Pressable
          onPress={handleBack}
          style={[styles.backBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.backBtnText}>Vissza</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPadding + 32 }}
      >
        <View style={styles.imageWrapper}>
          {recipe.image ? (
            <Image
              source={{
                uri: `https://${process.env.EXPO_PUBLIC_DOMAIN}${recipe.image}`,
              }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : (
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              style={styles.heroImage}
            />
          )}
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.6)"]}
            style={StyleSheet.absoluteFill}
          />
          <Pressable
            onPress={handleBack}
            style={[styles.backButton, { top: topPadding + 12, backgroundColor: "rgba(0,0,0,0.35)" }]}
            testID="back-button"
          >
            <Feather name="arrow-left" size={22} color="#fff" />
          </Pressable>
        </View>

        <View style={styles.content}>
          <View style={[styles.categoryBadge, { backgroundColor: colors.primary + "20" }]}>
            <Text style={[styles.categoryText, { color: colors.primary }]}>
              {recipe.category}
            </Text>
          </View>

          <Text style={[styles.title, { color: colors.foreground }]}>
            {recipe.title}
          </Text>

          <Text style={[styles.description, { color: colors.mutedForeground }]}>
            {recipe.description}
          </Text>

          <View style={[styles.metaRow, { borderColor: colors.border }]}>
            <View style={styles.metaItem}>
              <Feather name="clock" size={18} color={colors.primary} />
              <Text style={[styles.metaValue, { color: colors.foreground }]}>
                {recipe.time}
              </Text>
              <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>
                Idotartam
              </Text>
            </View>
            <View style={[styles.metaDivider, { backgroundColor: colors.border }]} />
            <View style={styles.metaItem}>
              <Feather name="users" size={18} color={colors.primary} />
              <Text style={[styles.metaValue, { color: colors.foreground }]}>
                {recipe.servings} adag
              </Text>
              <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>
                Porciok
              </Text>
            </View>
            <View style={[styles.metaDivider, { backgroundColor: colors.border }]} />
            <View style={styles.metaItem}>
              <Feather name="bar-chart-2" size={18} color={colors.primary} />
              <Text style={[styles.metaValue, { color: colors.foreground }]}>
                {recipe.difficulty}
              </Text>
              <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>
                Nehezseg
              </Text>
            </View>
          </View>

          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Hozzavalok
          </Text>
          {recipe.ingredients.map((ingredient, idx) => (
            <View
              key={idx}
              style={[styles.ingredientRow, { borderBottomColor: colors.border }]}
            >
              <View style={[styles.bullet, { backgroundColor: colors.primary }]} />
              <Text style={[styles.ingredientText, { color: colors.foreground }]}>
                {ingredient}
              </Text>
            </View>
          ))}

          <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 24 }]}>
            Elkeszites
          </Text>
          {recipe.steps.map((step, idx) => (
            <View key={idx} style={styles.stepRow}>
              <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                <Text style={styles.stepNumberText}>{idx + 1}</Text>
              </View>
              <Text style={[styles.stepText, { color: colors.foreground }]}>
                {step}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: "center" as const, justifyContent: "center" as const, gap: 12, padding: 24 },
  loadingText: { fontSize: 15 },
  errorText: { fontSize: 18, fontWeight: "700" as const, textAlign: "center" as const },
  backBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, marginTop: 8 },
  backBtnText: { color: "#fff", fontWeight: "600" as const, fontSize: 15 },
  imageWrapper: { position: "relative" as const, height: 300 },
  heroImage: { width: "100%", height: 300 },
  backButton: { position: "absolute" as const, left: 16, width: 40, height: 40, borderRadius: 20, alignItems: "center" as const, justifyContent: "center" as const },
  content: { padding: 24, gap: 12 },
  categoryBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, alignSelf: "flex-start" as const },
  categoryText: { fontSize: 11, fontWeight: "700" as const, textTransform: "uppercase" as const, letterSpacing: 0.8 },
  title: { fontSize: 28, fontWeight: "800" as const, lineHeight: 34 },
  description: { fontSize: 15, lineHeight: 22 },
  metaRow: { flexDirection: "row" as const, justifyContent: "space-between" as const, alignItems: "center" as const, borderWidth: 1, borderRadius: 16, padding: 18, marginTop: 8 },
  metaItem: { flex: 1, alignItems: "center" as const, gap: 4 },
  metaValue: { fontSize: 15, fontWeight: "700" as const },
  metaLabel: { fontSize: 11 },
  metaDivider: { width: 1, height: 40 },
  sectionTitle: { fontSize: 20, fontWeight: "700" as const, marginTop: 16 },
  ingredientRow: { flexDirection: "row" as const, alignItems: "center" as const, gap: 12, paddingVertical: 10, borderBottomWidth: 1 },
  bullet: { width: 8, height: 8, borderRadius: 4 },
  ingredientText: { fontSize: 15, flex: 1 },
  stepRow: { flexDirection: "row" as const, gap: 14, marginBottom: 16 },
  stepNumber: { width: 30, height: 30, borderRadius: 15, alignItems: "center" as const, justifyContent: "center" as const, flexShrink: 0, marginTop: 2 },
  stepNumberText: { color: "#fff", fontWeight: "700" as const, fontSize: 14 },
  stepText: { flex: 1, fontSize: 15, lineHeight: 22 },
});
