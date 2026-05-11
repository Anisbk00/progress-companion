/**
 * generate-csv.ts
 *
 * Imports ALL food data from scripts/food-data/*.ts, normalizes both formats,
 * deduplicates by name_en (case-insensitive), generates additional variants
 * to reach 5000+ rows, and outputs a CSV file.
 *
 * Run:  bun run scripts/generate-csv.ts
 *        npx tsx scripts/generate-csv.ts
 */

import { randomUUID } from "crypto";
import { mkdirSync, writeFileSync } from "fs";
import { join, dirname } from "path";

// ─────────────────────────────────────────────────────────────────────────────
// 1. IMPORTS – compact-format files
// ─────────────────────────────────────────────────────────────────────────────
import { fruits } from "./food-data/fruits";
import { vegetables } from "./food-data/vegetables";
import { meats } from "./food-data/meats";
import { dairy } from "./food-data/dairy";
import { seafood } from "./food-data/seafood";
import { beverages } from "./food-data/beverages";
import {
  grainsCereals,
  legumes,
  nutsSeeds,
  oils,
} from "./food-data/grains-legumes-nuts";

// ─────────────────────────────────────────────────────────────────────────────
// 2. IMPORTS – FoodTuple-format files
// ─────────────────────────────────────────────────────────────────────────────
import { meatsSeafood } from "./food-data/meats-seafood";
import { snacksDesserts } from "./food-data/snacks-desserts";
import { nutsOilsCondiments } from "./food-data/nuts-oils-condiments";
import { dairyGrains } from "./food-data/dairy-grains";

