/**
 * generate-csv-v3.ts
 *
 * Generates global_foods_ver3.csv with CRITICAL fast food per-100g fixes
 * and MASSIVE new international food data additions.
 *
 * CRITICAL FIX: ~45 fast food items had TOTAL values instead of per-100g.
 * All values are now correctly converted: per_100g = total * 100 / serving_grams
 *
 * Run:  bun run scripts/generate-csv-v3.ts
 */

import { mkdirSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

// ─────────────────────────────────────────────────────────────────────
// 1. IMPORTS – compact-format files
// ─────────────────────────────────────────────────────────────────────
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

// ─────────────────────────────────────────────────────────────────────
// 2. IMPORTS – FoodTuple-format files
// ─────────────────────────────────────────────────────────────────────
import { meatsSeafood } from "./food-data/meats-seafood";
import { snacksDesserts } from "./food-data/snacks-desserts";
import { nutsOilsCondiments } from "./food-data/nuts-oils-condiments";
import { dairyGrains } from "./food-data/dairy-grains";

// ─────────────────────────────────────────────────────────────────────
// 3. TYPES
// ─────────────────────────────────────────────────────────────────────
interface FoodItem {
  name_en: string;
  name_fr: string;
  category: string;
  origin: string;
  brand: string;
  barcode: string;
  cal: number;
  pro: number;
  carb: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  serving: number;
  aliases: string[];
}

// ─────────────────────────────────────────────────────────────────────
// 4. CSV SCHEMA  (18 columns)
// ─────────────────────────────────────────────────────────────────────
const HEADERS = [
  "name", "name_en", "name_fr", "category", "origin", "brand", "barcode",
  "calories_per_100g", "protein_per_100g", "carbs_per_100g", "fats_per_100g",
  "fiber_per_100g", "sugar_per_100g", "sodium_per_100g", "typical_serving_grams",
  "aliases", "verified", "status",
];

// ─────────────────────────────────────────────────────────────────────
// 5. HELPERS
// ─────────────────────────────────────────────────────────────────────
const r = (n: number) => Math.round(n * 10) / 10;

function esc(val: string): string {
  if (val.includes(",") || val.includes('"') || val.includes("\n")) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

// ─────────────────────────────────────────────────────────────────────
// 6. PARSE EXISTING SOURCE FILES
// ─────────────────────────────────────────────────────────────────────
const allItems = new Map<string, FoodItem>();

function addParsed(item: FoodItem) {
  const key = item.name_en.trim().toLowerCase();
  if (!allItems.has(key)) {
    allItems.set(key, item);
  }
}

// Parse compact format
function parseCompact(arr: (string | number)[]) {
  const aliases: string[] = [];
  for (let i = 14; i < arr.length; i++) {
    const a = String(arr[i]).trim();
    if (a) aliases.push(a);
  }
  return {
    name_en: String(arr[11]),
    name_fr: String(arr[12]),
    category: String(arr[0]),
    origin: String(arr[1]),
    brand: String(arr[2]),
    barcode: "",
    cal: Number(arr[3]),
    pro: Number(arr[4]),
    carb: Number(arr[5]),
    fat: Number(arr[6]),
    fiber: Number(arr[7]),
    sugar: Number(arr[8]),
    sodium: Number(arr[9]),
    serving: Number(arr[10]),
    aliases,
  } as FoodItem;
}

// Parse FoodTuple format
function parseTuple(arr: unknown[]) {
  const opts = (arr[10] as Record<string, unknown>) ?? {};
  return {
    name_en: String(arr[1]),
    name_fr: String(arr[2]),
    category: String(arr[3]),
    origin: String(arr[4]),
    brand: String(opts.brand ?? ""),
    barcode: "",
    cal: Number(arr[5]),
    pro: Number(arr[6]),
    carb: Number(arr[7]),
    fat: Number(arr[8]),
    fiber: Number(opts.fiber ?? 0),
    sugar: Number(opts.sugar ?? 0),
    sodium: Number(opts.sodium ?? 0),
    serving: Number(arr[9]),
    aliases: (opts.aliases as string[]) ?? [],
  } as FoodItem;
}

// Compact sources
const compactBatches: { data: unknown[][]; label: string }[] = [
  { data: fruits as unknown[][], label: "fruits.ts" },
  { data: vegetables as unknown[][], label: "vegetables.ts" },
  { data: meats as unknown[][], label: "meats.ts" },
  { data: dairy as unknown[][], label: "dairy.ts" },
  { data: seafood as unknown[][], label: "seafood.ts" },
  { data: beverages as unknown[][], label: "beverages.ts" },
  { data: grainsCereals as unknown[][], label: "grains-legumes-nuts(grains)" },
  { data: legumes as unknown[][], label: "grains-legumes-nuts(legumes)" },
  { data: nutsSeeds as unknown[][], label: "grains-legumes-nuts(nuts)" },
  { data: oils as unknown[][], label: "grains-legumes-nuts(oils)" },
];

let compactCount = 0;
for (const { data, label } of compactBatches) {
  for (const item of data) {
    addParsed(parseCompact(item as (string | number)[]));
    compactCount++;
  }
}
console.log(`Compact sources parsed: ${compactCount} items (${compactBatches.length} files)`);

// FoodTuple sources
const tupleBatches: { data: unknown[][]; label: string }[] = [
  { data: meatsSeafood as unknown[][], label: "meats-seafood.ts" },
  { data: snacksDesserts as unknown[][], label: "snacks-desserts.ts" },
  { data: nutsOilsCondiments as unknown[][], label: "nuts-oils-condiments.ts" },
  { data: dairyGrains as unknown[][], label: "dairy-grains.ts" },
];

let tupleCount = 0;
for (const { data, label } of tupleBatches) {
  for (const item of data) {
    addParsed(parseTuple(item));
    tupleCount++;
  }
}
console.log(`FoodTuple sources parsed: ${tupleCount} items (${tupleBatches.length} files)`);
console.log(`Unique after dedup from sources: ${allItems.size}`);

// ─────────────────────────────────────────────────────────────────────
// 7. MASSIVE INTERNATIONAL FOOD DATA
// ─────────────────────────────────────────────────────────────────────

function addRaw(
  nameEn: string, nameFr: string, category: string, origin: string,
  cal: number, pro: number, carb: number, fat: number,
  fiber = 0, sugar = 0, sodium = 0, serving = 100,
  aliases: string[] = [], brand = ""
) {
  addParsed({
    name_en: nameEn, name_fr: nameFr, category, origin, brand, barcode: "",
    cal: r(cal), pro: r(pro), carb: r(carb), fat: r(fat),
    fiber: r(fiber), sugar: r(sugar), sodium: r(sodium), serving: r(serving),
    aliases,
  });
}

type FoodTuple = [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?];

let intlCount = 0;

function addSection(foods: FoodTuple[]) {
  for (const f of foods) {
    addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7],
      f[8] as number, f[9] as number, f[10] as number, f[11] as number,
      f[12] as string[], f[13] as string);
    intlCount++;
  }
}

// ═══════════════════════════════════════════════════════════════════
// UAE / GULF FOODS (v2 data – all per-100g already correct)
// ═══════════════════════════════════════════════════════════════════
const uaeFoods: FoodTuple[] = [
  ["Chicken Shawarma","Chawarma Poulet","prepared","uae",250,16,15,14,1.5,3,500,200,["شاورما دجاج"]],
  ["Beef Shawarma","Chawarma Boeuf","prepared","uae",280,15,12,18,1,2,520,200,["شاورما لحم"]],
  ["Lamb Shawarma","Chawarma Agneau","prepared","uae",290,14,11,20,1,2,540,200,["شاورما غنم"]],
  ["Chicken Kebab","Kebab Poulet","prepared","uae",170,25,3,7,0.5,1,450,150,["كباب دجاج"]],
  ["Lamb Kebab","Kebab Agneau","prepared","uae",230,20,2,16,0.5,1,480,150,["كباب غنم"]],
  ["Beef Kofta Kebab","Kebab Kofta","prepared","uae",260,18,4,19,1,2,510,150,["كفتة كباب"]],
  ["Mandi Chicken","Mandi Poulet","prepared","uae",180,14,20,6,0.5,1,400,300,["مندي دجاج"]],
  ["Mandi Lamb","Mandi Agneau","prepared","uae",220,16,18,10,0.5,1,420,300,["مندي لحم"]],
  ["Kabsa Chicken","Kabsa Poulet","prepared","uae",200,14,24,5,1,2,450,300,["كبسة دجاج"]],
  ["Kabsa Lamb","Kabsa Agneau","prepared","uae",230,16,22,8,1,2,480,300,["كبسة لحم"]],
  ["Machboos","Machboos","prepared","uae",210,15,22,7,1,2,440,300,["مجبوس"]],
  ["Harees","Harees","prepared","uae",120,8,14,3,0.5,0.5,350,300,["هريس"]],
  ["Luqaimat","Luqaimat","desserts","uae",320,3,52,12,0.5,30,80,80,["لقيمات"]],
  ["Kunafa Cheese","Kunafa au Fromage","pastries","uae",380,8,42,20,0.5,28,150,100,["كنافة بالجبنة"]],
  ["Kunafa Cream","Kunafa à la Crème","pastries","uae",360,5,48,16,0.5,32,120,100,["كنافة بالقشطة"]],
  ["Basbousa","Basbousa","pastries","uae",350,4,50,14,0.5,30,100,60,["بسبوسة"]],
  ["Um Ali","Um Ali","desserts","uae",280,6,32,12,0.5,20,80,150,["أم علي"]],
  ["Samboosa Meat","Sambousek Viande","snacks","uae",280,10,22,16,1.5,2,480,40,["سمبوسة لحم"]],
  ["Samboosa Cheese","Sambousek Fromage","snacks","uae",260,8,20,15,1,2,460,40,["سمبوسة جبنة"]],
  ["Fatayer Spinach","Fatayer Épinards","snacks","uae",220,7,25,9,2.5,2,420,60,["فطيرة سبانخ"]],
  ["Fatayer Cheese","Fatayer Fromage","snacks","uae",250,9,22,12,1,2,440,60,["فطيرة جبنة"]],
  ["Arabic Bread","Pain Arabe","breads","uae",270,8,50,2,2.5,1,380,60,["خبز عربي"]],
  ["Karak Chai","Karak Chai","beverages","uae",80,2,12,2.5,0,10,50,200,["كراك شاي"]],
  ["Hummus","Hummus","condiments","uae",166,8,14,10,6,0.5,380,50,["حمص"]],
  ["Baba Ghanoush","Baba Ghanouj","condiments","uae",100,1.5,8,8,4,3,280,50,["متبل باذنجان"]],
  ["Tabbouleh","Tabbouleh","prepared","uae",93,2,15,3,4,1,320,100,["تبولة"]],
  ["Fattoush","Fattoush","prepared","uae",110,3,12,6,3,3,350,150,["فتوش"]],
  ["Foul Moudammas","Foul Moudammas","prepared","uae",110,7,18,2,6,0.5,320,200,["فول مدمس"]],
  ["Shawarma Plate","Assiette Chawarma","prepared","uae",350,20,18,22,2,3,600,300,["طبق شاورما"]],
  ["Mixed Grill","Grillade Mixte","prepared","uae",300,28,6,18,0.5,1,550,250,["مشاوي مشكل"]],
  ["Grilled Chicken Arabic","Poulet Grillé Arabe","prepared","uae",190,26,3,8,0.5,1,480,200,["دجاج مشوي عربي"]],
  ["Quwarmah","Quwarmah","prepared","uae",160,12,10,8,1,2,520,250,["قورمه"]],
  ["Balaleet","Balaleet","prepared","uae",220,8,28,8,1,12,180,200,["بلاليط"]],
  ["Thareed","Thareed","prepared","uae",150,10,16,5,2,2,400,300,["ثريد"]],
  ["Jareesh","Jareesh","grains","uae",130,5,24,2,3,0.5,380,200,["جريش"]],
  ["Muhallebi","Muhallebi","desserts","uae",120,3,18,4,0,14,50,150,["محلبي"]],
  ["Esh Asaraya","Esh Asaraya","desserts","uae",200,4,28,7,0,20,60,100,["عش اصريا"]],
  ["Halwa Tahini","Halwa Tahini","desserts","uae",470,11,50,24,3,35,100,40,["حلاوة طحينية"]],
  ["Rice Pudding","Riz au Lait","desserts","uae",130,3,22,4,0,16,50,150,["محلب بالأرز"]],
  ["Khubz","Khubz","breads","uae",280,8,52,2.5,2.5,1,420,70,["خبز صاج"]],
  ["Regag","Regag","snacks","uae",280,7,30,14,1,3,350,50,["رقاق"]],
  ["Chicken Tikka","Tikka Poulet","prepared","uae",170,28,4,6,0.5,1,420,150,["تيكا دجاج"]],
  ["Seekh Kebab","Seekh Kebab","prepared","uae",250,20,4,18,1,2,500,100,["سيخ كباب"]],
  ["Lamb Chops Grilled","Côtelettes d'Agneau Grillées","prepared","uae",280,24,0.5,20,0,0,380,150,["ريش غنم مشوي"]],
  ["Tandoori Chicken","Poulet Tandoori","prepared","uae",180,28,3,6,0.5,1,450,150,["دجاج تندوري"]],
  ["Almarai Fresh Milk","Lait Almarai","dairy","uae",62,3.2,4.8,3.3,0,5,50,250,[],"Almarai"],
  ["Almarai Yogurt","Yaourt Almarai","dairy","uae",60,3.5,5,2.8,0,5,50,125,[],"Almarai"],
  ["AlRawani Milk","Lait AlRawani","dairy","uae",62,3.2,4.8,3.3,0,5,50,250,[],"AlRawani"],
];
addSection(uaeFoods);

// ═══════════════════════════════════════════════════════════════════
// UAE NEW ITEMS (v3 additions)
// ═══════════════════════════════════════════════════════════════════
const uaeNewFoods: FoodTuple[] = [
  // Al Baik – CORRECTED per-100g values
  ["Al Baik Broasted Chicken","Poulet Frit Al Baik","prepared","saudi",230,19,12,12,0.5,1,680,150,["البايك دجاج"],"Al Baik"],
  ["Al Baik Shrimps","Crevettes Al Baik","prepared","saudi",200,16,14,10,0.5,1,720,120,["البايك جمبري"],"Al Baik"],
  ["Al Baik Fillet Burger","Burger Filet Al Baik","prepared","saudi",250,12,22,12,1,3,750,180,["البايك فيليه برجر"],"Al Baik"],
  ["Al Baik Nuggets","Nuggets Al Baik","snacks","saudi",240,16,16,12,0.5,0.5,620,100,["البايك ناجتس"],"Al Baik"],
  // More UAE street food
  ["Chicken Tikka Roll","Rouleau Tikka Poulet","prepared","uae",210,18,16,8,1,2,480,180,["رول تيكا دجاج"]],
  ["Lamb Chops","Côtelettes d'Agneau","prepared","uae",280,24,0.5,20,0,0,380,150,["ريش غنم"]],
  ["Grilled Fish","Poisson Grillé","prepared","uae",130,20,2,5,0,0,60,150,["سمك مشوي"]],
  ["Samak Mashwi","Samak Mashwi","prepared","uae",150,22,3,6,0,0.5,80,180,["سمك مشوي عربي"]],
  // Emirati desserts
  ["Dango","Dango","desserts","uae",340,4,48,14,1,30,80,40,["دانقو"]],
  ["Khanfaroosh","Khanfaroosh","desserts","uae",360,5,48,16,1,28,100,40,["خنفروش"]],
  ["Gers Ogaily","Gers Ogaily","desserts","uae",380,6,48,18,1,28,120,80,["غيرس عقعلي"]],
  ["Sago Pudding","Pudding Sago","desserts","uae",130,1,24,3,0.5,14,20,150,["بودينغ ساغو"]],
  // More café items
  ["Moroccan Coffee","Café Marocain","beverages","uae",5,0,1,0,0,0,5,50,["قهوة مغربي"]],
  ["Saffron Latte","Latte Safran","beverages","uae",100,3,14,3,0,12,50,250,["لاتيه زعفران"]],
  ["Date Coffee","Café aux Dattes","beverages","uae",40,0,8,0,0,6,10,200,["قهوة تمر"]],
  // Middle Eastern chains in Dubai
  ["Zaatar w Zeit Manakish Zaatar","Manakish Zaatar","breads","uae",280,8,42,8,2.5,1,400,80,["مناقيش زعتر زعتر وزيت"],"Zaatar w Zeit"],
  ["Zaatar w Zeit Manakish Cheese","Manakish Fromage","breads","uae",320,10,34,14,2,2,420,80,["مناقيش جبنة زعتر وزيت"],"Zaatar w Zeit"],
  // Dubai breakfast
  ["Labneh Toast","Toast Labneh","prepared","uae",200,6,24,8,0.5,2,280,120,["توست لبنة"]],
  ["Zaatar Eggs","Oeufs Zaatar","prepared","uae",180,8,14,10,1,2,350,150,["بيض زعتر"]],
  ["Halloumi Eggs","Oeufs Halloumi","prepared","uae",220,12,10,14,0.5,2,420,150,["بيض حلوم"]],
];
addSection(uaeNewFoods);

