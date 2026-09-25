import { useState, useEffect } from "react";
import { useSeo } from "@/hooks/useSeo";
import { Search, Clock, ChevronRight, BookOpen, TrendingUp, X, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { AdBanner } from "@/components/home/AdBanner";
import { FloatingAd } from "@/components/home/FloatingAd";
import { Link } from "wouter";
import { ShareButtons } from "@/components/shared/ShareButtons";

const CATEGORIES = [
  { label: "Elektroinstallation", emoji: "⚡" },
  { label: "Sanitär", emoji: "🚿" },
  { label: "Maler & Anstreicher", emoji: "🖌️" },
  { label: "Maurerarbeiten", emoji: "🧱" },
  { label: "Zimmerei & Dachdeckerei", emoji: "🏠" },
  { label: "Gasinstallation", emoji: "🔥" },
  { label: "Klima & Kühlung", emoji: "❄️" },
  { label: "Solaranlage", emoji: "☀️" },
  { label: "Fliesenleger", emoji: "🪟" },
  { label: "Tischler", emoji: "🪑" },
  { label: "Schlosser", emoji: "🔒" },
  { label: "Trockenbau", emoji: "🏗️" },
  { label: "Verputzen & Spachteln", emoji: "🧱" },
  { label: "Pool & Schwimmbad", emoji: "🏊" },
  { label: "Polsterer", emoji: "🛋️" },
  { label: "Kfz-Reparatur", emoji: "🚗" },
  { label: "Gartenarbeit", emoji: "🌿" },
  { label: "Reinigung", emoji: "🧹" },
  { label: "Video & Marketing", emoji: "🎬" },
];

type ArticleSection = {
  type: "paragraph" | "heading" | "image" | "list" | "tip";
  content?: string;
  items?: string[];
  src?: string;
  caption?: string;
};

type Article = {
  id: number;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  emoji: string;
  featured: boolean;
  img: string;
  color: string;
  body: ArticleSection[];
};

const ARTICLES: Article[] = [
  {
    id: 1,
    title: "Wie wählt man einen zuverlässigen Elektriker?",
    excerpt: "Bei der Wahl eines Elektrikers sollten Sie neben den Genehmigungen auch auf Referenzen und Versicherung achten. Wir zeigen Ihnen die wichtigsten Kriterien!",
    category: "Elektroinstallation",
    readTime: "5 Min.",
    date: "12. Mai 2024",
    emoji: "⚡",
    featured: true,
    img: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1200&q=80",
    color: "from-orange-500 to-amber-400",
    body: [
      { type: "paragraph", content: "Ein unzuverlässiger Elektriker kann nicht nur Ihr Geld kosten, sondern auch die Sicherheit Ihres Zuhauses gefährden. Rund 30 % der Brände sind auf elektrische Fehler zurückzuführen – deshalb ist es besonders wichtig, den richtigen Fachmann zu wählen." },
      { type: "heading", content: "1. Genehmigungen prüfen" },
      { type: "paragraph", content: "Jeder Elektriker muss über eine gültige Elektroinstallateur-Konzession verfügen. Bitten Sie um den Nachweis und überprüfen Sie seine Gültigkeit – das können Sie innerhalb einer Minute auf der Website der zuständigen Handwerkskammer tun." },
      { type: "image", src: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80", caption: "Der Fachmann sollte stets seine gültigen Genehmigungen vorzeigen" },
      { type: "heading", content: "2. Detailliertes Angebot einholen" },
      { type: "paragraph", content: "Ein seriöser Fachmann gibt den Preis nie aus dem Stegreif an, ohne die Aufgabe begutachtet zu haben. Nach einer gründlichen Besichtigung vor Ort erhalten Sie ein Angebot, das Materialkosten und Arbeitskosten getrennt ausweist." },
      { type: "list", items: [
        "Das Angebot enthält eine detaillierte Liste aller Materialien",
        "Die Garantiedauer ist angegeben (mindestens 1 Jahr)",
        "Die voraussichtliche Arbeitsdauer ist aufgeführt",
        "Fordern Sie immer eine Rechnung für die geleisteten Arbeiten",
      ]},
      { type: "tip", content: "💡 Profi-Tipp: Holen Sie mindestens 3 Angebote ein! Bei Angeboten, die deutlich vom Durchschnittspreis abweichen (zu günstig oder zu teuer), lohnt es sich, genauer nachzufragen." },
      { type: "heading", content: "3. Referenzen ansehen" },
      { type: "paragraph", content: "Auf dem Fachmeister.eu-Profil sind für jeden Meister Kundenbewertungen und Referenzfotos einsehbar. Überspringen Sie diesen Schritt nicht – die Bilder der abgeschlossenen Arbeiten verraten viel über die fachliche Qualität." },
      { type: "image", src: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80", caption: "Referenzfotos helfen, die Qualität der Arbeit einzuschätzen" },
      { type: "heading", content: "4. Versicherung und Haftung" },
      { type: "paragraph", content: "Jeder seriöse Elektriker sollte über eine Berufshaftpflichtversicherung verfügen. Wenn bei der Arbeit ein Schaden entsteht (z. B. Kurzschluss durch fehlerhafte Verdrahtung), deckt die Versicherung die Wiederherstellungskosten. Fehlt diese, tragen Sie das Risiko selbst." },
    ],
  },
  {
    id: 2,
    title: "5 Zeichen, dass hinter dem Hahnproblem mehr steckt",
    excerpt: "Wenn auch nach dem Austausch des Hahns der Druckabfall nicht nachlässt, sollte das gesamte Wassersystem überprüft werden.",
    category: "Sanitär",
    readTime: "4 Min.",
    date: "8. Mai 2024",
    emoji: "🚿",
    featured: false,
    img: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=1200&q=80",
    color: "from-blue-500 to-cyan-400",
    body: [
      { type: "paragraph", content: "Ein tropfender Hahn ist ein lästiges Geräusch und verschwendet täglich mehrere Liter Wasser. Viele denken, es reicht, die Dichtung auszutauschen – doch das löst das Problem nur in der Hälfte der Fälle." },
      { type: "heading", content: "Wann reicht ein Hahnaustausch nicht?" },
      { type: "image", src: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=900&q=80", caption: "Druckabfall deutet auf ein verstecktes Problem in den Leitungen hin" },
      { type: "list", items: [
        "Das Tropfen setzt sich nach dem Austausch fort: die Leitung ist beschädigt oder korrodiert",
        "Druckabfall an allen Hähnen: die Hauptleitung oder der Druckminderer ist defekt",
        "Bräunliches oder rostiges Wasser: innere Korrosion der Rohre",
        "Wassergeruch (Schwefelgeruch): die Anode des Boilers ist erschöpft",
        "Quietschende Rohre: Luftblase im Wassersystem, selten ernst, aber störend",
      ]},
      { type: "tip", content: "💡 Schnelltest: Schließen Sie alle Hähne und beobachten Sie den Wasserzähler 30 Minuten lang. Bewegt sich die Anzeige, gibt es irgendwo eine Undichtigkeit im System." },
      { type: "heading", content: "Was tun, wenn Sie eine Undichtigkeit feststellen?" },
      { type: "paragraph", content: "Schließen Sie sofort den Haupthahn und rufen Sie einen Sanitärinstallateur. Warten Sie nicht, denn eine kleine Undichtigkeit kann innerhalb von Wochen ernsthafte Schimmel- und statische Probleme in den Wänden verursachen." },
    ],
  },
  {
    id: 3,
    title: "Vor dem Streichen: alles, was Sie über Grundierung wissen müssen",
    excerpt: "Das Geheimnis einer guten Lackierung ist die Grundierung. Erfahren Sie, wann und womit man auf verschiedenen Untergründen grundiert.",
    category: "Maler & Anstreicher",
    readTime: "6 Min.",
    date: "3. Mai 2024",
    emoji: "🖌️",
    featured: true,
    img: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=1200&q=80",
    color: "from-purple-500 to-violet-400",
    body: [
      { type: "paragraph", content: "Die Grundierung ist der Schritt, den die meisten Heimwerker auslassen – und deshalb löst sich die Farbe nach 2–3 Jahren ab, bildet Blasen oder bleibt fleckig. Auf einem gut vorbereiteten Untergrund aufgetragene Farbe hält problemlos 10–15 Jahre." },
      { type: "heading", content: "Wann muss grundiert werden?" },
      { type: "list", items: [
        "Neuer Putz: immer grundieren, der Putz saugt das Bindemittel der Farbe auf",
        "Trockenbau: Grundierung ist Pflicht, sonst saugt das Papier die erste Schicht auf",
        "Stark saugende alte Wand: wenn die Wand beim Streichen sofort matt wird, grundieren",
        "Von dunkel zu hell: die Pigmentgrundierung erleichtert die Deckung",
        "Nach Schimmelwand: schimmelhemmende Grundierung ist Pflicht, um Rückkehr zu verhindern",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=900&q=80", caption: "Die Grundierschicht sorgt für eine gleichmäßige Oberfläche für die Endfarbe" },
      { type: "heading", content: "Welche Grundierung wählen?" },
      { type: "paragraph", content: "Für trockene Innenwände reicht eine wasserbasierte (Dispersions-)Grundierung. Für feuchte Räume (Bad, Küche) wählen Sie ein silikonhaltiges oder epoxidharzbasiertes Produkt. Für Trockenbau gibt es spezielle Trockenbaugrundierungen." },
      { type: "tip", content: "💡 Profi-Tipp: Verdünnen Sie die Grundierung immer um 10–15 % mit Wasser! Das so verdünnte Material dringt tiefer in die Wand ein und haftet besser." },
      { type: "image", src: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80", caption: "Mit der richtigen Vorbereitung wird das Streichergebnis professionell" },
    ],
  },
  {
    id: 4,
    title: "Risse in der Wand: Wann sollte man sich Sorgen machen?",
    excerpt: "Nicht jeder Riss bedeutet ein statisches Problem. Wir zeigen, welcher es wert ist, sich damit zu befassen, und wann ein Fachmann gerufen werden sollte.",
    category: "Maurerarbeiten",
    readTime: "7 Min.",
    date: "28. April 2024",
    emoji: "🧱",
    featured: false,
    img: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80",
    color: "from-gray-600 to-slate-500",
    body: [
      { type: "paragraph", content: "Risse in der Wand erschrecken viele – aber in der Realität sind die meisten Risse harmlose Schwindungs-, Wärmedehungs- oder Putzalterungserscheinungen. Der Schlüssel ist, den gefährlichen vom harmlosen unterscheiden zu können." },
      { type: "heading", content: "Harmlose Risse (kein sofortiger Handlungsbedarf)" },
      { type: "list", items: [
        "Haarrisse im Anstrich: Mikrorisse, die beim Trocknen der Farbschicht entstehen",
        "Vertikaler Riss am Türrahmen: Putz und Zarge dehnen sich unterschiedlich aus",
        "Horizontaler Riss direkt über dem Boden: Schwindung der Gründung",
        "Symmetrische, gleichmäßige Risse unter 1–2 mm: normale Bewegung",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=80", caption: "Diagonale, ungleichmäßige Risse können eine statische Prüfung erfordern" },
      { type: "heading", content: "Gefährliche Risse (sofort Fachmann rufen!)" },
      { type: "list", items: [
        "Diagonale 45-Grad-Risse an Fenster- und Türecken: Fundamentsetzung",
        "Kontinuierlich wachsende Risse: aktive Bewegung im Gefüge",
        "Tiefe Risse über 3 mm Breite: strukturelle Beschädigung wahrscheinlich",
        "Risse in tragenden Wänden: sofortige statische Prüfung erforderlich",
        "Riss begleitet von feuchten Flecken: Wassereinbruch in Strukturelemente",
      ]},
      { type: "tip", content: "🚨 Wichtig: Wenn Sie sich nicht sicher sind, kleben Sie einen Papierstreifen quer über den Riss. Wenn er innerhalb von 2–4 Wochen reißt, wächst der Riss aktiv – rufen Sie sofort einen Statiker." },
    ],
  },
  {
    id: 5,
    title: "Vor der Dachrenovierung: Checkliste von Experten",
    excerpt: "Bevor Sie den Zimmermann rufen, schauen Sie selbst nach! Sie können Zeit und Geld sparen.",
    category: "Zimmerei & Dachdeckerei",
    readTime: "8 Min.",
    date: "20. April 2024",
    emoji: "🏠",
    featured: false,
    img: "https://images.unsplash.com/photo-1544984243-ec57ea16fe25?auto=format&fit=crop&w=1200&q=80",
    color: "from-red-500 to-rose-400",
    body: [
      { type: "paragraph", content: "Das Dach ist die wichtigste Schutzlinie des Hauses. Eine kleine Undichtigkeit kann innerhalb von Wochen schwere Schäden an der Konstruktion, der Dämmung und den Innenräumen verursachen. Bevor Sie einen teuren Fachmann rufen, lohnt es sich, diese Liste durchzugehen." },
      { type: "heading", content: "Was Sie selbst prüfen können" },
      { type: "image", src: "https://images.unsplash.com/photo-1544984243-ec57ea16fe25?auto=format&fit=crop&w=900&q=80", caption: "Das Dach sollte mindestens einmal jährlich besichtigt werden" },
      { type: "list", items: [
        "Dachziegel: gebrochene, fehlende oder verschobene Stücke (mit Fernglas vom Garten aus sichtbar)",
        "First und Grate: der dortige Mörtel kann reißen oder herausfallen",
        "Dachrinnen: Verstopfung, Ablösung, von Winkeln gelöste Befestigungen",
        "Dachboden von innen: Lichtspalten (bei Tag!), Feuchtigkeit an den Dachbrettern, Schimmelgeruch",
        "Bleiabdichtungen rund um den Schornstein: das sind die häufigsten Undichtigkeitspunkte",
      ]},
      { type: "heading", content: "Wann sofort handeln?" },
      { type: "paragraph", content: "Wenn Sie im Dachboden feuchte Flecken oder Schimmel finden, verschieben Sie nicht den Fachmannruf. Die Holzelemente einer durchnässten Dachkonstruktion können innerhalb weniger Monate zu faulen beginnen, und der Austausch des gesamten Dachs kostet zehnmal mehr als ein frühzeitiger Eingriff." },
      { type: "tip", content: "💡 Führen Sie diese Prüfung einmal jährlich im Frühjahr durch – der Zustand nach der Winterbelastung ist am aussagekräftigsten." },
    ],
  },
  {
    id: 6,
    title: "Kfz-Reparatur: Was können Sie selbst machen und was sollten Sie dem Fachmann überlassen?",
    excerpt: "Reifenwechsel, Ölwechsel – das können Sie noch versuchen. Aber ABS und Bremsen sind nicht Ihre Aufgabe.",
    category: "Kfz-Reparatur",
    readTime: "5 Min.",
    date: "15. April 2024",
    emoji: "🚗",
    featured: true,
    img: "https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=1200&q=80",
    color: "from-blue-600 to-cyan-500",
    body: [
      { type: "paragraph", content: 'Moderne Autos werden immer komplexer, und obwohl YouTube voll mit „Do-it-yourself"-Videos ist, ist es wichtig zu wissen, wo die Grenze zwischen Heimwerkern und gefährlicher Risikobereitschaft liegt.' },
      { type: "heading", content: "Was Sie sicher zu Hause machen können" },
      { type: "list", items: [
        "Saisonaler Reifenwechsel (wenn Sie das Werkzeug haben und das Drehmoment kennen)",
        "Scheibenwischerwechsel",
        "Luftfilterwechsel (meist auch ohne Schrauben möglich)",
        "Glühbirnenwechsel (Halogen, nicht LED-Matrix)",
        "Scheibenwaschwasser auffüllen",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=900&q=80", caption: "Ölwechsel in der Garage – nur wenn Sie die Vorgehensweise genau kennen" },
      { type: "heading", content: "Was Sie immer dem Fachmann überlassen sollten" },
      { type: "list", items: [
        "Bremsanlage (Bremsbeläge, Bremsscheiben, Hauptbremszylinder) – lebensgefährlich bei Defekt",
        "ABS- und ESP-Elektronik",
        "Fahrwerk und Stoßdämpfer",
        "Getriebe- und Kupplungsarbeiten",
        "Motorsteuergerät-Programmierung",
      ]},
      { type: "tip", content: "⚠️ Achtung: Arbeiten an der Bremsanlage niemals selbst durchführen! Eine fehlerhafte Verbindung kann innerhalb von Sekunden einen tödlichen Unfall verursachen." },
    ],
  },
  {
    id: 7,
    title: "Frühjahrsvorbereitung des Gartens: die Geheimnisse professioneller Gärtner",
    excerpt: "Was muss im März getan werden, damit der Garten im Sommer perfekt ist? Schritt für Schritt mit Bildern.",
    category: "Gartenarbeit",
    readTime: "6 Min.",
    date: "10. März 2024",
    emoji: "🌿",
    featured: false,
    img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1200&q=80",
    color: "from-green-500 to-emerald-400",
    body: [
      { type: "paragraph", content: "März ist der Monat, in dem der Garten noch schlafend wirkt, aber innen bereits das Leben erwacht. Professionelle Gärtner arbeiten jetzt am meisten – und diese Investition bringt den sommerlichen Überfluss." },
      { type: "heading", content: "Märzaufgaben Schritt für Schritt" },
      { type: "image", src: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80", caption: "Märzschnitt: die Grundlage für Obstbäume und Ziersträucher" },
      { type: "list", items: [
        "Obstbäume und Ziersträucher schneiden (während noch keine Knospen vorhanden sind)",
        "Rostiges, gebrochenes Geäst entfernen",
        "Mulchschicht in den Beeten auffüllen (zum Schutz vor Schimmelbildung)",
        "Boden mit Hacke lockern (nicht mit Spaten – das zerstört die Gänge der Regenwürmer)",
        "Kompostdecke auf den Blumenbeeten ausbringen",
        "Bewässerungsanlage prüfen und saisonal vorbereiten",
      ]},
      { type: "heading", content: "Wann pflanzen?" },
      { type: "paragraph", content: "Hülsenfrüchte (Erbsen, Bohnen) können Ende März bereits ins Freie gesät werden, wenn die Nachttemperaturen dauerhaft über +5 °C liegen. Wärmebedürftige Pflanzen (Tomaten, Paprika) können erst nach Mai nach draußen." },
      { type: "tip", content: "🌿 Tipp: Stellen Sie ein Thermometer in den Garten und achten Sie auch auf die Bodentemperatur (nicht nur die Luft) – für die Aussaat braucht der Boden mindestens +8 °C." },
    ],
  },
  {
    id: 8,
    title: "10 Tipps für eine sparsame Heizsaison",
    excerpt: "Angesichts steigender Gaspreise wird es immer wichtiger, wie wir unser Zuhause klug heizen. Expertenratschläge.",
    category: "Elektroinstallation",
    readTime: "7 Min.",
    date: "20. Februar 2024",
    emoji: "⚡",
    featured: false,
    img: "https://images.unsplash.com/photo-1545127398-14699f92334b?auto=format&fit=crop&w=1200&q=80",
    color: "from-orange-500 to-amber-400",
    body: [
      { type: "paragraph", content: "Die richtige Heizstrategie kann die Winterenergierechnung um 20–30 % senken – und das ist bei den heutigen Preisen ein erheblicher Betrag. Hier sind die 10 effektivsten Tipps." },
      { type: "image", src: "https://images.unsplash.com/photo-1545127398-14699f92334b?auto=format&fit=crop&w=900&q=80", caption: "Mit einem Smart-Thermostat kann die Temperatur automatisch geregelt werden" },
      { type: "list", items: [
        "Thermostateinstellung: tagsüber 20 °C, nachts 17–18 °C (jedes Grad spart ~6 %)",
        "Reflektionsfolie hinter dem Heizkörper: wirft die Wärme ins Zimmer zurück",
        "Fensterdichtungen prüfen und ersetzen (leicht selbst zu erledigen)",
        "Rollläden und Vorhänge nach Sonnenuntergang schließen",
        "Heizkörper im Herbst entlüften – eine Luftblase verschlechtert die Effizienz um bis zu 15 %",
        "Keine Möbel vor den Heizkörper stellen",
        "Kondensationskessel jährlich warten lassen – Pflicht",
        "Bei Fußbodenheizung keinen dicken Teppich verlegen",
        "Smart-Thermostat installieren: amortisiert sich oft innerhalb eines Jahres",
        "Dichtungsband unter der Tür anbringen (viel Kälte kommt darunter herein)",
      ]},
      { type: "tip", content: "💡 Wenn der untere Teil des Heizkörpers kalt ist, muss entlüftet werden. Das können Sie selbst mit einem Entlüftungsschlüssel erledigen, der für wenige Euro in jedem Baumarkt erhältlich ist." },
    ],
  },
  {
    id: 9,
    title: "Wie reinigt man Fliesen professionell?",
    excerpt: "Mit der richtigen Wahl von Reinigungsmittel und Technik kann die Lebensdauer verdoppelt werden. Profi-Tipps.",
    category: "Reinigung",
    readTime: "4 Min.",
    date: "30. Januar 2024",
    emoji: "🧹",
    featured: false,
    img: "https://images.unsplash.com/photo-1527515545081-5db817172677?auto=format&fit=crop&w=1200&q=80",
    color: "from-teal-500 to-cyan-400",
    body: [
      { type: "paragraph", content: "Falsch gereinigte Fliesen verschleißen schneller, verlieren ihren Glanz, und die Fugen verfärben sich. Das Trick der professionellen Reiniger ist einfach: das richtige Mittel + die richtige Technik." },
      { type: "heading", content: "Welches Mittel für welche Fliese?" },
      { type: "list", items: [
        "Steinzeugfliesen (matt, steinähnlich): pH-neutrales flüssiges Reinigungsmittel",
        "Glänzende Keramik: säurebeständiges Reinigungsmittel, kein Scheuermittel verwenden",
        "Naturstein (Marmor, Travertin): NUR speziell für Stein entwickeltes neutrales Mittel",
        "Fugen: spezielle Fugenbürste + Essigsäurelösung (1 Teil Essig : 3 Teile Wasser)",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1527515545081-5db817172677?auto=format&fit=crop&w=900&q=80", caption: "Fugenpflege ist mit regelmäßiger Wartung vermeidbar" },
      { type: "tip", content: "🚫 Diese Mittel niemals auf Fliesen anwenden: Scheuerpulver (kratzt), starkes Laugenmittel (Marmor, Travertin verfärbt sich sofort), große Wassermengen (kann durch die Fugen in den Untergrund eindringen)." },
      { type: "heading", content: "Die professionelle Technik in 3 Schritten" },
      { type: "list", items: [
        "Zuerst trocken kehren oder staubsaugen – entfernt den groben Schmutz",
        "Verdünntes Reinigungsmittel aufwischen – gut ausgewrungener Wischmopp (Fliese nicht durchnässen!)",
        "Mit klarem Wasser nachwischen und trocknen – Rückstände hinterlassen eine Schicht",
      ]},
    ],
  },
  {
    id: 10,
    title: "Wie dreht man alleine ein professionelles Vorstellungsvideo mit dem Smartphone?",
    excerpt: "73 % der Auftraggeber sehen sich mindestens ein Video an, bevor sie einen Handwerker rufen. Wenn Sie kein Video in Ihrem Profil haben, haben Ihre Mitbewerber einen Vorteil. Wir zeigen, wie Sie es alleine machen!",
    category: "Video & Marketing",
    readTime: "8 Min.",
    date: "4. März 2025",
    emoji: "🎬",
    featured: true,
    img: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1200&q=80",
    color: "from-blue-600 to-sky-400",
    body: [
      { type: "paragraph", content: "73 % der Auftraggeber sehen sich mindestens ein Video an, bevor sie einen Handwerker rufen – das ergibt sich aus einer eigenen Umfrage von Fachmeister.eu. Wenn Sie kein Video in Ihrem Profil haben, haben Ihre Mitbewerber einen Vorteil. Die gute Nachricht: Sie brauchen keine Kamera, kein Team und keine teure Software." },
      { type: "image", src: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=80", caption: "Ein Handy und die richtige Technik reichen für ein professionelles Video" },
      { type: "heading", content: "1. Standort und Licht" },
      { type: "paragraph", content: "Das Licht ist der wichtigste Faktor. Die beste Lösung: Drehen Sie sich einem Fenster zugewandt und nutzen Sie natürliches Licht. Vermeiden Sie Gegenlicht (wenn das Fenster hinter Ihnen ist) – dann wird Ihr Gesicht dunkel. Für Innenaufnahmen verbessert ein Ringlicht für 10–15 € die Qualität drastisch." },
      { type: "heading", content: "2. Die ersten 10 Sekunden – die wichtigsten" },
      { type: "list", items: [
        "Sagen Sie sofort: Wer sind Sie und was machen Sie? ('Ich bin Hans Müller, Elektriker in Wien')",
        "Geben Sie einen Grund zum Bleiben: 'In diesem Video zeige ich, warum es sich lohnt, einen Fachmann für die Steckdose zu rufen'",
        "Nah an die Kamera herangehen: Nähe baut Vertrauen auf",
      ]},
      { type: "heading", content: "3. Bonus-Skript-Vorlage" },
      { type: "paragraph", content: "'Hallo, ich bin [NAME], [BERUF] in [STADT]. Ich arbeite seit [X JAHREN] in diesem Bereich, und bei den meisten meiner Kunden sehe ich, dass [HÄUFIGSTES PROBLEM]. Wenn Sie das gleiche Problem haben oder einfach einen zuverlässigen Handwerker suchen – kontaktieren Sie mich gerne. In meinem Profil können Sie meine Referenzen einsehen!'" },
      { type: "tip", content: "📱 Gerätetipp: Handyhalter-Stativ (ca. 10 €), Ringlicht (ca. 15 €), Ansteckmikrofon (ca. 20 €) – für insgesamt ca. 45 € können Sie professionelle Qualität erreichen." },
    ],
  },
  {
    id: 11,
    title: "Kurzvideo vs. langes Vorstellungsvideo: Was bringt Handwerkern mehr Kunden?",
    excerpt: "Videos von 15–45 Sekunden generieren 3,4-mal mehr Profilaufrufe als Präsentationen über 3 Minuten. Aber wann lohnt sich welches Format?",
    category: "Video & Marketing",
    readTime: "10 Min.",
    date: "18. Februar 2025",
    emoji: "🎬",
    featured: false,
    img: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1200&q=80",
    color: "from-blue-700 to-indigo-500",
    body: [
      { type: "paragraph", content: "TikTok und Instagram Reels haben die Regeln des Online-Marketings revolutioniert – auch auf dem Handwerkermarkt. Laut Analysen generieren 15–45-sekündige Videos 3,4-mal mehr Profilaufrufe als Präsentationen über 3 Minuten." },
      { type: "image", src: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=900&q=80", caption: "Kurzvideoformate dominieren die sozialen Medien" },
      { type: "heading", content: "Wann das Kurzformat wählen?" },
      { type: "list", items: [
        "Vorher-Nachher: die Arbeit im Vergleich – 30 Sekunden sind perfekt",
        "Einen Trick zeigen: z. B. 'So spannen Sie das Malerband, damit es nicht durchläuft' – 20 Sek.",
        "Eine überraschende Statistik + Schlussfolgerung: 15 Sek.",
        "Kurze Reaktion des Kunden auf die fertige Arbeit",
      ]},
      { type: "heading", content: "Wann lohnt sich ein längeres Video?" },
      { type: "list", items: [
        "Darstellung eines komplexen Prozesses (z. B. komplette Badrenovierung): 3–5 Min. für YouTube",
        "Vorstellungsvideo für das Profil: 60–90 Sekunden",
        "Tutorial: 'Wie erkennt man einen gefährlichen Elektrofehler?' – 2–3 Min.",
      ]},
      { type: "tip", content: "📊 Strategie: Machen Sie wöchentlich 2–3 Kurzvideos für soziale Medien und monatlich 1 längeres Video für YouTube. Kurzvideos bringen Aufmerksamkeit, lange Videos bauen Vertrauen auf." },
    ],
  },
  {
    id: 13,
    title: "Gastherme austauschen: Wann lohnt es sich, und welche wählen?",
    excerpt: "Durch den Wechsel auf eine Brennwerttherme können Sie bis zu 30 % der Heizkosten sparen. Aber worauf sollten Sie beim Kauf achten?",
    category: "Gasinstallation",
    readTime: "7 Min.",
    date: "5. Oktober 2024",
    emoji: "🔥",
    featured: true,
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1200&q=80",
    color: "from-orange-600 to-red-500",
    body: [
      { type: "paragraph", content: "Wenn Ihre Therme über 10 Jahre alt ist, lohnt es sich wahrscheinlich nicht mehr, sie zu reparieren. Moderne Brennwerthermen arbeiten mit einem Wirkungsgrad von 90–98 %, im Vergleich zu alten Geräten mit 70–80 % – das macht monatlich einen erheblichen Unterschied bei der Gasrechnung." },
      { type: "heading", content: "Brennwerttherme vs. konventionelle Therme" },
      { type: "image", src: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80", caption: "Die Brennwerttherme gewinnt Wärme auch aus den Abgasen zurück" },
      { type: "list", items: [
        "Brennwerttherme: 90–98 % Wirkungsgrad, lohnt sich bei alter Therme",
        "Konventionelle Therme: 75–82 % Wirkungsgrad, lohnt sich nur in Niedertemperaturanlagen",
        "Kombitherme: Heizung + Warmwasser in einer Einheit, ideal für kleinere Wohnungen",
        "Übergangslösung: Gas + Solarthermie-Kombination maximiert die Einsparung",
      ]},
      { type: "heading", content: "Was sollten Sie den Gasinstallateur fragen?" },
      { type: "list", items: [
        "Entspricht die Leistung der gewählten Therme dem Wärmeverlust des Gebäudes?",
        "Muss der Kamin angepasst werden? (Bei Brennwerthermen oft notwendig)",
        "Was sind Garantie und jährliche Wartungskosten?",
        "Welche Marke hat die beste Ersatzteilversorgung in Österreich und Deutschland?",
      ]},
      { type: "tip", content: "💡 Wichtig: Eine Gastherme darf NUR von einem zugelassenen Gasinstallateur eingebaut werden! Eine unsachgemäße Installation ist lebensgefährlich und macht die Versicherung ungültig. Prüfen Sie auf Fachmeister.eu immer die Gaskonzession des Meisters." },
    ],
  },
  {
    id: 14,
    title: "Klimaanlage einbauen: 5 Fehler, die die meisten machen",
    excerpt: "Eine falsch platzierte oder falsch dimensionierte Klimaanlage verbraucht doppelt so viel Strom und hält halb so lange. Wir zeigen die Fallstricke.",
    category: "Klima & Kühlung",
    readTime: "6 Min.",
    date: "12. Juni 2024",
    emoji: "❄️",
    featured: false,
    img: "https://images.unsplash.com/photo-1601628828688-632f38a5a7d0?auto=format&fit=crop&w=1200&q=80",
    color: "from-sky-500 to-blue-400",
    body: [
      { type: "paragraph", content: "Eine falsch dimensionierte oder falsch platzierte Klimaanlage kühlt nicht nur ineffizient, sondern verkürzt die Lebensdauer des Geräts um Jahre, und die Rechnung kann sich verdoppeln. Die häufigsten Fehler lassen sich vermeiden, wenn man sie kennt." },
      { type: "heading", content: "1. Falsch bestimmte Leistung" },
      { type: "paragraph", content: "Die Faustregel: Für 10 m² Zimmer wird ca. 1 kW Kühlleistung benötigt – aber das ist nur der Ausgangswert. Bei Dachgeschossräumen, großen Fenstern, Südwest-Ausrichtung ist 30–40 % mehr Kapazität erforderlich." },
      { type: "image", src: "https://images.unsplash.com/photo-1601628828688-632f38a5a7d0?auto=format&fit=crop&w=900&q=80", caption: "Die Platzierung des Innengeräts bestimmt die Effizienz" },
      { type: "heading", content: "Die anderen 4 Fehler kurz zusammengefasst" },
      { type: "list", items: [
        "2. Innengerät über Bett oder Schreibtisch – direkter Luftzug kann krank machen",
        "3. Außengerät zeigt nach Süden in die pralle Sonne – 20–30 % mehr Stromverbrauch",
        "4. Zu lange Kupferleitungsführung (max. 5 m empfohlen, darüber Leistungsverlust)",
        "5. Keine jährliche Wartung – Filter verstopfen, Wirkungsgrad sinkt um 40 %",
      ]},
      { type: "tip", content: "🔧 Jährliche Wartung: Klimareinigung und Kältemittelprüfung sind jährlich Pflicht. Eine vernachlässigte Klimaanlage kühlt nicht nur schlechter – sie verbreitet auch Schimmelpilze in der Wohnung." },
    ],
  },
  {
    id: 15,
    title: "Solaranlage: Worauf sollten Sie vor dem Kauf achten?",
    excerpt: "Eine Solaranlage amortisiert sich in 8–12 Jahren – aber nur, wenn Sie das richtige System wählen. Die wichtigsten Kriterien zusammengefasst.",
    category: "Solaranlage",
    readTime: "9 Min.",
    date: "2. September 2024",
    emoji: "☀️",
    featured: true,
    img: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80",
    color: "from-yellow-500 to-amber-400",
    body: [
      { type: "paragraph", content: "Bei den heutigen Energiepreisen ist eine Solaranlage eine der besten Investitionen – aber nur, wenn Sie das richtig dimensionierte und ausgestattete System wählen. Ein falsch dimensioniertes System kann bis zu 15–20 Jahre für die Amortisierung brauchen." },
      { type: "heading", content: "1. Dachausrichtung und Neigungswinkel" },
      { type: "paragraph", content: "Ideal: nach Süden ausgerichtetes Dach mit 30–40 Grad Neigung. Östliche und westliche Ausrichtung bringt 10–20 % weniger Ertrag, lohnt sich aber trotzdem. Ein nach Norden ausgerichtetes Dach ist in der Regel nicht für Solaranlagen geeignet." },
      { type: "image", src: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80", caption: "Die Ausrichtung und Verschattung des Dachs bestimmt die Effizienz des Systems" },
      { type: "heading", content: "2. Leistungsdimensionierung" },
      { type: "list", items: [
        "Durchschnittlicher 4-Personen-Haushalt: 4–6 kWp System ausreichend",
        "Mit Elektroauto: mindestens 7–10 kWp erforderlich",
        "Mit elektrischer Heizung: 12–15 kWp oder mehr",
        "Akku: 10–15 kWh Kapazität empfohlen für 100 % Eigenverbrauch",
      ]},
      { type: "heading", content: "3. Was sollten Sie das Installationsunternehmen fragen?" },
      { type: "list", items: [
        "Welche Modulmarke? (Tier 1: LONGi, Jinko, Canadian Solar)",
        "Welcher Wechselrichter? (SMA, Fronius, Huawei – alle zuverlässig)",
        "Ist eine Monitoring-App enthalten?",
        "Wie lange ist die Garantie auf die Module (25 Jahre Leistungsgarantie ist der Standard)?",
        "Welche Möglichkeiten gibt es zur Netzeinspeisung?",
      ]},
      { type: "tip", content: "☀️ Tipp: Holen Sie mindestens 3 Angebote ein! Im Solarmarkt gibt es große Preisunterschiede, und günstigere Angebote verbergen oft minderwertigere Module oder weniger Garantie." },
    ],
  },
  {
    id: 16,
    title: "Fliesenlegen: Wie vermeidet man die häufigsten Fehler?",
    excerpt: "Eine herausgefallene Fliese oder eine schiefe Fugenlinie ist nicht immer der Fehler des Fliesenlegers. Oft war die Untergrundvorbereitung mangelhaft.",
    category: "Fliesenleger",
    readTime: "6 Min.",
    date: "14. August 2024",
    emoji: "🪟",
    featured: false,
    img: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?auto=format&fit=crop&w=1200&q=80",
    color: "from-stone-500 to-slate-400",
    body: [
      { type: "paragraph", content: "Fliesenlegen ist eine der am häufigsten fehlerhaft ausgeführten Arbeiten. Trotz des ansprechenden Ergebnisses kommen die Probleme unter der Oberfläche Jahre später zum Vorschein – in Form von herausgefallenen Fliesen, sich ablösenden Bodenfliesen, verfärbten Fugen." },
      { type: "heading", content: "Der Untergrund ist das Fundament – das ist das Wichtigste" },
      { type: "list", items: [
        "Der Boden muss vollkommen fest sein – jede Bewegung führt zu herausgefallenen Fliesen",
        "Auf saugarmem Untergrund ist splitterfreier Klebstoff erforderlich (z. B. Badezimmer)",
        "In Nassräumen ist eine Badezimmer-Grundierung und Dichtungsband an den Ecken PFLICHT",
        "Für großformatige Platten (über 60×60 cm) sind Kammerklebstoff und Dehnungsfugen erforderlich",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?auto=format&fit=crop&w=900&q=80", caption: "Die fachgerechte Untergrundvorbereitung bestimmt die Haltbarkeit des Belags" },
      { type: "heading", content: "Fuge: das am häufigsten vernachlässigte Detail" },
      { type: "paragraph", content: "Das Verfugen ist nicht nur eine ästhetische Frage – es schützt die dahinterliegende Konstruktion vor Feuchtigkeit. In Nassräumen ist silikathaltiger Fugenmörtel oder Epoxidfugenmörtel zu verwenden, der kein Wasser durchlässt." },
      { type: "tip", content: "💡 Abnahme-Checkliste: Klopfen Sie jede Fliese ab! Wenn Sie ein hohles Geräusch hören, deutet das auf einen Hohlraum hin – das bedeutet, die Fliese haftet nicht richtig und kann bald herausfallen. Vergessen Sie das bei der Abnahme nicht." },
    ],
  },
  {
    id: 17,
    title: "Tischlerarbeiten: Von der Möbelrenovierung bis zum Einbauschrank",
    excerpt: "Ein Einbauschrank kann 50 % günstiger sein als im Möbelgeschäft – wenn Sie ihn vom Tischler machen lassen. Wissen Sie, was Sie erwartet?",
    category: "Tischler",
    readTime: "5 Min.",
    date: "8. Juli 2024",
    emoji: "🪑",
    featured: false,
    img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80",
    color: "from-amber-700 to-yellow-600",
    body: [
      { type: "paragraph", content: "Tischlerarbeiten decken ein äußerst breites Spektrum ab: von einfachen Reparaturen bis hin zu maßgefertigten Möbeln, von Einbauschränken bis zu Dachstuhl-Innenholzkonstruktionen. Deshalb ist es wichtig, genau zu wissen, was Sie möchten – und es gut zu kommunizieren." },
      { type: "heading", content: "Einbauschrank vs. Möbelgeschäft" },
      { type: "image", src: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80", caption: "Ein Einbauschrank nutzt den Platz maximal aus" },
      { type: "paragraph", content: "Ein hochwertiger, maßgefertigter Einbauschrank kostet in der Regel 15–30 % mehr als die vergleichbare Version aus dem Möbelgeschäft – passt aber perfekt zu Wandunebenheiten und nutzt in vielen Fällen 50 % mehr Platz aus." },
      { type: "heading", content: "Worauf sollten Sie sich vorbereiten?" },
      { type: "list", items: [
        "Pläne und Maße mitbringen (ein Foto reicht, aber eine bemaßte Zeichnung ist besser)",
        "Das Plattenmaterial festlegen: MDF, Spanplatte, Massivholz – alles hat seinen Preis und Qualität",
        "Nach der Beschlagmarke fragen (Blum und Häfele sind die zuverlässigsten)",
        "Bei maßgefertigten Arbeiten sind 4–8 Wochen Vorlaufzeit realistisch",
        "Mindestens 50 % Anzahlung ist üblich – seien Sie nicht überrascht",
      ]},
      { type: "tip", content: "🪑 Tipp: Fragen Sie bei einer Möbelrenovierung, ob der Tischler mit Farbe oder Furnier arbeitet. Hochwertiges Furnier ist kaum von einer neuen Möbeloberfläche zu unterscheiden und für einen Bruchteil des Preises machbar." },
    ],
  },
  {
    id: 18,
    title: "Schlosserarbeiten: Sicherheitsschloss wechseln und Schutz ohne Alarmanlage",
    excerpt: "Die meisten Einbrüche erfolgen durch die Tür. Sie brauchen keine Alarmanlage, um sich sicher zu fühlen – das richtige Schloss macht den Unterschied.",
    category: "Schlosser",
    readTime: "6 Min.",
    date: "2. April 2024",
    emoji: "🔒",
    featured: false,
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1200&q=80",
    color: "from-gray-700 to-slate-600",
    body: [
      { type: "paragraph", content: "In Österreich und Deutschland finden jährlich tausende Einbrüche statt, und in 80 % der Fälle erfolgen sie durch die Tür oder das Fenster. Das richtige Schlosssystem verlangsamt den Einbrecher um 3–5 Minuten – das reicht in der Regel, damit er aufgibt." },
      { type: "heading", content: "Was ist ein gutes Sicherheitsschloss?" },
      { type: "list", items: [
        "Schloss nach EN 12209 Klasse 3 oder höher – das ist die Mindestanforderung",
        "Panzerriegel + Zusatzschloss-Kombination ist am sichersten",
        "Bei Magnetschloss-Türen ist ein zusätzliches Sicherheitsschloss Pflicht",
        "Zylinderschloss: ABLOY Protec2, Mul-T-Lock oder EVVA sind die zuverlässigsten",
        "Auch der Türrahmen muss verstärkt werden – die meisten Einbrüche erfolgen durch Aufhebeln des Rahmens",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80", caption: "Ein Sicherheitsschlosswechsel ist vergleichsweise günstig, schützt aber effektiv" },
      { type: "heading", content: "Wann einen Schlosser rufen?" },
      { type: "list", items: [
        "Beim Einzug – damit der frühere Mieter die Tür nicht öffnen kann",
        "Wenn ein Schlüssel verloren gegangen ist – ein Zylinderwechsel ist günstiger als gedacht",
        "Nach einem Einbruchsversuch – das beschädigte Schloss ist nicht mehr geeignet",
        "Wenn das Schlosssystem über 10 Jahre alt ist – Verschleiß schwächt die Sicherheit",
      ]},
      { type: "tip", content: "🔑 Profi-Tipp: Lassen Sie beim Sicherheitsschlosswechsel alle Schlösser (Tür, Garage, evtl. Briefkasten) auf dasselbe System umstellen – so öffnen Sie alles mit einem einzigen Schlüssel." },
    ],
  },
  {
    id: 19,
    title: "Trockenbauwände und -decken: Was man wissen sollte",
    excerpt: "Trockenbau ist schnell, aber nicht überall geeignet. Wir zeigen, worauf Sie in Nassräumen und bei tragenden Wänden achten sollten.",
    category: "Trockenbau",
    readTime: "5 Min.",
    date: "20. März 2024",
    emoji: "🏗️",
    featured: false,
    img: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80",
    color: "from-zinc-500 to-slate-400",
    body: [
      { type: "paragraph", content: "Trockenbau ist eine der am weitesten verbreiteten Innenwandlösungen – schnell, kostengünstig und flexibel. Aber wenn Sie den falschen Typ oder die falsche Befestigungsmethode verwenden, werden Sie nach ein paar Jahren mit Rissen und Feuchtigkeitsschäden konfrontiert." },
      { type: "heading", content: "Welcher Typ ist wofür geeignet?" },
      { type: "list", items: [
        "Standard (weiße) GK-Platte: für trockene Räume (Wohnzimmer, Schlafzimmer, Flur)",
        "Grüne GK-Platte (imprägniert): Badezimmer, Küche und andere Nassräume",
        "Rosa/Rote GK-Platte (feuerfest): um Garage und Heizraum, wo Brandschutzvorschriften gelten",
        "Blaue GK-Platte (schallgedämmt): Trennwände in Wohnungen, wo Lärmschutz erforderlich ist",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80", caption: "Die Wahl des richtigen GK-Typs bestimmt die Haltbarkeit" },
      { type: "heading", content: "Befestigung und Verschrauben" },
      { type: "paragraph", content: "Die GK-Platte immer in die Stahlprofile schrauben – eine in den Gips gedrehte Schraube hält nichts Schwereres als einen Bilderrahmen. Wenn Sie Regale, Schränke oder Waschbecken an der GK-Wand befestigen möchten, muss das beim Einbau geplant werden (eingebaute Holzträger)." },
      { type: "tip", content: "💡 Wichtig: Badezimmer-GK-Platten VOR dem Einbau grundieren. Ungrundierte grüne Platten saugen das Wasser des Fliesenklebers auf, und die Fliesen lösen sich bald ab." },
    ],
  },
  {
    id: 20,
    title: "Verputzen und Spachteln: Was macht eine perfekt glatte Wand aus?",
    excerpt: "Vor dem professionellen Spachteln gibt es einen Schritt, den die meisten Ausführenden auslassen. Daher kommen die Risse und die sich ablösende Farbe.",
    category: "Verputzen & Spachteln",
    readTime: "6 Min.",
    date: "10. Februar 2024",
    emoji: "🧱",
    featured: false,
    img: "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&w=1200&q=80",
    color: "from-stone-400 to-amber-300",
    body: [
      { type: "paragraph", content: "Eine glatte, perfekt gespachtelte Wand ist das Ergebnis von drei Dingen: guter Grundierung, dem richtigen Material und Geduld. Die meisten Fehler entstehen, weil einer dieser Schritte aus Eile ausgelassen wird." },
      { type: "heading", content: "Die 5 Schritte einer gespachtelten Wand" },
      { type: "list", items: [
        "1. Grundierung (wird ausgelassen!): auf saugenden Oberflächen Pflicht, sonst trocknet der Spachtel und reißt",
        "2. Erste Spachtelschicht: 2–3 mm, gleichmäßig, Trocknungszeit: 24–48 Stunden",
        "3. Schleifen (P80-Schleifleinen)",
        "4. Zweite Spachtelschicht: dünner, glatter – das ergibt die ästhetische Oberfläche",
        "5. Endschliff (P120–150) und Grundierung vor dem Streichen",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&w=900&q=80", caption: "Doppeltes Spachteln und Schleifen ergibt das professionelle Ergebnis" },
      { type: "heading", content: "Wann brauchen Sie einen Verputzer, wann reicht ein Spachtler?" },
      { type: "paragraph", content: "Wenn die Wand Unebenheiten von mehr als 2 cm aufweist oder wenn sie lange nass und schimmeliga war, ist Verputzen nötig – Spachteln reicht dann nicht. Spachtel kann nur einen unebenen, aber grundsätzlich ebenen Untergrund korrigieren." },
      { type: "tip", content: "🖌️ Profi-Tipp: Gespachtelte Wände immer vor dem Streichen grundieren! Ohne Grundierung braucht die Farbe mindestens 30 % mehr, und das ungleichmäßige Saugen ergibt ein fleckiges Ergebnis." },
    ],
  },
  {
    id: 21,
    title: "Pool bauen und pflegen: Was erwartet Sie wirklich?",
    excerpt: "Ein Außenpool kostet nicht nur im Sommer Geld. Die versteckten Wartungskosten überraschen die meisten Besitzer.",
    category: "Pool & Schwimmbad",
    readTime: "8 Min.",
    date: "25. Mai 2024",
    emoji: "🏊",
    featured: false,
    img: "https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?auto=format&fit=crop&w=1200&q=80",
    color: "from-cyan-500 to-blue-400",
    body: [
      { type: "paragraph", content: "Ein Außenpool ist eine der größten Investitionen rund ums Haus – und eine, die am meisten Wartungsaufwand erfordert. Wenn Sie die Wartung nicht im Voraus planen, wird der Pool schnell zu einem schlecht funktionierenden Algenproblem." },
      { type: "heading", content: "Eingebaut vs. Folie vs. Komposit" },
      { type: "list", items: [
        "Stahlbeton (eingebaut): langlebigste Variante (50+ Jahre), teuerste, individuelle Größe/Form",
        "Komposit (komplett lieferbar): in 5–10 Tagen fertig, 20–30 Jahre Lebensdauer, feste Maße",
        "Folie: günstigste Option, aber alle 8–15 Jahre muss die Folie gewechselt werden – auch das ist teuer",
        "Stahlwand: schnell und günstig, aber weniger ansehnlich und kürzere Lebensdauer",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?auto=format&fit=crop&w=900&q=80", caption: "Das richtige Filtersystem ist der Schlüssel zu kristallklarem Wasser" },
      { type: "heading", content: "Jährliche Wartungskosten" },
      { type: "list", items: [
        "Chemikalien (Chlor, Algenschutzmittel, pH-Regulatoren): 300–600 €/Sommer",
        "Filtergrandwechsel alle 3–5 Jahre: 100–200 €",
        "Abdeckplane (falls nicht vorhanden): 200–600 €",
        "Stromverbrauch der elektrischen Pumpe: ca. 80–120 €/Sommer",
        "Jährliche Fachmannprüfung: 80–150 €",
      ]},
      { type: "tip", content: "💧 Tipp: Das Salzwassersystem ist in der Anschaffung teurer, reduziert aber den jährlichen Chemikalienaufwand auf einen Bruchteil. Es amortisiert sich in 3–4 Sommern, und die Wasserqualität ist besser." },
    ],
  },
  {
    id: 22,
    title: "Polstern und Möbelrenovierung: Wann lohnt es sich, wann nicht?",
    excerpt: "Ein hochwertiges Sofa neu zu polstern kann halb so viel kosten wie ein neues. Aber nicht für jedes Möbelstück lohnt es sich.",
    category: "Polsterer",
    readTime: "5 Min.",
    date: "5. März 2024",
    emoji: "🛋️",
    featured: false,
    img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80",
    color: "from-rose-500 to-pink-400",
    body: [
      { type: "paragraph", content: "Das Möbelpolstern ist eine immer beliebtere Alternative zum Kauf neuer Möbel – besonders wenn das Gestell noch in gutem Zustand ist. Die Renovierung eines hochwertigen Sofas oder Sessels kann 40–60 % günstiger sein als ein vergleichbar hochwertiges neues Möbelstück." },
      { type: "heading", content: "Lohnt es sich zu renovieren?" },
      { type: "list", items: [
        "JA: wenn das Gestell aus Massivholz oder massivem Stahl ist – das hält 50–100 Jahre",
        "JA: wenn es ein designtes oder altes Qualitätsmöbelstück ist (z. B. skandinavisches Design der 70er Jahre)",
        "NEIN: wenn das Gestell aus MDF oder Spanplatte ist und schwankt – lohnt sich nicht",
        "NEIN: wenn das neuere Möbelstück funktional besser ist (z. B. ausziehbares Bett, Regalfach)",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80", caption: "Ein gutes Sofagestell lebt durch Neupolsterung noch jahrzehntelang" },
      { type: "heading", content: "Was sollten Sie den Polsterer fragen?" },
      { type: "list", items: [
        "Muss das Federwerk ausgetauscht werden? (Das ist der teuerste Teil, aber wenn es durchdrückt, unverzichtbar)",
        "Welchen Stoff empfiehlt er? (Mikrofaser oder Leder ist am haltbarsten, Leinen am günstigsten)",
        "Ist die Rahmenreparatur im Preis enthalten?",
        "Wie lange dauert es? (Normalerweise 2–3 Wochen wegen der Reihenfolge)",
      ]},
      { type: "tip", content: "🛋️ Tipp: Nehmen Sie einen Stoff mit nach Hause aus dem Stoffladen und schauen Sie ihn im natürlichen Licht an! Ein im Geschäft attraktives Material kann zu Hause ganz anders aussehen." },
    ],
  },
  {
    id: 23,
    title: "Reifenmontage und Reifenwechsel: Wann und wie wechseln?",
    excerpt: "Bei vollen Reifenwerkstätten zu Winterbeginn kann man wochenlang warten. Wir zeigen, wie Sie vorausplanen und worauf Sie vor dem Reifenwechsel achten sollten.",
    category: "Kfz-Reparatur",
    readTime: "4 Min.",
    date: "20. Oktober 2024",
    emoji: "🚗",
    featured: false,
    img: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?auto=format&fit=crop&w=1200&q=80",
    color: "from-gray-600 to-slate-500",
    body: [
      { type: "paragraph", content: "Im Oktober-November sind die Reifenwerkstätten stundenlang voll ausgebucht – viele merken es erst, wenn der erste Schnee fällt. Der vorausplanende Autofahrer vermeidet die Warteschlange und kommt günstiger weg." },
      { type: "heading", content: "Wann die Reifen wechseln?" },
      { type: "list", items: [
        "Winterreifen: vor dem 1. November aufziehen (gesetzliche Empfehlung)",
        "Sommerreifen wieder drauf: wenn die Nächte dauerhaft über +7 °C sind (in der Regel April)",
        "Unabhängig vom Wetter: wenn die Profiltiefe unter 4 mm gesunken ist",
        "Wenn der Reifen über 6 Jahre alt ist: er reißt, auch wenn das Profil noch gut aussieht",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?auto=format&fit=crop&w=900&q=80", caption: "Die Profiltiefe können Sie auch mit einer Münze prüfen" },
      { type: "heading", content: "Worauf beim Reifenkauf achten?" },
      { type: "list", items: [
        "EU-Reifenkennung: Nasshaftung (A ist am besten, G am schlechtesten) und Geräuschpegel",
        "Herstellungsjahr (DOT-Nummer): 4 Ziffern – z. B. '2423' = 24. Woche 2023",
        "Größenübereinstimmung: nicht vom im Fahrzeugdokument angegebenen Maß abweichen",
        "Marken: Michelin, Continental, Bridgestone, Nokian – diese halten den Wert",
      ]},
      { type: "tip", content: "⚙️ Auswuchten und Spureinstellung: IMMER nach dem Reifenwechsel machen lassen – ohne sie verschleißt der Reifen ungleichmäßig und das Auto fährt nicht geradeaus." },
    ],
  },
  {
    id: 24,
    title: "Professionell reinigen: Diese Oberflächen reinigt jeder falsch",
    excerpt: "Das Klimaanlagenfilter, Kalkablagerungen in der Kaffeemaschine, Schimmel in der Waschmaschinenrommel – das sind die am schwierigsten zu erkennenden, aber wichtigsten Reinigungsstellen.",
    category: "Reinigung",
    readTime: "5 Min.",
    date: "12. Januar 2024",
    emoji: "🧹",
    featured: false,
    img: "https://images.unsplash.com/photo-1527515545081-5db817172677?auto=format&fit=crop&w=1200&q=80",
    color: "from-teal-500 to-emerald-400",
    body: [
      { type: "paragraph", content: "Die meisten Menschen reinigen regelmäßig – aber bestimmte Oberflächen werden von fast niemandem richtig gereinigt. Diese Stellen sammeln die meisten Bakterien, Schimmel und Allergene." },
      { type: "heading", content: "Die 7 am häufigsten vernachlässigten Bereiche" },
      { type: "list", items: [
        "1. Klimaanlagenfilter: monatlich reinigen (Schimmel- und Bakterienquelle!)",
        "2. Waschmaschinen-Gummidichtung: wöchentlich trocken wischen, monatlich mit Desinfektionsmittel reinigen",
        "3. Hinteres Kühlschraub-Gitter: einmal jährlich absaugen (Energieersparnis!)",
        "4. Badezimmer-Lüftungsgitter: jährlich abnehmen und in warmem Wasser waschen",
        "5. Fettfilter der Dunstabzugshaube: monatlich in warmem Seifenwasser einweichen",
        "6. Matratze: einmal jährlich professionell reinigen (Milben und Staubpartikel)",
        "7. Gepolsterte Möbel: jährliche Wirkstoff-Polsterreinigung",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1527515545081-5db817172677?auto=format&fit=crop&w=900&q=80", caption: "Klimaanlage und Waschmaschine sind in den meisten Haushalten vernachlässigte Allergenquellen" },
      { type: "tip", content: "🧹 Profi-Tipp: Die beste Lösung zur Reinigung der Waschmaschinenrommel: monatlich einmal ein leerer Waschgang bei 90 °C mit Essig (2 dl weißer Weinessig). Kein Geruch und tötet Schimmel ab." },
    ],
  },
  {
    id: 25,
    title: "Wie Sie als Handwerker mehr Kunden gewinnen – 7 bewährte Methoden",
    excerpt: "Die meisten Meister verbreiten sich durch Mundpropaganda. Aber wer online präsent ist, erhält 3–4-mal so viele Anfragen. Wir zeigen, wie Sie in den digitalen Raum eintreten.",
    category: "Video & Marketing",
    readTime: "9 Min.",
    date: "1. April 2025",
    emoji: "🎬",
    featured: false,
    img: "https://images.unsplash.com/photo-1611162616475-46b635cb6868?auto=format&fit=crop&w=1200&q=80",
    color: "from-violet-600 to-purple-500",
    body: [
      { type: "paragraph", content: "Mundpropaganda funktioniert noch immer – aber laut Fachmeister.eu-Daten erhalten Meister, die auch online aktiv präsent sind, 3–4-mal so viele Anfragen wie jene, die sich nur auf Bekannte verlassen." },
      { type: "heading", content: "1. Referenzfotos hochladen" },
      { type: "paragraph", content: "Das ist der einfachste und nützlichste Schritt. Auch mit dem Handy lassen sich professionelle Vorher-Nachher-Fotos machen. Suchen Sie natürliches Licht, richten Sie den Ort her und fotografieren Sie auch aus der Vogelperspektive." },
      { type: "image", src: "https://images.unsplash.com/photo-1611162616475-46b635cb6868?auto=format&fit=crop&w=900&q=80", caption: "Online-Präsenz ist heute für jeden Handwerker ein Grunderfordernis" },
      { type: "heading", content: "Die 7 Methoden zusammengefasst" },
      { type: "list", items: [
        "1. Referenzfotos: Vorher-Nachher, mindestens 10 Stück im Profil",
        "2. Google-Profil (Google My Business): kostenlos, aber heute schon Pflicht",
        "3. TikTok oder Instagram: wöchentlich 2–3 Kurzvideos (30 Sek.) – nach 3 Monaten ist der Effekt spürbar",
        "4. Bewertungen sammeln: bitten Sie Ihre Kunden – nach 5 Bewertungen springt Ihr Profil nach oben",
        "5. Schnelle Antwort: wer innerhalb von 1 Stunde antwortet, erhält 70 % mehr Aufträge",
        "6. Fachwissen teilen: 1–2 Sätze Tipp aus dem jeweiligen Beruf (Vertrauensaufbau)",
        "7. Weiterempfehlungen: wenn Sie eine Arbeit nicht annehmen können, geben Sie sie weiter – es kommt zurück",
      ]},
      { type: "tip", content: "📱 Schnellstart: Laden Sie Ihre 3 besten Referenzfotos noch heute hoch. Dieser eine Schritt erhöht sofort die Sichtbarkeit Ihres Profils auf Fachmeister.eu." },
    ],
  },
  {
    id: 12,
    title: "5 Videoideen, die für jeden Handwerker funktionieren – in unter 1 Stunde täglich umsetzbar",
    excerpt: "Wiederkehrende Inhaltstypen, die immer wieder produziert werden können – und trotzdem immer frisch wirken. Mit genauen Drehbüchern.",
    category: "Video & Marketing",
    readTime: "7 Min.",
    date: "29. Januar 2025",
    emoji: "🎬",
    featured: false,
    img: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80",
    color: "from-sky-500 to-blue-400",
    body: [
      { type: "paragraph", content: "Sie müssen nicht jeden Tag eine neue Idee für die sozialen Medien erfinden. Die besten Handwerkerprofile verwenden wiederkehrende Inhaltstypen – Formate, die immer wieder produziert werden können." },
      { type: "heading", content: "Die 5 am besten performenden Formate" },
      { type: "image", src: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=900&q=80", caption: "Das regelmäßige Befüllen der Inhaltsbibliothek bringt organisches Wachstum" },
      { type: "list", items: [
        "1. Vorher-Nachher: die Arbeit im Vergleich in 15 Sekunden – einfacher Schnitt",
        "2. 'Das sollten Sie nicht tun' – Warnclip, der den häufigsten Fehler zeigt",
        "3. Werkzeugvorstellung: warum es sich lohnt, einen Profi zu beauftragen (z. B. Vorstellung einer Spezialmaschine)",
        "4. Kurze Kundenstimme zur fertigen Arbeit – authentisch, überzeugend",
        "5. Ein Tag im Leben des Handwerkers – Zeitraffer, von morgens bis abends",
      ]},
      { type: "heading", content: "Musterdrehbuch: Vorher-Nachher" },
      { type: "paragraph", content: "0–3 Sek.: Nahaufnahme des Problems ('So sah das Badezimmer aus'). 3–10 Sek.: Beschleunigter Prozess, während der Arbeit. 10–15 Sek.: Das fertige Ergebnis, aus der Totale. Untertitel: 'Renovierung in 3 Tagen – Wien 14. Bezirk. Fragen Sie nach einem Angebot!'" },
      { type: "tip", content: "⏱️ Zeitschätzung: Ein Vorher-Nachher-Video braucht tatsächlich nur 45–60 Minuten, wenn die Fotos bereits vorhanden sind. Bearbeitungsprogramm: CapCut (kostenlos, auch auf dem Handy verfügbar)." },
    ],
  },
];

function ArticleDetail({ article, onClose }: { article: Article; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-start justify-center overflow-y-auto py-8 px-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl relative">
        {/* Hero image */}
        <div className="relative h-64 rounded-t-3xl overflow-hidden">
          <img src={article.img} alt={article.title} className="w-full h-full object-cover" />
          <div className={`absolute inset-0 bg-gradient-to-t ${article.color} opacity-50`} />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            onClick={onClose}
            className="absolute top-4 left-4 flex items-center gap-1.5 bg-black/40 hover:bg-black/60 text-white rounded-full px-3 py-1.5 text-sm font-semibold transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Zurück
          </button>
        </div>

        {/* Article header */}
        <div className="px-7 pt-6 pb-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl">{article.emoji}</span>
            <span className="bg-[#f97316]/10 text-[#f97316] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full">
              {article.category}
            </span>
            <span className="flex items-center gap-1 text-gray-400 text-xs ml-auto">
              <Clock className="w-3.5 h-3.5" /> {article.readTime}
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#0f1f4a] leading-tight mb-2">{article.title}</h1>
          <p className="text-gray-400 text-xs">{article.date}</p>
        </div>

        <div className="px-7 pb-8 space-y-5">
          {article.body.map((section, i) => {
            if (section.type === "paragraph") {
              return (
                <p key={i} className="text-gray-700 leading-relaxed text-base">
                  {section.content}
                </p>
              );
            }
            if (section.type === "heading") {
              return (
                <h2 key={i} className="text-lg font-black text-[#0f1f4a] mt-6 mb-1">
                  {section.content}
                </h2>
              );
            }
            if (section.type === "image") {
              return (
                <figure key={i} className="my-4">
                  <img
                    src={section.src}
                    alt={section.caption}
                    className="w-full rounded-2xl object-cover max-h-64"
                  />
                  {section.caption && (
                    <figcaption className="text-center text-xs text-gray-400 mt-2">{section.caption}</figcaption>
                  )}
                </figure>
              );
            }
            if (section.type === "list") {
              return (
                <ul key={i} className="space-y-2">
                  {section.items?.map((item, j) => (
                    <li key={j} className="flex items-start gap-2.5 text-gray-700 text-sm">
                      <span className="mt-1 w-2 h-2 bg-[#f97316] rounded-full shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              );
            }
            if (section.type === "tip") {
              return (
                <div key={i} className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-amber-900 text-sm leading-relaxed">
                  {section.content}
                </div>
              );
            }
            return null;
          })}

          {/* CTA */}
          <div
            className="mt-8 rounded-2xl p-5 text-white text-center"
            style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}
          >
            <p className="font-black text-base mb-1">Suchen Sie einen Handwerker?</p>
            <p className="text-blue-200 text-sm mb-3">Finden Sie die besten Handwerker in Österreich und Deutschland!</p>
            <a
              href="/szakmester/szakmester-kereso"
              className="inline-block bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-6 py-2.5 rounded-xl text-sm transition-all"
            >
              Handwerker suchen →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TippekTrukkok() {
  useSeo({
    title: "Tipps & Tricks – Fachliche Ratschläge für Hausbesitzer und Handwerker",
    description: "Nützliche Tipps und Tricks für Elektroinstallation, Malerei, Sanitär und 9 weitere Berufe. Kostenlose Artikel von Experten. Wie wählt man einen zuverlässigen Handwerker?",
    keywords: "Elektroinstallation Tipps, Malerei Ratschläge, Sanitär Tricks, Maurer Tipps, Handwerker Tipp, Renovierungsberatung, wie wählt man einen Handwerker",
    canonical: "/tippek-trukkok",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Blog",
      "name": "Tipps & Tricks – Fachmeister.eu Wissensdatenbank",
      "description": "Fachartikel für Hausbesitzer und Handwerker",
      "url": "https://www.fachmeister.eu/tipps-tricks",
      "publisher": {
        "@type": "Organization",
        "name": "Fachmeister.eu"
      }
    }
  });
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  // Dynamisches SEO pro Artikel
  useEffect(() => {
    const baseTitle = "Tipps & Tricks – Fachmeister.eu";
    const baseDesc = "Nützliche Tipps und Tricks für Elektroinstallation, Malerei, Sanitär und 9 weitere Berufe. Kostenlose Artikel von Experten.";
    if (selectedArticle) {
      document.title = `${selectedArticle.title} – Fachmeister.eu`;
      document.querySelector('meta[name="description"]')?.setAttribute("content", selectedArticle.excerpt);
      document.querySelector('meta[property="og:title"]')?.setAttribute("content", `${selectedArticle.title} – Fachmeister.eu`);
      document.querySelector('meta[property="og:description"]')?.setAttribute("content", selectedArticle.excerpt);
      document.querySelector('meta[property="og:image"]')?.setAttribute("content", selectedArticle.img);
    } else {
      document.title = baseTitle;
      document.querySelector('meta[name="description"]')?.setAttribute("content", baseDesc);
      document.querySelector('meta[property="og:title"]')?.setAttribute("content", baseTitle);
      document.querySelector('meta[property="og:description"]')?.setAttribute("content", baseDesc);
    }
  }, [selectedArticle]);

  const filtered = ARTICLES.filter((a) => {
    const matchSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.excerpt.toLowerCase().includes(search.toLowerCase());
    const matchCat = !activeCategory || a.category === activeCategory;
    return matchSearch && matchCat;
  });

  const featured = filtered.filter((a) => a.featured);
  const rest = filtered.filter((a) => !a.featured);

  return (
    <div className="min-h-screen bg-gray-50">
      {selectedArticle && (
        <ArticleDetail article={selectedArticle} onClose={() => setSelectedArticle(null)} />
      )}

      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden py-16 px-4"
        style={{ background: "linear-gradient(135deg,#0f1f4a 0%,#1e3a8a 100%)" }}
      >
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)", backgroundSize: "28px 28px" }} />
        <div className="container mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-4">
            <BookOpen className="w-4 h-4 text-[#fbbf24]" />
            <span className="text-[#fbbf24] text-xs font-black uppercase tracking-widest">Fachliche Wissensdatenbank</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-3">Tipps &amp; Tricks</h1>
          <p className="text-blue-200 text-base mb-8 max-w-2xl mx-auto">
            Nützliche Ratschläge für Hausbesitzer und Handwerker gleichermaßen. Klicken Sie auf einen Artikel für den vollständigen Inhalt!
          </p>
          <div className="max-w-lg mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Artikel durchsuchen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-14 text-base rounded-2xl bg-white text-gray-900 border-none shadow-xl"
            />
          </div>
          <div className="flex justify-center gap-8 mt-8 text-center">
            {[
              { val: `${ARTICLES.length}+`, label: "Artikel" },
              { val: "9", label: "Kategorien" },
              { val: "Kostenlos", label: "Lesen" },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-black text-white">{s.val}</div>
                <div className="text-blue-300 text-xs">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Category pills ── */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-3 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveCategory(null)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all ${
              !activeCategory ? "bg-[#0f1f4a] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            🔍 Alle
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              onClick={() => setActiveCategory(activeCategory === cat.label ? null : cat.label)}
              className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-all ${
                activeCategory === cat.label
                  ? "bg-[#f97316] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Leaderboard ad ── */}
      <div className="container mx-auto px-4 pt-6">
        <AdBanner variant="leaderboard" />
      </div>

      <div className="container mx-auto px-4 py-10">
        {/* ── Featured articles ── */}
        {featured.length > 0 && (
          <div className="mb-10">
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#f97316]" /> Hervorgehobene Artikel
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {featured.map((article) => (
                <div
                  key={article.id}
                  onClick={() => setSelectedArticle(article)}
                  className="group cursor-pointer rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all hover:-translate-y-1 bg-white"
                >
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={article.img}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${article.color} opacity-60`} />
                    <div className="absolute top-3 left-3">
                      <span className="bg-[#f97316] text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                        ⭐ Hervorgehoben
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 flex items-center gap-2">
                      <span className="text-2xl">{article.emoji}</span>
                      <span className="text-white font-bold text-xs bg-black/30 px-2 py-0.5 rounded-full">{article.category}</span>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="bg-white/90 text-[#0f1f4a] font-black text-sm px-4 py-2 rounded-full shadow">
                        Lesen →
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-black text-gray-900 text-base leading-snug mb-2 group-hover:text-[#1e3a8a] transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-gray-500 text-sm line-clamp-2 mb-3">{article.excerpt}</p>
                    <div className="border-t border-gray-100 pt-3 mb-3">
                      <ShareButtons
                        title={article.title}
                        text={article.excerpt}
                        url={typeof window !== "undefined" ? `${window.location.origin}/szakmester/tippek-trukkok` : "https://fachmeister.eu/tipps-tricks"}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {article.readTime}</span>
                      <span className="flex items-center gap-1 text-[#1e3a8a] font-bold group-hover:gap-2 transition-all">
                        Lesen <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Billboard between featured and rest ── */}
        {featured.length > 0 && rest.length > 0 && (
          <div className="mb-8">
            <AdBanner variant="billboard" />
          </div>
        )}

        {/* ── All articles grid ── */}
        {rest.length > 0 && (
          <div>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4">
              {featured.length > 0 ? "Weitere Artikel" : "Artikel"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {rest.map((article, idx) => (
                <div key={article.id} className="contents">
                  <div
                    key={`a-${article.id}`}
                    onClick={() => setSelectedArticle(article)}
                    className="group cursor-pointer bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden"
                  >
                    <div className="relative h-40 overflow-hidden">
                      <img
                        src={article.img}
                        alt={article.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-2 left-3 flex items-center gap-1.5">
                        <span className="text-xl">{article.emoji}</span>
                        <span className="text-white text-[10px] font-bold">{article.category}</span>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="bg-white/90 text-[#0f1f4a] font-black text-xs px-3 py-1.5 rounded-full shadow">
                          Lesen →
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-black text-gray-900 text-sm leading-snug mb-1.5 group-hover:text-[#1e3a8a] transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-gray-500 text-xs line-clamp-2 mb-3">{article.excerpt}</p>
                      <div className="border-t border-gray-100 pt-2.5 mb-2.5">
                        <ShareButtons
                          title={article.title}
                          text={article.excerpt}
                          url={typeof window !== "undefined" ? `${window.location.origin}/szakmester/tippek-trukkok` : "https://fachmeister.eu/tipps-tricks"}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {article.readTime}</span>
                        <span className="flex items-center gap-1 text-[#1e3a8a] font-semibold">
                          Lesen <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Native ad after every 3rd article */}
                  {(idx + 1) % 3 === 0 && idx !== rest.length - 1 && (
                    <Link key={`native-ad-${idx}`} href="/hirdetes-feladasa">
                      <div className="cursor-pointer bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a] rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between p-5 h-full min-h-[220px]">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-3 block">Werbung</span>
                          <div className="text-3xl mb-3">🏗️</div>
                          <h3 className="font-black text-white text-sm leading-snug mb-2">
                            Fachmeister.eu Premium-Position – Ihr Unternehmen könnte hier stehen!
                          </h3>
                          <p className="text-blue-200 text-xs leading-relaxed">
                            Täglich 50.000+ Besucher, gezielte Reichweite, zuverlässiger Kundenstamm.
                          </p>
                        </div>
                        <div className="mt-4">
                          <span className="inline-block bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black text-xs px-4 py-2 rounded-lg transition-colors">
                            Angebot anfragen →
                          </span>
                          <div className="mt-2 text-[10px] text-white/30">fachmeister.eu/werbematerialien</div>
                        </div>
                      </div>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-4">🔍</p>
            <p className="text-xl font-bold">Keine Ergebnisse</p>
            <p className="text-sm mt-2">Bitte einen anderen Suchbegriff versuchen!</p>
          </div>
        )}

        {/* ── Newsletter CTA ── */}
        <div
          className="mt-12 rounded-3xl p-8 text-white text-center"
          style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}
        >
          <div className="text-4xl mb-3">📬</div>
          <h3 className="text-2xl font-black mb-2">Bleiben Sie über neue Artikel informiert!</h3>
          <p className="text-blue-200 text-sm mb-5 max-w-md mx-auto">
            Einmal pro Woche senden wir nützliche Tipps – ohne Spam, nur das Wesentliche.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto">
            <Input placeholder="email@beispiel.de" className="flex-1 bg-white/20 border-white/30 text-white placeholder:text-white/50 rounded-xl" />
            <button className="px-6 py-2.5 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black rounded-xl transition-all shrink-0">
              Abonnieren
            </button>
          </div>
        </div>
      </div>
      <FloatingAd />
    </div>
  );
}