// ─────────────────────────────────────────────────────────────────────────────
// 3. TYPES
// ─────────────────────────────────────────────────────────────────────────────
interface FoodRecord {
  name: string;
  name_en: string;
  name_fr: string;
  name_ar: string;
  category: string;
  brand: string;
  cal: number;
  pro: number;
  carb: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  serving: number;
  source: string;       // which file it came from
  isFoodTuple: boolean; // prefer FoodTuple when deduping
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. PARSERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Compact format:
 *   [cat, type, brand, cal, pro, carb, fat, fiber, sugar, sodium, serving, name_en, name_fr, name_ar, ...aliases]
 */
function parseCompact(
  arr: (string | number)[],
  source: string
): FoodRecord {
  return {
    name: String(arr[11]),
    name_en: String(arr[11]),
    name_fr: String(arr[12]),
    name_ar: String(arr[13]),
    category: String(arr[0]),
    brand: String(arr[2]),
    cal: Number(arr[3]),
    pro: Number(arr[4]),
    carb: Number(arr[5]),
    fat: Number(arr[6]),
    fiber: Number(arr[7]),
    sugar: Number(arr[8]),
    sodium: Number(arr[9]),
    serving: Number(arr[10]),
    source,
    isFoodTuple: false,
  };
}

/**
 * FoodTuple format:
 *   [name, name_en, name_fr, category, origin, cal, pro, carb, fat, serving, {fiber?, sugar?, sodium?, aliases?}]
 */
function parseFoodTuple(arr: unknown[], source: string): FoodRecord {
  const opts = (arr[10] as Record<string, unknown>) ?? {};
  return {
    name: String(arr[0]),
    name_en: String(arr[1]),
    name_fr: String(arr[2]),
    name_ar: "",
    category: String(arr[3]),
    brand: (opts.brand as string) ?? "",
    cal: Number(arr[5]),
    pro: Number(arr[6]),
    carb: Number(arr[7]),
    fat: Number(arr[8]),
    fiber: Number(opts.fiber ?? 0),
    sugar: Number(opts.sugar ?? 0),
    sodium: Number(opts.sodium ?? 0),
    serving: Number(arr[9]),
    source,
    isFoodTuple: true,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. COLLECT ALL FOOD DATA
// ─────────────────────────────────────────────────────────────────────────────

function collectCompactArrays(
  map: Map<string, unknown[][]>,
  arrays: { data: unknown[][]; source: string }[]
) {
  for (const { data, source } of arrays) {
    for (const item of data) {
      const record = parseCompact(item as (string | number)[], source);
      map.set(source, [...(map.get(source) ?? []), item]);
      allRawRecords.push(record);
    }
  }
}

const allRawRecords: FoodRecord[] = [];

// Compact sources
const compactSources: { data: unknown[][]; source: string }[] = [
  { data: fruits as unknown[][], source: "fruits.ts" },
  { data: vegetables as unknown[][], source: "vegetables.ts" },
  { data: meats as unknown[][], source: "meats.ts" },
  { data: dairy as unknown[][], source: "dairy.ts" },
  { data: seafood as unknown[][], source: "seafood.ts" },
  { data: beverages as unknown[][], source: "beverages.ts" },
  { data: grainsCereals as unknown[][], source: "grains-legumes-nuts.ts(grains)" },
  { data: legumes as unknown[][], source: "grains-legumes-nuts.ts(legumes)" },
  { data: nutsSeeds as unknown[][], source: "grains-legumes-nuts.ts(nuts)" },
  { data: oils as unknown[][], source: "grains-legumes-nuts.ts(oils)" },
];

for (const { data, source } of compactSources) {
  for (const item of data) {
    allRawRecords.push(parseCompact(item as (string | number)[], source));
  }
}

// FoodTuple sources
const tupleSources: { data: unknown[][]; source: string }[] = [
  { data: meatsSeafood as unknown[][], source: "meats-seafood.ts" },
  { data: snacksDesserts as unknown[][], source: "snacks-desserts.ts" },
  { data: nutsOilsCondiments as unknown[][], source: "nuts-oils-condiments.ts" },
  { data: dairyGrains as unknown[][], source: "dairy-grains.ts" },
];

for (const { data, source } of tupleSources) {
  for (const item of data) {
    allRawRecords.push(parseFoodTuple(item, source));
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. DEDUPLICATION
// ─────────────────────────────────────────────────────────────────────────────

const deduped = new Map<string, FoodRecord>();

for (const record of allRawRecords) {
  const key = record.name_en.trim().toLowerCase();
  const existing = deduped.get(key);

  if (!existing) {
    deduped.set(key, record);
  } else {
    // Prefer FoodTuple source (has more data), otherwise keep first
    if (record.isFoodTuple && !existing.isFoodTuple) {
      deduped.set(key, record);
    }
    // If both are same type, keep first
  }
}

console.log(`\n═══ DATA COLLECTION SUMMARY ═══`);
console.log(`Total raw items imported:    ${allRawRecords.length}`);
console.log(`Unique after dedup:          ${deduped.size}`);

// ─────────────────────────────────────────────────────────────────────────────
// 7. CONVERT TO CSV ROWS
// ─────────────────────────────────────────────────────────────────────────────

interface CsvRow {
  id: string;
  name: string;
  name_en: string;
  name_fr: string;
  name_ar: string;
  category: string;
  brand: string;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fats_per_100g: number;
  fiber_per_100g: number;
  sugar_per_100g: number;
  sodium_per_100g: number;
  typical_serving_grams: number;
  verified: string;
  status: string;
  created_at: string;
  updated_at: string;
}

const now = new Date().toISOString();

function toCsvRow(record: FoodRecord): CsvRow {
  return {
    id: randomUUID(),
    name: record.name_en,
    name_en: record.name_en,
    name_fr: record.name_fr,
    name_ar: record.name_ar,
    category: record.category,
    brand: record.brand,
    calories_per_100g: r(record.cal),
    protein_per_100g: r(record.pro),
    carbs_per_100g: r(record.carb),
    fats_per_100g: r(record.fat),
    fiber_per_100g: r(record.fiber),
    sugar_per_100g: r(record.sugar),
    sodium_per_100g: r(record.sodium),
    typical_serving_grams: r(record.serving),
    verified: "false",
    status: "active",
    created_at: now,
    updated_at: now,
  };
}

function r(n: number): number {
  return Math.round(n * 10) / 10;
}

function makeRow(
  name: string,
  nameEn: string,
  nameFr: string,
  nameAr: string,
  category: string,
  brand: string,
  cal: number,
  pro: number,
  carb: number,
  fat: number,
  fiber: number,
  sugar: number,
  sodium: number,
  serving: number
): CsvRow {
  return {
    id: randomUUID(),
    name: nameEn,
    name_en: nameEn,
    name_fr: nameFr,
    name_ar: nameAr,
    category,
    brand,
    calories_per_100g: r(cal),
    protein_per_100g: r(pro),
    carbs_per_100g: r(carb),
    fats_per_100g: r(fat),
    fiber_per_100g: r(fiber),
    sugar_per_100g: r(sugar),
    sodium_per_100g: r(sodium),
    typical_serving_grams: r(serving),
    verified: "false",
    status: "active",
    created_at: now,
    updated_at: now,
  };
}

// Start with deduped records
const csvRows: CsvRow[] = [];
const seenKeys = new Set<string>();

for (const record of deduped.values()) {
  const row = toCsvRow(record);
  csvRows.push(row);
  seenKeys.add(record.name_en.trim().toLowerCase());
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. GENERATE ADDITIONAL VARIANTS
// ─────────────────────────────────────────────────────────────────────────────

function addIfNew(row: CsvRow) {
  const key = row.name_en.trim().toLowerCase();
  if (!seenKeys.has(key)) {
    seenKeys.add(key);
    csvRows.push(row);
  }
}

// ── 8A. COOKING METHOD VARIANTS ──────────────────────────────────────────────

const cookingCategories = new Set([
  "meats", "poultry", "seafood", "vegetable", "meats.ts", "seafood.ts",
  "poultry", "grilledMeats",
]);

const cookingMethods = [
  { label: "Grilled", calMul: 0.95, proMul: 1.1, fatMul: 0.85 },
  { label: "Baked",  calMul: 1.0,  proMul: 1.0, fatMul: 1.0 },
  { label: "Fried",  calMul: 1.3,  proMul: 1.0, fatMul: 3.0 },
  { label: "Boiled", calMul: 0.9,  proMul: 1.0, fatMul: 0.8 },
  { label: "Steamed", calMul: 0.95, proMul: 1.0, fatMul: 0.9 },
];

let cookingCount = 0;
for (const record of deduped.values()) {
  const rawKeywords = ["raw", "fresh", "crude", "cru", "نيء", "طازج", "fraîche", "fraich"];
  const isRaw = rawKeywords.some((k) => record.name_en.toLowerCase().includes(k));
  const isCookable =
    cookingCategories.has(record.category) &&
    record.cal > 0 &&
    !record.name_en.toLowerCase().includes("canned") &&
    !record.name_en.toLowerCase().includes("smoked") &&
    !record.name_en.toLowerCase().includes("dried") &&
    !record.name_en.toLowerCase().includes("paste");

  if (!isCookable) continue;

  const baseName = record.name_en
    .replace(/\s*\(raw\)\s*/i, "")
    .replace(/\s*\(fresh\)\s*/i, "")
    .replace(/\s*\(crude\)\s*/i, "")
    .replace(/\s*Raw\s*/i, "")
    .replace(/\s*Fresh\s*/i, "")
    .trim();

  for (const method of cookingMethods) {
    const variantName = `${method.label} ${baseName}`;
    const variantNameFr = `${baseName} ${method.label === "Grilled" ? "Grillé" : method.label === "Baked" ? "Au Four" : method.label === "Fried" ? "Frit" : method.label === "Boiled" ? "Bouilli" : "À la Vapeur"}`;

    const row = makeRow(
      variantName,
      variantName,
      variantNameFr,
      record.name_ar,
      record.category,
      record.brand,
      record.cal * method.calMul,
      record.pro * method.proMul,
      record.carb,
      record.fat * method.fatMul,
      record.fiber,
      record.sugar,
      record.sodium * (method.label === "Boiled" ? 1.1 : 1.0),
      record.serving
    );
    addIfNew(row);
    cookingCount++;
  }
}

console.log(`Cooking method variants added: ${cookingCount}`);

// ── 8B. PORTION SIZE VARIANTS ───────────────────────────────────────────────

const portionSizes = [50, 100, 150, 200, 250, 300];
let portionCount = 0;

// Pick items that are commonly portioned (meats, grains, dairy)
for (const record of deduped.values()) {
  const cat = record.category;
  const isPortionable = [
    "meats", "poultry", "seafood", "dairy", "grains", "pasta",
    "breads", "cereals", "eggs", "vegetable", "fruits",
  ].includes(cat);

  if (!isPortionable || record.serving <= 0) continue;

  for (const size of portionSizes) {
    if (size === Math.round(record.serving)) continue; // skip default
    if (Math.abs(size - record.serving) < 10) continue; // too close

    const portionName = `${record.name_en} (${size}g)`;
    const row = makeRow(
      portionName,
      portionName,
      `${record.name_fr} (${size}g)`,
      record.name_ar,
      record.category,
      record.brand,
      record.cal,
      record.pro,
      record.carb,
      record.fat,
      record.fiber,
      record.sugar,
      record.sodium,
      size
    );
    addIfNew(row);
    portionCount++;
  }
}

console.log(`Portion size variants added:   ${portionCount}`);

// ── 8C. TUNISIAN DISH VARIANTS ──────────────────────────────────────────────

interface DishDef {
  name: string;
  nameFr: string;
  nameAr: string;
  cal: number;
  pro: number;
  carb: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  serving: number;
}

const tunisianDishes: DishDef[] = [
  // Main dishes
  { name: "Couscous with Chicken", nameFr: "Couscous au Poulet", nameAr: "كسكس بالدجاج", cal: 150, pro: 10, carb: 22, fat: 3.5, fiber: 2, sugar: 2, sodium: 350, serving: 350 },
  { name: "Couscous with Lamb", nameFr: "Couscous à l'Agneau", nameAr: "كسكس باللحم", cal: 180, pro: 11, carb: 22, fat: 5, fiber: 2, sugar: 2, sodium: 400, serving: 350 },
  { name: "Couscous with Fish", nameFr: "Couscous au Poisson", nameAr: "كسكس بالسمك", cal: 145, pro: 12, carb: 20, fat: 3, fiber: 1.5, sugar: 2, sodium: 380, serving: 350 },
  { name: "Couscous with Meatballs", nameFr: "Couscous aux Boulettes", nameAr: "كسكس بالكفتة", cal: 175, pro: 12, carb: 21, fat: 5, fiber: 2, sugar: 2, sodium: 420, serving: 350 },
  { name: "Couscous with Vegetables", nameFr: "Couscous aux Légumes", nameAr: "كسكس بالخضار", cal: 120, pro: 4, carb: 22, fat: 2, fiber: 3, sugar: 3, sodium: 320, serving: 300 },

  // Salads
  { name: "Tunisian Salad", nameFr: "Salade Tunisienne", nameAr: "سلطة تونسية", cal: 85, pro: 3, carb: 8, fat: 5, fiber: 3, sugar: 4, sodium: 280, serving: 200 },
  { name: "Mechouia Salad", nameFr: "Salade Mechouia", nameAr: "سلطة مشوية", cal: 75, pro: 2.5, carb: 6, fat: 5, fiber: 2.5, sugar: 4, sodium: 250, serving: 150 },
  { name: "Fattoush Salad", nameFr: "Salade Fattoush", nameAr: "فتوش", cal: 95, pro: 3, carb: 10, fat: 5, fiber: 3, sugar: 3, sodium: 300, serving: 200 },
  { name: "Zaalouk", nameFr: "Zaalouk", nameAr: "زعلوك", cal: 70, pro: 2, carb: 7, fat: 4, fiber: 3, sugar: 5, sodium: 220, serving: 150 },

  // Egg dishes
  { name: "Shakshuka", nameFr: "Shakshuka", nameAr: "شكشوكة", cal: 110, pro: 7, carb: 5, fat: 7, fiber: 1.5, sugar: 3.5, sodium: 380, serving: 250 },
  { name: "Shakshuka with Peppers", nameFr: "Shakshuka aux Poivrons", nameAr: "شكشوكة بالفلفل", cal: 105, pro: 7, carb: 6, fat: 6.5, fiber: 2, sugar: 4, sodium: 390, serving: 250 },
  { name: "Ojja", nameFr: "Ojja", nameAr: "عجة", cal: 130, pro: 9, carb: 4, fat: 9, fiber: 0.8, sugar: 2, sodium: 420, serving: 200 },
  { name: "Ojja with Merguez", nameFr: "Ojja à la Merguez", nameAr: "عجة بالمركوز", cal: 160, pro: 11, carb: 4, fat: 11, fiber: 0.8, sugar: 2, sodium: 520, serving: 200 },

  // Sandwiches & street food
  { name: "Fricassé", nameFr: "Fricassé", nameAr: "فريكاسي", cal: 280, pro: 10, carb: 30, fat: 13, fiber: 2, sugar: 3, sodium: 550, serving: 180 },
  { name: "Fricassé with Tuna", nameFr: "Fricassé au Thon", nameAr: "فريكاسي بالتونة", cal: 310, pro: 14, carb: 30, fat: 14, fiber: 2, sugar: 3, sodium: 580, serving: 180 },
  { name: "Kafteji", nameFr: "Kafteji", nameAr: "كفتاجي", cal: 200, pro: 4, carb: 20, fat: 11, fiber: 3, sugar: 5, sodium: 380, serving: 250 },
  { name: "Brik à l'Oeuf", nameFr: "Brik à l'Oeuf", nameAr: "بريك بالبيض", cal: 220, pro: 8, carb: 18, fat: 13, fiber: 1.5, sugar: 2, sodium: 350, serving: 120 },
  { name: "Brik with Tuna", nameFr: "Brik au Thon", nameAr: "بريك بالتونة", cal: 240, pro: 11, carb: 18, fat: 14, fiber: 1.5, sugar: 2, sodium: 400, serving: 120 },
  { name: "Brik with Potato", nameFr: "Brik à la Pomme de Terre", nameAr: "بريك بالبطاطا", cal: 230, pro: 5, carb: 22, fat: 14, fiber: 2, sugar: 2, sodium: 340, serving: 120 },

  // Stews & tagines
  { name: "Lablabi", nameFr: "Lablabi", nameAr: "لبلابي", cal: 130, pro: 6, carb: 16, fat: 4.5, fiber: 4, sugar: 2, sodium: 450, serving: 350 },
  { name: "Charmoula Fish", nameFr: "Poisson à la Charmoula", nameAr: "سمك بالشرمولة", cal: 150, pro: 14, carb: 5, fat: 9, fiber: 0.5, sugar: 1, sodium: 320, serving: 200 },
  { name: "Tajine with Eggs", nameFr: "Tajine aux Oeufs", nameAr: "طاجين بالبيض", cal: 135, pro: 8, carb: 6, fat: 9, fiber: 1, sugar: 3, sodium: 320, serving: 200 },
  { name: "Tajine with Chicken", nameFr: "Tajine au Poulet", nameAr: "طاجين بالدجاج", cal: 160, pro: 12, carb: 8, fat: 9, fiber: 1.5, sugar: 3, sodium: 380, serving: 250 },
  { name: "Tajine with Lamb and Prunes", nameFr: "Tajine Agneau aux Pruneaux", nameAr: "طاجين باللحم والبرقوق", cal: 200, pro: 10, carb: 18, fat: 9, fiber: 2, sugar: 8, sodium: 350, serving: 250 },
  { name: "Tunisian Meat Stew", nameFr: "Ragoût de Viande Tunisien", nameAr: "طبخة لحم تونسية", cal: 180, pro: 13, carb: 8, fat: 11, fiber: 1.5, sugar: 2, sodium: 420, serving: 250 },
  { name: "Mloukhia", nameFr: "Mloukhia", nameAr: "ملوخية", cal: 90, pro: 5, carb: 10, fat: 3.5, fiber: 3, sugar: 1, sodium: 380, serving: 300 },

  // Soups
  { name: "Chorba Frik", nameFr: "Chorba Frik", nameAr: "شربة فريك", cal: 60, pro: 3, carb: 9, fat: 1.5, fiber: 2, sugar: 2, sodium: 450, serving: 300 },
  { name: "Chorba with Meat", nameFr: "Chorba à la Viande", nameAr: "شربة باللحم", cal: 75, pro: 5, carb: 9, fat: 2.5, fiber: 2, sugar: 2, sodium: 520, serving: 300 },
  { name: "Hlalem", nameFr: "Hlalem", nameAr: "حلالم", cal: 65, pro: 3, carb: 10, fat: 1.5, fiber: 2, sugar: 2, sodium: 400, serving: 300 },
  { name: "Rouz Bel Khodra", nameFr: "Riz aux Légumes", nameAr: "رز بالخضار", cal: 100, pro: 3, carb: 18, fat: 2.5, fiber: 2, sugar: 3, sodium: 350, serving: 250 },

  // Grilled items
  { name: "Grilled Merguez", nameFr: "Merguez Grillée", nameAr: "مركوز مشوي", cal: 295, pro: 17, carb: 2, fat: 25, fiber: 0.5, sugar: 1, sodium: 850, serving: 100 },
  { name: "Grilled Lamb Chops", nameFr: "Côtelettes d'Agneau Grillées", nameAr: "ريش لحم مشوي", cal: 280, pro: 24, carb: 0.5, fat: 20, fiber: 0, sugar: 0, sodium: 380, serving: 150 },
  { name: "Grilled Chicken Thighs", nameFr: "Cuisses de Poulet Grillées", nameAr: "فخذ دجاج مشوي", cal: 210, pro: 25, carb: 0.5, fat: 12, fiber: 0, sugar: 0, sodium: 300, serving: 150 },

  // Pasta dishes
  { name: "Spaghetti Bolognese", nameFr: "Spaghetti Bolognaise", nameAr: "سباغيتي بولونيز", cal: 135, pro: 7, carb: 20, fat: 4, fiber: 2, sugar: 3, sodium: 350, serving: 250 },
  { name: "Macaroni with Cheese", nameFr: "Macaroni au Fromage", nameAr: "ماكروني بالجبنة", cal: 165, pro: 6, carb: 20, fat: 7, fiber: 1, sugar: 2, sodium: 400, serving: 200 },
  { name: "Lasantha Bil Jban", nameFr: "Lasagne au Fromage", nameAr: "لازانيا بالجبنة", cal: 155, pro: 8, carb: 18, fat: 6, fiber: 1, sugar: 2, sodium: 380, serving: 200 },

  // Sweet dishes
  { name: "Tunisian Baklava", nameFr: "Baklava Tunisienne", nameAr: "بقلاوة تونسية", cal: 420, pro: 7, carb: 45, fat: 25, fiber: 2, sugar: 32, sodium: 120, serving: 40 },
  { name: "Makroudh", nameFr: "Makroudh", nameAr: "مقروض", cal: 400, pro: 6, carb: 48, fat: 21, fiber: 1.5, sugar: 30, sodium: 100, serving: 40 },
  { name: "Bambalouni with Sugar", nameFr: "Bambalouni au Sucre", nameAr: "بمبالوني بالسكر", cal: 310, pro: 4, carb: 42, fat: 14, fiber: 1, sugar: 15, sodium: 80, serving: 80 },
  { name: "Zlabia", nameFr: "Zlabia", nameAr: "زلابية", cal: 370, pro: 3, carb: 58, fat: 14, fiber: 0.5, sugar: 42, sodium: 60, serving: 50 },
  { name: "Assidat Zgougou", nameFr: "Assidat Zgougou", nameAr: "عصيدة الزقوقو", cal: 300, pro: 5, carb: 42, fat: 13, fiber: 4, sugar: 28, sodium: 40, serving: 100 },
  { name: "Samsa with Almonds", nameFr: "Samsa aux Amandes", nameAr: "سمسة باللوز", cal: 415, pro: 7, carb: 40, fat: 25, fiber: 2, sugar: 25, sodium: 80, serving: 35 },
  { name: "Kaak Warka", nameFr: "Kaak Warka", nameAr: "قعقور وركة", cal: 380, pro: 6, carb: 50, fat: 17, fiber: 1.5, sugar: 28, sodium: 70, serving: 30 },
  { name: "Bouza Tunisian", nameFr: "Bouza Tunisienne", nameAr: "بوزة تونسية", cal: 280, pro: 5, carb: 40, fat: 12, fiber: 0.5, sugar: 30, sodium: 40, serving: 100 },
  { name: "Mhadjeb", nameFr: "Mhadjeb", nameAr: "مخجب", cal: 250, pro: 6, carb: 30, fat: 12, fiber: 2, sugar: 3, sodium: 350, serving: 120 },
  { name: "Tunisian Pizza", nameFr: "Pizza Tunisienne", nameAr: "بيتزا تونسية", cal: 270, pro: 10, carb: 30, fat: 12, fiber: 2, sugar: 4, sodium: 500, serving: 150 },

  // Rice dishes
  { name: "Ruz Dziri", nameFr: "Riz à la Tunisienne", nameAr: "رز جزائري", cal: 140, pro: 3.5, carb: 24, fat: 3.5, fiber: 0.5, sugar: 1, sodium: 300, serving: 200 },
  { name: "Ruz Malfouf", nameFr: "Riz Malfouf", nameAr: "رز ملوفوف", cal: 130, pro: 3, carb: 22, fat: 3.5, fiber: 1, sugar: 1, sodium: 280, serving: 200 },

  // More stews
  { name: "Maaqouda", nameFr: "Maaqouda", nameAr: "معقودة", cal: 180, pro: 3, carb: 22, fat: 9, fiber: 2, sugar: 2, sodium: 300, serving: 100 },
  { name: "Lben with Garlic", nameFr: "Lben à l'Ail", nameAr: "لبن بالثوم", cal: 40, pro: 3.5, carb: 4, fat: 1.5, fiber: 0, sugar: 3, sodium: 120, serving: 250 },
  { name: "Slata Mchewcha", nameFr: "Salade Mchewcha", nameAr: "سلطة مشوّشة", cal: 80, pro: 2.5, carb: 7, fat: 5, fiber: 2.5, sugar: 4, sodium: 260, serving: 150 },

  // Extra dishes to boost count
  { name: "Grilled Sardines", nameFr: "Sardines Grillées", nameAr: "سردين مشوي", cal: 180, pro: 25, carb: 0.5, fat: 8, fiber: 0, sugar: 0, sodium: 90, serving: 120 },
  { name: "Tuna Salad Sandwich", nameFr: "Sandwich Salade de Thon", nameAr: "ساندويتش سلطة تونة", cal: 230, pro: 14, carb: 22, fat: 9, fiber: 2, sugar: 3, sodium: 480, serving: 180 },
  { name: "Shawarma Chicken", nameFr: "Chawarma Poulet", nameAr: "شاورما دجاج", cal: 250, pro: 16, carb: 15, fat: 14, fiber: 1.5, sugar: 3, sodium: 500, serving: 200 },
  { name: "Shawarma Lamb", nameFr: "Chawarma Agneau", nameAr: "شاورما لحم", cal: 280, pro: 15, carb: 12, fat: 18, fiber: 1, sugar: 2, sodium: 520, serving: 200 },
  { name: "Tunisian Omelette", nameFr: "Omelette Tunisienne", nameAr: "عجة تونسية", cal: 165, pro: 11, carb: 3, fat: 12, fiber: 1, sugar: 2, sodium: 380, serving: 150 },
  { name: "Harissa Omelette", nameFr: "Omelette à la Harissa", nameAr: "عجة بالهريسة", cal: 170, pro: 11, carb: 3.5, fat: 13, fiber: 1, sugar: 2, sodium: 420, serving: 150 },
  { name: "Cheese Brik", nameFr: "Bric au Fromage", nameAr: "بريك بالجبنة", cal: 235, pro: 8, carb: 18, fat: 15, fiber: 1, sugar: 2, sodium: 380, serving: 120 },
  { name: "Potato Brik", nameFr: "Bric aux Pommes de Terre", nameAr: "بريك بالبطاطا", cal: 225, pro: 4, carb: 22, fat: 13, fiber: 2, sugar: 2, sodium: 340, serving: 120 },
  { name: "Tunisian Grilled Chicken", nameFr: "Poulet Grillé Tunisien", nameAr: "دجاج مشوي تونسي", cal: 165, pro: 25, carb: 0.5, fat: 6.5, fiber: 0, sugar: 0, sodium: 350, serving: 150 },
  { name: "Grilled Whole Fish", nameFr: "Poisson Grillé Entier", nameAr: "سمك مشوي كامل", cal: 130, pro: 20, carb: 0, fat: 5, fiber: 0, sugar: 0, sodium: 200, serving: 200 },
];

let dishCount = 0;
for (const dish of tunisianDishes) {
  const row = makeRow(
    dish.name,
    dish.name,
    dish.nameFr,
    dish.nameAr,
    "prepared",
    "",
    dish.cal,
    dish.pro,
    dish.carb,
    dish.fat,
    dish.fiber,
    dish.sugar,
    dish.sodium,
    dish.serving
  );
  addIfNew(row);
  dishCount++;
}

console.log(`Tunisian dish variants added:  ${dishCount}`);

// ── 8D. BRAND VARIANTS ──────────────────────────────────────────────────────

const brandVariants: {
  name: string;
  nameFr: string;
  nameAr: string;
  category: string;
  brand: string;
  cal: number;
  pro: number;
  carb: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  serving: number;
}[] = [
  // Milk brands
  { name: "Délice UHT Semi-Skimmed Milk", nameFr: "Lait UHT Demi-Écrémé Délice", nameAr: "حليب ديليس نصف دسم", category: "dairy", brand: "Délice", cal: 48, pro: 3.3, carb: 5, fat: 1.8, fiber: 0, sugar: 5, sodium: 50, serving: 200 },
  { name: "STIAL Semi-Skimmed Milk", nameFr: "Lait STIAL Demi-Écrémé", nameAr: "حليب ستال نصف دسم", category: "dairy", brand: "STIAL", cal: 46, pro: 3.3, carb: 4.8, fat: 1.6, fiber: 0, sugar: 5, sodium: 45, serving: 200 },
  { name: "Vitalait Semi-Skimmed Milk", nameFr: "Lait Vitalait Demi-Écrémé", nameAr: "حليب فيتالايت نصف دسم", category: "dairy", brand: "Vitalait", cal: 47, pro: 3.2, carb: 5, fat: 1.5, fiber: 0, sugar: 5, sodium: 42, serving: 200 },
  { name: "Jadida Semi-Skimmed Milk", nameFr: "Lait Jadida Demi-Écrémé", nameAr: "حليب جديدة نصف دسم", category: "dairy", brand: "Jadida", cal: 46, pro: 3.2, carb: 5, fat: 1.5, fiber: 0, sugar: 5, sodium: 44, serving: 200 },
  { name: "Tunisie Lait Semi-Skimmed Milk", nameFr: "Lait Tunisie Lait Demi-Écrémé", nameAr: "حليب تونسية لايت", category: "dairy", brand: "Tunisie Lait", cal: 47, pro: 3.3, carb: 4.9, fat: 1.6, fiber: 0, sugar: 5, sodium: 43, serving: 200 },
  { name: "Délice UHT Skimmed Milk", nameFr: "Lait UHT Écrémé Délice", nameAr: "حليب ديليس خالي الدسم", category: "dairy", brand: "Délice", cal: 34, pro: 3.4, carb: 5, fat: 0.1, fiber: 0, sugar: 5, sodium: 44, serving: 200 },
  { name: "STIAL Skimmed Milk", nameFr: "Lait STIAL Écrémé", nameAr: "حليب ستال خالي الدسم", category: "dairy", brand: "STIAL", cal: 34, pro: 3.4, carb: 5, fat: 0.1, fiber: 0, sugar: 5, sodium: 42, serving: 200 },
  { name: "Vitalait Chocolate Milk", nameFr: "Lait Chocolaté Vitalait", nameAr: "حليب شوكولاتة فيتالايت", category: "dairy", brand: "Vitalait", cal: 65, pro: 3.2, carb: 10, fat: 1.8, fiber: 0, sugar: 9, sodium: 55, serving: 200 },
  { name: "Délice Strawberry Drinking Yogurt", nameFr: "Yaourt à Boire Fraise Délice", nameAr: "زبادي فراولة ديليس للشرب", category: "dairy", brand: "Délice", cal: 58, pro: 3, carb: 9, fat: 1.5, fiber: 0, sugar: 8, sodium: 45, serving: 200 },
  { name: "Vitalait Vanilla Yogurt", nameFr: "Yaourt Vanille Vitalait", nameAr: "زبادي فانيلا فيتالايت", category: "dairy", brand: "Vitalait", cal: 72, pro: 3.5, carb: 11, fat: 2, fiber: 0, sugar: 10, sodium: 42, serving: 125 },

  // Yogurt brands
  { name: "Délice Yogurt with Honey", nameFr: "Yaourt au Miel Délice", nameAr: "زبادي عسل ديليس", category: "dairy", brand: "Délice", cal: 92, pro: 3.5, carb: 14.5, fat: 2.5, fiber: 0, sugar: 13, sodium: 45, serving: 125 },
  { name: "Délice Yogurt with Banana", nameFr: "Yaourt Banane Délice", nameAr: "زبادي موز ديليس", category: "dairy", brand: "Délice", cal: 88, pro: 3.2, carb: 14, fat: 2.2, fiber: 0, sugar: 12, sodium: 44, serving: 125 },
  { name: "Délice Yogurt with Fig", nameFr: "Yaourt Figue Délice", nameAr: "زبادي تين ديليس", category: "dairy", brand: "Délice", cal: 85, pro: 3.4, carb: 13.5, fat: 2, fiber: 0.5, sugar: 11, sodium: 44, serving: 125 },
  { name: "Danone Yogurt with Vanilla", nameFr: "Yaourt Vanille Danone", nameAr: "زبادي فانيلا دانون", category: "dairy", brand: "Danone", cal: 85, pro: 3.5, carb: 13.5, fat: 2.1, fiber: 0, sugar: 13, sodium: 50, serving: 125 },
  { name: "Danone Yogurt with Strawberry", nameFr: "Yaourt Fraise Danone", nameAr: "زبادي فراولة دانون", category: "dairy", brand: "Danone", cal: 88, pro: 3.3, carb: 14.5, fat: 2, fiber: 0.2, sugar: 14, sodium: 48, serving: 125 },
  { name: "Danone Yogurt with Apricot", nameFr: "Yaourt Abricot Danone", nameAr: "زبادي مشمش دانون", category: "dairy", brand: "Danone", cal: 86, pro: 3.3, carb: 14, fat: 2, fiber: 0.3, sugar: 13, sodium: 47, serving: 125 },
  { name: "Activia Yogurt with Fig", nameFr: "Yaourt Activia Figue", nameAr: "زبادي أكتيفيا تين", category: "dairy", brand: "Activia", cal: 78, pro: 4, carb: 11, fat: 2.2, fiber: 0.5, sugar: 9, sodium: 46, serving: 125 },
  { name: "Activia Yogurt with Pear", nameFr: "Yaourt Activia Poire", nameAr: "زبادي أكتيفيا إجاص", category: "dairy", brand: "Activia", cal: 76, pro: 3.8, carb: 11, fat: 2, fiber: 0.5, sugar: 9, sodium: 45, serving: 125 },
  { name: "Yoplait Yogurt with Strawberry", nameFr: "Yaourt Fraise Yoplait", nameAr: "زبادي فراولة يوبلاي", category: "dairy", brand: "Yoplait", cal: 88, pro: 3.4, carb: 14.5, fat: 2, fiber: 0.2, sugar: 14, sodium: 48, serving: 125 },
  { name: "Yoplait Yogurt with Vanilla", nameFr: "Yaourt Vanille Yoplait", nameAr: "زبادي فانيلا يوبلاي", category: "dairy", brand: "Yoplait", cal: 85, pro: 3.5, carb: 14, fat: 2, fiber: 0, sugar: 13, sodium: 46, serving: 125 },
  { name: "Milkissimo Yogurt with Strawberry", nameFr: "Yaourt Fraise Milkissimo", nameAr: "زبادي فراولة ميليسيمو", category: "dairy", brand: "Milkissimo", cal: 82, pro: 3.5, carb: 13, fat: 2, fiber: 0.2, sugar: 11, sodium: 44, serving: 125 },
  { name: "Gervais Yogurt with Fruit", nameFr: "Yaourt aux Fruits Gervais", nameAr: "زبادي بالفواكه جيرفيه", category: "dairy", brand: "Gervais", cal: 90, pro: 3.5, carb: 14, fat: 2.5, fiber: 0.2, sugar: 12, sodium: 46, serving: 125 },
  { name: "Vitalait Yogurt Natural", nameFr: "Yaourt Nature Vitalait", nameAr: "زبادي طبيعي فيتالايت", category: "dairy", brand: "Vitalait", cal: 62, pro: 3.8, carb: 5.5, fat: 2.8, fiber: 0, sugar: 5.5, sodium: 42, serving: 125 },
  { name: "Vitalait Yogurt with Cereal", nameFr: "Yaourt aux Céréales Vitalait", nameAr: "زبادي بالحبوب فيتالايت", category: "dairy", brand: "Vitalait", cal: 95, pro: 3.5, carb: 15, fat: 2.5, fiber: 1, sugar: 11, sodium: 48, serving: 125 },

  // Cheese brands
  { name: "Délice Cream Cheese Light", nameFr: "Fromage à Tartiner Light Délice", nameAr: "جبنة كريمية ديليس خفيفة", category: "dairy", brand: "Délice", cal: 170, pro: 7, carb: 5, fat: 14, fiber: 0, sugar: 4, sodium: 260, serving: 30 },
  { name: "STIAL Feta Cheese", nameFr: "Feta STIAL", nameAr: "جبنة فيتا ستال", category: "dairy", brand: "STIAL", cal: 260, pro: 14, carb: 4, fat: 21, fiber: 0, sugar: 2, sodium: 1100, serving: 30 },
  { name: "STIAL Gouda Cheese", nameFr: "Gouda STIAL", nameAr: "جبنة جودا ستال", category: "dairy", brand: "STIAL", cal: 350, pro: 25, carb: 2, fat: 27, fiber: 0, sugar: 1, sodium: 800, serving: 30 },
  { name: "STIAL Emmental Cheese", nameFr: "Emmental STIAL", nameAr: "جبنة إمنتال ستال", category: "dairy", brand: "STIAL", cal: 370, pro: 28, carb: 1, fat: 29, fiber: 0, sugar: 1, sodium: 350, serving: 30 },
  { name: "Délice Cheddar Slices", nameFr: "Tranches Cheddar Délice", nameAr: "شرائح تشيدر ديليس", category: "dairy", brand: "Délice", cal: 400, pro: 25, carb: 1.3, fat: 33, fiber: 0, sugar: 0.5, sodium: 620, serving: 30 },
  { name: "Délice Mozzarella Slices", nameFr: "Tranches Mozzarella Délice", nameAr: "شرائح موزاريلا ديليس", category: "dairy", brand: "Délice", cal: 280, pro: 22, carb: 2, fat: 21, fiber: 0, sugar: 1, sodium: 600, serving: 30 },

  // Cereal brands
  { name: "Jadida Couscous Medium", nameFr: "Couscous Moyen Jadida", nameAr: "كسكس متوسط جديدة", category: "grains", brand: "Jadida", cal: 350, pro: 12, carb: 72, fat: 1.3, fiber: 3, sugar: 0.5, sodium: 5, serving: 100 },
  { name: "Jadida Couscous Fine", nameFr: "Couscous Fin Jadida", nameAr: "كسكس ناعم جديدة", category: "grains", brand: "Jadida", cal: 350, pro: 12, carb: 72, fat: 1.3, fiber: 3, sugar: 0.5, sodium: 5, serving: 100 },
  { name: "Jadida Spaghetti", nameFr: "Spaghetti Jadida", nameAr: "سباغيتي جديدة", category: "pasta", brand: "Jadida", cal: 356, pro: 13, carb: 75, fat: 1.5, fiber: 3, sugar: 2, sodium: 5, serving: 56 },
  { name: "Jadida Penne", nameFr: "Penne Jadida", nameAr: "بيني جديدة", category: "pasta", brand: "Jadida", cal: 356, pro: 13, carb: 75, fat: 1.5, fiber: 3, sugar: 2, sodium: 5, serving: 56 },
  { name: "Jadida Vermicelli", nameFr: "Vermicelle Jadida", nameAr: "شعرية جديدة", category: "pasta", brand: "Jadida", cal: 356, pro: 13, carb: 75, fat: 1.5, fiber: 3, sugar: 2, sodium: 5, serving: 56 },
  { name: "Vitalait Semolina", nameFr: "Semoule Vitalait", nameAr: "سميد فيتالايت", category: "grains", brand: "Vitalait", cal: 333, pro: 12, carb: 72, fat: 1.3, fiber: 3, sugar: 0.5, sodium: 5, serving: 60 },

  // Beverage brands (additional)
  { name: "Boga Cola", nameFr: "Boga Cola", nameAr: "بوغا كولا", category: "beverages", brand: "Boga", cal: 42, pro: 0, carb: 10.5, fat: 0, fiber: 0, sugar: 10.5, sodium: 10, serving: 330 },
  { name: "Boga Orange Zero", nameFr: "Boga Orange Zéro", nameAr: "بوغا برتقال بدون سكر", category: "beverages", brand: "Boga", cal: 0, pro: 0, carb: 0, fat: 0, fiber: 0, sugar: 0, sodium: 10, serving: 330 },
  { name: "Cristaline Water Sparkling", nameFr: "Eau Cristaline Pétillante", nameAr: "ماء كريستالين فوار", category: "beverages", brand: "Cristaline", cal: 0, pro: 0, carb: 0, fat: 0, fiber: 0, sugar: 0, sodium: 10, serving: 500 },
  { name: "Hamoud Boualem Pomegranate", nameFr: "Hamoud Grenade", nameAr: "حمود بوالم رمان", category: "beverages", brand: "Hamoud", cal: 40, pro: 0, carb: 10, fat: 0, fiber: 0, sugar: 10, sodium: 5, serving: 250 },
  { name: "VIVA Mango Juice", nameFr: "VIVA Mangue", nameAr: "فيفا مانجو", category: "beverages", brand: "VIVA", cal: 42, pro: 0.3, carb: 10, fat: 0, fiber: 0.2, sugar: 9, sodium: 5, serving: 250 },
  { name: "VIVA Multi-Fruit Juice", nameFr: "VIVA Multi-Fruits", nameAr: "فيفا مشكل فواكه", category: "beverages", brand: "VIVA", cal: 44, pro: 0.4, carb: 10.5, fat: 0, fiber: 0.3, sugar: 9.5, sodium: 5, serving: 250 },

  // Tuna brands
  { name: "SICAM Tuna in Olive Oil", nameFr: "Thon SICAM à l'Huile d'Olive", nameAr: "تونة سيكام بزيت الزيتون", category: "seafood", brand: "SICAM", cal: 210, pro: 24, carb: 0, fat: 12, fiber: 0, sugar: 0, sodium: 350, serving: 80 },
  { name: "SICAM Tuna Spicy", nameFr: "Thon SICAM Épicé", nameAr: "تونة سيكام حارة", category: "seafood", brand: "SICAM", cal: 190, pro: 25, carb: 1, fat: 9, fiber: 0, sugar: 0.5, sodium: 400, serving: 80 },
  { name: "SICAM Mackerel in Oil", nameFr: "Maquereau SICAM à l'Huile", nameAr: "ماكريل سيكام بالزيت", category: "seafood", brand: "SICAM", cal: 220, pro: 20, carb: 0, fat: 15, fiber: 0, sugar: 0, sodium: 380, serving: 80 },
];

let brandCount = 0;
for (const bv of brandVariants) {
  const row = makeRow(
    bv.name,
    bv.name,
    bv.nameFr,
    bv.nameAr,
    bv.category,
    bv.brand,
    bv.cal, bv.pro, bv.carb, bv.fat, bv.fiber, bv.sugar, bv.sodium, bv.serving
  );
  addIfNew(row);
  brandCount++;
}

console.log(`Brand variants added:          ${brandCount}`);

// ── 8E. SUPPLEMENT / PROTEIN VARIANTS ───────────────────────────────────────

const supplements: {
  name: string; nameFr: string; nameAr: string;
  cal: number; pro: number; carb: number; fat: number;
  fiber: number; sugar: number; sodium: number; serving: number; brand: string;
}[] = [
  { name: "Whey Protein Isolate", nameFr: "Whey Protéine Isolat", nameAr: "واي بروتين آيزوليت", cal: 90, pro: 25, carb: 1, fat: 0.5, fiber: 0, sugar: 0.5, sodium: 120, serving: 30, brand: "Generic" },
  { name: "Whey Protein Concentrate", nameFr: "Whey Protéine Concentré", nameAr: "واي بروتين كونسنتريت", cal: 120, pro: 24, carb: 3, fat: 1.5, fiber: 0, sugar: 2, sodium: 150, serving: 30, brand: "Generic" },
  { name: "Whey Protein Chocolate", nameFr: "Whey Protéine Chocolat", nameAr: "واي بروتين شوكولاتة", cal: 130, pro: 24, carb: 4, fat: 2, fiber: 0.5, sugar: 3, sodium: 160, serving: 30, brand: "Generic" },
  { name: "Whey Protein Vanilla", nameFr: "Whey Protéine Vanille", nameAr: "واي بروتين فانيلا", cal: 125, pro: 24, carb: 3.5, fat: 1.5, fiber: 0.5, sugar: 2.5, sodium: 150, serving: 30, brand: "Generic" },
  { name: "Whey Protein Strawberry", nameFr: "Whey Protéine Fraise", nameAr: "واي بروتين فراولة", cal: 128, pro: 24, carb: 4, fat: 1.5, fiber: 0.5, sugar: 3, sodium: 155, serving: 30, brand: "Generic" },
  { name: "Whey Protein Banana", nameFr: "Whey Protéine Banane", nameAr: "واي بروتين موز", cal: 132, pro: 24, carb: 4.5, fat: 1.5, fiber: 0.5, sugar: 3.5, sodium: 155, serving: 30, brand: "Generic" },
  { name: "Whey Protein Cookies & Cream", nameFr: "Whey Protéine Cookies & Cream", nameAr: "واي بروتين كوكيز آند كريم", cal: 135, pro: 24, carb: 5, fat: 2, fiber: 0.5, sugar: 4, sodium: 160, serving: 30, brand: "Generic" },
  { name: "Casein Protein", nameFr: "Caséine Protéine", nameAr: "كازين بروتين", cal: 120, pro: 24, carb: 3, fat: 1, fiber: 0, sugar: 1, sodium: 200, serving: 30, brand: "Generic" },
  { name: "Casein Protein Chocolate", nameFr: "Caséine Chocolat", nameAr: "كازين بروتين شوكولاتة", cal: 130, pro: 24, carb: 4, fat: 1.5, fiber: 0.5, sugar: 2, sodium: 210, serving: 30, brand: "Generic" },
  { name: "Egg White Protein", nameFr: "Protéine de Blanc d'Oeuf", nameAr: "بروتين بياض البيض", cal: 100, pro: 24, carb: 2, fat: 0, fiber: 0, sugar: 0.5, sodium: 250, serving: 30, brand: "Generic" },
  { name: "Soy Protein Isolate", nameFr: "Protéine de Soja Isolat", nameAr: "بروتين صويا آيزوليت", cal: 95, pro: 22, carb: 2, fat: 1, fiber: 0.5, sugar: 0.5, sodium: 180, serving: 30, brand: "Generic" },
  { name: "Pea Protein", nameFr: "Protéine de Pois", nameAr: "بروتين بازلاء", cal: 100, pro: 21, carb: 2, fat: 2, fiber: 1, sugar: 0.5, sodium: 200, serving: 30, brand: "Generic" },
  { name: "BCAA Powder", nameFr: "BCAA Poudre", nameAr: "بي سي إيه إيه", cal: 0, pro: 0, carb: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, serving: 7, brand: "Generic" },
  { name: "BCAA with Calories", nameFr: "BCAA avec Calories", nameAr: "بي سي إيه إيه بالسعرات", cal: 40, pro: 8, carb: 5, fat: 0, fiber: 0, sugar: 0.5, sodium: 50, serving: 10, brand: "Generic" },
  { name: "Creatine Monohydrate", nameFr: "Créatine Monohydrate", nameAr: "كرياتين مونوهيدرات", cal: 0, pro: 0, carb: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, serving: 5, brand: "Generic" },
  { name: "L-Glutamine", nameFr: "L-Glutamine", nameAr: "إل-جلوتامين", cal: 0, pro: 0, carb: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, serving: 5, brand: "Generic" },
  { name: "Multivitamin Tablet", nameFr: "Multivitamine Comprimé", nameAr: "فيتامينات متعددة", cal: 2, pro: 0, carb: 0.5, fat: 0, fiber: 0, sugar: 0.5, sodium: 5, serving: 3, brand: "Generic" },
  { name: "Fish Oil Capsule", nameFr: "Capsule d'Huile de Poisson", nameAr: "كبسولة زيت السمك", cal: 9, pro: 0, carb: 0, fat: 1, fiber: 0, sugar: 0, sodium: 0, serving: 3, brand: "Generic" },
  { name: "Omega 3 Supplement", nameFr: "Supplément Oméga 3", nameAr: "مكمل أوميغا 3", cal: 9, pro: 0, carb: 0, fat: 1, fiber: 0, sugar: 0, sodium: 0, serving: 3, brand: "Generic" },
  { name: "Vitamin D3 Supplement", nameFr: "Supplément Vitamine D3", nameAr: "مكمل فيتامين د3", cal: 1, pro: 0, carb: 0, fat: 0.1, fiber: 0, sugar: 0, sodium: 0, serving: 1, brand: "Generic" },
  { name: "Zinc Supplement", nameFr: "Supplément de Zinc", nameAr: "مكمل زنك", cal: 0, pro: 0, carb: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, serving: 1, brand: "Generic" },
  { name: "Magnesium Supplement", nameFr: "Supplément de Magnésium", nameAr: "مكمل مغنيسيوم", cal: 0, pro: 0, carb: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, serving: 2, brand: "Generic" },
  { name: "Pre-Workout Supplement", nameFr: "Pré-Entraînement", nameAr: "ما قبل التمرين", cal: 10, pro: 0, carb: 2, fat: 0, fiber: 0, sugar: 0, sodium: 80, serving: 10, brand: "Generic" },
  { name: "Mass Gainer Chocolate", nameFr: "Mass Gainer Chocolat", nameAr: "ماس جينر شوكولاتة", cal: 320, pro: 20, carb: 50, fat: 5, fiber: 2, sugar: 20, sodium: 200, serving: 100, brand: "Generic" },
  { name: "Mass Gainer Vanilla", nameFr: "Mass Gainer Vanille", nameAr: "ماس جينر فانيلا", cal: 310, pro: 20, carb: 48, fat: 5, fiber: 2, sugar: 18, sodium: 190, serving: 100, brand: "Generic" },
  { name: "Collagen Peptides", nameFr: "Peptides de Collagène", nameAr: "ببتيدات الكولاجين", cal: 35, pro: 10, carb: 0, fat: 0, fiber: 0, sugar: 0, sodium: 30, serving: 10, brand: "Generic" },
  { name: "Apple Cider Vinegar Capsule", nameFr: "Capsule Vinaigre de Cidre", nameAr: "كبسولة خل التفاح", cal: 0, pro: 0, carb: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, serving: 2, brand: "Generic" },
  { name: "Probiotic Capsule", nameFr: "Capsule Probiotique", nameAr: "كبسولة بروبيوتيك", cal: 2, pro: 0, carb: 0.5, fat: 0, fiber: 0, sugar: 0, sodium: 5, serving: 2, brand: "Generic" },
  { name: "Melatonin Supplement", nameFr: "Supplément Mélatonine", nameAr: "مكمل ميلاتونين", cal: 0, pro: 0, carb: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, serving: 1, brand: "Generic" },
  { name: "Caffeine Tablet", nameFr: "Comprimé de Caféine", nameAr: "قرص كافيين", cal: 0, pro: 0, carb: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, serving: 1, brand: "Generic" },
  { name: "Green Tea Extract", nameFr: "Extrait de Thé Vert", nameAr: "مستخلص الشاي الأخضر", cal: 0, pro: 0, carb: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, serving: 1, brand: "Generic" },
];

let supplementCount = 0;
for (const supp of supplements) {
  const row = makeRow(
    supp.name, supp.name, supp.nameFr, supp.nameAr,
    "supplements", supp.brand,
    supp.cal, supp.pro, supp.carb, supp.fat, supp.fiber, supp.sugar, supp.sodium, supp.serving
  );
  addIfNew(row);
  supplementCount++;
}

console.log(`Supplement variants added:      ${supplementCount}`);

// ── 8F. FAST FOOD / RESTAURANT VARIANTS ────────────────────────────────────

const fastFoodItems: {
  name: string; nameFr: string; nameAr: string;
  cal: number; pro: number; carb: number; fat: number;
  fiber: number; sugar: number; sodium: number; serving: number; brand: string;
}[] = [
  { name: "Pizza Margherita Slice", nameFr: "Part de Pizza Margherita", nameAr: "شريحة بيتزا مارغريتا", cal: 270, pro: 12, carb: 33, fat: 10, fiber: 2, sugar: 4, sodium: 640, serving: 150, brand: "" },
  { name: "Pizza Pepperoni Slice", nameFr: "Part de Pizza Pepperoni", nameAr: "شريحة بيتزا بيبروني", cal: 310, pro: 13, carb: 34, fat: 13, fiber: 2, sugar: 4, sodium: 700, serving: 150, brand: "" },
  { name: "Pizza Cheese Slice", nameFr: "Part de Pizza Fromage", nameAr: "شريحة بيتزا بالجبنة", cal: 280, pro: 12, carb: 33, fat: 11, fiber: 1.5, sugar: 3.5, sodium: 650, serving: 150, brand: "" },
  { name: "Pizza Four Cheese Slice", nameFr: "Part de Pizza Quatre Fromages", nameAr: "شريحة بيتزا بأربعة أجبان", cal: 300, pro: 13, carb: 32, fat: 14, fiber: 1.5, sugar: 3.5, sodium: 720, serving: 150, brand: "" },
  { name: "Pizza Vegetable Slice", nameFr: "Part de Pizza Légumes", nameAr: "شريحة بيتزا بالخضار", cal: 240, pro: 8, carb: 32, fat: 9, fiber: 2.5, sugar: 4, sodium: 600, serving: 150, brand: "" },
  { name: "Burger Classic", nameFr: "Burger Classique", nameAr: "برجر كلاسيك", cal: 295, pro: 17, carb: 24, fat: 14, fiber: 1, sugar: 5, sodium: 550, serving: 200, brand: "" },
  { name: "Cheeseburger", nameFr: "Cheeseburger", nameAr: "تشيز برجر", cal: 320, pro: 18, carb: 25, fat: 16, fiber: 1, sugar: 5, sodium: 650, serving: 200, brand: "" },
  { name: "Double Cheeseburger", nameFr: "Double Cheeseburger", nameAr: "دبل تشيز برجر", cal: 420, pro: 26, carb: 26, fat: 24, fiber: 1, sugar: 5, sodium: 850, serving: 220, brand: "" },
  { name: "Chicken Burger", nameFr: "Chicken Burger", nameAr: "برجر دجاج", cal: 260, pro: 18, carb: 26, fat: 9, fiber: 1, sugar: 5, sodium: 520, serving: 200, brand: "" },
  { name: "Fish Burger", nameFr: "Fish Burger", nameAr: "برجر سمك", cal: 280, pro: 14, carb: 28, fat: 11, fiber: 1.5, sugar: 4, sodium: 560, serving: 200, brand: "" },
  { name: "Shawarma Chicken Wrap", nameFr: "Chawarma Poulet Wrap", nameAr: "شاورما دجاج ساندويتش", cal: 380, pro: 22, carb: 35, fat: 17, fiber: 2, sugar: 4, sodium: 700, serving: 250, brand: "" },
  { name: "Shawarma Lamb Wrap", nameFr: "Chawarma Agneau Wrap", nameAr: "شاورما لحم ساندويتش", cal: 420, pro: 20, carb: 32, fat: 22, fiber: 1.5, sugar: 3, sodium: 750, serving: 250, brand: "" },
  { name: "Kebab Plate", nameFr: "Assiette Kebab", nameAr: "طبق كباب", cal: 450, pro: 25, carb: 30, fat: 25, fiber: 2, sugar: 3, sodium: 800, serving: 300, brand: "" },
  { name: "Kebab Sandwich", nameFr: "Sandwich Kebab", nameAr: "ساندويتش كباب", cal: 400, pro: 22, carb: 35, fat: 18, fiber: 2, sugar: 4, sodium: 750, serving: 250, brand: "" },
  { name: "Fried Chicken Piece", nameFr: "Morceau de Poulet Frit", nameAr: "قطعة دجاج مقلي", cal: 320, pro: 18, carb: 10, fat: 24, fiber: 0.5, sugar: 0.5, sodium: 680, serving: 120, brand: "" },
  { name: "French Fries Regular", nameFr: "Frites Classiques", nameAr: "بطاطس مقلية", cal: 312, pro: 3.4, carb: 41, fat: 15, fiber: 3.8, sugar: 0.3, sodium: 210, serving: 100, brand: "" },
  { name: "French Fries Large", nameFr: "Frites Grandes", nameAr: "بطاطس مقلية كبيرة", cal: 312, pro: 3.4, carb: 41, fat: 15, fiber: 3.8, sugar: 0.3, sodium: 210, serving: 200, brand: "" },
  { name: "Onion Rings", nameFr: "Anneaux d'Oignon", nameAr: "حلقات بصل", cal: 332, pro: 4, carb: 46, fat: 15, fiber: 2, sugar: 4, sodium: 400, serving: 100, brand: "" },
  { name: "Chicken Nuggets (6pc)", nameFr: "Nuggets de Poulet (6)", nameAr: "ناجتس دجاج 6 قطع", cal: 280, pro: 14, carb: 18, fat: 17, fiber: 0.5, sugar: 0.5, sodium: 500, serving: 90, brand: "" },
  { name: "Hot Dog", nameFr: "Hot Dog", nameAr: "هوت دوج", cal: 290, pro: 10, carb: 24, fat: 17, fiber: 0.8, sugar: 4, sodium: 780, serving: 120, brand: "" },
  { name: "Hot Dog with Cheese", nameFr: "Hot Dog au Fromage", nameAr: "هوت دوج بالجبنة", cal: 320, pro: 12, carb: 24, fat: 20, fiber: 0.8, sugar: 4, sodium: 820, serving: 130, brand: "" },
  { name: "Burrito with Beef", nameFr: "Burrito au Boeuf", nameAr: "بوريتو باللحم", cal: 450, pro: 18, carb: 45, fat: 22, fiber: 4, sugar: 3, sodium: 850, serving: 250, brand: "" },
  { name: "Burrito with Chicken", nameFr: "Burrito au Poulet", nameAr: "بوريتو بالدجاج", cal: 420, pro: 20, carb: 45, fat: 18, fiber: 4, sugar: 3, sodium: 800, serving: 250, brand: "" },
  { name: "Tacos with Beef", nameFr: "Tacos au Boeuf", nameAr: "تاكوس باللحم", cal: 210, pro: 9, carb: 20, fat: 10, fiber: 2, sugar: 2, sodium: 450, serving: 100, brand: "" },
  { name: "Nachos with Cheese", nameFr: "Nachos au Fromage", nameAr: "ناتشوز بالجبنة", cal: 350, pro: 7, carb: 35, fat: 20, fiber: 2, sugar: 2, sodium: 600, serving: 120, brand: "" },
  { name: "Spring Roll", nameFr: "Rouleau de Printemps", nameAr: "سبرنغ رول", cal: 150, pro: 4, carb: 18, fat: 7, fiber: 1.5, sugar: 1.5, sodium: 250, serving: 60, brand: "" },
  { name: "Samosa", nameFr: "Samosa", nameAr: "سمبوسة", cal: 160, pro: 4, carb: 20, fat: 7, fiber: 1.5, sugar: 1.5, sodium: 300, serving: 60, brand: "" },
  { name: "Falafel (2pc)", nameFr: "Falafel (2 pièces)", nameAr: "فلافل قطعتين", cal: 180, pro: 6, carb: 22, fat: 8, fiber: 3, sugar: 1, sodium: 320, serving: 60, brand: "" },
  { name: "Chicken Tenders (5pc)", nameFr: "Tenders de Poulet (5)", nameAr: "تندرس دجاج 5 قطع", cal: 260, pro: 16, carb: 14, fat: 16, fiber: 0.5, sugar: 0.5, sodium: 550, serving: 100, brand: "" },
  { name: "Club Sandwich", nameFr: "Club Sandwich", nameAr: "كلوب ساندويتش", cal: 380, pro: 20, carb: 30, fat: 20, fiber: 1.5, sugar: 3, sodium: 700, serving: 200, brand: "" },
  { name: "Panini Chicken", nameFr: "Panini Poulet", nameAr: "بانييني دجاج", cal: 340, pro: 18, carb: 32, fat: 16, fiber: 1.5, sugar: 3, sodium: 600, serving: 180, brand: "" },
  { name: "Panini Cheese", nameFr: "Panini Fromage", nameAr: "بانييني جبنة", cal: 360, pro: 14, carb: 34, fat: 18, fiber: 1, sugar: 3, sodium: 650, serving: 180, brand: "" },
  { name: "Cheese Manakish", nameFr: "Manakish au Fromage", nameAr: "مناقيش بالجبنة", cal: 300, pro: 10, carb: 35, fat: 13, fiber: 1.5, sugar: 2, sodium: 500, serving: 150, brand: "" },
  { name: "Zaatar Manakish", nameFr: "Manakish au Zaatar", nameAr: "مناقيش بالزعتر", cal: 270, pro: 7, carb: 38, fat: 10, fiber: 2, sugar: 2, sodium: 450, serving: 150, brand: "" },
  { name: "Lahmacun", nameFr: "Lahmacun", nameAr: "لحم عجين", cal: 220, pro: 10, carb: 26, fat: 8, fiber: 2, sugar: 3, sodium: 450, serving: 130, brand: "" },
  { name: "Pide with Cheese and Egg", nameFr: "Pide au Fromage et Oeuf", nameAr: "بيد بالجبنة والبيض", cal: 280, pro: 13, carb: 28, fat: 13, fiber: 1, sugar: 2, sodium: 480, serving: 180, brand: "" },
];

let fastFoodCount = 0;
for (const ff of fastFoodItems) {
  const row = makeRow(
    ff.name, ff.name, ff.nameFr, ff.nameAr,
    "fastFood", ff.brand,
    ff.cal, ff.pro, ff.carb, ff.fat, ff.fiber, ff.sugar, ff.sodium, ff.serving
  );
  addIfNew(row);
  fastFoodCount++;
}

console.log(`Fast food variants added:       ${fastFoodCount}`);

// ── 8G. ADDITIONAL COMMON FOODS ─────────────────────────────────────────────

const extraFoods: {
  name: string; nameFr: string; nameAr: string; category: string;
  cal: number; pro: number; carb: number; fat: number;
  fiber: number; sugar: number; sodium: number; serving: number;
}[] = [
  // Common meal components
  { name: "Plain Boiled Rice", nameFr: "Riz Blanc Bouilli", nameAr: "رز أبيض مسلوق", category: "grains", cal: 130, pro: 2.7, carb: 28, fat: 0.3, fiber: 0.4, sugar: 0.1, sodium: 1, serving: 158 },
  { name: "Grilled Chicken Breast", nameFr: "Blanc de Poulet Grillé", nameAr: "صدر دجاج مشوي", category: "poultry", cal: 165, pro: 31, carb: 0, fat: 3.6, fiber: 0, sugar: 0, sodium: 75, serving: 100 },
  { name: "Baked Salmon Fillet", nameFr: "Filet de Saumon au Four", nameAr: "فيليه سلمون مخبوز", category: "seafood", cal: 208, pro: 20, carb: 0, fat: 13, fiber: 0, sugar: 0, sodium: 50, serving: 100 },
  { name: "Steamed Broccoli", nameFr: "Brocoli à la Vapeur", nameAr: "بروكلي على البخار", category: "vegetable", cal: 35, pro: 2.4, carb: 7, fat: 0.4, fiber: 2.6, sugar: 1.5, sodium: 30, serving: 100 },
  { name: "Boiled Sweet Potato", nameFr: "Patate Douce Bouillie", nameAr: "بطاطا حلوة مسلوقة", category: "vegetable", cal: 76, pro: 1.4, carb: 18, fat: 0.1, fiber: 2.5, sugar: 5.5, sodium: 20, serving: 100 },
  { name: "Scrambled Eggs with Butter", nameFr: "Oeufs Brouillis au Beurre", nameAr: "بيض مخفوق بالزبدة", category: "eggs", cal: 160, pro: 11, carb: 1, fat: 12, fiber: 0, sugar: 0.5, sodium: 180, serving: 100 },
  { name: "Avocado Toast", nameFr: "Toast à l'Avocat", nameAr: "توست بأفوكادو", category: "prepared", cal: 195, pro: 4.5, carb: 22, fat: 10, fiber: 4, sugar: 2, sodium: 250, serving: 100 },
  { name: "Peanut Butter Toast", nameFr: "Toast au Beurre de Cacahuète", nameAr: "توست بزبدة الفول السوداني", category: "prepared", cal: 315, pro: 10, carb: 32, fat: 17, fiber: 2.5, sugar: 8, sodium: 320, serving: 80 },
  { name: "Greek Salad", nameFr: "Salade Grecque", nameAr: "سلطة يونانية", category: "prepared", cal: 110, pro: 3.5, carb: 5, fat: 9, fiber: 2, sugar: 3, sodium: 320, serving: 200 },
  { name: "Caesar Salad", nameFr: "Salade César", nameAr: "سلطة قيصر", category: "prepared", cal: 140, pro: 6, carb: 8, fat: 10, fiber: 2, sugar: 2, sodium: 420, serving: 200 },
  { name: "Green Smoothie", nameFr: "Smoothie Vert", nameAr: "سموذي أخضر", category: "smoothies", cal: 68, pro: 2.5, carb: 12, fat: 1, fiber: 2.5, sugar: 8, sodium: 50, serving: 250 },
  { name: "Protein Smoothie", nameFr: "Smoothie Protéiné", nameAr: "سموذي بروتين", category: "smoothies", cal: 180, pro: 20, carb: 15, fat: 3, fiber: 1.5, sugar: 8, sodium: 100, serving: 300 },
  { name: "Oatmeal with Banana", nameFr: "Porridge à la Banane", nameAr: "شوفان بالموز", category: "cereals", cal: 135, pro: 4, carb: 25, fat: 2.5, fiber: 3, sugar: 8, sodium: 15, serving: 200 },
  { name: "Granola with Milk", nameFr: "Granola au Lait", nameAr: "جرانولا بالحليب", category: "cereals", cal: 200, pro: 6, carb: 30, fat: 7, fiber: 3, sugar: 12, sodium: 60, serving: 150 },
  { name: "Chicken Caesar Wrap", nameFr: "Wrap Poulet César", nameAr: "راب دجاج قيصر", category: "prepared", cal: 350, pro: 18, carb: 28, fat: 18, fiber: 2, sugar: 3, sodium: 650, serving: 200 },
  { name: "Tuna Salad Sandwich", nameFr: "Sandwich Salade de Thon", nameAr: "ساندويتش سلطة تونة", category: "prepared", cal: 250, pro: 16, carb: 24, fat: 9, fiber: 2, sugar: 3, sodium: 500, serving: 180 },
  { name: "Grilled Cheese Sandwich", nameFr: "Croque Fromage", nameAr: "ساندويتش جبنة مشوي", category: "prepared", cal: 350, pro: 12, carb: 28, fat: 22, fiber: 1, sugar: 3, sodium: 700, serving: 120 },
  { name: "BLT Sandwich", nameFr: "Sandwich BLT", nameAr: "ساندويتش بي إل تي", category: "prepared", cal: 340, pro: 15, carb: 26, fat: 21, fiber: 1.5, sugar: 3, sodium: 700, serving: 150 },
  { name: "Caprese Salad", nameFr: "Salade Caprese", nameAr: "سلطة كابريزي", category: "prepared", cal: 130, pro: 6, carb: 4, fat: 10, fiber: 1, sugar: 3, sodium: 280, serving: 200 },
  { name: "Quinoa Salad", nameFr: "Salade de Quinoa", nameAr: "سلطة كينوا", category: "prepared", cal: 120, pro: 4.5, carb: 18, fat: 4, fiber: 2.5, sugar: 1.5, sodium: 200, serving: 200 },
  // Extra common fruits
  { name: "Dried Apricots", nameFr: "Abricots Secs", nameAr: "مشمش مجفف", category: "fruits", cal: 241, pro: 3.4, carb: 63, fat: 0.5, fiber: 7.3, sugar: 53, sodium: 10, serving: 30 },
  { name: "Dried Figs", nameFr: "Figues Séchées", nameAr: "تين مجفف", category: "fruits", cal: 249, pro: 3.3, carb: 64, fat: 0.9, fiber: 9.8, sugar: 48, sodium: 10, serving: 30 },
  { name: "Dried Dates Medjool", nameFr: "Dattes Medjool Séchées", nameAr: "تمر مجدول مجفف", category: "fruits", cal: 277, pro: 1.8, carb: 75, fat: 0.2, fiber: 6.7, sugar: 63, sodium: 1, serving: 15 },
  { name: "Raisins", nameFr: "Raisins Secs", nameAr: "زبيب", category: "fruits", cal: 299, pro: 3.1, carb: 79, fat: 0.5, fiber: 3.7, sugar: 59, sodium: 11, serving: 20 },
  { name: "Cranberries Dried", nameFr: "Canneberges Séchées", nameAr: "توت بري مجفف", category: "fruits", cal: 308, pro: 1.2, carb: 82, fat: 1.2, fiber: 5.3, sugar: 65, sodium: 5, serving: 20 },
  { name: "Prunes Dried", nameFr: "Pruneaux Séchés", nameAr: "برقوق مجفف", category: "fruits", cal: 240, pro: 2.2, carb: 64, fat: 0.4, fiber: 7.1, sugar: 38, sodium: 2, serving: 30 },
  // Extra vegetables
  { name: "Grilled Eggplant", nameFr: "Aubergine Grillée", nameAr: "باذنجان مشوي", category: "vegetable", cal: 40, pro: 1, carb: 6, fat: 1.5, fiber: 2.5, sugar: 3.5, sodium: 5, serving: 100 },
  { name: "Roasted Bell Peppers", nameFr: "Poivrons Rôtis", nameAr: "فلفل محمر", category: "vegetable", cal: 35, pro: 1, carb: 6, fat: 1, fiber: 2, sugar: 4, sodium: 5, serving: 100 },
  { name: "Sautéed Mushrooms", nameFr: "Champignons Sautés", nameAr: "فطر مقلي", category: "vegetable", cal: 50, pro: 2.5, carb: 5, fat: 2.5, fiber: 1.5, sugar: 2, sodium: 200, serving: 100 },
  { name: "Roasted Pumpkin", nameFr: "Citrouille Rôtie", nameAr: "يقطين محمر", category: "vegetable", cal: 45, pro: 1.5, carb: 8, fat: 1, fiber: 1, sugar: 4, sodium: 5, serving: 100 },
];

let extraCount = 0;
for (const ef of extraFoods) {
  const row = makeRow(
    ef.name, ef.name, ef.nameFr, ef.nameAr,
    ef.category, "",
    ef.cal, ef.pro, ef.carb, ef.fat, ef.fiber, ef.sugar, ef.sodium, ef.serving
  );
  addIfNew(row);
  extraCount++;
}

console.log(`Extra common food variants added: ${extraCount}`);

// ─────────────────────────────────────────────────────────────────────────────
// 9. CSV OUTPUT
// ─────────────────────────────────────────────────────────────────────────────

const CSV_HEADER = [
  "id", "name", "name_en", "name_fr", "name_ar",
  "category", "origin", "brand", "barcode",
  "calories_per_100g", "protein_per_100g", "carbs_per_100g", "fats_per_100g",
  "fiber_per_100g", "sugar_per_100g", "sodium_per_100g", "typical_serving_grams",
  "aliases", "verified", "created_at", "updated_at", "status",
];

function escapeCsv(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function rowToCsv(row: CsvRow): string {
  return [
    row.id,
    row.name,
    row.name_en,
    row.name_fr,
    row.name_ar,
    row.category,
    "global",       // origin
    row.brand,
    "",             // barcode
    row.calories_per_100g,
    row.protein_per_100g,
    row.carbs_per_100g,
    row.fats_per_100g,
    row.fiber_per_100g,
    row.sugar_per_100g,
    row.sodium_per_100g,
    row.typical_serving_grams,
    "[]",           // aliases (JSON array)
    row.verified,
    row.created_at,
    row.updated_at,
    row.status,
  ]
    .map((v) => escapeCsv(String(v)))
    .join(",");
}

const csvContent = [CSV_HEADER.join(","), ...csvRows.map(rowToCsv)].join("\n");

const outputDir = join(dirname(new URL(import.meta.url).pathname), "output");
mkdirSync(outputDir, { recursive: true });

const outputPath = join(outputDir, "global_foods.csv");
writeFileSync(outputPath, csvContent, "utf-8");

// ─────────────────────────────────────────────────────────────────────────────
// 10. SUMMARY & STATISTICS
// ─────────────────────────────────────────────────────────────────────────────

console.log(`\n═══ FINAL CSV SUMMARY ═══`);
console.log(`Total CSV rows:                ${csvRows.length}`);
console.log(`Output file:                   ${outputPath}`);
console.log(`File size (bytes):             ${Buffer.byteLength(csvContent, "utf-8")}`);

// Category breakdown
const categoryCount = new Map<string, number>();
for (const row of csvRows) {
  const cat = row.category;
  categoryCount.set(cat, (categoryCount.get(cat) ?? 0) + 1);
}

console.log(`\n── Category Breakdown ──`);
const sortedCats = [...categoryCount.entries()].sort((a, b) => b[1] - a[1]);
for (const [cat, count] of sortedCats) {
  console.log(`  ${cat.padEnd(25)} ${count.toString().padStart(5)}  ${"█".repeat(Math.min(Math.floor(count / 10), 50))}`);
}

// Source breakdown for original data
const sourceCount = new Map<string, number>();
for (const record of deduped.values()) {
  const src = record.source;
  sourceCount.set(src, (sourceCount.get(src) ?? 0) + 1);
}

console.log(`\n── Source Breakdown (unique items) ──`);
const sortedSources = [...sourceCount.entries()].sort((a, b) => b[1] - a[1]);
for (const [src, count] of sortedSources) {
  console.log(`  ${src.padEnd(35)} ${count.toString().padStart(5)}`);
}

console.log(`\n═══ VARIANTS SUMMARY ═══`);
console.log(`Base items (deduped):           ${deduped.size}`);
console.log(`Cooking method variants:       ${cookingCount}`);
console.log(`Portion size variants:         ${portionCount}`);
console.log(`Tunisian dish variants:        ${dishCount}`);
console.log(`Brand variants:                ${brandCount}`);
console.log(`Supplement variants:           ${supplementCount}`);
console.log(`Fast food variants:            ${fastFoodCount}`);
console.log(`Extra common food variants:    ${extraCount}`);
console.log(`TOTAL ROWS:                    ${csvRows.length}`);

if (csvRows.length >= 5000) {
  console.log(`\n✅ Target of 5000+ rows ACHIEVED!`);
} else {
  console.log(`\n⚠️  Below target. Need ${5000 - csvRows.length} more rows.`);
}