// ═══════════════════════════════════════════════════════════════════
// FRANCE
// ═══════════════════════════════════════════════════════════════════
const frenchFoods: FoodTuple[] = [
  ["Croque Monsieur","Croque Monsieur","prepared","france",350,16,28,18,1,3,680,150,["كروك مسيو"]],
  ["Croque Madame","Croque Madame","prepared","france",380,17,29,20,1,3,700,180,["كروك مدام"]],
  ["Quiche Lorraine","Quiche Lorraine","prepared","france",280,11,20,18,1,2,520,120,["كيش لورين"]],
  ["Ratatouille","Ratatouille","prepared","france",60,2,8,3,3,4,320,200,["راتاتوي"]],
  ["Bouillabaisse","Bouillabaisse","prepared","france",120,10,8,5,1,1,480,300,["بويابيس"]],
  ["Coq au Vin","Coq au Vin","prepared","france",200,22,6,9,1,2,420,250,["كوك أو فين"]],
  ["Blanquette de Veau","Blanquette de Veau","prepared","france",160,16,8,8,1,1,380,250,["بلانكيت عجل"]],
  ["Tarte Tatin","Tarte Tatin","desserts","france",280,3,38,13,1.5,22,80,100,["تارت تاتان"]],
  ["Crème Brûlée","Crème Brûlée","desserts","france",230,3,25,14,0,20,60,100,["كريم بروليه"]],
  ["Madeleine","Madeleine","pastries","france",400,7,52,16,0.5,18,200,15,["مادلين"]],
  ["Gratin Dauphinois","Gratin Dauphinois","prepared","france",130,4,15,6,1,1.5,280,150,["غراتان دوفينوا"]],
  ["Sole Meunière","Sole Meunière","prepared","france",150,22,3,6,0.5,0.5,350,180,["سول مينيير"]],
  ["Beef Bourguignon","Boeuf Bourguignon","prepared","france",200,20,8,10,2,2,480,250,["بوف بورغينيون"]],
  ["Onion Soup","Soupe à l'Oignon","prepared","france",80,3,10,3,1,3,520,300,["شوربة بصل"]],
  ["Salade Niçoise","Salade Niçoise","prepared","france",150,10,8,9,2,3,480,250,["سلطة نيسواز"]],
  ["Duck Confit","Confit de Canard","prepared","france",335,18,0,28.5,0,0,580,150,["كونفي بط"]],
  ["Escargot","Escargots de Bourgogne","prepared","france",150,16,2,10,0,1,450,50,["حلزون"]],
  ["Nicoise Olives","Olives de Nice","condiments","france",115,1,6,11,3,0,735,15,["زيتون نيس"]],
  ["Camembert AOC","Camembert AOC","dairy","france",292,20,0.5,23.7,0,0.5,842,30,["كاممبر"]],
  ["Roquefort","Roquefort","dairy","france",369,21.5,0.5,30.6,0,0.3,1410,30,["روكفور"]],
  ["Comté","Comté","dairy","france",400,28,0.4,31.5,0,0.4,380,30,["كومتيه"]],
  ["Brie de Meaux","Brie de Meaux","dairy","france",334,21,0.5,27.7,0,0.5,629,30,["بري"]],
  ["Baguette Tradition","Baguette Tradition","breads","france",270,9,53,1.5,2.7,1.2,460,60,["باغيت تقليدية"]],
  ["Brioche","Brioche","breads","france",340,9,44,15,1.5,10,420,50,["بريوش"]],
  ["Pain au Chocolat","Pain au Chocolat","breads","france",420,8,43,24,2.5,16,460,70,["بان أو شوكولا"]],
  ["Pot-au-Feu","Pot-au-Feu","prepared","france",160,12,8,8,2,1,400,300,["بوتوفي"]],
  ["Foie Gras","Foie Gras","meats","france",462,6,4,44,0,2,380,50,["فوا غرا"]],
  ["Crêpes","Crêpes","breads","france",210,6,22,9,0.5,4,200,80,["كريب"]],
  ["Mousse au Chocolat","Mousse au Chocolat","desserts","france",280,5,30,18,1,22,45,100,["موس شوكولاتة"]],
];
addSection(frenchFoods);

// ═══════════════════════════════════════════════════════════════════
// ITALY
// ═══════════════════════════════════════════════════════════════════
const italianFoods: FoodTuple[] = [
  ["Pizza Margherita","Pizza Margherita","prepared","italy",266,11,33,10,2,3.5,640,300,["بيتزا مارغريتا"]],
  ["Pizza Quattro Formaggi","Pizza Quatre Fromages","prepared","italy",300,13,30,16,1,3,780,300,["بيتزا أربعة أجبان"]],
  ["Risotto alla Milanese","Risotto à la Milanaise","prepared","italy",160,4,24,5,0.5,0.5,350,250,["ريزوتو ميلانيزي"]],
  ["Ossobuco","Ossobuco","prepared","italy",220,22,4,13,0,1,350,250,["أوسوبوكو"]],
  ["Minestrone","Minestrone","prepared","italy",70,3,10,2,3,3,480,250,["مينيستروني"]],
  ["Tiramisu","Tiramisu","desserts","italy",283,5.5,24,17,0.3,18,50,100,["تياراميسو"]],
  ["Gelato Pistacchio","Glace Pistache","ice cream","italy",210,4,24,12,1,22,45,100,["جيلاتو فستق"]],
  ["Bruschetta","Bruschetta","snacks","italy",180,5,20,8,1.5,3,380,50,["بروسكيتا"]],
  ["Panettone","Panettone","pastries","italy",380,6,48,14,1,22,100,60,["بانيتوني"]],
  ["Cannoli Siciliani","Cannoli Siciliens","pastries","italy",330,8,38,18,0.5,18,120,40,["كانولي صقلي"]],
  ["Panna Cotta","Panna Cotta","desserts","italy",220,3,22,14,0,18,45,100,["بانا كوتا"]],
  ["Carbonara","Pasta Carbonara","prepared","italy",200,10,22,8,1,1,450,200,["كاربونارا"]],
  ["Lasagna Bolognese","Lasagne Bolognaise","prepared","italy",165,8,18,7,1.5,2.5,420,250,["لازانيا بولونيز"]],
  ["Focaccia","Focaccia","breads","italy",271,7.5,40,10.5,1.8,2,550,80,["فوكاتشيا"]],
  ["Prosciutto Crudo","Prosciutto Crudo","meats","italy",271,25.7,0,18.4,0,0,2170,30,["بروشوتو"]],
  ["Parmigiano Reggiano","Parmigiano Reggiano","dairy","italy",431,38.5,3.2,29.7,0,0.8,1529,15,["بارميجيانو ريجيانو"]],
  ["Mozzarella di Bufala","Mozzarella di Bufala","dairy","italy",260,18,1.5,20,0,0.5,400,60,["موزاريلا الجاموس"]],
  ["Arancini","Arancini","snacks","italy",250,8,28,10,1,1.5,480,100,["أرانشيني"]],
  ["Affogato","Affogato","desserts","italy",180,3,18,9,0,16,30,100,["أفوغاتو"]],
];
addSection(italianFoods);

// ═══════════════════════════════════════════════════════════════════
// SPAIN
// ═══════════════════════════════════════════════════════════════════
const spanishFoods: FoodTuple[] = [
  ["Paella Valenciana","Paella Valenciana","prepared","spain",180,10,22,6,1,1,400,250,["باييا"]],
  ["Paella de Marisco","Paella aux Fruits de Mer","prepared","spain",160,12,20,4,0.5,1,420,250,["باييا بالمأكولات"]],
  ["Gazpacho","Gazpacho","prepared","spain",40,1.5,7,2.5,1.5,4,380,300,["غاسباتشو"]],
  ["Tortilla Española","Tortilla Espagnole","prepared","spain",180,8,14,12,1.5,2,350,150,["تورتيا إسبانية"]],
  ["Patatas Bravas","Patatas Bravas","prepared","spain",180,3,20,9,1.5,1.5,520,150,["باتاتاس برافاس"]],
  ["Churros","Churros","snacks","spain",400,5,50,18,1,10,300,80,["تشوروس"]],
  ["Jamon Ibérico","Jambon Ibérique","meats","spain",350,30,0.5,25,0,0,1400,30,["خنزير إيبيريكو"]],
  ["Croquetas","Croquetas","snacks","spain",220,6,18,14,0.5,1,480,40,["كروكيتاس"]],
  ["Calamares Fritos","Calamars Frits","prepared","spain",175,15,11,8,0.5,1,350,120,["كالامار مقلي"]],
  ["Sangria","Sangria","beverages","spain",75,0,14,0,0,10,10,250,["سانغريا"]],
];
addSection(spanishFoods);

// ═══════════════════════════════════════════════════════════════════
// UK / IRELAND
// ═══════════════════════════════════════════════════════════════════
const ukFoods: FoodTuple[] = [
  ["Fish and Chips","Fish and Chips","prepared","uk",350,16,36,16,2,1,650,350,["فيش أند تشبس"]],
  ["Sunday Roast","Rôti du Dimanche","prepared","uk",300,22,10,18,2,2,480,350,["راست داي"]],
  // UK NEW items
  ["Full English Breakfast","Petit Déjeuner Anglais","prepared","uk",220,12,12,14,2,3,850,400,["فول إنجليش"]],
  ["Shepherd's Pie","Hachis Parmentier Mouton","prepared","uk",160,8,14,6,2,3,480,250,["باي الراعي"]],
  ["Bangers and Mash","Saucisses et Purée","prepared","uk",200,10,16,10,2,3,680,300,["سوسيج ومش"]],
  ["Steak and Kidney Pie","Tourte Steak et Rognons","prepared","uk",230,10,22,10,2,3,520,200,["باي ستيك وكلاوي"]],
  ["Ploughman's Lunch","Déjeuner du Laboureur","prepared","uk",200,12,10,12,3,4,680,300,["بلاومانز لنش"]],
];
addSection(ukFoods);

// ═══════════════════════════════════════════════════════════════════
// GREECE
// ═══════════════════════════════════════════════════════════════════
const greekFoods: FoodTuple[] = [
  ["Moussaka","Moussaka","prepared","greece",170,8,14,10,2,4,420,250,["مساكا"]],
  ["Souvlaki","Souvlaki","prepared","greece",200,24,6,8,0.5,1,450,150,["سوفلاكي"]],
  ["Gyros","Gyros","prepared","greece",280,16,18,14,1,2,520,200,["غيروس"]],
  ["Tzatziki","Tzatziki","condiments","greece",80,3,4,6,0.5,3,280,50,["زاتزيكي"]],
  ["Spanakopita","Spanakopita","prepared","greece",230,7,20,14,2,2,450,120,["سباناكوبيتا"]],
  ["Greek Salad","Salade Grecque","prepared","greece",130,4,7,10,2,4,380,200,["سلطة يونانية"]],
  ["Baklava Greek","Baklava Grecque","pastries","greece",430,8,42,26,2,30,100,40,["بقلاوة يونانية"]],
  ["Grilled Octopus","Poulpe Grillé","prepared","greece",140,18,4,4,0,0,420,150,["أخطبوط مشوي"]],
];
addSection(greekFoods);

// ═══════════════════════════════════════════════════════════════════
// TURKEY
// ═══════════════════════════════════════════════════════════════════
const turkishFoods: FoodTuple[] = [
  ["Doner Kebab","Doner Kebab","prepared","turkey",260,18,12,16,1,2,480,200,["دونر كباب"]],
  ["Adana Kebab","Adana Kebab","prepared","turkey",220,20,6,12,0.5,2,500,120,["أدانا كباب"]],
  ["Iskender Kebab","Iskender Kebab","prepared","turkey",280,16,18,14,1,3,520,300,["إسكندر كباب"]],
  ["Lahmacun","Lahmacun","prepared","turkey",240,10,24,10,1.5,3,480,100,["لحم عجين"]],
  ["Baklava Turkish","Baklava Turque","pastries","turkey",430,8,42,26,2,30,100,40,["بقلاوة تركية"]],
  ["Simit","Simit","breads","turkey",280,9,48,6,2,4,380,80,["سميط"]],
  ["Borek","Börek","prepared","turkey",280,10,22,16,1.5,2,440,100,["بورك"]],
  ["Manti","Manti","prepared","turkey",200,12,22,7,1,2,480,150,["منتي"]],
  ["Turkish Coffee","Café Turc","beverages","turkey",2,0.2,0.3,0,0,0,5,40,["قهوة تركية"]],
  ["Ayran","Ayran","beverages","turkey",40,3,4,1.5,0,3.5,45,250,["عيران"]],
  ["Lokum","Lokum","confectionery","turkey",330,1,80,0.3,0,56,30,30,["لقوم"]],
  ["Kunefe","Kunefe","pastries","turkey",380,8,42,20,0.5,28,150,100,["كنافة"]],
];
addSection(turkishFoods);

