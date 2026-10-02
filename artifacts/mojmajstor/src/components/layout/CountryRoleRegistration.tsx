import { ChevronDown, UserPlus } from "lucide-react";
import { Link } from "wouter";
import { useEffect, useState } from "react";
import type { CountryLocale } from "@/lib/country-catalogue";

export type RegistrationRole = "master" | "worker" | "customer";
export const REGISTRATION_ROLES: RegistrationRole[] = ["master", "worker", "customer"];

type RoleCopy = { label: string; heading: string };
export type CountryRoleCopy = {
  register: string;
  paused: string;
  pausedShort: string;
  roles: Record<RegistrationRole, RoleCopy>;
};

const menuLabels: Record<CountryLocale, CountryRoleCopy> = {
  si: {
    register: "Registracija",
    paused: "Registracija trenutno ni na voljo",
    pausedShort: "Začasno ustavljeno",
    roles: {
      master: { label: "Sem izvajalec storitev", heading: "Registracija izvajalca storitev" },
      worker: { label: "Iščem delo", heading: "Registracija iskalca zaposlitve" },
      customer: { label: "Iščem izvajalca", heading: "Registracija naročnika" },
    },
  },
  hr: {
    register: "Registracija",
    paused: "Registracija trenutačno nije dostupna",
    pausedShort: "Pauzirano",
    roles: {
      master: { label: "Ja sam majstor", heading: "Registracija majstora" },
      worker: { label: "Tražim posao", heading: "Registracija tražitelja posla" },
      customer: { label: "Tražim majstora", heading: "Registracija naručitelja" },
    },
  },
  ba: {
    register: "Registracija",
    paused: "Registracija trenutno nije dostupna",
    pausedShort: "Pauzirano",
    roles: {
      master: { label: "Ja sam majstor", heading: "Registracija majstora" },
      worker: { label: "Tražim posao", heading: "Registracija osobe koja traži posao" },
      customer: { label: "Tražim majstora", heading: "Registracija naručioca" },
    },
  },
  me: {
    register: "Registracija",
    paused: "Registracija trenutno nije dostupna",
    pausedShort: "Pauzirano",
    roles: {
      master: { label: "Ja sam majstor", heading: "Registracija majstora" },
      worker: { label: "Tražim posao", heading: "Registracija osobe koja traži posao" },
      customer: { label: "Tražim majstora", heading: "Registracija naručioca" },
    },
  },
  mk: {
    register: "Регистрација",
    paused: "Регистрацијата моментално не е достапна",
    pausedShort: "Паузирано",
    roles: {
      master: { label: "Јас сум мајстор", heading: "Регистрација на мајстор" },
      worker: { label: "Барам работа", heading: "Регистрација на барател на работа" },
      customer: { label: "Барам мајстор", heading: "Регистрација на нарачател" },
    },
  },
  "rs-lat": {
    register: "Registracija",
    paused: "Registracija trenutno nije dostupna",
    pausedShort: "Pauzirano",
    roles: {
      master: { label: "Ja sam majstor", heading: "Registracija majstora" },
      worker: { label: "Tražim posao", heading: "Registracija osobe koja traži posao" },
      customer: { label: "Tražim majstora", heading: "Registracija naručioca" },
    },
  },
  "rs-cyr": {
    register: "Регистрација",
    paused: "Регистрација тренутно није доступна",
    pausedShort: "Паузирано",
    roles: {
      master: { label: "Ја сам мајстор", heading: "Регистрација мајстора" },
      worker: { label: "Тражим посао", heading: "Регистрација особе која тражи посао" },
      customer: { label: "Тражим мајстора", heading: "Регистрација наручиоца" },
    },
  },
};

export function getCountryRoleCopy(locale: CountryLocale) {
  return menuLabels[locale];
}

const serbianLatinToCyrillic: Record<string, string> = {
  a: "а", b: "б", c: "ц", č: "ч", ć: "ћ", d: "д", dž: "џ", đ: "ђ", e: "е",
  f: "ф", g: "г", h: "х", i: "и", j: "ј", k: "к", l: "л", lj: "љ", m: "м",
  n: "н", nj: "њ", o: "о", p: "п", r: "р", s: "с", š: "ш", t: "т", u: "у",
  v: "в", z: "з", ž: "ж",
  A: "А", B: "Б", C: "Ц", Č: "Ч", Ć: "Ћ", D: "Д", Dž: "Џ", DŽ: "Џ", Đ: "Ђ",
  E: "Е", F: "Ф", G: "Г", H: "Х", I: "И", J: "Ј", K: "К", L: "Л", Lj: "Љ",
  LJ: "Љ", M: "М", N: "Н", Nj: "Њ", NJ: "Њ", O: "О", P: "П", R: "Р", S: "С",
  Š: "Ш", T: "Т", U: "У", V: "В", Z: "З", Ž: "Ж",
};

function useSelectedSerbianScript(locale: CountryLocale, text: string) {
  if (locale !== "rs-cyr") return text;
  return text.replace(
    /DŽ|Dž|dž|LJ|Lj|lj|NJ|Nj|nj|[A-Za-zČĆĐŠŽčćđšž]/g,
    (character) => serbianLatinToCyrillic[character] ?? character,
  );
}

export function getCountryRolePageCopy(
  locale: CountryLocale,
  role: RegistrationRole,
  noticeDetail: string,
  actionLabel: string,
) {
  const copy = menuLabels[locale];
  return {
    heading: useSelectedSerbianScript(locale, copy.roles[role].heading),
    body: useSelectedSerbianScript(locale, `${copy.paused}. ${noticeDetail}`),
    action: useSelectedSerbianScript(locale, actionLabel),
  };
}

export function CountryRoleRegistration({
  locale,
  hrefForRole,
  ariaLabel,
}: {
  locale: CountryLocale;
  hrefForRole: (role: RegistrationRole) => string;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const copy = menuLabels[locale];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="country-register">
      <button
        className="country-register__trigger"
        type="button"
        aria-label={`${ariaLabel} — ${copy.paused}`}
        aria-haspopup="menu"
        aria-expanded={open}
        title={copy.paused}
        style={{ background: "#66737a", borderColor: "#7b8885", color: "#fff" }}
        onClick={() => setOpen((value) => !value)}
      >
        <UserPlus size={15} aria-hidden="true" />
        <span>{copy.register}</span>
        <small style={{ borderRadius: 3, background: "#ffffff24", padding: "3px 5px", color: "#fff", fontSize: 9, fontWeight: 800, letterSpacing: ".04em", lineHeight: 1, whiteSpace: "nowrap" }}>{copy.pausedShort}</small>
        <ChevronDown size={13} aria-hidden="true" />
      </button>
      {open && (
        <div className="country-register__menu" role="menu" aria-label={copy.register}>
          <p>{copy.paused}</p>
          {REGISTRATION_ROLES.map((role) => (
            <Link
              key={role}
              href={hrefForRole(role)}
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              {copy.roles[role].label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}