/* Visitor-local time, not server time. Shared by the visible greeting and its recorded voice. */
export const greetingFiles = ["reggel", "napelo", "nap", "este"];
export function currentGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) return { key: "reggel", text: "Jó reggelt! Legyen szép napja!" };
  if (hour >= 11 && hour < 12) return { key: "napelo", text: "Jó napot! Legyen szép napja!" };
  if (hour >= 12 && hour < 18) return { key: "nap", text: "Jó napot! Kellemes délutánt!" };
  return { key: "este", text: "Jó estét! Szép estét kívánok!" };
}