// ═══════════════════════════════════════════════════════════════════
// USA
// ═══════════════════════════════════════════════════════════════════
const usFoods: FoodTuple[] = [
  ["Classic Hamburger","Hamburger Classique","prepared","usa",295,17,24,14,1,5,560,200,["هامبورغر"]],
  ["Cheeseburger","Cheeseburger","prepared","usa",340,18,24,18,1,5,620,200,["تشيزبرغر"]],
  ["Hot Dog","Hot Dog","prepared","usa",290,10,4,26,1,2,810,100,["هوت دوج"]],
  ["Mac and Cheese","Macaroni au Fromage","prepared","usa",200,8,22,8,1,2,520,200,["ماك أند تشيز"]],
  ["BBQ Ribs","Côtes Levées BBQ","prepared","usa",350,22,12,24,0.5,8,650,200,["ريب باربيكيو"]],
  ["Pancakes","Crêpes Américaines","prepared","usa",220,6,28,10,1,6,440,150,["بان كيك"]],
  ["Waffles","Gaufres","prepared","usa",290,8,33,14,1,5,480,150,["وافل"]],
  ["Caesar Salad","Salade César","prepared","usa",150,8,8,10,2,2,520,200,["سيزر سلطة"]],
  ["Buffalo Wings","Ailes de Buffalo","prepared","usa",320,22,4,22,0,0.5,1100,150,["بافالو وينغز"]],
  ["Nachos Supreme","Nachos Suprêmes","snacks","usa",360,10,34,18,2,3,680,150,["ناتشوس"]],
  ["Burrito","Burrito","prepared","usa",300,14,30,12,3,3,680,250,["بوريتو"]],
  ["Taco","Taco","prepared","usa",210,10,18,10,2,2,480,100,["تاكو"]],
  ["Guacamole","Guacamole","condiments","usa",160,2,9,15,7,1,360,50,["جواكامولي"]],
  ["Grilled Cheese Sandwich","Grilled Cheese","prepared","usa",350,14,28,18,1,4,680,150,["ساندويتش جبن مشوي"]],
  ["PB&J Sandwich","Sandwich Beurre de Cacahuète et Confiture","prepared","usa",340,12,42,16,2,14,350,100,["بي آند جي"]],
  ["Apple Pie","Tarte aux Pommes","desserts","usa",237,2,34,11,1.5,18,200,100,["باي تفاح"]],
  ["French Fries","Frites","snacks","usa",312,3.4,41,15,3.8,0.3,210,100,["بطاطس مقلية"]],
  ["Onion Rings","Anneaux d'Oignon","snacks","usa",330,4,40,16,1.5,4,480,80,["حلقات بصل"]],
  ["Cornbread","Pain de Maïs","breads","usa",190,4,26,6,1.5,4,400,60,["كورن بريد"]],
];
addSection(usFoods);

// ═══════════════════════════════════════════════════════════════════
// MEXICO
// ═══════════════════════════════════════════════════════════════════
const mexicanFoods: FoodTuple[] = [
  ["Tacos al Pastor","Tacos al Pastor","prepared","mexico",180,14,12,8,1,3,480,100,["تاكو الباستور"]],
  ["Enchiladas","Enchiladas","prepared","mexico",200,10,18,10,2,3,520,200,["إنتشيلادا"]],
  ["Tamales","Tamales","prepared","mexico",220,8,22,10,2,3,480,120,["تامالس"]],
  ["Pozole","Pozole","prepared","mexico",120,8,10,3,2,1,420,300,["بوزولي"]],
  ["Mole Poblano","Mole Poblano","prepared","mexico",230,10,18,14,2,5,480,250,["مولي بوبلانو"]],
  ["Chilaquiles","Chilaquiles","prepared","mexico",200,8,22,10,2,3,420,200,["تشلاكيليس"]],
  ["Ceviche","Ceviche","prepared","mexico",110,16,8,3,0.5,1.5,480,150,["سيبيتشي"]],
  ["Guacamole Fresco","Guacamole Frais","condiments","mexico",160,2,9,15,7,1,360,50,["جواكامولي طازج"]],
  ["Queso Fresco","Queso Fresco","dairy","mexico",300,20,4,24,0,1,500,30,["كيسو فريسكو"]],
  ["Burrito Bowl","Bol de Burrito","prepared","mexico",300,16,28,10,3,3,580,300,["بول بوريتو"]],
];
addSection(mexicanFoods);

// ═══════════════════════════════════════════════════════════════════
// BRAZIL
// ═══════════════════════════════════════════════════════════════════
const brazilFoods: FoodTuple[] = [
  ["Feijoada","Feijoada","prepared","brazil",180,12,16,6,5,1,400,300,["فيجوادا"]],
  ["Pão de Queijo","Pain au Fromage Brésilien","snacks","brazil",350,8,30,16,1,3,400,30,["باو دي كيijo"]],
  ["Açaí Bowl","Bol Açaí","prepared","brazil",120,2,20,5,4,12,30,200,["آساي بول"]],
  ["Brigadeiro","Brigadeiro","confectionery","brazil",380,3,50,18,0,36,50,15,["بريجاديرو"]],
  ["Coxinha","Coxinha","snacks","brazil",280,10,22,16,0.5,1.5,480,60,["كوشينيا"]],
  ["Churrasco","Churrasco","prepared","brazil",250,28,0,16,0,0,400,200,["شوراسكو"]],
  ["Pastel","Pastel","snacks","brazil",280,10,24,14,1.5,2,480,60,["باستل"]],
  ["Pudim","Pudim","desserts","brazil",250,5,30,10,0,24,50,100,["بوديم"]],
];
addSection(brazilFoods);

// ═══════════════════════════════════════════════════════════════════
// ARGENTINA
// ═══════════════════════════════════════════════════════════════════
const argentinaFoods: FoodTuple[] = [
  ["Empanadas Argentinas","Empanadas Argentines","snacks","argentina",260,10,24,14,1.5,2,480,60,["إمبانادا أرجنتينية"]],
  ["Asado","Asado","prepared","argentina",300,28,0,20,0,0,400,200,["أسادو"]],
  ["Alfajores","Alfajores","pastries","argentina",380,5,48,16,0.5,28,80,30,["ألفاخورس"]],
  ["Milanesa","Milanesa","prepared","argentina",220,16,14,10,1,1,480,150,["ميلانيسا"]],
  ["Maté","Maté","beverages","argentina",1,0,0.2,0,0,0,5,200,["ماتيه"]],
];
addSection(argentinaFoods);

// ═══════════════════════════════════════════════════════════════════
// JAPAN
// ═══════════════════════════════════════════════════════════════════
const japanFoods: FoodTuple[] = [
  ["Sushi Nigiri","Sushi Nigiri","prepared","japan",150,12,22,3,0.5,3,480,100,["سوشي نيغيري"]],
  ["Sashimi Salmon","Sashimi Saumon","prepared","japan",130,22,0,5,0,0,50,100,["ساشيمي سلمون"]],
  ["Ramen Tonkotsu","Ramen Tonkotsu","prepared","japan",200,10,28,7,1,2,680,300,["رامن تونكوتسو"]],
  ["Tempura Shrimp","Tempura Crevettes","prepared","japan",200,12,16,10,0.8,1,350,100,["تمبورا جمبري"]],
  ["Teriyaki Chicken","Poulet Teriyaki","prepared","japan",180,22,10,6,0.5,5,520,150,["تيرياكي دجاج"]],
  ["Miso Soup","Soupe Miso","prepared","japan",40,3,5,1.5,0.8,1,520,200,["ميسو شوربة"]],
  ["Edamame","Edamame","legumes","japan",121,11,9,5,5,3,5,80,["إيدامامي"]],
  ["Onigiri","Onigiri","prepared","japan",180,4,36,1,0.5,0.5,350,100,["أونيجيري"]],
  ["Gyoza","Gyoza","prepared","japan",220,10,22,10,1,1.5,420,100,["غيوزا"]],
  ["Tonkatsu","Tonkatsu","prepared","japan",260,16,18,14,1,1,400,150,["تونكاتسو"]],
  ["Yakitori","Yakitori","prepared","japan",180,22,6,8,0.5,2,480,100,["ياكيتوري"]],
  ["Matcha Latte","Matcha Latte","beverages","japan",120,3,15,4,1,12,50,250,["ماشا لاتيه"]],
  ["Green Tea","Thé Vert","beverages","japan",1,0,0.3,0,0,0,5,200,["شاي أخضر ياباني"]],
  ["Mochi","Mochi","confectionery","japan",150,2,32,0.5,0.5,8,20,30,["موتشي"]],
  ["Japanese Curry","Curry Japonais","prepared","japan",200,8,24,8,2,4,480,250,["كاري ياباني"]],
  // Japan NEW items
  ["Okonomiyaki","Okonomiyaki","prepared","japan",220,9,22,10,1,3,400,200,["أوكونومياكي"]],
  ["Yakisoba","Yakisoba","prepared","japan",200,8,26,6,1,4,460,200,["ياكيسوبا"]],
  ["Takoyaki","Takoyaki","snacks","japan",220,7,22,10,0.5,2,380,50,["تاكوياكي"]],
  ["Melonpan","Melonpan","baked","japan",300,5,46,10,0.5,18,200,80,["ميلونبان"]],
];
addSection(japanFoods);

// ═══════════════════════════════════════════════════════════════════
// INDIA
// ═══════════════════════════════════════════════════════════════════
const indiaFoods: FoodTuple[] = [
  ["Butter Chicken","Poulet au Beurre","prepared","india",200,18,8,10,1,3,520,200,["بيتر تشيكن"]],
  ["Chicken Tikka Masala","Tikka Masala Poulet","prepared","india",180,15,10,10,1,3,480,200,["تيكا ماسالا"]],
  ["Biryani Chicken","Biryani Poulet","prepared","india",200,12,25,6,1,1,450,250,["برياني دجاج"]],
  ["Samosa","Samosa","snacks","india",260,5,25,13,2,2,450,40,["سموسة"]],
  ["Naan Bread","Pain Naan","breads","india",290,9.8,52,5.5,2.1,2.5,410,90,["نان"]],
  ["Garlic Naan","Naan à l'Ail","breads","india",300,10,50,6,2.5,3,430,90,["نان بالثوم"]],
  ["Palak Paneer","Palak Paneer","prepared","india",140,8,8,9,3,2,420,200,["بالاك بانير"]],
  ["Daal Tadka","Daal Tadka","prepared","india",120,7,14,4,3,1,400,200,["دال تادكا"]],
  ["Tandoori Chicken","Poulet Tandoori","prepared","india",180,28,3,6,0.5,1,450,150,["تندوري دجاج"]],
  ["Masala Chai","Thé Masala","beverages","india",60,1,10,2,0,8,40,200,["ماسالا تشاي"]],
  ["Gulab Jamun","Gulab Jamun","desserts","india",380,3,52,14,0.5,42,80,40,["جولاب جامون"]],
  ["Chapati","Chapati","breads","india",240,8,38,4,3,0.5,200,60,["تشباتي"]],
  ["Paratha","Paratha","breads","india",300,8,42,12,3,1,250,80,["باراثا"]],
  ["Chicken Korma","Korma Poulet","prepared","india",190,14,10,10,1,3,480,200,["كورما دجاج"]],
  ["Pav Bhaji","Pav Bhaji","prepared","india",200,6,24,8,3,4,480,200,["باف بهاجي"]],
  ["Pani Puri","Pani Puri","snacks","india",150,3,18,6,2,3,350,60,["باني بوري"]],
  // India NEW items
  ["Masala Dosa","Masala Dosa","prepared","india",160,4,22,5,1.5,1,380,100,["ماسالا دوسا"]],
  ["Vada Pav","Vada Pav","prepared","india",250,6,30,10,2,3,480,100,["فادا باف"]],
  ["Chole Bhature","Chole Bhature","prepared","india",280,8,30,12,2,3,520,180,["شوله بهاتوري"]],
  ["Biryani Hyderabadi","Biryani Hyderabadi","prepared","india",210,13,24,7,1,1,460,250,["برياني حيدرآبادي"]],
  ["Idli","Idli","prepared","india",40,2,8,0.1,0.5,0.3,350,40,["إدلي"]],
  ["Dhokla","Dhokla","prepared","india",160,6,28,4,2,4,480,100,["دهكلا"]],
  ["Dahi Puri","Dahi Puri","snacks","india",180,4,22,6,2,4,380,80,["داهي بوري"]],
];
addSection(indiaFoods);

// ═══════════════════════════════════════════════════════════════════
// THAILAND
// ═══════════════════════════════════════════════════════════════════
const thaiFoods: FoodTuple[] = [
  ["Pad Thai","Pad Thaï","prepared","thailand",200,10,26,8,1,4,480,200,["باد تاي"]],
  ["Tom Yum Goong","Tom Yum Crevettes","prepared","thailand",80,10,5,3,0.5,1,480,250,["توم يام غونغ"]],
  ["Green Curry","Curry Vert","prepared","thailand",150,10,10,8,1,3,480,200,["كاري أخضر"]],
  ["Massaman Curry","Curry Massaman","prepared","thailand",180,12,14,8,1,4,480,200,["ماسامان كاري"]],
  ["Som Tum","Som Tum","prepared","thailand",90,2,12,4,2,5,400,100,["سوم تام"]],
  ["Mango Sticky Rice","Riz Gluant Mangue","desserts","thailand",250,3,42,6,0.5,30,80,150,["أرز مانجو"]],
  ["Satay Chicken","Satay Poulet","prepared","thailand",250,18,10,15,1,3,520,100,["ساتيه"]],
  ["Thai Iced Tea","Thé Glacé Thaï","beverages","thailand",100,0,20,0,0,18,10,250,["شاي تايلاندي"]],
  ["Pad See Ew","Pad See Ew","prepared","thailand",200,8,24,8,1,4,460,200,["باد سي إيو"]],
];
addSection(thaiFoods);

// ═══════════════════════════════════════════════════════════════════
// KOREA
// ═══════════════════════════════════════════════════════════════════
const koreaFoods: FoodTuple[] = [
  ["Bibimbap","Bibimbap","prepared","korea",200,10,28,6,3,2,480,300,["بيبيمباب"]],
  ["Kimchi","Kimchi","condiments","korea",15,1,3,0.5,2,1.5,500,100,["كيمتشي"]],
  ["Bulgogi","Bulgogi","prepared","korea",200,20,8,10,0.5,4,500,150,["بولغوغي"]],
  ["Japchae","Japchae","prepared","korea",160,8,22,5,2,5,400,200,["جابجاي"]],
  ["Kimbap","Kimbap","prepared","korea",200,7,30,4,1.5,2,450,200,["كيمباب"]],
  ["Tteokbokki","Tteokbokki","prepared","korea",220,4,38,6,1,8,500,150,["تيوكبوكي"]],
  ["Korean BBQ","BBQ Coréen","prepared","korea",250,22,8,14,0.5,5,500,200,["باربيكيو كوري"]],
  ["Korean Fried Chicken","Poulet Frit Coréen","prepared","korea",280,18,14,16,0,2,480,150,["دجاج مقلي كوري"]],
  ["Hotteok","Hotteok","desserts","korea",180,2,38,0.5,0.5,18,60,40,["هوتوك"]],
];
addSection(koreaFoods);

// ═══════════════════════════════════════════════════════════════════
// VIETNAM
// ═══════════════════════════════════════════════════════════════════
const vietnamFoods: FoodTuple[] = [
  ["Pho Bo","Pho Boeuf","prepared","vietnam",100,6,12,2,0.5,1.5,380,300,["فو بوف"]],
  ["Banh Mi","Banh Mi","prepared","vietnam",250,12,30,8,2,3,480,150,["بان مي"]],
  ["Goi Cuon","Goi Cuon","prepared","vietnam",80,2,8,1,0.5,0.5,300,60,["غوي كوون"]],
  ["Bun Cha","Bun Cha","prepared","vietnam",250,16,16,12,1,3,420,250,["بان تشا"]],
  ["Vietnamese Iced Coffee","Café Glacé Vietnamien","beverages","vietnam",80,1,12,4,0,8,20,200,["قهوة فيتنامية"]],
  ["Spring Rolls","Rouleaux de Printemps","snacks","vietnam",250,5,24,12,1,2,380,40,["سبرنج رول"]],
];
addSection(vietnamFoods);

