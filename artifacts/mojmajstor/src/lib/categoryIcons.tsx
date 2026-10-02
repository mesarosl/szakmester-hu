import type { ElementType } from "react";
import { getApprovedCategoryIconPath } from "../../../../lib/category-icons/src";
import {
  Zap, Droplets, Flame, Hammer, Paintbrush, Layers, Home, Lock,
  ShieldAlert, Thermometer, Wind, Sun, Waves, Droplet, LayoutDashboard,
  DoorOpen, Sparkles, Leaf, Layout, CloudRain, AppWindow, Wrench,
  Armchair, Settings, Settings2, Shirt, Factory, Car, Truck,
  BatteryCharging, Snowflake, Activity, ClipboardCheck, Building2,
  Recycle, Scissors, Eye, Flower2, PenTool, Pen, HeartPulse, Dumbbell,
  PawPrint, Baby, Heart, Package, ChefHat, PartyPopper, Gem, Camera,
  Music2, Globe, BarChart2, Scale, Monitor, Share2, BookOpen,
  UtensilsCrossed, Store, CakeSlice, Apple, Stethoscope, Brain, Shield,
  Palette, Star, MoreHorizontal, Triangle, Drill, Grid3x3,
  Paintbrush2, CircleDot, HardHat, PaintRoller,
} from "lucide-react";
import { ALL_CATEGORIES } from "@/lib/categories";

export type LucideIcon = ElementType;

const ICON_MAP: Record<string, ElementType> = {
  /* ── Ház & Lakás ──────────────────────────────────────── */
  "villanyszerelo":       Zap,
  "vizvezetekszerelo":    Droplets,
  "gazszerelo":           Flame,
  "komuves":              HardHat,
  "vakolo":               PaintRoller,
  "gipszkartonos":        Layers,
  "festo":                Paintbrush,
  "tapetazo":             Paintbrush,
  "festo-mazolo":         Paintbrush,
  "burkolo":              Grid3x3,
  "burkolo-csempéző":     Grid3x3,
  "padlos":               Layers,
  "acs":                  Hammer,
  "tetofedo":             Triangle,
  "szigetelo":            Layers,
  "acs-tetofedo":         Triangle,
  "asztalos":             Armchair,
  "lakatos":              Lock,
  "riaszto":              ShieldAlert,
  "klima":                Thermometer,
  "napelem":              Sun,
  "napelem-karbantartas": Drill,
  "medence":              Waves,
  "kutfuras":             Droplet,
  "beepitebutor":         LayoutDashboard,
  "garazskapu":           DoorOpen,
  "ablakcsere":           AppWindow,
  "lomtalanitaas":        Truck,
  "fakivagas":            Drill,
  "tuzifa":               Package,
  "takaritas":            Sparkles,
  "kertesz":              Leaf,
  "belsoepitesz":         Layout,
  "vizszigete":           CloudRain,
  "keményseprő":          Wind,
  "uveges":               AppWindow,
  "badogos":              Settings2,
  "tetoterbep":           Home,
  "karpitos":             Armchair,
  "epuletgepesz":         Settings,
  "szonyegtisztitas":     Sparkles,
  "vegytisztitas":        Shirt,
  "ipari-takaritas":      Factory,
  "haz-szolgaltatas":     Wrench,
  "haz-egyeb":            Home,

  /* ── Autó & Jármű ─────────────────────────────────────── */
  "autoszerelo":          Wrench,
  "autofenyezo":          Paintbrush2,
  "autokarpitos":         Armchair,
  "gumiszereolo":         CircleDot,
  "kezi-automoso":        Droplets,
  "autobonto":            Recycle,
  "autovillamossag":      BatteryCharging,
  "autouveq":             AppWindow,
  "klimatoltes":          Snowflake,
  "futomubeallit":        Settings,
  "vontato":              Truck,
  "vontatо":              Truck,
  "diagnosztika":         Activity,
  "muszaki":              ClipboardCheck,
  "teherszereleo":        Truck,
  "autoszalon":           Building2,
  "auto-szolgaltatas":    Settings,
  "auto-egyeb":           Car,

  /* ── Egyéb szolgáltatások ─────────────────────────────── */
  "fodrasz":              Scissors,
  "kormos":               Sparkles,
  "muszempilla":          Eye,
  "kozmetikus":           Flower2,
  "sminktetovaalt":       PenTool,
  "tetovalo":             Pen,
  "masszor":              HeartPulse,
  "szem-edzo":            Dumbbell,
  "yoga":                 Activity,
  "kutyaszalon":          PawPrint,
  "allatsitater":         PawPrint,
  "babysitter":           Baby,
  "idos-gondozo":         Heart,
  "viraguzlet":           Flower2,
  "szallitas":            Package,
  "szakacs":              ChefHat,
  "rendezvenyszervez":    PartyPopper,
  "eskuvoszervező":       Gem,
  "fotos-videos":         Camera,
  "zenész-dj":            Music2,
  "fordito":              Globe,
  "konyvelo":             BarChart2,
  "ugyved":               Scale,
  "informatikus":         Monitor,
  "koz-media":            Share2,
  "varrono":              Scissors,
  "nyelvtanar":           BookOpen,
  "pincer":               UtensilsCrossed,
  "kisuzlet":             Store,
  "cukrasz":              CakeSlice,
  "dietetikus":           Apple,
  "orvos-venapunkcio":    Stethoscope,
  "pszichologus":         Brain,
  "biztositas":           Shield,
  "festomuvesz":          Palette,
  "gepi-funyiras":        Leaf,
  "altalanos-svc":        Star,
  "egyeb-svc":            MoreHorizontal,
};

function idFromLabel(label: string): string | undefined {
  const normalized = label.trim().toLocaleLowerCase();
  return ALL_CATEGORIES.find((c) => c.label.trim().toLocaleLowerCase() === normalized)?.id;
}

export interface CategoryIconProps {
  id?: string | number;
  label?: string;
  size?: number;
  stroke?: string;
  strokeWidth?: number;
  className?: string;
}

export function CategoryIcon({
  id,
  label,
  size = 22,
  stroke = "#1e3a8a",
  strokeWidth = 1.5,
  className,
}: CategoryIconProps) {
  const resolvedId = id ?? (label ? idFromLabel(label) : undefined);
  if (resolvedId !== undefined) {
    const src = getApprovedCategoryIconPath(resolvedId, import.meta.env.BASE_URL);
    if (src) return <img src={src} width={size} height={size} alt="" className={className} aria-hidden="true" />;
    // Keep unmatched country categories 1049/1050 on their established local line art.
    const LegacyIcon = Number(resolvedId) === 1049 ? Grid3x3 : Number(resolvedId) === 1050 ? Wrench : null;
    if (LegacyIcon) return <LegacyIcon size={size} stroke={stroke} strokeWidth={strokeWidth} fill="none" className={className} aria-hidden="true" />;
  }
  const Icon: ElementType | undefined = resolvedId ? ICON_MAP[resolvedId] : undefined;
  if (!Icon) return null;
  return (
    <Icon
      size={size}
      strokeWidth={strokeWidth}
      stroke={stroke}
      fill="none"
      className={className}
    />
  );
}
