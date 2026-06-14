import { Ionicons } from "@expo/vector-icons";
import { useGetRecipe, useRateRecipe } from "@workspace/api-client-react";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useFavorites } from "@/hooks/useFavorites";

function StarRatingDisplay({ rating, count }: { rating: number; count: number }) {
  const colors = useColors();
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <View style={ratingStyles.displayRow}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={i <= full ? "star" : i === full + 1 && half ? "star-half" : "star-outline"}
          size={18}
          color="#F5A83D"
        />
      ))}
      <Text style={[ratingStyles.displayText, { color: colors.mutedForeground }]}>
        {count > 0 ? `${rating.toFixed(1)} (${count} értékelés)` : "Még nincs értékelés"}
      </Text>
    </View>
  );
}

function StarRatingInput({
  slug,
  onSuccess,
}: {
  slug: string;
  onSuccess: (averageRating: number, ratingCount: number) => void;
}) {
  const colors = useColors();
  const [hovered, setHovered] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const { mutate, isPending } = useRateRecipe();

  const handlePress = (stars: number) => {
    if (submitted || isPending) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    mutate(
      { slug, data: { stars } },
      {
        onSuccess: (data) => {
          setSubmitted(true);
          onSuccess(data.averageRating, data.ratingCount);
        },
      }
    );
  };

  if (submitted) {
    return (
      <View style={ratingStyles.submitRow}>
        <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
        <Text style={[ratingStyles.submitText, { color: colors.primary }]}>
          Köszönjük az értékelést!
        </Text>
      </View>
    );
  }

  return (
    <View>
      <Text style={[ratingStyles.promptText, { color: colors.mutedForeground }]}>
        Értékeld te is:
      </Text>
      <View style={ratingStyles.inputRow}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Pressable
            key={i}
            onPress={() => handlePress(i)}
            onPressIn={() => setHovered(i)}
            onPressOut={() => setHovered(0)}
            disabled={isPending}
            hitSlop={4}
          >
            <Ionicons
              name={i <= (hovered || 0) ? "star" : "star-outline"}
              size={28}
              color={i <= (hovered || 0) ? "#F5A83D" : colors.border}
            />
          </Pressable>
        ))}
        {isPending && (
          <ActivityIndicator size="small" color={colors.primary} style={{ marginLeft: 8 }} />
        )}
      </View>
    </View>
  );
}

const ratingStyles = StyleSheet.create({
  displayRow: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 8 },
  displayText: { fontSize: 13, fontFamily: "Inter_400Regular", marginLeft: 4 },
  promptText: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 8 },
  inputRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  submitRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  submitText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});