// ═══════════════════════════════════════════════════════════════════
// AUSTRALIA
// ═══════════════════════════════════════════════════════════════════
const australiaFoods: FoodTuple[] = [
  ["Meat Pie","Tourte à la Viande","prepared","australia",320,12,30,18,1.5,3,480,200,["فطيرة لحم"]],
  ["Lamington","Lamington","desserts","australia",380,4,52,15,1,30,100,50,["لامينغتون"]],
  ["Pavlova","Pavlova","desserts","australia",300,4,46,8,0.5,28,60,80,["بافلوفا"]],
  ["Tim Tam","Tim Tam","confectionery","australia",520,5,62,26,1,28,80,20,["تيم تام"]],
  ["Chicken Parmigiana","Parmigiana Poulet","prepared","australia",300,20,18,16,1.5,4,580,200,["بارميجيانا دجاج"]],
  // Australia NEW items
  ["Chicken Parmo","Parmo Poulet","prepared","australia",280,16,16,14,1,3,580,200,["بارمو دجاج"]],
];
addSection(australiaFoods);

// ═══════════════════════════════════════════════════════════════════
// CHINA
// ═══════════════════════════════════════════════════════════════════
const chinaFoods: FoodTuple[] = [
  ["Kung Pao Chicken","Poulet Kung Pao","prepared","china",200,16,10,10,1,3,520,200,["كونغ باو دجاج"]],
  ["Sweet and Sour Pork","Porc Aigre-Douce","prepared","china",220,12,18,10,1,8,480,200,["سويت أور بورك"]],
  ["Fried Rice","Riz Frit","prepared","china",200,5,28,7,1,1,380,200,["أرز مقلي"]],
  ["Mapo Tofu","Mapo Tofu","prepared","china",140,8,6,10,2,2,480,200,["مابو توفو"]],
  ["Peking Duck","Canard de Pékin","prepared","china",280,20,4,20,0,0,420,200,["بط بكين"]],
  ["Hot Pot","Fondue Chinoise","prepared","china",250,15,8,14,2,3,520,300,["هوت بوت"]],
  ["Chow Mein","Chow Mein","prepared","china",190,8,24,8,1.5,2,460,200,["تشاو مين"]],
  ["Xiao Long Bao","Xiao Long Bao","prepared","china",200,10,25,6,1,2,450,50,["شياو لون باو"]],
];
addSection(chinaFoods);

// ═══════════════════════════════════════════════════════════════════
// MIDDLE EAST / NORTH AFRICA
// ═══════════════════════════════════════════════════════════════════
const menaFoods: FoodTuple[] = [
  ["Moroccan Tagine","Tajine Marocain","prepared","morocco",170,12,12,7,2,3,420,250,["طاجين مغربي"]],
  ["Couscous Royal","Couscous Royal","prepared","morocco",180,10,22,5,2,3,400,300,["كسكس ملكي"]],
  ["Pastilla","Bastilla","prepared","morocco",260,12,20,14,1,6,380,150,["باستيلا"]],
  ["Harira","Harira","prepared","morocco",80,4,10,3,3,2,400,300,["حريرة"]],
  ["Koshari","Koshari","prepared","egypt",180,8,28,5,3,2,400,250,["كشري"]],
  ["Ful Medames","Ful Medames","prepared","egypt",110,8,18,2,6,0.5,320,200,["فول مدمس"]],
  ["Molokhia","Molokhia","prepared","egypt",90,5,10,3.5,3,1,380,300,["ملوخية"]],
  ["Hawawshi","Hawawshi","prepared","egypt",280,14,22,14,1.5,3,480,120,["هواشي"]],
  ["Shakshouka","Shakshouka","prepared","tunisia",110,7,5,7,1.5,3.5,380,250,["شكشوكة"]],
  ["Falafel","Falafel","snacks","lebanon",330,13,32,18,4,3,400,50,["فلافل"]],
  ["Kibbeh","Kibbeh","prepared","lebanon",250,14,18,14,2,2,480,60,["كبة"]],
  ["Saudi Kabsa","Kabsa Saoudienne","prepared","saudi",210,15,24,5,1,2,480,300,["كبسة سعودية"]],
  ["Saudi Mandi","Mandi Saoudien","prepared","saudi",180,14,20,6,0.5,1,400,300,["مندي سعودية"]],
  // Persian / Iranian
  ["Chelo Kebab","Chelo Kebab","prepared","iran",280,20,28,10,1,2,450,300,["چلو کباب"]],
  ["Koobideh Kebab","Koobideh","prepared","iran",260,18,22,12,1,2,480,200,["کباب کوبیده"]],
  ["Joojeh Kebab","Joojeh Kebab","prepared","iran",220,26,8,10,0.5,1,420,150,["جوجه کباب"]],
  ["Ghormeh Sabzi","Ghormeh Sabzi","prepared","iran",150,10,12,8,3,1,480,250,["قورمه سبزی"]],
  ["Fesenjan","Fesenjan","prepared","iran",220,12,18,14,2,8,420,200,["فسنجان"]],
  ["Tahdig","Tahdig","prepared","iran",350,6,55,10,1,1,400,80,["ته دیگ"]],
  ["Ash Reshteh","Ash Reshteh","prepared","iran",100,4,14,3,3,1,380,250,["آش رشته"]],
];
addSection(menaFoods);

console.log(`Base international foods added: ${intlCount}`);

// ═══════════════════════════════════════════════════════════════════
// 8. FAST FOOD CHAINS – ALL VALUES CORRECTED TO PER-100g
// ═══════════════════════════════════════════════════════════════════
const fastFoodItems: FoodTuple[] = [
  // ══ McDonald's ══ CORRECTED per-100g (serving 200g unless noted)
  ["Big Mac","Big Mac","prepared","usa",265,12.5,23,13.5,2.5,8,950,200,["بيغ ماك"],"McDonald's"],
  ["Quarter Pounder","Quarter Pounder","prepared","usa",210,14,16.5,10,1.5,5,750,200,["كوارتر باوندر"],"McDonald's"],
  ["McChicken","McChicken","prepared","usa",200,7,19,9,1,5,580,150,["ماك تشيكن"],"McDonald's"],
  ["McNuggets","McNuggets","snacks","usa",302,15.5,16,19.6,0.5,0.2,540,100,["ماك ناجتس"],"McDonald's"],
  ["Filet-O-Fish","Filet-O-Fish","prepared","usa",160,6.5,16,7,1.5,2,580,150,["فيليه أو فيش"],"McDonald's"],
  ["Double Cheeseburger","Double Cheeseburger","prepared","usa",245,14,17,16,1,5,880,200,["دابل تشيزبرغر"],"McDonald's"],
  ["Spicy Chicken Sandwich","Sandwich Poulet Épicé","prepared","usa",230,9,17,11,1,5,680,200,["ساندويتش دجاج حار"],"McDonald's"],

  // ══ Burger King ══ CORRECTED per-100g
  ["Whopper","Whopper","prepared","usa",290,17,28,18,1.5,4,580,280,["ووبرجر"],"Burger King"],
  ["Chicken Royale","Chicken Royal","prepared","france",173,7.3,13.6,8.2,1,4,600,220,["تشكن رويال"],"Burger King"],
  ["Double Whopper","Double Whopper","prepared","uae",171,8.6,10.7,10.7,2,5,780,280,["دابل ووبرجر"],"Burger King"],
  ["Long Chicken","Long Chicken","prepared","uae",191,7.3,16.4,9.1,1,4,680,220,["لونغ تشيكن"],"Burger King"],
  ["Mighty Burger","Mighty Burger","prepared","uae",236,10.9,16.4,12.7,2,5,850,220,["مايتي برجر"],"Burger King"],
  ["Steakhouse Burger","Burger Steakhouse","prepared","uae",227,10.9,15.5,12.7,2,5,820,220,["برجر ستيك هاوس"],"Burger King"],

  // ══ Wendy's ══ CORRECTED per-100g
  ["Baconator","Baconator","prepared","usa",200,9.5,14.3,11.4,1,5,880,210,["بيكوناتور"],"Wendy's"],
  ["Chicken Sandwich","Sandwich Poulet","prepared","usa",190,8,15,9,1,4,600,200,["ساندويتش دجاج"],"Wendy's"],

  // ══ Shake Shack ══ CORRECTED per-100g (serving 200g)
  ["ShackBurger","ShackBurger","prepared","usa",245,13,19,14,1,5,680,200,["شاك برجر"],"Shake Shack"],
  ["Shack Stack","Shack Stack","prepared","usa",280,14,21,15,1,6,750,200,["شاك ستاك"],"Shake Shack"],
  ["SmokeShack","SmokeShack","prepared","usa",260,13,18,15,1,5,780,200,["سماك شاك"],"Shake Shack"],
  ["Chicken Shack","Chicken Shack","prepared","usa",225,11,20,10,1,4,720,200,["تشكن شاك"],"Shake Shack"],

  // ══ Five Guys ══ CORRECTED per-100g
  ["Five Guys Hamburger","Hamburger Five Guys","prepared","usa",240,13,20,13,2,5,680,200,["هامبورغر فايف غايز"],"Five Guys"],
  ["Five Guys Cheeseburger","Cheeseburger Five Guys","prepared","usa",270,14,20,16,2,5,780,200,["تشيزبرغر فايف غايز"],"Five Guys"],
  ["Five Guys Bacon Burger","Bacon Burger Five Guys","prepared","usa",282,13.6,19.1,17.3,2,6,880,220,["بيكون برغر فايف غايز"],"Five Guys"],
  ["Five Guys Fries Large","Grandes Frites Five Guys","snacks","usa",248,3.2,30.4,12,5.5,0.5,460,250,["فريز كبيرة فايف غايز"],"Five Guys"],

  // ══ Hardee's ══ CORRECTED per-100g
  ["Thickburger Hardee's","Thickburger Hardee's","prepared","usa",236,11.8,16.4,13.6,1,5,850,220,["ثيك برجر هارديز"],"Hardee's"],
  ["Monster Thickburger","Monster Thickburger","prepared","usa",248,12,16,15.2,1,6,980,250,["مونستر ثيك برجر"],"Hardee's"],
  ["Western Bacon Burger","Western Bacon Burger","prepared","usa",245,10.9,17.3,14.5,1,6,880,220,["ويسترن بيكون برجر"],"Hardee's"],

  // ══ Popeyes ══ CORRECTED per-100g
  ["Popeyes Chicken Sandwich","Sandwich Poulet Popeyes","prepared","usa",225,10,19,12,1,3,780,200,["ساندويتش دجاج بوبايز"],"Popeyes"],

  // ══ Chili's ══ CORRECTED per-100g
  ["Chili's Burger","Burger Chili's","prepared","usa",236,11.8,16.4,13.6,2,5,820,220,["برجر تشيليز"],"Chili's"],

  // ══ In-N-Out ══ CORRECTED per-100g
  ["In-N-Out Double Double","Double Double","prepared","usa",260,14,20,15,2,5,780,200,["دابل دابل إين إن آوت"],"In-N-Out"],
  ["In-N-Out Animal Style Fries","Frites Animal Style","snacks","usa",267,4.4,26.7,15.6,2,3,820,180,["فريز أنيمال ستايل إين إن آوت"],"In-N-Out"],

  // ══ Fuddruckers ══ CORRECTED per-100g
  ["Fuddruckers Burger","Burger Fuddruckers","prepared","usa",218,11.8,16.4,11.8,1,4,680,220,["برجر فادراكرز"],"Fuddruckers"],
  ["Fuddruckers Cheeseburger","Cheeseburger Fuddruckers","prepared","usa",245,12.7,16.4,14.5,1,4,780,220,["تشيزبرغر فادراكرز"],"Fuddruckers"],

  // ══ Johnny Rockets ══ CORRECTED per-100g
  ["Johnny Rockets Hamburger","Hamburger Johnny Rockets","prepared","uae",230,12,17,13,1.5,5,680,200,["هامبورغر جوني روكتس"],"Johnny Rockets"],
  ["Johnny Rockets Bacon Burger","Bacon Burger Johnny Rockets","prepared","uae",236,11.8,15.5,13.6,1.5,5,780,220,["بيكون برجر جوني روكتس"],"Johnny Rockets"],

  // ══ Texas Roadhouse ══ CORRECTED per-100g
  ["Roadhouse Burger","Burger Roadhouse","prepared","usa",236,11.8,15.5,13.6,2,5,820,220,["برجر تكساس رودهاوس"],"Texas Roadhouse"],

  // ══ Elevation Burger ══ CORRECTED per-100g
  ["Elevation Cheeseburger","Cheeseburger Elevation","prepared","uae",240,13,15,15,2,4,780,200,["إليفايشن تشيزبرغر"],"Elevation Burger"],

  // ══ GBK ══ CORRECTED per-100g
  ["GBK Classic Burger","Burger Classique GBK","prepared","uae",230,12,17,13,1.5,4,680,200,["برجر كلاسيك جي بي كيه"],"GBK"],

  // ══ Cheesecake Factory ══ CORRECTED per-100g
  ["Factory Cheeseburger","Cheeseburger Factory","prepared","usa",232,12,15.2,13.6,2,6,880,250,["تشيزبرغر فاكتوري"],"Cheesecake Factory"],

  // ══ Chipotle ══ CORRECTED per-100g
  ["Chipotle Burrito","Burrito Chipotle","prepared","usa",180,7.2,19.2,7.2,4,3,1060,250,["بوريتو تشيبوتلي"],"Chipotle"],
  ["Chipotle Bowl","Bol Chipotle","prepared","usa",160,8,18,6,5,3,980,300,["بول تشيبوتلي"],"Chipotle"],

  // ══ Taco Bell ══ CORRECTED per-100g
  ["Nachos BellGrande","Nachos BellGrande","snacks","usa",210,6,20,10,2,3,720,200,["ناتشوس بيل غراند"],"Taco Bell"],

  // ══ Items already correct per-100g (keep as-is)
  ["Classic Hamburger","Hamburger Classique","prepared","usa",295,17,24,14,1,5,560,200,["هامبورغر"]],
  ["Cheeseburger","Cheeseburger","prepared","usa",340,18,24,18,1,5,620,200,["تشيزبرغر"]],
  ["Hot Dog","Hot Dog","prepared","usa",290,10,4,26,1,2,810,100,["هوت دوج"]],
  ["French Fries","Frites","snacks","usa",312,3.4,41,15,3.8,0.3,210,100,["بطاطس مقلية"]],
  ["KFC Original Recipe","Poulet Recette Originale","prepared","usa",350,25,15,21,0.5,0.5,860,150,["كي أف سي أوريجينال"],"KFC"],
  ["KFC Zinger","Zinger KFC","prepared","usa",400,18,22,22,1,2,900,150,["زنجر كي أف سي"],"KFC"],
  ["KFC Coleslaw","Coleslaw KFC","prepared","usa",120,1,14,8,2,10,240,60,["كولسلاو كي أف سي"],"KFC"],

  // Pizza items (per-100g already correct)
  ["Pepperoni Pizza","Pizza Pepperoni","prepared","usa",266,11,33,10,2.5,4,680,300,["بيتزا بيبروني"],"Pizza Hut"],
  ["Margherita Pizza","Pizza Margherita","prepared","usa",226,9,30,8,2,3,520,300,["بيتزا مارغريتا"],"Pizza Hut"],
  ["Cheese Pizza","Pizza Fromage","prepared","usa",268,11,33,10,2.5,4,680,300,["بيتزا جبن"],"Pizza Hut"],

  // Subway (per-100g already correct)
  ["Subway Club","Sub Club","prepared","usa",220,12,24,6,2.5,3,480,200,["ساب كلاب"],"Subway"],
  ["BLT Sandwich","Sandwich BLT","prepared","usa",330,16,24,18,1,3,620,150,["ساندويتش بلت"],"Subway"],
  ["Meatball Sub","Sub Boulettes","prepared","usa",300,16,24,12,1.5,4,580,200,["ساب كرات لحم"],"Subway"],

  // ══ NEW fast food chain items (correct per-100g) ══
  ["Raising Cane's Chicken Finger","Chicken Finger Raising Cane's","prepared","usa",260,16,16,14,0.5,0.5,680,100,["تشكن فينجر ريزينغ كينز"],"Raising Cane's"],
  ["Popeyes Biscuit","Biscuit Popeyes","breads","usa",350,5,42,16,1,4,680,60,["بسكويت بوبايز"],"Popeyes"],
  ["Starbucks Frappuccino","Frappuccino","beverages","usa",80,2,14,2.5,0,12,65,350,["فرابوتشينو ستاربكس"],"Starbucks"],
  ["Costa Coffee Latte","Latte Costa","beverages","uk",50,2.5,5,2.5,0,4,80,350,["لاتيه كوستا"],"Costa Coffee"],
  ["Tim Hortons Donut","Donut Tim Hortons","baked","canada",380,5,48,18,1,22,380,60,["دونات تيم هورتونز"],"Tim Hortons"],
  ["Krispy Kreme Original Glazed","Donut Original Glacé","baked","usa",400,5,52,18,0.5,28,320,50,["أوريجينال جليزيد دونات"],"Krispy Kreme"],
  ["Cinnabon Classic Roll","Rouleau Cannelle Classique","desserts","usa",400,5,52,18,1,38,320,100,["رول سينامون كلاسيك"],"Cinnabon"],
  ["Domino's Lava Cake","Fondant Chocolat","desserts","usa",280,3,34,14,1,28,200,80,["كيك لافا شوكولاتة دومينوز"],"Domino's"],
  ["Papa Johns Pizza","Pizza Papa Johns","prepared","usa",270,11,32,10,2,4,680,300,["بيتزا بابا جونز"],"Papa Johns"],
];
addSection(fastFoodItems);

