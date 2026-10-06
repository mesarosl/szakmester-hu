"use strict";
const markets = [
  ["hu","szakmester","szakmester.hu","hu-HU","Europe/Budapest","tippek-trukkok","Magyarország"],
  ["at","fachmeister","fachmeister.eu","de-AT","Europe/Vienna","at/tipps-tricks","Österreich"],
  ["de","fachmeister","fachmeister.eu","de-DE","Europe/Berlin","de/tipps-tricks","Deutschland"],
  ["hr","mojmajstor","mojmajstor.eu","hr-HR","Europe/Zagreb","hrvatska/savjeti","Hrvatska"],
  ["si","mojmajstor","mojmajstor.eu","sl-SI","Europe/Ljubljana","slovenija/nasveti","Slovenija"],
  ["rs","mojmajstor","mojmajstor.eu","sr-Latn-RS","Europe/Belgrade","srbija/saveti","Srbija"],
  ["ba","mojmajstor","mojmajstor.eu","bs-BA","Europe/Sarajevo","bosna/savjeti","Bosna i Hercegovina"],
  ["me","mojmajstor","mojmajstor.eu","sr-Latn-ME","Europe/Podgorica","crna-gora/savjeti","Crna Gora"],
  ["mk","mojmajstor","mojmajstor.eu","mk-MK","Europe/Skopje","makedonija/совети","Северна Македонија"],
  ["nl","werkbijons","werkbijons.eu","nl-NL","Europe/Amsterdam","tips/","Nederland"],
  ["ro","masterbun","masterbun.ro","ro-RO","Europe/Bucharest","sfaturi/","România"],
  ["pl","dobrymistrz","dobrymistrz.pl","pl-PL","Europe/Warsaw","porady/","Polska"]
].map(([country,site,domain,language,timezone,route,name])=>({country,site,domain,language,timezone,route,name}));
const policy=require("../international-content/owner-policy.json");
function localDate(now,timezone) {
  const p=new Intl.DateTimeFormat("en-CA",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
  const val=k=>p.find(x=>x.type===k).value;
  return `${val("year")}-${val("month")}-${val("day")}`;
}
function quota(date) {
  const days=(Date.parse(date+"T00:00:00Z")-Date.parse(policy.startDate+"T00:00:00Z"))/86400000;
  return days<0?0:days<policy.initialDays?policy.initialTipsPerDay:policy.ongoingTipsPerDay;
}
module.exports={markets,policy,localDate,quota};