export default function RecipeDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { data: recipe, isLoading, isError, refetch } = useGetRecipe(slug ?? "");
  const { isFavorite, toggleFavorite } = useFavorites();

  const [localRating, setLocalRating] = useState<{ avg: number; count: number } | null>(null);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  const imageUrl =
    recipe?.image && domain ? `https://${domain}${recipe.image}` : null;

  const averageRating = localRating?.avg ?? recipe?.averageRating ?? 0;
  const ratingCount = localRating?.count ?? recipe?.ratingCount ?? 0;

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isError || !recipe) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={colors.destructive}
        />
        <Text style={[styles.errorText, { color: colors.foreground }]}>
          Recept nem található
        </Text>
        <Pressable
          style={[styles.actionBtn, { backgroundColor: colors.primary }]}
          onPress={() => refetch()}
        >
          <Text style={styles.actionBtnText}>Újrapróbálás</Text>
        </Pressable>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.linkText, { color: colors.primary }]}>
            Vissza
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Floating back button */}
      <Pressable
        style={[styles.backBtn, { top: topInset + 8 }]}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
      </Pressable>

      {/* Floating favorite button */}
      {recipe && (
        <Pressable
          style={[styles.favoriteBtn, { top: topInset + 8 }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            toggleFavorite(recipe);
          }}
        >
          <Ionicons
            name={isFavorite(recipe.slug) ? "heart" : "heart-outline"}
            size={20}
            color={isFavorite(recipe.slug) ? "#EB4770" : "#FFFFFF"}
          />
        </Pressable>
      )}

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero image / gradient */}
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.hero}
            contentFit="cover"
          />
        ) : (
          <LinearGradient
            colors={["#EB4770", "#F0852A"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.hero}
          >
            <Ionicons
              name="ice-cream"
              size={90}
              color="rgba(255,255,255,0.4)"
              style={styles.heroIcon}
            />
          </LinearGradient>
        )}

        <View style={styles.content}>
          {/* Category badge */}
          <View style={styles.badgesRow}>
            <View
              style={[
                styles.badge,
                { backgroundColor: colors.primary + "18" },
              ]}
            >
              <Text style={[styles.badgeText, { color: colors.primary }]}>
                {recipe.category}
              </Text>
            </View>
          </View>

          <Text style={[styles.title, { color: colors.foreground }]}>
            {recipe.title}
          </Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>
            {recipe.description}
          </Text>

          {/* Rating section */}
          <View style={[styles.ratingSection, { borderColor: colors.border }]}>
            <StarRatingDisplay rating={averageRating} count={ratingCount} />
            <StarRatingInput
              slug={recipe.slug}
              onSuccess={(avg, count) => setLocalRating({ avg, count })}
            />
          </View>

          {/* Meta grid */}
          <View
            style={[styles.metaGrid, { borderColor: colors.border }]}
          >
            <MetaItem
              icon="time-outline"
              label="Idő"
              value={recipe.time}
              colors={colors}
            />
            <View
              style={[styles.metaDivider, { backgroundColor: colors.border }]}
            />
            <MetaItem
              icon="people-outline"
              label="Adag"
              value={String(recipe.servings)}
              colors={colors}
            />
            <View
              style={[styles.metaDivider, { backgroundColor: colors.border }]}
            />
            <MetaItem
              icon="bar-chart-outline"
              label="Nehézség"
              value={recipe.difficulty}
              colors={colors}
            />
          </View>

          {/* Ingredients */}
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Hozzávalók
          </Text>
          {recipe.ingredients.map((ing, i) => (
            <View key={i} style={styles.ingredientRow}>
              <View
                style={[
                  styles.ingredientDot,
                  { backgroundColor: colors.primary },
                ]}
              />
              <Text
                style={[
                  styles.ingredientText,
                  { color: colors.foreground },
                ]}
              >
                {ing}
              </Text>
            </View>
          ))}

          {/* Steps */}
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.foreground, marginTop: 24 },
            ]}
          >
            Elkészítés
          </Text>
          {recipe.steps.map((step, i) => (
            <View
              key={i}
              style={[styles.stepRow, { borderBottomColor: colors.border }]}
            >
              <View
                style={[
                  styles.stepNumber,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Text style={styles.stepNumberText}>{i + 1}</Text>
              </View>
              <Text
                style={[styles.stepText, { color: colors.foreground }]}
              >
                {step}
              </Text>
            </View>
          ))}

          <View style={{ height: bottomInset + 80 }} />
        </View>
      </ScrollView>
    </View>
  );
}

function MetaItem({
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
    <View style={styles.metaItem}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <Text style={[styles.metaValue, { color: colors.foreground }]}>
        {value}
      </Text>
    </View>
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
  backBtn: {
    position: "absolute",
    left: 16,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  favoriteBtn: {
    position: "absolute",
    right: 16,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  hero: {
    width: "100%",
    height: 280,
    alignItems: "center",
    justifyContent: "center",
  },
  heroIcon: {
    marginTop: 0,
  },
  content: {
    padding: 20,
  },
  badgesRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    fontWeight: "800",
    lineHeight: 34,
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
    marginBottom: 16,
  },
  ratingSection: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
    gap: 4,
  },
  metaGrid: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 28,
  },
  metaItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    gap: 4,
  },
  metaDivider: {
    width: 1,
  },
  metaLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metaValue: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    marginBottom: 14,
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingVertical: 6,
  },
  ingredientDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
    flexShrink: 0,
  },
  ingredientText: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  stepRow: {
    flexDirection: "row",
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    alignItems: "flex-start",
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  stepNumberText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
    paddingTop: 3,
  },
  errorText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  actionBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 12,
  },
  actionBtnText: {
    color: "#FFFFFF",
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  linkText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
});