console.log(`Fast food chain items added (total intl now: ${intlCount})`);

// ═══════════════════════════════════════════════════════════════════
// UAE / DUBAI – FAST FOOD & CAFÉ (CORRECTED per-100g)
// ═══════════════════════════════════════════════════════════════════
const uaeFastFood: FoodTuple[] = [
  // McDonald's UAE – CORRECTED per-100g
  ["McArabia","McArabia","prepared","uae",218,7.3,20,10.9,2,4,780,220,["مكعربية"],"McDonald's"],
  ["McArabia Chicken","McArabia Poulet","prepared","uae",200,7.3,19.1,9.1,2,3,720,220,["مكعربية دجاج"],"McDonald's"],
  ["Big Tasty","Big Tasty","prepared","uae",236,10,18.2,11.8,2,5,820,220,["بيغ تيستي"],"McDonald's"],
  ["Grand Chicken Burger","Grand Chicken Burger","prepared","uae",210,9,16,11,1,4,720,200,["جراند تشيكن برجر"],"McDonald's"],

  // Herfy – Saudi fast food chain
  ["Herfy Burger","Burger Herfy","prepared","saudi",380,18,30,20,1,4,650,200,["برجر هرفي"],"Herfy"],
  ["Herfy Broasted Chicken","Poulet Frit Herfy","prepared","saudi",280,20,12,18,0.5,1,700,150,["دجاج مقلي هرفي"],"Herfy"],

  // Kudu – UAE/Saudi fast food
  ["Kudu Burger","Burger Kudu","prepared","uae",360,17,28,20,1,4,620,200,["برجر كودو"],"Kudu"],

  // Dubai street food
  ["Falafel Abu Shakra","Falafel Abu Shakra","snacks","uae",330,13,32,18,4,3,400,50,["فلافل أبو شكرة"],"Abu Shakra"],
  ["Manakish Spinach","Manakish Épinards","breads","uae",260,7,36,8,2,2,400,80,["مناقيش سبانخ"]],
  ["Manakish Labneh","Manakish Labneh","breads","uae",250,8,34,7,2,1,380,80,["مناقيش لبنة"]],
  ["Manakish Meat","Manakish Viande","breads","uae",310,14,30,14,1.5,2,480,80,["مناقيش باللحم"]],

  // Dubai café culture
  ["Karak Chai Special","Karak Chai Spécial","beverages","uae",100,2,15,3,0,12,60,200,["كراك شاي خاص"]],
  ["Pistachio Karak","Karak Pistache","beverages","uae",110,2,14,3.5,0.5,11,50,200,["كراك فستق"]],
  ["Camel Milk Latte","Lait de Chameau Latte","beverages","uae",120,4,14,4,0,10,60,250,["لاتيه حليب إبل"],"Camelicious"],

  // Dubai specialty dishes
  ["Madrooba","Madrooba","prepared","uae",150,8,18,5,1,2,400,250,["مدروبة"]],
  ["Machboos Dubai","Machboos Dubaï","prepared","uae",210,15,22,7,1,2,440,300,["مجبوس دبي"]],
  ["Margoog","Margoog","prepared","uae",130,10,14,4,2,2,380,250,["مرقوق"]],

  // International fast food in Dubai
  ["Stuffed Crust Pizza","Pizza Croûte Farcie","prepared","uae",300,12,34,14,2,4,700,300,["بيتزا كروست محشية"],"Pizza Hut"],
  ["Twister KFC","Twister KFC","prepared","uae",300,14,28,14,1,3,650,180,["توستر كي أف سي"],"KFC"],
  ["Hot Wings KFC","Ailes Piquantes KFC","prepared","uae",280,20,8,18,0,1,800,100,["هوت وينغز كي أف سي"],"KFC"],

  // Wraps
  ["Chicken Shawarma Wrap","Wrap Chawarma Poulet","prepared","uae",290,15,20,16,1,3,540,180,["راب شاورما دجاج"]],
  ["Falafel Wrap","Wrap Falafel","prepared","uae",280,10,30,14,3,3,480,180,["راب فلافل"]],
  ["Grilled Chicken Wrap","Wrap Poulet Grillé","prepared","uae",250,22,18,10,1,2,480,180,["راب دجاج مشوي"]],

  // Middle Eastern beverages
  ["Jallab","Jallab","beverages","lebanon",160,0,38,0,0,34,10,250,["جلاب"]],
  ["Tamar Hindi","Tamarind Drink","beverages","uae",120,0,28,0,0,24,10,250,["تمر هندي"]],

  // More Persian foods
  ["Barg Kebab","Barg Kebab","prepared","iran",240,24,4,14,0,0.5,500,150,["کباب برگ"]],
  ["Zereshk Polo","Zereshk Polo","prepared","iran",200,6,34,4,1,8,300,200,["زرشک پلو"]],
  ["Mirza Ghasemi","Mirza Ghasemi","prepared","iran",130,6,8,9,2,3,380,150,["میرزا قاسمی"]],
  ["Kashk-e Bademjan","Kashk Bademjan","prepared","iran",140,4,8,10,3,2,420,150,["کشک بادمجان"]],

  // Palestinian
  ["Kunafa Nabulsi","Kunafa Nabulsi","pastries","palestine",400,8,44,22,1,32,150,100,["كنافة نابلسية"]],
  ["Mutabbaq","Mutabbaq","prepared","saudi",280,10,28,14,1,3,480,120,["مطبق"]],

  // Dubai modern / fusion
  ["Dubai Chocolate Bar","Barre Chocolat Dubaï","confectionery","uae",520,6,56,30,2,42,80,50,["شوكولاتة دبي"],"Fix Dessert"],
  ["Pistachio Kunafa","Kunafa Pistache","pastries","uae",400,8,44,22,1,32,160,100,["كنافة فستق"]],
];
addSection(uaeFastFood);

console.log(`UAE/Dubai fast food added (total intl now: ${intlCount})`);

// ═══════════════════════════════════════════════════════════════════
// MORE INTERNATIONAL FAST FOOD (correct per-100g)
// ═══════════════════════════════════════════════════════════════════
const intlFastFood: FoodTuple[] = [
  // McDonald's additions
  ["McFlurry Oreo","McFlurry Oreo","desserts","usa",340,5,52,14,0.5,36,80,150,["ماك فلوري أوريو"],"McDonald's"],
  ["Hash Brown","Hash Brown","snacks","usa",170,2,22,10,1.5,0.5,380,50,["هاش براون"],"McDonald's"],

  // Burger King additions
  ["Chicken Fries","Frites de Poulet","snacks","usa",290,14,24,16,0.5,0.5,680,80,["تشكن فرايز"],"Burger King"],
  ["Whopper Jr","Whopper Jr","prepared","usa",260,14,24,12,1,3,480,150,["ووبرجر جونيور"],"Burger King"],

  // KFC additions
  ["Popcorn Chicken","Poulet Popcorn","snacks","usa",300,18,16,18,0.5,0.5,760,100,["بوب كورن تشيكن"],"KFC"],
  ["Chicken Bucket","Seau de Poulet","prepared","usa",300,22,12,20,0.5,0.5,800,150,["سطل دجاج"],"KFC"],

  // Pizza additions
  ["Hawaiian Pizza","Pizza Hawaïenne","prepared","usa",250,10,30,10,2,5,680,300,["بيتزا هاوايينة"],"Pizza Hut"],
  ["BBQ Chicken Pizza","Pizza Poulet BBQ","prepared","usa",270,12,30,11,2,4,700,300,["بيتزا دجاج باربيكيو"],"Pizza Hut"],
  ["BBQ Pizza Domino's","Pizza BBQ Domino's","prepared","usa",270,12,30,12,2,5,720,300,["بيتزا باربيكيو دومينوز"],"Domino's"],
  ["Chicken Feast Pizza","Pizza Festin Poulet","prepared","usa",260,12,30,11,2,3,680,300,["بيتزا فيست تشيكن"],"Domino's"],

  // Subway additions
  ["Turkey Breast Subway","Dinde Subway","prepared","usa",200,14,24,4,2,3,480,200,["ساب ديك رومي"],"Subway"],
  ["Tuna Subway","Thon Subway","prepared","usa",280,16,24,12,1,3,520,200,["ساب تونة"],"Subway"],
  ["Veggie Delite","Végétarien Delite","prepared","usa",180,8,28,4,3,4,380,200,["ساب فيجي ديليت"],"Subway"],

  // Starbucks
  ["Vanilla Latte","Latte Vanille","beverages","usa",200,6,24,7,0,20,80,350,["لاتيه فانيليا"],"Starbucks"],
  ["Flat White","Flat White","beverages","usa",120,7,12,5,0,11,60,240,["فلات وايت"],"Starbucks"],

  // Dunkin Donuts
  ["Glazed Donut","Donut Glaçage","baked","usa",300,4,44,14,0.5,20,320,60,["دونات جليزيد"],"Dunkin Donuts"],

  // Nando's
  ["Nando's Quarter Chicken","Quart de Poulet Nando's","prepared","uk",200,28,4,8,0.5,1,480,150,["ربع دجاج ناندوز"],"Nando's"],
  ["Nando's Chicken Burger","Burger Poulet Nando's","prepared","uk",380,18,30,20,1,3,680,200,["برجر دجاج ناندوز"],"Nando's"],

  // Boba Tea
  ["Boba Tea Taro","Thé aux Perles Taro","beverages","taiwan",140,2,28,3,0.5,22,40,350,["بابا تيتشو تارو"]],
  ["Boba Tea Classic Milk","Thé aux Perles Lait","beverages","taiwan",130,2,26,3,0,20,40,350,["بابا تيتشو كلاسيك"]],

  // Cheesecake Factory desserts
  ["Original Cheesecake","Cheesecake Original","desserts","usa",440,6,46,28,0.5,32,200,120,["تشيز كيك أوريجينال"],"Cheesecake Factory"],
  ["Oreo Dream Cheesecake","Cheesecake Oreo","desserts","usa",500,6,52,30,0.5,40,250,120,["تشيز كيك أوريو دريم"],"Cheesecake Factory"],

  // Tim Hortons
  ["Tim Hortons Double Double","Double Double","beverages","canada",140,2,20,4,0,18,50,240,["دابل دابل تيم هورتونز"],"Tim Hortons"],
  ["Tim Hortons Iced Capp","Iced Capp","beverages","canada",220,3,38,6,0,30,60,350,["آيس كاب تيم هورتونز"],"Tim Hortons"],
];
addSection(intlFastFood);

console.log(`International fast food added (total intl now: ${intlCount})`);

// ═══════════════════════════════════════════════════════════════════
// PHILIPPINES NEW
// ═══════════════════════════════════════════════════════════════════
const philippinesFoods: FoodTuple[] = [
  ["Chicken Adobo","Poulet Adobo","prepared","philippines",180,14,6,12,0.5,2,480,200,["أدوبو دجاج"]],
  ["Pork Sinigang","Sinigang Porc","prepared","philippines",80,5,10,3,2,2,400,250,["سينيغانغ لحم"]],
  ["Lechon","Lechon","prepared","philippines",320,22,0,24,0,0,400,150,["ليشون"]],
  ["Pancit Canton","Pancit Canton","prepared","philippines",190,8,24,6,1.5,2,480,200,["بانسيت كانتون"]],
  ["Halo-Halo","Halo-Halo","desserts","philippines",180,2,36,4,1,22,40,250,["هالو هالو"]],
  ["Lumpia Shanghai","Lumpia Shanghai","snacks","philippines",260,8,24,12,1,2,480,40,["لومبيا شانغهاي"]],
  ["Sisig","Sisig","prepared","philippines",250,16,10,16,1,2,520,150,["سيسيق"]],
  ["Kare-Kare","Kare-Kare","prepared","philippines",170,10,14,8,2,3,480,200,["كاري كاري"]],
];
addSection(philippinesFoods);

// ═══════════════════════════════════════════════════════════════════
// INDONESIA NEW
// ═══════════════════════════════════════════════════════════════════
const indonesiaFoods: FoodTuple[] = [
  ["Nasi Goreng","Nasi Goreng","prepared","indonesia",200,6,26,8,1.5,3,480,250,["ناسي غورينغ"]],
  ["Satay","Satay","prepared","indonesia",250,18,10,15,1,3,520,100,["ساتيه"]],
  ["Rendang","Rendang","prepared","indonesia",200,18,6,14,1,2,500,150,["رندانغ"]],
  ["Gado-Gado","Gado-Gado","prepared","indonesia",150,6,14,10,3,4,380,200,["جادو غادو"]],
  ["Bakso","Bakso","prepared","indonesia",100,6,12,3,0.5,2,400,200,["باكسو"]],
  ["Mie Goreng","Mie Goreng","prepared","indonesia",200,7,26,7,1,3,520,200,["مي غورينغ"]],
];
addSection(indonesiaFoods);

// ═══════════════════════════════════════════════════════════════════
// MALAYSIA NEW
// ═══════════════════════════════════════════════════════════════════
const malaysiaFoods: FoodTuple[] = [
  ["Laksa","Laksa","prepared","malaysia",220,8,24,10,1,3,520,250,["لاكسا"]],
  ["Nasi Lemak","Nasi Lemak","prepared","malaysia",210,6,28,8,1.5,3,480,250,["ناسي ليماك"]],
  ["Roti Canai","Roti Canai","breads","malaysia",300,6,44,14,1,2,420,80,["روتي تشاناي"]],
  ["Char Kway Teow","Char Kway Teow","prepared","malaysia",210,8,24,8,1,3,520,200,["تشار كواي تيو"]],
];
addSection(malaysiaFoods);

// ═══════════════════════════════════════════════════════════════════
// SRI LANKA NEW
// ═══════════════════════════════════════════════════════════════════
const sriLankaFoods: FoodTuple[] = [
  ["Kottu Roti","Kottu Roti","prepared","srilanka",250,8,28,10,1.5,2,480,200,["كوتو روتي"]],
  ["Egg Hoppers","Hoppers aux Oeufs","breads","srilanka",180,6,22,8,1,1,380,80,["هوبيرز بالبيض"]],
  ["Lamprais","Lamprais","prepared","srilanka",210,8,24,8,2,2,440,200,["لامبرايس"]],
];
addSection(sriLankaFoods);

