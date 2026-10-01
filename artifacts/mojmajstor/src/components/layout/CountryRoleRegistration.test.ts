import assert from "node:assert/strict";
import { getCountryRoleCopy, getCountryRolePageCopy, REGISTRATION_ROLES } from "./CountryRoleRegistration";

const locales = ["si", "hr", "ba", "me", "mk", "rs-lat", "rs-cyr"] as const;
for (const locale of locales) {
  const copy = getCountryRoleCopy(locale);
  assert.ok(copy.paused, `${locale} describes the paused state`);
  assert.equal(new Set(REGISTRATION_ROLES.map((role) => copy.roles[role].label)).size, 3, `${locale} presents three distinct roles`);
  assert.ok(REGISTRATION_ROLES.every((role) => copy.roles[role].heading), `${locale} explains each paused role`);
  if (locale === "rs-cyr") {
    assert.ok(
      [copy.register, copy.paused, ...REGISTRATION_ROLES.map((role) => copy.roles[role].label), ...REGISTRATION_ROLES.map((role) => copy.roles[role].heading)]
        .every((label) => !/[A-Za-z]/.test(label)),
      "Serbian registration affordances are fully localized in Cyrillic",
    );
  }
}

assert.deepEqual(
  getCountryRolePageCopy(
    "rs-cyr",
    "worker",
    "Javni profili i slanje upita nisu dostupni. Ovo je informativni pregled.",
    "Sve kategorije",
  ),
  {
    heading: "Регистрација особе која тражи посао",
    body: "Регистрација тренутно није доступна. Јавни профили и слање упита нису доступни. Ово је информативни преглед.",
    action: "Све категорије",
  },
  "the Serbian Cyrillic worker-role card localizes its exact heading, body, and action copy",
);