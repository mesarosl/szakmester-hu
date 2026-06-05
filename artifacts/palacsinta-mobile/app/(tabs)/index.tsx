import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  Pressable,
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
      if (!res.ok) throw new Error("Nem sikerult betolteni a recepteket");
      return res.json();
    },
  });
}

function RecipeCard({ recipe }: { recipe: Recipe }) {
  const colors = useColors();
  const router = useRouter();

  return (
    <Pressable
      testID={`recipe-card-${recipe.slug}`}
      onPress={() => router.push(`/receptek/${recipe.slug}`)}
      style={({ pressed }) => [
        styles.recipeCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.92 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      {recipe.image ? (
        <Image
          source={{
            uri: `https://${process.env.EXPO_PUBLIC_DOMAIN}${recipe.image}`,
          }}
          style={styles.recipeImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.recipeImagePlaceholder, { backgroundColor: colors.muted }]}>
          <Feather name="image" size={32} color={colors.mutedForeground} />
        </View>
      )}
      <View style={styles.recipeCardContent}>
        <View style={[styles.categoryBadge, { backgroundColor: colors.primary + "20" }]}>
          <Text style={[styles.categoryText, { color: colors.primary }]}>
            {recipe.category}
          </Text>
        </View>
        <Text style={[styles.recipeTitle, { color: colors.foreground }]} numberOfLines={2}>
          {recipe.title}
        </Text>
        <Text style={[styles.recipeDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
          {recipe.description}
        </Text>
        <View style={styles.recipeMeta}>
          <View style={styles.metaItem}>
            <Feather name="clock" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {recipe.time}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Feather name="bar-chart-2" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {recipe.difficulty}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: recipes, isLoading, isError, refetch } = useRecipes();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const handleSubscribe = async () => {
    if (!email.trim()) return;
    setSubscribing(true);
    try {
      const res = await fetch(
        `https://${process.env.EXPO_PUBLIC_DOMAIN}/palacsinta-api/newsletter`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        }
      );
      if (res.ok) {
        setSubscribed(true);
        setEmail("");
      }
    } catch {
      // network error — leave form active so user can retry
    } finally {
      setSubscribing(false);
    }
  };

  const featuredRecipes = recipes?.slice(0, 6) ?? [];

  return (
    <FlatList
      data={featuredRecipes}
      keyExtractor={(item) => item.slug}
      contentContainerStyle={{ paddingBottom: bottomPadding + 100 }}
      scrollEnabled={!!featuredRecipes.length}
      ListHeaderComponent={
        <>
          <LinearGradient
            colors={[colors.primary, colors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.hero, { paddingTop: topPadding + 24 }]}
          >
            <Text style={styles.heroLabel}>Receptek & Tippek</Text>
            <Text style={styles.heroTitle}>Palacsinta.com</Text>
            <Text style={styles.heroSub}>
              A legfinomabb palacsintareceptek egy helyen
            </Text>
            <Pressable
              onPress={() => router.push("/receptek")}
              style={({ pressed }) => [
                styles.heroBtn,
                { opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={styles.heroBtnText}>Receptek bongeszese</Text>
              <Feather name="arrow-right" size={16} color={colors.primary} />
            </Pressable>
          </LinearGradient>

          <View style={[styles.section, { paddingTop: 28 }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Kiemelt Receptek
            </Text>
            {isLoading && (
              <View style={styles.centered}>
                <ActivityIndicator color={colors.primary} size="large" />
              </View>
            )}
            {isError && (
              <View style={styles.centered}>
                <Feather name="alert-circle" size={32} color={colors.mutedForeground} />
                <Text style={[styles.errorText, { color: colors.mutedForeground }]}>
                  Nem sikerult betolteni
                </Text>
                <Pressable onPress={() => refetch()} style={[styles.retryBtn, { borderColor: colors.border }]}>
                  <Text style={[styles.retryText, { color: colors.primary }]}>Ujraprobalkozas</Text>
                </Pressable>
              </View>
            )}
          </View>
        </>
      }
      renderItem={({ item }) => (
        <View style={styles.cardWrapper}>
          <RecipeCard recipe={item} />
        </View>
      )}
      ListFooterComponent={
        !isLoading && !isError ? (
          <View style={[styles.newsletterSection, { backgroundColor: colors.muted }]}>
            <Feather name="mail" size={28} color={colors.primary} />
            <Text style={[styles.newsletterTitle, { color: colors.foreground }]}>
              Iratkozzon fel hirleveleinkre
            </Text>
            <Text style={[styles.newsletterSub, { color: colors.mutedForeground }]}>
              Legyen az elso, aki ertesul az uj receptekrol
            </Text>
            {subscribed ? (
              <View style={[styles.subscribedBadge, { backgroundColor: colors.primary + "20" }]}>
                <Feather name="check-circle" size={16} color={colors.primary} />
                <Text style={[styles.subscribedText, { color: colors.primary }]}>
                  Sikeresen feliratkozott
                </Text>
              </View>
            ) : (
              <View style={styles.newsletterRow}>
                <TextInput
                  style={[
                    styles.newsletterInput,
                    { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
                  ]}
                  placeholder="E-mail cime"
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                  testID="newsletter-email"
                />
                <Pressable
                  onPress={handleSubscribe}
                  disabled={subscribing}
                  style={({ pressed }) => [
                    styles.newsletterBtn,
                    { backgroundColor: colors.primary, opacity: pressed || subscribing ? 0.8 : 1 },
                  ]}
                  testID="newsletter-subscribe"
                >
                  {subscribing ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Feather name="send" size={18} color="#fff" />
                  )}
                </Pressable>
              </View>
            )}
          </View>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 24, paddingBottom: 36 },
  heroLabel: { fontSize: 12, fontWeight: "600" as const, color: "rgba(255,255,255,0.8)", letterSpacing: 1.5, textTransform: "uppercase" as const, marginBottom: 8 },
  heroTitle: { fontSize: 42, fontWeight: "800" as const, color: "#fff", lineHeight: 48, marginBottom: 10 },
  heroSub: { fontSize: 16, color: "rgba(255,255,255,0.85)", lineHeight: 24, marginBottom: 24 },
  heroBtn: { flexDirection: "row" as const, alignItems: "center" as const, gap: 8, backgroundColor: "#fff", paddingHorizontal: 20, paddingVertical: 12, borderRadius: 50, alignSelf: "flex-start" as const },
  heroBtnText: { fontSize: 15, fontWeight: "600" as const, color: "#E8631A" },
  section: { paddingHorizontal: 20 },
  sectionTitle: { fontSize: 22, fontWeight: "700" as const, marginBottom: 16 },
  centered: { alignItems: "center" as const, justifyContent: "center" as const, paddingVertical: 40, gap: 12 },
  errorText: { fontSize: 15 },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, borderWidth: 1 },
  retryText: { fontSize: 14, fontWeight: "600" as const },
  cardWrapper: { paddingHorizontal: 20, marginBottom: 16 },
  recipeCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden" as const },
  recipeImage: { width: "100%", height: 180 },
  recipeImagePlaceholder: { width: "100%", height: 180, alignItems: "center" as const, justifyContent: "center" as const },
  recipeCardContent: { padding: 16, gap: 6 },
  categoryBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: "flex-start" as const },
  categoryText: { fontSize: 11, fontWeight: "600" as const, textTransform: "uppercase" as const, letterSpacing: 0.5 },
  recipeTitle: { fontSize: 18, fontWeight: "700" as const, lineHeight: 24 },
  recipeDesc: { fontSize: 14, lineHeight: 20 },
  recipeMeta: { flexDirection: "row" as const, gap: 16, marginTop: 4 },
  metaItem: { flexDirection: "row" as const, alignItems: "center" as const, gap: 4 },
  metaText: { fontSize: 12 },
  newsletterSection: { margin: 20, borderRadius: 20, padding: 24, alignItems: "center" as const, gap: 12 },
  newsletterTitle: { fontSize: 20, fontWeight: "700" as const, textAlign: "center" as const },
  newsletterSub: { fontSize: 14, textAlign: "center" as const, lineHeight: 20 },
  newsletterRow: { flexDirection: "row" as const, gap: 8, width: "100%" },
  newsletterInput: { flex: 1, height: 48, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, fontSize: 15 },
  newsletterBtn: { width: 48, height: 48, borderRadius: 12, alignItems: "center" as const, justifyContent: "center" as const },
  subscribedBadge: { flexDirection: "row" as const, alignItems: "center" as const, gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  subscribedText: { fontSize: 14, fontWeight: "600" as const },
});