// ═══════════════════════════════════════════════════════════════════
// ETHIOPIA NEW
// ═══════════════════════════════════════════════════════════════════
const ethiopiaFoods: FoodTuple[] = [
  ["Injera","Injera","breads","ethiopia",160,4,35,1,2,0.5,360,100,["إنجيرا"]],
  ["Doro Wat","Doro Wat","prepared","ethiopia",150,12,8,8,2,3,480,200,["دورو وات"]],
  ["Kitfo","Kitfo","prepared","ethiopia",220,18,4,16,0,0.5,480,120,["كيتفو"]],
  ["Shiro","Shiro","prepared","ethiopia",130,5,16,5,4,2,400,200,["شيرو"]],
];
addSection(ethiopiaFoods);

// ═══════════════════════════════════════════════════════════════════
// NIGERIA NEW
// ═══════════════════════════════════════════════════════════════════
const nigeriaFoods: FoodTuple[] = [
  ["Jollof Rice","Riz Jollof","prepared","nigeria",180,5,28,6,1.5,3,400,250,["جولوف رايس"]],
  ["Suya","Suya","prepared","nigeria",300,22,4,22,0.5,2,580,100,["سويا"]],
  ["Pounded Yam","Igname Pilé","grains","nigeria",120,1,28,0.2,0.5,0.5,10,100,["يام مقشور"]],
  ["Egusi Soup","Soupe Egusi","prepared","nigeria",130,6,8,8,3,2,480,250,["إيغوسي"]],
];
addSection(nigeriaFoods);

// ═══════════════════════════════════════════════════════════════════
// SOUTH AFRICA NEW
// ═══════════════════════════════════════════════════════════════════
const southAfricaFoods: FoodTuple[] = [
  ["Biltong","Biltong","meats","south_africa",125,33,3,3,0,2,1200,30,["بيلتونغ"]],
  ["Boerewors","Boerewors","meats","south_africa",250,18,4,18,0.5,1,800,100,["بوريفورز"]],
  ["Bobotie","Bobotie","prepared","south_africa",180,12,14,8,1,4,480,200,["بابوتي"]],
  ["Vetkoek","Vetkoek","breads","south_africa",320,6,46,12,1.5,3,400,100,["فيتكوك"]],
];
addSection(southAfricaFoods);

// ═══════════════════════════════════════════════════════════════════
// PERU NEW
// ═══════════════════════════════════════════════════════════════════
const peruFoods: FoodTuple[] = [
  ["Ceviche Peru","Ceviche","prepared","peru",120,16,8,3,0.5,1.5,480,150,["سيبيتشي"]],
  ["Lomo Saltado","Lomo Saltado","prepared","peru",180,14,10,8,1.5,3,480,200,["لومو سالتادو"]],
  ["Aji de Gallina","Aji de Gallina","prepared","peru",200,12,12,12,1,3,420,200,["أخي دي غالينا"]],
  ["Causa Rellena","Causa Rellena","prepared","peru",170,6,20,8,2,3,380,150,["كوسا ريلينا"]],
  ["Anticuchos","Anticuchos","prepared","peru",250,22,4,16,0.5,2,520,100,["أنتيتشوكوس"]],
  ["Pollo a la Brasa","Poulet à la Braise","prepared","peru",230,22,6,12,0.5,1,480,200,["بولو ألا براسا"]],
];
addSection(peruFoods);

// ═══════════════════════════════════════════════════════════════════
// COLOMBIA NEW
// ═══════════════════════════════════════════════════════════════════
const colombiaFoods: FoodTuple[] = [
  ["Arepa","Arepa","breads","colombia",250,6,38,8,2,1,400,80,["أريبا"]],
  ["Bandeja Paisa","Bandeja Paisa","prepared","colombia",220,12,16,10,2,3,480,300,["بانديخا بايسا"]],
  ["Ajiaco","Ajiaco","prepared","colombia",100,4,12,4,2,1,380,250,["أخياكو"]],
  ["Empanada Colombiana","Empanada","snacks","colombia",280,8,26,14,1.5,2,480,60,["إمبانادا كولومبية"]],
];
addSection(colombiaFoods);

// ═══════════════════════════════════════════════════════════════════
// VENEZUELA NEW
// ═══════════════════════════════════════════════════════════════════
const venezuelaFoods: FoodTuple[] = [
  ["Arepa Reina Pepiada","Arepa Reina Pepiada","prepared","venezuela",250,8,30,10,2,2,420,120,["أريبا رينا ببيادا"]],
  ["Tequeños","Tequeños","snacks","venezuela",300,8,28,16,1,2,480,60,["تيكيينوز"]],
  ["Pabellón Criollo","Pabellón Criollo","prepared","venezuela",180,10,22,6,2,3,400,250,["بابيون كريولو"]],
];
addSection(venezuelaFoods);

// ═══════════════════════════════════════════════════════════════════
// GERMANY NEW
// ═══════════════════════════════════════════════════════════════════
const germanyFoods: FoodTuple[] = [
  ["Bratwurst","Bratwurst","meats","germany",280,16,4,20,0,1,900,100,["براتفورست"]],
  ["Schnitzel","Schnitzel","prepared","germany",220,18,12,10,1,1,480,150,["شنيتزل"]],
  ["Pretzel","Pretzel","breads","germany",320,9,52,6,2.5,1,620,80,["بريتزل"]],
  ["Sauerkraut","Sauerkraut","prepared","germany",20,1,4,0.1,3,1,380,100,["ساوركراوت"]],
  ["Currywurst","Currywurst","prepared","germany",250,10,18,14,1,4,680,150,["كاري وورست"]],
  ["Kartoffelsalat","Salade de Pommes de Terre","prepared","germany",120,2,14,6,2,2,380,150,["كارتوفيلزالات"]],
  ["Strudel","Strudel","desserts","germany",230,4,28,11,1,16,200,80,["ستروديل"]],
  ["Black Forest Cake","Forêt Noire","desserts","germany",350,4,42,18,0.5,28,200,80,["كيك الغابة السوداء"]],
  ["Apfelstrudel","Strudel aux Pommes","desserts","germany",220,3,26,11,1.5,14,200,100,["أبفل شتروديل"]],
  ["Rote Grütze","Rote Grütze","desserts","germany",100,1,18,0.5,1.5,12,20,150,["روتي غروتزي"]],
];
addSection(germanyFoods);

// ═══════════════════════════════════════════════════════════════════
// RUSSIA NEW
// ═══════════════════════════════════════════════════════════════════
const russiaFoods: FoodTuple[] = [
  ["Pelmeni","Pelmeni","prepared","russia",220,12,22,8,1,1,480,200,["بيلمني"]],
  ["Borscht","Borscht","prepared","russia",50,2,6,2,1,2,380,250,["بورشت"]],
  ["Beef Stroganoff","Boeuf Stroganoff","prepared","russia",180,14,6,12,0.5,1,480,200,["بيف ستروغانوف"]],
  ["Blini","Blini","breads","russia",230,6,28,9,1,2,380,80,["بليني"]],
  ["Shuba Salad","Salade Chuba","prepared","russia",150,3,12,10,3,4,480,150,["شوبا سلطة"]],
  ["Olivier Salad","Salade Olivier","prepared","russia",180,6,14,12,1.5,2,480,150,["سلطة أوليفييه"]],
  ["Piroshki","Piroshki","snacks","russia",280,8,30,14,1.5,3,480,80,["بيروشكي"]],
  ["Solyanka","Solyanka","prepared","russia",60,4,4,3,1,1,480,250,["سوليانكا"]],
];
addSection(russiaFoods);

// ═══════════════════════════════════════════════════════════════════
// POLAND NEW
// ═══════════════════════════════════════════════════════════════════
const polandFoods: FoodTuple[] = [
  ["Pierogi","Pierogi","prepared","poland",200,7,24,8,1.5,1,480,150,["بيروجي"]],
  ["Bigos","Bigos","prepared","poland",120,8,6,6,2,2,480,250,["بيغوس"]],
  ["Zapiekanka","Zapiekanka","prepared","poland",280,10,30,12,1.5,3,520,150,["زابيكانكا"]],
  ["Kielbasa","Kielbasa","meats","poland",300,18,4,24,0,1,900,100,["كيلباسا"]],
  ["Placki Ziemniaczane","Placki Ziemniaczane","snacks","poland",160,3,24,6,1,1,380,150,["بلاتشي ziemniaczane"]],
];
addSection(polandFoods);

// ═══════════════════════════════════════════════════════════════════
// PORTUGAL NEW
// ═══════════════════════════════════════════════════════════════════
const portugalFoods: FoodTuple[] = [
  ["Pastel de Nata","Pastel de Nata","desserts","portugal",280,5,35,12,0.5,22,80,60,["باستيل دي ناتا"]],
  ["Bacalhau à Brás","Bacalhau à Brás","prepared","portugal",180,14,12,8,1,1,480,200,["باكالاو أبراس"]],
  ["Francesinha","Francesinha","prepared","portugal",260,14,18,14,1,3,680,250,["فرانسينيا"]],
  ["Caldo Verde","Caldo Verde","prepared","portugal",60,2,8,2,2,1,380,250,["كالدو فيردي"]],
  ["Bifana","Bifana","prepared","portugal",250,16,18,14,0.5,1,480,120,["بيفانا"]],
  ["Pastel de Bacalhau","Pastel de Bacalhau","snacks","portugal",220,10,20,12,1,1,480,80,["باستيل دي باكالاو"]],
];
addSection(portugalFoods);

// ═══════════════════════════════════════════════════════════════════
// NETHERLANDS NEW
// ═══════════════════════════════════════════════════════════════════
const netherlandsFoods: FoodTuple[] = [
  ["Stroopwafel","Stroopwafel","desserts","netherlands",420,4,64,16,0.5,28,120,30,["ستروبفافل"]],
  ["Bitterballen","Bitterballen","snacks","netherlands",280,8,22,16,1,1,480,40,["بيتربالن"]],
  ["Kaassoufflé","Kaassoufflé","snacks","netherlands",300,12,22,16,0.5,1,520,80,["كاسوفلي"]],
  ["Haring","Haring","seafood","netherlands",150,18,0,10,0,0,480,80,["هارينغ"]],
];
addSection(netherlandsFoods);

// ═══════════════════════════════════════════════════════════════════
// SWEDEN NEW
// ═══════════════════════════════════════════════════════════════════
const swedenFoods: FoodTuple[] = [
  ["Swedish Meatballs","Köttbullar","prepared","sweden",220,14,10,14,1,3,520,150,["كوتبولار"]],
  ["Gravlax","Gravlax","seafood","sweden",180,20,0,12,0,2,480,80,["غرافلاكس"]],
  ["Kanelbulle","Kanelbulle","baked","sweden",360,5,48,14,1.5,18,200,60,["كانلبوله"]],
  ["Smörgåsbord","Smörgåsbord","prepared","sweden",200,10,16,12,1,3,480,200,["سمورغوسبورد"]],
];
addSection(swedenFoods);

// ═══════════════════════════════════════════════════════════════════
// CARIBBEAN NEW
// ═══════════════════════════════════════════════════════════════════
const caribbeanFoods: FoodTuple[] = [
  ["Jerk Chicken","Poulet Jerk","prepared","jamaica",200,22,4,12,1,3,520,150,["جيرك تشيكن"]],
  ["Doubles","Doubles","snacks","trinidad",260,8,28,12,2,3,480,80,["دابلز"]],
  ["Roti Caribbean","Roti Caraïbes","breads","trinidad",250,10,28,10,2,1,400,100,["روتي كاريبي"]],
  ["Ackee and Saltfish","Ackee et Poisson Salé","prepared","jamaica",150,10,6,10,2,1,480,200,["أكي وسالت فيش"]],
  ["Pepperpot","Pepper Pot","prepared","guyana",80,5,4,4,2,2,480,250,["بيبر بوت"]],
  ["Callaloo","Callaloo","prepared","caribbean",60,4,6,2,3,1,280,150,["كالالو"]],
  ["Plantain Fried","Plantain Frit","prepared","caribbean",150,1,30,6,1.5,8,40,100,["بلنتين مقلي"]],
  ["Curry Goat","Curry Chèvre","prepared","jamaica",230,18,8,14,1,2,480,200,["كاري ماعز"]],
];
addSection(caribbeanFoods);

// ═══════════════════════════════════════════════════════════════════
// UAE SPECIALTY (from v2)
// ═══════════════════════════════════════════════════════════════════
const uaeSpecialty: FoodTuple[] = [
  ["Machboos Shrimp","Machboos Crevettes","prepared","uae",180,14,20,4,1,2,480,300,["مجبوس جمبري"]],
  ["Khameer Bread","Pain Khameer","breads","uae",310,8,48,8,2,2,400,80,["خمير"]],
  ["Batheeth","Batheeth","desserts","uae",420,6,56,20,2,30,80,40,["بثيث"]],
  ["Maqlooba","Maqlooba","prepared","uae",170,10,18,8,2,3,420,300,["مقلوبة"]],
  ["Qabab Gulf","Qabab","prepared","uae",260,20,6,18,0.5,1,500,120,["قباب خليجي"]],
  ["Dubai Chocolate Bar","Barre Chocolat Dubaï","confectionery","uae",520,6,56,30,2,42,80,50,["شوكولاتة دبي"],"Fix Dessert"],
  ["Kunafa Dubai Chocolate","Kunafa Chocolat Dubaï","pastries","uae",420,8,48,22,1,34,180,100,["كنافة شوكولاتة دبي"],"Fix Dessert"],
  ["Fattah UAE","Fattah EAU","prepared","uae",180,10,18,8,2,2,400,250,["فتة إماراتية"]],
  ["Iranian Barbari Bread","Pain Barbari Iranien","breads","iran",290,8,52,4,2,2,480,80,["خبز بربري إيراني"]],
  ["Lavash Bread","Pain Lavash","breads","iran",260,8,50,2,2.5,1,400,60,["خبز لافاش"]],
  ["Tandoori Naan UAE","Naan Tandoori","breads","uae",300,10,50,6,2,3,440,90,["نان تندوري"]],
  ["Shrak Bread","Pain Shrak","breads","uae",270,8,46,4,2,1,380,50,["خبز شراك"]],
  ["Mandi Yemeni","Mandi Yéménite","prepared","yemen",190,14,20,6,0.5,1,400,300,["مندي يمني"]],
  ["Saltah","Saltah","prepared","yemen",150,10,14,6,2,2,480,250,["سلتة"]],
  ["Bathith","Bathith","desserts","uae",400,5,55,18,2,32,90,40,["بثيث إماراتي"]],
];
addSection(uaeSpecialty);

