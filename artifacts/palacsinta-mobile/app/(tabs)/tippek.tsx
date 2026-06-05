import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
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

type Tip = {
  id: string;
  title: string;
  category: string;
  content: string;
  icon: string;
};

const TIPPEK: Tip[] = [
  {
    id: "1",
    title: "A tokeles teszta titka",
    category: "Alaptechnikak",
    icon: "droplet",
    content:
      "A palacsinta teszta elkeszitesenel fontos, hogy a hozzavalokat szobahomersekleten hasznaljuk. A lisztet fokozatosan adjuk a folyadekhoz, es alaposan keverjuk el, hogy ne maradjanak csomok. A tesztat legalabb 30 percig pihentessuk felhasznalasuk elott, ez segit a sikerhalo relaxalodni, ami rugalmasabb, egyenletesebb palacsintakat eredmenyez.",
  },
  {
    id: "2",
    title: "A megfelo zsir valasztasa",
    category: "Alaptechnikak",
    icon: "sun",
    content:
      "A sutes minosege nagymertekben fugg az alkalmazott zsirtol. Vaj hasznalata gazdag, arany szinu palacsintakat eredmenyez, de kovacsol szobahomersekleten. A semleges izek, mint napraforgo vagy repceolaj, jobb valasztasnak bizonyulnak a klasszikus palacsintakhoz. A legegyszerubb modszer az, ha az olajban mertett papirtorlovel kenred be az egesz serpenyot.",
  },
  {
    id: "3",
    title: "Serpenyovalasztas",
    category: "Eszkozok",
    icon: "circle",
    content:
      "A jo palacsinta serpenyonek lapos aljunak es alacsony peremu kell lennie, hogy konnyen lehessen forgatni. A legidealisabb 20-24 cm atmerojube. A tapadmentes feluletu serpenyok kivanoak, de az acel vagy ontveny serpenyok is tokeletesen mukodnek, amennyiben helyesen apoltak oket.",
  },
  {
    id: "4",
    title: "Egyszeru feltetek",
    category: "Feltetek",
    icon: "heart",
    content:
      "A klasszikus feltetek egyszerusege teszi iresztovove a palacsintakat. Citromle es cukor, baracklekvár es tejszinhab, nutella es banán – mind tokeletesen illenek az alap tesztahoz. Probaljanak ki friss gyumolcsokkel vagy helyi termekekkel is kombinalni.",
  },
  {
    id: "5",
    title: "Sos palacsinta",
    category: "Soszitas",
    icon: "layers",
    content:
      "A palacsinta nem csak desszertnek valo. Sajt es sonka, spanak es tojas, gombas raguo – mind tokeletes toltelekkent funkcional. A sos palacsintakhoz kevesebb cukrot adjanak a tesztahoz, esetleg kihagyhatjak. Egy lehelet szerecsendio is hozzaadhat a sos toltelekes palacsintakhoz.",
  },
  {
    id: "6",
    title: "A tokeletes fogas",
    category: "Alaptechnikak",
    icon: "refresh-cw",
    content:
      "A palacsinta forgatasa az egyik legfontosabb keszseg. Varjuk meg, amig az eles megszilardulnak es az also resz arany szinu lesz. Egy ruganyos spatulat hasznalja, vagy haladoknak a serbenyofor-gatoast is kiprobalhatok. Az elso palacsinta szinte mindig elromlik – ez termeszetes, es nem az on hibaja.",
  },
  {
    id: "7",
    title: "Teszta tarolasa",
    category: "Praktikus tippek",
    icon: "package",
    content:
      "A palacsinta tesztat legfeljebb 24 oraig taroljuk hutoszekrenyben. Hasznalat elott jol keverjuk fel, mert a liszt leullepedhet. Ha a teszta tul suruva valt, adjunk hozza egy keveset tejbol vagy vizbol. Ez idealis, ha az este elore szeretnenk elkesziteni.",
  },
  {
    id: "8",
    title: "Glutenmentes valtozat",
    category: "Dietak",
    icon: "award",
    content:
      "Glutenmentes palacsintakhoz hasznalja a rizslisztet, hajdinaliztet vagy mandulaliztet. Ezek kicsit mas texturat es izt adnak, de ugyanolyan finomak lehetnek. A glutenmentes tesztak altalaban jobban mukodnek, ha egy keveset pihentetjuk elott, mivel a glutenmentes lisztek nehezebben szivjak fel a folyadekot.",
  },
];

const CATEGORIES = ["Mind", ...Array.from(new Set(TIPPEK.map((t) => t.category)))];

export default function TippekScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState("Mind");
  const [expanded, setExpanded] = useState<string | null>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const filtered =
    activeCategory === "Mind"
      ? TIPPEK
      : TIPPEK.filter((t) => t.category === activeCategory);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: bottomPadding + 100 }}
        ListHeaderComponent={
          <View>
            <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
              <Text style={[styles.headerTitle, { color: colors.foreground }]}>
                Tippek
              </Text>
              <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
                Profi tanácsok a tokéletes palacsintahoz
              </Text>
            </View>

            <FlatList
              horizontal
              data={CATEGORIES}
              keyExtractor={(item) => item}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => setActiveCategory(item)}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor:
                        activeCategory === item ? colors.primary : colors.muted,
                      borderColor:
                        activeCategory === item ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      {
                        color:
                          activeCategory === item
                            ? "#fff"
                            : colors.mutedForeground,
                      },
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              )}
            />
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setExpanded(expanded === item.id ? null : item.id)}
            style={[
              styles.tipCard,
              {
                backgroundColor: colors.card,
                borderColor: expanded === item.id ? colors.primary : colors.border,
                marginHorizontal: 20,
                marginBottom: 12,
              },
            ]}
          >
            <View style={styles.tipHeader}>
              <View
                style={[
                  styles.tipIconWrapper,
                  { backgroundColor: colors.primary + "18" },
                ]}
              >
                <Feather
                  name={item.icon as any}
                  size={18}
                  color={colors.primary}
                />
              </View>
              <View style={styles.tipHeaderText}>
                <Text style={[styles.tipTitle, { color: colors.foreground }]}>
                  {item.title}
                </Text>
                <Text style={[styles.tipCategory, { color: colors.mutedForeground }]}>
                  {item.category}
                </Text>
              </View>
              <Feather
                name={expanded === item.id ? "chevron-up" : "chevron-down"}
                size={18}
                color={colors.mutedForeground}
              />
            </View>

            {expanded === item.id && (
              <Text style={[styles.tipContent, { color: colors.mutedForeground }]}>
                {item.content}
              </Text>
            )}
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  headerTitle: { fontSize: 32, fontWeight: "800" as const },
  headerSub: { fontSize: 14, marginTop: 4, lineHeight: 20 },
  categoryList: { paddingHorizontal: 20, paddingBottom: 16, gap: 8 },
  categoryChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  categoryChipText: { fontSize: 13, fontWeight: "600" as const },
  tipCard: { borderRadius: 16, borderWidth: 1, padding: 16 },
  tipHeader: { flexDirection: "row" as const, alignItems: "center" as const, gap: 12 },
  tipIconWrapper: { width: 40, height: 40, borderRadius: 12, alignItems: "center" as const, justifyContent: "center" as const },
  tipHeaderText: { flex: 1 },
  tipTitle: { fontSize: 15, fontWeight: "700" as const, lineHeight: 20 },
  tipCategory: { fontSize: 12, marginTop: 2 },
  tipContent: { fontSize: 14, lineHeight: 22, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: "rgba(0,0,0,0.08)" },
});
