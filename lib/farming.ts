// Fieldbook data and pure helpers shared by the pages. Illustrative crop notes, not agronomic advice.

export const WEEK_STAGES = ["Prepare", "Set out", "Establish", "Train", "Harvest", "Close"] as const;
export type Stage = (typeof WEEK_STAGES)[number];

/** One note per stage of the six-week visit plan, so no week is ever empty. */
export type Crop = { id: string; name: string; bed: string; window: string; water: string; soil: string; note: string; tasks: Record<Stage, string> };

export const crops: Crop[] = [
  {
    id: "okra", name: "Okra", bed: "South bed / row 03", window: "May — August", water: "Moderate", soil: "Loose, warm loam",
    note: "Pick often; the bed rewards a regular pass more than a large harvest day.",
    tasks: { Prepare: "Loosen the bed and work in compost", "Set out": "Sow once the soil is warm", Establish: "Check first true leaves", Train: "Mulch the south edge", Harvest: "Harvest pods before they harden", Close: "Save two mature pods" },
  },
  {
    id: "basil", name: "Thai basil", bed: "Kitchen bed / row 01", window: "All year", water: "Light / frequent", soil: "Drained, composted",
    note: "Pinch the flower tops before the plant spends its energy on seed.",
    tasks: { Prepare: "Mix compost into a drained bed", "Set out": "Plant seedlings a hand-span apart", Establish: "Pinch flower tips", Train: "Cut above a leaf pair", Harvest: "Cut in the morning and refresh the compost ring", Close: "Dry a small seed envelope" },
  },
  {
    id: "morning-glory", name: "Morning glory", bed: "Wet edge / row 05", window: "June — October", water: "High", soil: "Moist, rich silt",
    note: "A fast crop for a wet corner; give the stems a place to climb before they ask.",
    tasks: { Prepare: "Set a low trellis", "Set out": "Plant along the wet edge", Establish: "Keep the wet edge open", Train: "Inspect the underside of leaves", Harvest: "Cut a morning bundle", Close: "Clear old stems from the trellis" },
  },
];

export function findCrop(id: string): Crop | undefined {
  return crops.find((item) => item.id === id);
}

/** The task for one week (0-based) of the six-week visit plan. */
export function taskForWeek(crop: Crop, week: number): string {
  const stage = WEEK_STAGES[week];
  return stage ? crop.tasks[stage] : "";
}

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;

function monthIndex(name: string): number {
  const key = name.trim().slice(0, 3).toLowerCase();
  return key.length === 3 ? MONTHS.findIndex((month) => month.slice(0, 3).toLowerCase() === key) : -1;
}

/**
 * The months (0 = January) inside a growing window, read from the crop's own "May — August" or "All year" text,
 * so the data stays in one place. A window may run past December ("November — February"). Unknown text gives [].
 */
export function windowMonths(window: string): number[] {
  if (/^all year$/i.test(window.trim())) return MONTHS.map((_, index) => index);
  const [from, to = from] = window.split(/\s*[—–-]\s*/).map(monthIndex);
  if (from < 0 || to < 0) return [];
  const months = [from];
  for (let month = from; month !== to; ) months.push((month = (month + 1) % 12));
  return months;
}

/** The crops whose growing window includes the month (0 = January), in list order. */
export function cropsInSeason(list: readonly Crop[], month: number): Crop[] {
  return list.filter((crop) => windowMonths(crop.window).includes(month));
}

/** The next month after this one in which at least one crop's window opens, or undefined if none ever does. */
export function nextSeason(list: readonly Crop[], month: number): { month: number; crops: Crop[] } | undefined {
  for (let step = 1; step < 12; step += 1) {
    const next = (month + step) % 12;
    const open = cropsInSeason(list, next);
    if (open.length > 0) return { month: next, crops: open };
  }
  return undefined;
}

/** The three broad seasons the month chart is banded by: cool (November to February), hot (March to May), rainy (June to October). */
export type Season = "cool" | "hot" | "rainy";
export const SEASONS: { id: Season; label: string; months: string }[] = [
  { id: "cool", label: "Cool", months: "November to February" },
  { id: "hot", label: "Hot", months: "March to May" },
  { id: "rainy", label: "Rainy", months: "June to October" },
];

/** The season band for a month (0 = January). */
export function seasonOf(month: number): Season {
  if (month >= 2 && month <= 4) return "hot";
  if (month >= 5 && month <= 9) return "rainy";
  return "cool";
}