// ═══════════════════════════════════════════════════════════════════
// UK EXPANDED (from v2)
// ═══════════════════════════════════════════════════════════════════
const ukExpanded: FoodTuple[] = [
  ["Cornish Pasty","Pasty Cornouailles","prepared","uk",350,12,32,20,2,3,480,200,["باستي كورنيش"]],
  ["Scotch Egg","Œuf Écossais","prepared","uk",300,14,16,22,1,1,520,100,["سكوتش إيغ"]],
  ["Eton Mess","Eton Mess","desserts","uk",220,4,28,10,0.5,22,60,120,["إيتون ميس"]],
  ["Sticky Toffee Pudding","Pudding Toffee","desserts","uk",380,4,50,16,1,32,200,120,["بودينغ تافي لزج"]],
  ["Yorkshire Pudding","Pudding Yorkshire","breads","uk",220,7,26,9,1,2,380,60,["بودينغ يوركشاير"]],
  ["Black Pudding","Boudin Noir","meats","uk",280,14,8,20,0,0.5,680,50,["بودينغ أسود"]],
  ["Haggis","Haggis","meats","uk",260,16,18,14,2,1,480,100,["هاجس"]],
  ["Chicken Tikka Masala UK","Tikka Masala UK","prepared","uk",200,16,12,10,1,3,520,250,["تيكا ماسالا بريطانية"]],
  ["Jacket Potato","Pomme de Terre au Four","prepared","uk",160,4,30,2,2.5,2,200,200,["جاتكوت بوتاتو"]],
];
addSection(ukExpanded);

// ═══════════════════════════════════════════════════════════════════
// SOUTHEAST ASIAN (from v2)
// ═══════════════════════════════════════════════════════════════════
const seaFoods: FoodTuple[] = [
  ["Lumpia","Lumpia","snacks","philippines",250,5,24,12,1,2,380,40,["لومبيا"]],
  ["Sinigang","Sinigang","prepared","philippines",80,6,8,3,2,2,400,250,["سينيغانغ"]],
  ["Taho","Taho","desserts","philippines",100,3,18,2,0,14,20,200,["تاهو"]],
  ["Pad Kra Pao","Pad Kra Pao","prepared","thailand",200,16,14,8,1,3,480,200,["باد كرا باو"]],
  ["Khao Soi","Khao Soi","prepared","thailand",220,12,24,8,1,3,480,300,["خاو صوي"]],
];
addSection(seaFoods);

// ═══════════════════════════════════════════════════════════════════
// AFRICAN (from v2)
// ═══════════════════════════════════════════════════════════════════
const africaFoods: FoodTuple[] = [
  ["Misir Wot","Misir Wot","prepared","ethiopia",140,6,18,4,4,2,420,200,["ميسير ووت"]],
  ["Fufu","Fufu","grains","nigeria",80,1,18,0.5,0.5,0.5,10,100,["فوفو"]],
  ["Moambe Chicken","Poulet Moambe","prepared","congo",220,16,12,14,2,3,480,250,["موامبي دجاج"]],
  ["Chakalaka","Chakalaka","condiments","south_africa",80,2,10,4,2,4,480,100,["تشاكالاكا"]],
];
addSection(africaFoods);

// ═══════════════════════════════════════════════════════
// UAE/DUBAI EXPANDED v3 – More local chains & street food
// ═══════════════════════════════════════════════════════
const uaeExpanded: FoodTuple[] = [
  // Operation Falafel
  ["Falafel Sandwich","Sandwich Falafel","prepared","uae",290,12,30,14,4,3,520,150,["ساندويتش فلافل"],"Operation Falafel"],
  ["Falafel Plate","Assiette Falafel","prepared","uae",260,12,28,12,4,3,480,200,["طبق فلافل"],"Operation Falafel"],
  // Al Safadi
  ["Grilled Chicken Meal","Repas Poulet Grillé","prepared","uae",210,24,12,8,1,2,500,250,["وجبة دجاج مشوي"],"Al Safadi"],
  ["Mixed Grill Platter","Assiette Grillades Mixtes","prepared","uae",280,26,8,18,1,2,560,300,["طبق مشاوي مشكل"],"Al Safadi"],
  // Bateel dates
  ["Bateel Medjool Dates","Dattes Medjool Bateel","fruits","uae",282,2.5,72.5,0.5,8,63,2,15,["تمر مجدول بتيل"],"Bateel"],
  ["Bateel Date Cookies","Biscuits aux Dattes Bateel","baked","uae",420,5,54,20,2,32,180,30,["كوكيز تمر بتيل"],"Bateel"],
  // Laffah – Syrian cuisine in Dubai
  ["Laffah Sandwich","Sandwich Laffah","prepared","uae",320,10,32,16,2,4,680,180,["ساندويتش لفة"],"Laffah"],
  // Al Mallah – Syrian cuisine
  ["Shawarma Chicken Al Mallah","Chawarma Poulet Al Mallah","prepared","uae",260,16,16,14,1,3,540,200,["شاورما دجاج المله"],"Al Mallah"],
  // Bu Qtair – seafood in Dubai
  ["Fish Sandwich Bu Qtair","Sandwich Poisson Bu Qtair","prepared","uae",310,14,28,14,1,2,560,150,["ساندويتش سمك بوقتير"],"Bu Qtair"],
  ["Fried Fish Platter","Assiette Poisson Frit","prepared","uae",280,18,14,16,1,2,480,200,["طبق سمك مقلي"],"Bu Qtair"],
  // Zaroob
  ["Garlic Chicken Wrap","Wrap Poulet à l'Ail","prepared","uae",280,18,22,12,1,2,520,180,["راب دجاج بالثوم"],"Zaroob"],
  ["Craving Burger","Burger Craving","prepared","uae",310,14,24,16,1,4,680,200,["برجر كريفينغ"],"Zaroob"],
  // Al Ustad Special Kabab
  ["Ustad Kabab","Kebab Oustad","prepared","uae",240,22,8,14,0.5,2,480,150,["كباب الأستاذ"],"Al Ustad"],
  // Ravioli – famous Dubai shawarma
  ["Chicken Shawarma Ravioli","Ravioli Chawarma","prepared","uae",270,14,22,12,1,3,520,150,["رافيولي شاورما دجاج"],"Ravioli"],
  ["Beef Shawarma Ravioli","Ravioli Chawarma Boeuf","prepared","uae",290,15,20,16,1,3,540,150,["رافيولي شاورما لحم"],"Ravioli"],
  //Pickl – burgers in Dubai
  ["Classic Burger Pickl","Burger Classique Pickl","prepared","uae",290,14,24,14,1,4,680,200,["برجر كلاسيك بكل"],"Pickl"],
  ["Smashed Burger Pickl","Smashed Burger Pickl","prepared","uae",310,15,22,16,1,5,720,180,["سماش برجر بكل"],"Pickl"],
  //Bombay Borough – Indian street food Dubai
  ["Pav Bhaji Mumbai Style","Pav Bhaji Bombay","prepared","uae",210,7,26,8,3,5,500,200,["باف بهاجي بومباي"],"Bombay Borough"],
  ["Vada Pav Mumbai Style","Vada Pav Bombay","prepared","uae",250,7,30,10,2,4,520,100,["فادا باف بومباي"],"Bombay Borough"],
  //Denny's Dubai
  ["Grand Slam Denny's","Grand Slam Denny's","prepared","uae",240,12,20,12,2,5,780,300,["غراند سلام دينيز"],"Denny's"],
  //IHOP Dubai
  ["Original Pancake Stack","Stack Pancakes Original","prepared","uae",220,6,28,10,1,6,440,150,["ستاك بان كيك أوريجينال"],"IHOP"],
  //More Dubai desserts
  ["Kunafa Cream Nutella","Kunafa Crème Nutella","pastries","uae",400,7,48,20,1,34,160,100,["كنافة قشطة نوتيلا"]],
  ["Cheese Kunafa Dubai","Kunafa Fromage Dubaï","pastries","uae",410,8,46,22,1,30,180,100,["كنافة جبنة دبي"]],
  ["Kunafa Ice Cream","Kunafa Glace","desserts","uae",350,6,46,16,1,30,120,100,["كنافة آيس كريم"]],
  ["Rasgulla","Rasgulla","desserts","india",186,4,38,0.5,0,32,20,50,["راسغولا"]],
  ["Gulab Jamun with Ice Cream","Gulab Jamun Glacé","desserts","india",320,3,46,12,0.5,38,60,100,["جولاب جامون بآيس كريم"]],
  //More Dubai beverages
  ["Arabic Coffee Dubai","Café Arabe Dubaï","beverages","uae",5,0,1,0,0,0,5,50,["قهوة عربية دبي"]],
  ["Qahwa","Qahwa","beverages","uae",5,0,1,0,0,0,5,50,["قهوة"]],
  ["Limonana","Limonana","beverages","uae",45,0,10,0,0,8,10,250,["ليموننة"]],
  ["Tamarind Juice","Jus Tamarin","beverages","uae",60,0,14,0,0,12,10,250,["عصير تمر هندي"]],
  ["Sobia","Sobia","beverages","uae",50,0,12,0,0,10,10,250,["سوبية"]],
  //Baklawa in Dubai
  ["Baklawa Pistachio Dubai","Baklawa Pistache Dubaï","pastries","uae",440,7,44,26,2,30,120,40,["بقلاوة فستق دبي"]],
  ["Baklawa Cashew","Baklawa Noix de Cajou","pastries","uae",430,7,44,25,2,28,120,40,["بقلاوة كاجو"]],
  ["Warbat Bil Ashta","Warbat Bil Ashta","pastries","uae",390,6,48,18,1,32,100,60,["وربات بقشطة"]],
  ["Mshabak","Mshabak","pastries","uae",380,5,50,16,1,30,100,40,["مشبك"]],
];
addSection(uaeExpanded);

// ═══════════════════════════════════════════════════════
// SAUDI ARABIA EXPANDED
// ═══════════════════════════════════════════════════════
const saudiExpanded: FoodTuple[] = [
  ["Kabsa with Lamb","Kabsa Agneau","prepared","saudi",230,16,22,8,1,2,480,300,["كبسة لحم"]],
  ["Madfoon","Madfoon","prepared","saudi",200,14,20,6,0.5,1,400,300,["مدفون"]],
  ["Saleeg","Saleeg","prepared","saudi",140,6,18,4,0.5,1,380,250,["صليق"]],
  ["Matazeez","Matazeez","prepared","saudi",300,8,42,10,1,2,400,200,["متزيز"]],
  ["Marqoq","Marqoq","prepared","saudi",160,10,16,5,2,2,400,250,["مرقوق"]],
  ["Jareesh Saudi","Jareesh Saoudien","grains","saudi",130,5,24,2,3,0.5,380,200,["جريش سعودي"]],
  ["Dougha","Dougha","prepared","saudi",120,8,14,3,0.5,0.5,350,300,["دقونة"]],
  ["Qursan","Qursan","prepared","saudi",160,8,22,4,2,2,400,250,["قرصان"]],
  ["Fatta","Fatta","prepared","saudi",180,10,18,8,2,2,400,250,["فتة"]],
  ["Mughli","Mughli","desserts","saudi",180,3,28,6,0,18,40,200,["مغلي"]],
];
addSection(saudiExpanded);

// ═══════════════════════════════════════════════════════
// MOROCCO EXPANDED
// ═══════════════════════════════════════════════════════
const moroccoExpanded: FoodTuple[] = [
  ["Tagine Chicken","Tajine Poulet","prepared","morocco",180,14,14,8,2,3,480,250,["طاجين دجاج"]],
  ["Tagine Lamb with Prunes","Tajine Agneau aux Pruneaux","prepared","morocco",210,14,18,8,2,8,480,250,["طاجين لحم بالبرقوق"]],
  ["Tagine Kefta","Tajine Kefta","prepared","morocco",200,16,12,10,2,3,500,250,["طاجين كفتة"]],
  ["Pastilla","Pastilla","prepared","morocco",260,10,24,14,1,6,480,150,["بسطيلة"]],
  ["Harira","Harira","prepared","morocco",90,5,14,3,3,3,480,250,["حريرة"]],
  ["Zaalouk","Zaalouk","prepared","morocco",80,2,10,5,3,4,380,150,["زعلوك"]],
  ["Tanjia","Tanjia","prepared","morocco",200,20,8,10,1,2,500,250,["طنجية"]],
  ["Msemen","Msemen","breads","morocco",340,8,44,16,1,2,420,80,["مسمن"]],
  ["Baghrir","Baghrir","breads","morocco",180,5,28,2,1,1,380,60,["بغرير"]],
  ["Chebakia","Chebakia","desserts","morocco",400,4,58,16,1,36,200,40,["شباكية"]],
  ["Kaab El Ghazal","Kaab El Ghazal","pastries","morocco",380,6,46,20,1,28,120,30,["كعب الغزال"]],
  ["Moroccan Mint Tea","Thé à la Menthe Marocain","beverages","morocco",2,0,0.5,0,0,0.5,5,200,["شاي مغربي بالنعناع"]],
  ["Nus Nus","Nus Nus","beverages","morocco",60,1,14,0,0,10,10,250,["نس نس"]],
  ["Seffa","Seffa","prepared","morocco",200,6,36,4,2,8,300,200,["سفة"]],
  ["Rfissa","Rfissa","prepared","morocco",190,8,30,5,2,3,400,200,["رفيسة"]],
];
addSection(moroccoExpanded);

// ═══════════════════════════════════════════════════════
// EGYPT EXPANDED
// ═══════════════════════════════════════════════════════
const egyptExpanded: FoodTuple[] = [
  ["Koshari","Koshari","prepared","egypt",200,7,30,5,3,3,480,250,["كشري"]],
  ["Fool Medames Egyptian","Foul Médames Égyptien","prepared","egypt",110,7,18,2,6,0.5,320,200,["فول مدمس مصري"]],
  ["Molokhia","Molokhia","prepared","egypt",60,4,8,2,2,1,380,250,["ملوخية"]],
  ["Hawawshi","Hawawshi","prepared","egypt",300,14,28,14,2,3,520,180,["حواوشي"]],
  ["Fattah Egyptian","Fattah Égyptien","prepared","egypt",200,10,22,8,2,3,480,250,["فتة مصرية"]],
  ["Mahshi","Mahshi","prepared","egypt",80,2,14,2,2,3,320,150,["محشي"]],
  ["Besarah","Besarah","prepared","egypt",160,6,20,6,2,2,400,200,["بيصارة"]],
  ["Shakshouka","Shakshouka","prepared","egypt",120,6,8,8,2,4,400,200,["شكشوكة"]],
  ["Kunafa Egyptian","Kunafa Égyptienne","pastries","egypt",380,8,42,20,1,30,140,100,["كنافة مصرية"]],
  ["Basbousa Egyptian","Basbousa Égyptienne","pastries","egypt",350,4,50,14,0.5,30,100,60,["بسبوسة مصرية"]],
  ["Om Ali Egyptian","Om Ali Égyptienne","desserts","egypt",280,6,32,12,0.5,20,80,150,["أم علي مصرية"]],
  ["Halawa Tahini Egyptian","Halwa Tahini Égyptienne","desserts","egypt",470,11,50,24,3,35,100,40,["حلاوة طحينية مصرية"]],
  ["Baladi Bread","Pain Baladi","breads","egypt",270,8,50,2,3,1,400,60,["خبز بلدي"]],
  ["Aish Baladi","Aish Baladi","breads","egypt",270,8,50,2,3,1,400,60,["عيش بلدي"]],
  ["Egyptian Tea","Thé Égyptien","beverages","egypt",5,0,1,0,0,0,5,200,["شاي مصري"]],
];
addSection(egyptExpanded);

// ═══════════════════════════════════════════════════════
// SOUTH AFRICA EXPANDED
// ═══════════════════════════════════════════════════════
const southAfricaExpanded: FoodTuple[] = [
  ["Biltong","Biltong","meats","south_africa",125,26,3,5,0,1,1200,50,["بيلتونغ"]],
  ["Boerewors","Boerewors","meats","south_africa",250,20,2,18,0,1,600,100,["بورفورز"]],
  ["Braai Meat","Viande Braai","prepared","south_africa",280,24,0,20,0,0,400,150,["لحم براي"]],
  ["Bobotie","Bobotie","prepared","south_africa",180,12,14,8,1,4,480,200,["بوبوتي"]],
  ["Cape Malay Curry","Curry Cape Malay","prepared","south_africa",160,12,14,6,2,4,480,200,["كاري كيب مالاى"]],
  ["Melktert","Melktert","desserts","south_africa",340,6,46,16,0.5,28,200,80,["ميلك تيرت"]],
  ["Koeksisters","Koeksisters","desserts","south_africa",400,4,52,18,0.5,30,200,30,["كوكسسترز"]],
  ["Rusks","Rusks","baked","south_africa",380,8,50,12,2,14,200,30,["راسكس"]],
  ["Bunny Chow","Bunny Chow","prepared","south_africa",220,8,28,6,1,3,520,250,["باني تشاو"]],
  ["Samosa South Africa","Samosa Afrique du Sud","snacks","south_africa",260,5,25,13,2,2,450,40,["سموسة جنوب أفريقيا"]],
  ["Potjiekos","Potjiekos","prepared","south_africa",200,14,10,12,2,2,480,200,["بوتييكوس"]],
  ["Amasi","Amasi","dairy","south_africa",40,3,5,1,0,3,50,200,["أماسي"]],
];
addSection(southAfricaExpanded);

// ═══════════════════════════════════════════════════════
// PERU EXPANDED
// ═══════════════════════════════════════════════════════
const peruExpanded: FoodTuple[] = [
  ["Ceviche Peruano","Ceviche Péruvien","prepared","peru",120,15,10,4,0.5,2,480,200,["سيبيتشي بيروفي"]],
  ["Lomo Saltado","Lomo Saltado","prepared","peru",200,16,12,10,2,3,520,200,["لومو سالتادو"]],
  ["Aji de Gallina","Aji de Gallina","prepared","peru",160,12,14,8,1,3,480,200,["أخي دي غالينا"]],
  ["Anticuchos","Anticuchos","prepared","peru",200,22,4,12,0.5,2,480,100,["انتيشوكوس"]],
  ["Causa Rellena","Causa Rellena","prepared","peru",180,6,20,8,2,3,420,150,["كازا ريينا"]],
  ["Rocoto Relleno","Rocoto Relleno","prepared","peru",140,6,8,8,1,2,380,120,["روكوتو ريينو"]],
  ["Papa a la Huancaina","Papa à la Huancaina","prepared","peru",160,4,14,10,1,2,480,150,["بابا لا هوانكاينا"]],
  ["Arroz con Pato","Riz au Canard","prepared","peru",220,12,22,8,1,2,480,250,["أروز كون باتو"]],
  ["Tallarines Verdes","Tallarines Vertes","prepared","peru",180,8,24,6,2,2,480,200,["تالارينس فيردس"]],
  ["Picarones","Picarones","snacks","peru",320,4,46,14,1,22,120,80,["بيكارونيس"]],
  ["Suspiro a la Limeña","Suspiro à la Limeña","desserts","peru",280,4,40,12,0.5,30,80,120,["سوسبيرو لا ليمينيا"]],
  ["Tres Leches Peru","Gâteau Trois Lait","desserts","peru",300,6,42,10,0,30,60,100,["تريس ليتشيس"]],
  ["Inca Kola","Inca Kola","beverages","peru",42,0,10.6,0,0,10.6,10,330,["إنكا كولا"]],
  ["Chicha Morada","Chicha Morada","beverages","peru",60,0,14,0,0,12,10,250,["تشيشا مورادا"]],
];
addSection(peruExpanded);

// ═══════════════════════════════════════════════════════
// LEBANON EXPANDED
// ═══════════════════════════════════════════════════════
const lebanonExpanded: FoodTuple[] = [
  ["Shawarma Lebanon","Chawarma Libanaise","prepared","lebanon",260,16,16,14,1,3,540,200,["شاورما لبنان"]],
  ["Kibbeh Nayyeh","Kibbeh Cru","prepared","lebanon",250,14,20,14,2,2,480,100,["كبة نييه"]],
  ["Kibbeh Bil Sanieh","Kibbeh Frite","prepared","lebanon",300,12,22,16,2,3,500,100,["كبة مشوية"]],
  ["Mujadara","Mujadara","prepared","lebanon",140,6,20,4,4,2,380,200,["مجدارة"]],
  ["Warak Enab","Feuilles de Vigne Farcies","prepared","lebanon",120,3,14,6,3,4,380,150,["ورق عنب"]],
  ["Shish Taouk","Chich Taouk","prepared","lebanon",180,24,6,8,0.5,2,500,150,["شيش طاووق"]],
  ["Kafta","Kafta","prepared","lebanon",240,20,6,16,1,2,500,120,["كفتة لبنانية"]],
  ["Manakish Lebanese","Manakish Libanaise","breads","lebanon",280,8,42,8,2.5,1,400,80,["مناقيش لبنانية"]],
  ["Sfiha","Sfiha","snacks","lebanon",280,12,24,14,1.5,3,480,40,["صفحة"]],
  ["Fattoush Lebanese","Fattoush Libanaise","prepared","lebanon",110,3,12,6,3,3,350,150,["فتوش لبنانية"]],
  ["Moutabbal","Moutabbal","condiments","lebanon",100,1.5,8,8,4,3,280,50,["متبل"]],
  ["Labneh Lebanese","Labneh Libanaise","dairy","lebanon",100,5,3,6,0,2,40,50,["لبنة لبنانية"]],
  ["Knaffe","Knaffe","pastries","lebanon",380,8,42,20,0.5,28,150,100,["كنافة لبنانية"]],
  ["Lebanese Coffee","Café Libanais","beverages","lebanon",5,0,1,0,0,0,5,50,["قهوة لبنانية"]],
];
addSection(lebanonExpanded);

// ═══════════════════════════════════════════════════════
// CARIBBEAN / JAMAICA EXPANDED
// ═══════════════════════════════════════════════════════
const caribbeanExpanded: FoodTuple[] = [
  ["Jerk Chicken","Poulet Jerk","prepared","jamaica",200,24,4,10,0.5,2,500,150,["دجاج جرك"]],
  ["Ackee and Saltfish","Ackee et Poisson Salé","prepared","jamaica",150,8,10,10,2,2,480,200,["أكي وسلتفيش"]],
  ["Curry Goat","Curry Chèvre","prepared","jamaica",180,16,10,10,1,3,500,200,["كاري ماعز"]],
  ["Patties Jamaican","Patties Jamaïcaines","snacks","jamaica",280,8,30,14,1,3,480,60,["باتيز جامايكية"]],
  ["Rice and Peas","Riz et Pois","prepared","jamaica",160,5,28,4,3,2,380,250,["رز وبازلاء"]],
  ["Festival","Festival","snacks","jamaica",300,6,40,14,1,8,320,50,["فيستيفال"]],
  ["Escovitch Fish","Poisson Escovitch","prepared","jamaica",160,18,6,6,0.5,2,400,150,["سمك إسكوفيتش"]],
  ["Callaloo","Callaloo","prepared","jamaica",60,3,8,2,3,1,380,200,["كالالو"]],
  ["Roti","Roti","breads","jamaica",300,6,44,14,1,2,420,80,["روتي"]],
  ["Bulla Cake","Bulla","breads","jamaica",280,7,44,8,2,2,400,80,["بولا"]],
];
addSection(caribbeanExpanded);

// ═══════════════════════════════════════════════════════
// CHINA EXPANDED
// ═══════════════════════════════════════════════════════
const chinaExpanded: FoodTuple[] = [
  ["Kung Pao Chicken","Poulet Kung Pao","prepared","china",180,16,12,10,1,4,500,200,["دجاج كونغ باو"]],
  ["Peking Duck","Canard de Pékin","prepared","china",260,18,6,18,0,4,500,150,["بط بكين"]],
  ["Dim Sum Har Gow","Har Gow Dim Sum","prepared","china",140,6,16,6,0.5,1,380,100,["هاو غاو ديم سام"]],
  ["Char Siu Bao","Baozi Char Siu","breads","china",220,8,32,6,1,8,320,80,["باوز شار سيو"]],
  ["Hot Pot","Fondue Chinoise","prepared","china",80,8,4,4,1,1,480,300,["هوت بوت"]],
  ["Mapo Tofu","Tofu Mapo","prepared","china",100,6,6,6,2,2,480,200,["مابو توفو"]],
  ["Sweet and Sour Pork","Porc Aigre-Doux","prepared","china",200,12,18,8,1,6,480,200,["لحم أغرد حلو"]],
  ["Wonton Soup","Soupe Wonton","prepared","china",50,4,6,2,0.5,1,400,200,["شبكة وانتون"]],
  ["Spring Rolls Chinese","Rouleaux de Printemps Chinois","snacks","china",240,5,26,10,1,2,380,40,["سبرنج رول صيني"]],
  ["Fried Rice","Riz Frit","prepared","china",180,6,28,6,1,2,480,250,["رز مقلي"]],
  ["Dan Dan Noodles","Nouilles Dan Dan","prepared","china",200,8,24,8,1,3,480,200,["نودلز دان دان"]],
  ["Xiao Long Bao","Xiao Long Bao","prepared","china",200,12,16,6,0.5,1,520,80,["شياو لون باو"]],
  ["Congee","Congee","prepared","china",70,2,12,1,0.2,0.5,200,250,["كونجي"]],
  ["Baozi Pork","Baozi Viande","breads","china",200,8,30,6,1,6,320,80,["باوزي لحم"]],
  ["Chinese Egg Tarts","Tarte aux Oeufs Chinoises","pastries","china",300,5,38,14,0.5,18,200,50,["تارت البيض الصيني"]],
  ["Bubble Tea Classic","Thé aux Perles Classique","beverages","taiwan",140,2,28,3,0.5,22,40,350,["بابا تيتشو كلاسيك"]],
  ["Hong Kong Egg Tarts","Tarte aux Oeufs HK","pastries","hongkong",300,5,38,14,0.5,18,200,50,["تارت البيض هونغ كونغ"]],
  ["Hong Kong French Toast","Pain Perdu HK","breads","hongkong",380,6,44,18,1,12,400,80,["توست فرنسي هونغ كونغ"]],
  ["Char Siu Fan","Riz Char Siu","prepared","hongkong",200,10,32,4,1,8,400,250,["رز شار سيو"]],
  ["Wonton Noodle Soup","Soupe Nouilles Wonton","prepared","china",80,5,10,2,0.5,1,400,250,["شبكة نودلز وانتون"]],
];
addSection(chinaExpanded);

// ═══════════════════════════════════════════════════════
// RUSSIA / EASTERN EUROPE
// ═══════════════════════════════════════════════════════
const russiaExpanded: FoodTuple[] = [
  ["Borscht","Bortsch","prepared","russia",80,2,10,3,2,4,480,300,["بورشت"]],
  ["Pelmeni","Pelmeni","prepared","russia",260,14,22,12,1,2,480,150,["بلميني"]],
  ["Blini","Blini","breads","russia",200,7,26,6,1,3,380,60,["بليني"]],
  ["Beef Stroganoff","Stroganoff","prepared","russia",200,18,8,12,1,2,480,200,["ستروغانوف"]],
  ["Shashlik","Chachlik","prepared","russia",240,22,4,16,0.5,1,500,120,["شاشليك"]],
  ["Pirozhki","Pirozhki","baked","russia",260,8,30,10,1.5,4,400,60,["بيروشكي"]],
  ["Olivier Salad","Salade Olivier","prepared","russia",180,6,14,12,2,3,480,200,["سلطة أوليفيه"]],
  ["Vareniki","Vareniki","prepared","russia",200,6,26,8,1,4,380,150,["فارينيكي"]],
  ["Solyanka","Solyanka","prepared","russia",80,3,8,4,1,2,520,250,["سوليانكا"]],
  ["Kompot","Kompot","beverages","russia",60,0,14,0,0,12,5,250,["كومبوت"]],
  ["Medovik Honey Cake","Gâteau au Miel","desserts","russia",380,5,50,16,1,32,200,80,["ميدوفيك"]],
  ["Syrniki","Syrniki","prepared","russia",200,14,14,8,0.5,6,120,100,["سيرنيكي"]],
];
addSection(russiaExpanded);

// ═══════════════════════════════════════════════════════
// GERMANY / AUSTRIA EXPANDED
// ═══════════════════════════════════════════════════════
const germanyExpanded: FoodTuple[] = [
  ["Bratwurst","Bratwurst","meats","germany",280,16,2,22,0,0.5,680,100,["براتورست"]],
  ["Currywurst","Currywurst","prepared","germany",250,12,20,14,1,4,680,150,["كوريوروست"]],
  ["Schnitzel","Schnitzel","prepared","germany",220,20,10,10,0.5,1,400,150,["شنيتزل"]],
  ["Pretzel","Bretzel","breads","germany",380,10,50,3,2,1,480,60,["بريتزل"]],
  ["Sauerkraut","Choucroute","condiments","germany",19,1,4,0.2,3,0.8,400,100,["ساوركراوت"]],
  ["Käsespätzle","Spätzle au Fromage","prepared","germany",200,8,22,10,0.5,2,400,200,["كيزسباتزل"]],
  ["Black Forest Cake","Forêt Noire","desserts","germany",350,5,46,18,0.5,32,80,100,["كيك الغابة السوداء"]],
  ["Apfelstrudel","Strudel aux Pommes","desserts","germany",220,3,28,10,1.5,18,60,120,["أبفيل شترودل"]],
  ["Wiener Schnitzel","Schnitzel Viennois","prepared","austria",220,20,10,10,0.5,1,400,150,["شنيتزل فييني"]],
  ["Sachertorte","Sachertorte","desserts","austria",340,5,46,16,0.5,30,80,80,["زاخرتورته"]],
  ["Tafelspitz","Tafelspitz","prepared","austria",180,22,4,10,0,0.5,400,200,["تافلشبيتز"]],
  ["Kaiserschmarrn","Kaiserschmarrn","desserts","austria",260,8,30,10,0.5,18,80,150,["كايسرشمارن"]],
  ["Leberkäse","Leberkäse","meats","germany",220,18,2,16,0,0.5,500,50,["ليبركاسي"]],
];
addSection(germanyExpanded);

console.log(`All international sections added. Total new items: ${intlCount}`);

// ─────────────────────────────────────────────────────────────────────
// 9. GENERATE CSV
// ─────────────────────────────────────────────────────────────────────
const dir = join(dirname(fileURLToPath(import.meta.url)), "output");
if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

const lines: string[] = [HEADERS.join(",")];
for (const item of allItems.values()) {
  const row = [
    esc(item.name_en),          // name
    esc(item.name_en),          // name_en
    esc(item.name_fr),          // name_fr
    esc(item.category),         // category
    esc(item.origin),           // origin
    esc(item.brand),            // brand
    esc(item.barcode),          // barcode
    item.cal,                   // calories_per_100g
    item.pro,                   // protein_per_100g
    item.carb,                  // carbs_per_100g
    item.fat,                   // fats_per_100g
    item.fiber,                 // fiber_per_100g
    item.sugar,                 // sugar_per_100g
    item.sodium,                // sodium_per_100g
    item.serving,               // typical_serving_grams
    esc(JSON.stringify(item.aliases)), // aliases
    "false",                   // verified
    "active",                   // status
  ];
  lines.push(row.join(","));
}

const outPath = join(dir, "global_foods_ver3.csv");
writeFileSync(outPath, lines.join("\n") + "\n", "utf-8");

console.log(`\n═════════════════════════════════════════════`);
console.log(`  Total unique items written: ${lines.length - 1}`);
console.log(`  Output: ${outPath}`);
console.log(`  CSV columns: ${HEADERS.length}`);
console.log(`═════════════════════════════════════════════`);
