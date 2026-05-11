/**
 * generate-csv-v2.ts
 *
 * Generates global_foods_ver2.csv with expanded international food data.
 * CSV schema matches Supabase global_foods table (17 columns, no id/created_at/updated_at).
 *
 * Run:  bun run scripts/generate-csv-v2.ts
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
// 4. CSV SCHEMA  (17 columns – NO id, created_at, updated_at)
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

// Parse compact format: [cat, origin, brand, cal, pro, carb, fat, fiber, sugar, sodium, serving, name_en, name_fr, name_ar, ...aliases]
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

// Parse FoodTuple format: [name, name_en, name_fr, category, origin, cal, pro, carb, fat, serving, {fiber?, sugar?, sodium?, aliases?, brand?}]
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

let intlCount = 0;

// ═══════════════════════════════════════════════════════════════════
// UAE / GULF FOODS
// ═══════════════════════════════════════════════════════════════════
const uaeFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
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

for (const f of uaeFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// FRANCE
// ═══════════════════════════════════════════════════════════════════
const frenchFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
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
  ["Reblochon","Reblochon","dairy","france",328,20,0.5,26.8,0,0.3,460,30,["ريبوشون"]],
  ["Époisses","Époisses","dairy","france",340,20,1,28,0,0.5,560,30,["إبوس"]],
  ["Coulommiers","Coulommiers","dairy","france",300,19,1,24,0,0.5,520,30,["كولومييه"]],
  ["Munster","Munster","dairy","france",369,22,0.3,30,0,0.3,690,30,["مونستر"]],
  ["Crottin de Chavignol","Crottin de Chavignol","dairy","france",266,18,1,21,0,0.5,520,30,["كروتان دو شافينيول"]],
  ["Baguette Tradition","Baguette Tradition","breads","france",270,9,53,1.5,2.7,1.2,460,60,["باغيت تقليدية"]],
  ["Pain de Campagne","Pain de Campagne","breads","france",260,8.5,50,2,3,2,450,60,["خبز ريفي"]],
  ["Brioche","Brioche","breads","france",340,9,44,15,1.5,10,420,50,["بريوش"]],
  ["Pain au Chocolat","Pain au Chocolat","breads","france",420,8,43,24,2.5,16,460,70,["بان أو شوكولا"]],
  ["Soufflé au Fromage","Soufflé au Fromage","prepared","france",180,10,12,10,0.5,3,420,150,["سوفليه جبن"]],
  ["Pot-au-Feu","Pot-au-Feu","prepared","france",160,12,8,8,2,1,400,300,["بوتوفي"]],
  ["Bœuf Tartare","Bœuf Tartare","prepared","france",180,24,2,9,0,1,350,150,["بيف تارتار"]],
  ["Foie Gras","Foie Gras","meats","france",462,6,4,44,0,2,380,50,["فوا غرا"]],
  ["Saucisson","Saucisson","meats","france",350,24,1,28,0,1,1100,30,["سوسيسون"]],
  ["Pâté","Pâté","meats","france",300,14,4,25,1,1,680,30,["باتيه"]],
  ["Moules Marinières","Moules Marinières","prepared","france",120,14,6,4,0,1,480,200,["مول مارينيير"]],
  ["French Onion Dip","Dip à l'Oignon Français","condiments","france",240,3,12,18,1.5,4,520,30,["ديب بصل فرنسي"]],
  ["Vichyssoise","Vichyssoise","prepared","france",60,2,8,3,1,2,350,250,["فيشيزواز"]],
  ["Crêpes","Crêpes","breads","france",210,6,22,9,0.5,4,200,80,["كريب"]],
  ["Galette Bretonne","Galette Bretonne","breads","france",320,8,32,16,2,4,380,150,["غاليت بريتون"]],
  ["Gratin de Courgettes","Gratin de Courgettes","prepared","france",90,4,7,5,2,3,280,150,["غراتان كورجيت"]],
  ["Tarte aux Fruits","Tarte aux Fruits","desserts","france",250,3,38,10,1.5,22,80,100,["تارت فواكه"]],
  ["Profiteroles","Profiteroles","pastries","france",265,7,22,16,0.5,14,50,100,["بروفيتيرول"]],
  ["Mille-Feuille","Mille-Feuille","pastries","france",310,6,28,19,0.5,18,50,80,["ميل فيuille"]],
  ["Éclair au Chocolat","Éclair au Chocolat","pastries","france",255,7,23,15,0.5,16,50,100,["إيكلير شوكولا"]],
  ["Paris-Brest","Paris-Brest","pastries","france",350,7,38,18,1,18,80,100,["باري بريست"]],
  ["Kouign-Amann","Kouign-Amann","pastries","france",410,5,45,22,1,18,280,60,["كوين أمان"]],
  ["Pain aux Raisins","Pain aux Raisins","breads","france",290,8,48,6,2,14,350,60,["خبز بالزبيب"]],
  ["Far Breton","Far Breton","desserts","france",220,6,30,8,0.5,16,120,100,["فار بريتون"]],
  ["Baba au Rhum","Baba au Rhum","desserts","france",320,3,42,12,0.5,20,80,80,["بابا بالروم"]],
  ["Mousse au Chocolat","Mousse au Chocolat","desserts","france",280,5,30,18,1,22,45,100,["موس شوكولاتة"]],
  ["Pot Parmentier","Pot Parmentier","prepared","france",100,4,14,3,2,1,350,200,["بوت بارمانتييه"]],
];

for (const f of frenchFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// ITALY
// ═══════════════════════════════════════════════════════════════════
const italianFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Pizza Margherita","Pizza Margherita","prepared","italy",266,11,33,10,2,3.5,640,300,["بيتزا مارغريتا"]],
  ["Pizza Quattro Formaggi","Pizza Quatre Fromages","prepared","italy",300,13,30,16,1,3,780,300,["بيتزا أربعة أجبان"]],
  ["Pizza Marinara","Pizza Marinara","prepared","italy",220,8,32,8,2,3,580,300,["بيتزا مارينارا"]],
  ["Pizza Diavola","Pizza Diavola","prepared","italy",275,12,30,12,2,3,700,300,["بيتزا ديافولا"]],
  ["Risotto alla Milanese","Risotto à la Milanaise","prepared","italy",160,4,24,5,0.5,0.5,350,250,["ريزوتو ميلانيزي"]],
  ["Risotto ai Funghi","Risotto aux Champignons","prepared","italy",140,3,22,4,1,0.5,340,250,["ريزوتو فطر"]],
  ["Risotto al Pomodoro","Risotto à la Tomate","prepared","italy",130,3,22,3,0.5,1.5,320,250,["ريزوتو طماطم"]],
  ["Ossobuco","Ossobuco","prepared","italy",220,22,4,13,0,1,350,250,["أوسوبوكو"]],
  ["Minestrone","Minestrone","prepared","italy",70,3,10,2,3,3,480,250,["مينيستروني"]],
  ["Tiramisu","Tiramisu","desserts","italy",283,5.5,24,17,0.3,18,50,100,["تياراميسو"]],
  ["Gelato Pistacchio","Glace Pistache","ice cream","italy",210,4,24,12,1,22,45,100,["جيلاتو فستق"]],
  ["Gelato Stracciatella","Glace Stracciatella","ice cream","italy",200,3.8,24,10.5,0.8,21,40,100,["جيلاتو ستراتشياتيلا"]],
  ["Gelato Cioccolato","Glace Chocolat","ice cream","italy",215,3.5,26,11.5,1,22,45,100,["جيلاتو شوكولاتة"]],
  ["Gelato Fragola","Glace Fraise","ice cream","italy",185,3.2,26,8.5,0.5,22,40,100,["جيلاتو فراولة"]],
  ["Bruschetta","Bruschetta","snacks","italy",180,5,20,8,1.5,3,380,50,["بروسكيتا"]],
  ["Antipasto Misto","Antipasto","prepared","italy",180,10,6,13,1,2,520,200,["أنتيباستو"]],
  ["Panettone","Panettone","pastries","italy",380,6,48,14,1,22,100,60,["بانيتوني"]],
  ["Cannoli Siciliani","Cannoli Siciliens","pastries","italy",330,8,38,18,0.5,18,120,40,["كانولي صقلي"]],
  ["Panna Cotta","Panna Cotta","desserts","italy",220,3,22,14,0,18,45,100,["بانا كوتا"]],
  ["Carbonara","Pasta Carbonara","prepared","italy",200,10,22,8,1,1,450,200,["كاربونارا"]],
  ["Cacio e Pepe","Pasta Cacio e Pepe","prepared","italy",190,9,22,7,1,0.5,480,200,["كاتشو بيبي"]],
  ["Amatriciana","Pasta all'Amatriciana","prepared","italy",195,9,21,8,1,1,420,200,["أماتريشيانا"]],
  ["Aglio e Olio","Pasta Aglio e Olio","prepared","italy",180,5,24,7,1,0.5,380,200,["أجليو أوليو"]],
  ["Pesto Pasta","Pasta au Pesto","prepared","italy",190,7,22,8,1.5,1,400,200,["باستا بستو"]],
  ["Lasagna Bolognese","Lasagne Bolognaise","prepared","italy",165,8,18,7,1.5,2.5,420,250,["لازانيا بولونيز"]],
  ["Ravioli Ricotta","Ravioli Ricotta","prepared","italy",190,7.5,26,5.5,1.8,1.2,320,140,["رافيولي ريكوتا"]],
  ["Tortellini in Brodo","Tortellini en Bouillon","prepared","italy",160,8,20,5,1,0.5,450,200,["تورتيليني بالمرق"]],
  ["Gnocchi al Pomodoro","Gnocchi à la Tomate","prepared","italy",135,3,28,1.2,1.5,3,350,200,["نيوكي بالطماطم"]],
  ["Focaccia","Focaccia","breads","italy",271,7.5,40,10.5,1.8,2,550,80,["فوكاتشيا"]],
  ["Ciabatta","Ciabatta","breads","italy",258,8.4,50,2.6,2.2,1.5,450,50,["تشياتا"]],
  ["Grissini","Grissini","breads","italy",412,12,68,10,3.2,2.5,620,30,["غريسيني"]],
  ["Prosciutto Crudo","Prosciutto Crudo","meats","italy",271,25.7,0,18.4,0,0,2170,30,["بروشوتو"]],
  ["Parmigiano Reggiano","Parmigiano Reggiano","dairy","italy",431,38.5,3.2,29.7,0,0.8,1529,15,["بارميجيانو ريجيانو"]],
  ["Mozzarella di Bufala","Mozzarella di Bufala","dairy","italy",260,18,1.5,20,0,0.5,400,60,["موزاريلا الجاموس"]],
  ["Gorgonzola","Gorgonzola","dairy","italy",353,21,1,29,0,1,1395,30,["غورغونزولا"]],
  ["Mascarpone","Mascarpone","dairy","italy",429,3.2,4.5,43.9,0,4.5,54,30,["ماسكربوني"]],
  ["Ricotta Salata","Ricotta Salata","dairy","italy",250,15,3,18,0,1,700,30,["ريكوتا مالحة"]],
  ["Caprese Salad","Salade Caprese","prepared","italy",130,8,4,10,0.5,2.5,350,150,["سلطة كابريزي"]],
  ["Arancini","Arancini","snacks","italy",250,8,28,10,1,1.5,480,100,["أرانشيني"]],
  ["Carpaccio","Carpaccio","prepared","italy",130,18,2,5,0,0.5,380,100,["كارباجيو"]],
  ["Osso Buco","Osso Buco","prepared","italy",220,22,4,13,0,1,350,250,["أوسو بوكو"]],
  ["Fritto Misto","Fritto Misto","prepared","italy",250,12,16,15,1.5,1,480,200,["فريتو ميستو"]],
  ["Affogato","Affogato","desserts","italy",180,3,18,9,0,16,30,100,["أفوغاتو"]],
  ["Biscotti","Biscotti","baked","italy",395,10,70,10,2.5,22,120,30,["بيسكوتي"]],
  ["Cantucci","Cantucci","baked","italy",400,10,68,12,2,20,150,25,["كانتوتشي"]],
];

for (const f of italianFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// SPAIN
// ═══════════════════════════════════════════════════════════════════
const spanishFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Paella Valenciana","Paella Valenciana","prepared","spain",180,10,22,6,1,1,400,250,["باييا"]],
  ["Paella de Marisco","Paella aux Fruits de Mer","prepared","spain",160,12,20,4,0.5,1,420,250,["باييا بالمأكولات"]],
  ["Gazpacho","Gazpacho","prepared","spain",40,1.5,7,2.5,1.5,4,380,300,["غاسباتشو"]],
  ["Salmorejo","Salmorejo","prepared","spain",80,3,8,5,1.5,3,350,250,["سالموريو"]],
  ["Tortilla Española","Tortilla Espagnole","prepared","spain",180,8,14,12,1.5,2,350,150,["تورتيا إسبانية"]],
  ["Patatas Bravas","Patatas Bravas","prepared","spain",180,3,20,9,1.5,1.5,520,150,["باتاتاس برافاس"]],
  ["Churros","Churros","snacks","spain",400,5,50,18,1,10,300,80,["تشوروس"]],
  ["Jamon Ibérico","Jambon Ibérique","meats","spain",350,30,0.5,25,0,0,1400,30,["خنزير إيبيريكو"]],
  ["Croquetas","Croquetas","snacks","spain",220,6,18,14,0.5,1,480,40,["كروكيتاس"]],
  ["Ensalada Mixta","Ensalada Mixta","prepared","spain",90,3,8,6,2,3,320,200,["سلطة مشكلة"]],
  ["Fabada Asturiana","Fabada Asturiana","prepared","spain",180,12,18,5,4,1,420,250,["فابادا"]],
  ["Tapas Olives","Olives à l'Espagnole","condiments","spain",145,1.5,3.8,15,3.3,0.5,1556,15,["زيتون إسباني"]],
  ["Crema Catalana","Crema Catalana","desserts","spain",230,3,26,12,0,18,60,100,["كريما كاتالانا"]],
  ["Churros con Chocolate","Churros au Chocolat","desserts","spain",350,4,48,15,1,15,250,120,["تشوروس بالشوكولاتة"]],
  ["Sangria","Sangria","beverages","spain",75,0,14,0,0,10,10,250,["سانغريا"]],
  ["Calamares Fritos","Calamars Frits","prepared","spain",175,15,11,8,0.5,1,350,120,["كالامار مقلي"]],
  ["Gambas al Ajillo","Gambas à l'Ail","prepared","spain",180,15,5,12,0.5,0.5,520,100,["جمبري بالثوم"]],
  ["Pan con Tomate","Pain à la Tomate","snacks","spain",250,7,32,9,2,3,420,60,["بان كون توماتي"]],
];

for (const f of spanishFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// UK / IRELAND
// ═══════════════════════════════════════════════════════════════════
const ukFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Fish and Chips","Fish and Chips","prepared","uk",350,16,36,16,2,1,650,350,["فيش أند تشبس"]],
  ["Sunday Roast","Rôti du Dimanche","prepared","uk",300,22,10,18,2,2,480,350,["راست داي"]]
];

for (const f of ukFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// GREECE
// ═══════════════════════════════════════════════════════════════════
const greekFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Moussaka","Moussaka","prepared","greece",170,8,14,10,2,4,420,250,["مساكا"]],
  ["Souvlaki","Souvlaki","prepared","greece",200,24,6,8,0.5,1,450,150,["سوفلاكي"]],
  ["Gyros","Gyros","prepared","greece",280,16,18,14,1,2,520,200,["غيروس"]],
  ["Tzatziki","Tzatziki","condiments","greece",80,3,4,6,0.5,3,280,50,["زاتزيكي"]],
  ["Spanakopita","Spanakopita","prepared","greece",230,7,20,14,2,2,450,120,["سباناكوبيتا"]],
  ["Dolmades","Dolmades","prepared","greece",120,3,15,5,1.5,2,350,50,["دولمادس"]],
  ["Greek Salad","Salade Grecque","prepared","greece",130,4,7,10,2,4,380,200,["سلطة يونانية"]],
  ["Pastitsio","Pastitsio","prepared","greece",190,9,20,8,1,2,440,250,["باستيتسيو"]],
  ["Avgolemono Soup","Soupe Avgolémono","prepared","greece",60,3,6,3,0.5,0.5,320,250,["أفغوليمونو"]],
  ["Baklava Greek","Baklava Grecque","pastries","greece",430,8,42,26,2,30,100,40,["بقلاوة يونانية"]],
  ["Loukoumades","Loukoumades","desserts","greece",300,5,42,12,0.5,20,80,60,["لوكومادس"]],
  ["Galaktoboureko","Galaktoboureko","desserts","greece",260,4,35,12,0,22,60,80,["غالاكتوبوريكو"]],
  ["Fasolada","Fasolada","prepared","greece",100,5,14,3,4,1,380,250,["فاسولادا"]],
  ["Grilled Octopus","Poulpe Grillé","prepared","greece",140,18,4,4,0,0,420,150,["أخطبوط مشوي"]],
];

for (const f of greekFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// TURKEY
// ═══════════════════════════════════════════════════════════════════
const turkishFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Doner Kebab","Doner Kebab","prepared","turkey",260,18,12,16,1,2,480,200,["دونر كباب"]],
  ["Adana Kebab","Adana Kebab","prepared","turkey",220,20,6,12,0.5,2,500,120,["أدانا كباب"]],
  ["Iskender Kebab","Iskender Kebab","prepared","turkey",280,16,18,14,1,3,520,300,["إسكندر كباب"]],
  ["Lahmacun","Lahmacun","prepared","turkey",240,10,24,10,1.5,3,480,100,["لحم عجين"]],
  ["Baklava Turkish","Baklava Turque","pastries","turkey",430,8,42,26,2,30,100,40,["بقلاوة تركية"]],
  ["Simit","Simit","breads","turkey",280,9,48,6,2,4,380,80,["سميط"]],
  ["Borek","Börek","prepared","turkey",280,10,22,16,1.5,2,440,100,["بورك"]],
  ["Dolma","Dolma","prepared","turkey",110,3,14,5,1.5,2,350,100,["دلمة"]],
  ["Manti","Manti","prepared","turkey",200,12,22,7,1,2,480,150,["منتي"]],
  ["Turkish Coffee","Café Turc","beverages","turkey",2,0.2,0.3,0,0,0,5,40,["قهوة تركية"]],
  ["Ayran","Ayran","beverages","turkey",40,3,4,1.5,0,3.5,45,250,["عيران"]],
  ["Salep","Salep","beverages","turkey",80,2,15,2,0.5,8,20,200,["سالب"]],
  ["Turkish Tea","Thé Turc","beverages","turkey",1,0,0.3,0,0,0,5,200,["شاي تركي"]],
  ["Lokum","Lokum","confectionery","turkey",330,1,80,0.3,0,56,30,30,["لقوم"]],
  ["Kunefe","Kunefe","pastries","turkey",380,8,42,20,0.5,28,150,100,["كنافة"]],
  ["Imam Bayildi","Imam Bayildi","prepared","turkey",130,3,12,8,2,4,350,150,["إمام بايلدي"]],
  ["Mercimek Çorbası","Soupe de Lentilles","prepared","turkey",70,4,10,2,4,1,350,250,["شوربة عدس"]],
  ["Menemen","Menemen","prepared","turkey",120,8,5,8,1,3,380,200,["منمن"]],
  ["Pide","Pide","prepared","turkey",260,10,30,10,1.5,3,450,150,["بيدة"]],
  ["Sujuk","Sujuk","meats","turkey",310,18,2,26,0,0.5,900,30,["سوجوق"]],
  ["Sucuk","Sucuk","meats","turkey",310,18,2,26,0,0.5,900,30,["سوجوق"]],
  ["Islak Hamburger","Hamburger à la Turque","prepared","turkey",290,14,22,16,1,3,520,180,["إسلاك هامبورغر"]],
];

for (const f of turkishFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// USA
// ═══════════════════════════════════════════════════════════════════
const usFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Classic Hamburger","Hamburger Classique","prepared","usa",295,17,24,14,1,5,560,200,["هامبورغر"]],
  ["Cheeseburger","Cheeseburger","prepared","usa",340,18,24,18,1,5,620,200,["تشيزبرغر"]],
  ["Hot Dog","Hot Dog","prepared","usa",290,10,4,26,1,2,810,100,["هوت دوج"]],
  ["Mac and Cheese","Macaroni au Fromage","prepared","usa",200,8,22,8,1,2,520,200,["ماك أند تشيز"]],
  ["BBQ Ribs","Côtes Levées BBQ","prepared","usa",350,22,12,24,0.5,8,650,200,["ريب باربيكيو"]],
  ["Clam Chowder","Chowder aux Palourdes","prepared","usa",90,5,10,4,0.5,2,480,250,["كلام تشودر"]],
  ["Pancakes","Crêpes Américaines","prepared","usa",220,6,28,10,1,6,440,150,["بان كيك"]],
  ["Waffles","Gaufres","prepared","usa",290,8,33,14,1,5,480,150,["وافل"]],
  ["Cobb Salad","Salade Cobb","prepared","usa",170,10,6,13,3,4,520,250,["كوب سلطة"]],
  ["Caesar Salad","Salade César","prepared","usa",150,8,8,10,2,2,520,200,["سيزر سلطة"]],
  ["Buffalo Wings","Ailes de Buffalo","prepared","usa",320,22,4,22,0,0.5,1100,150,["بافالو وينغز"]],
  ["Nachos Supreme","Nachos Suprêmes","snacks","usa",360,10,34,18,2,3,680,150,["ناتشوس"]],
  ["Burrito","Burrito","prepared","usa",300,14,30,12,3,3,680,250,["بوريتو"]],
  ["Taco","Taco","prepared","usa",210,10,18,10,2,2,480,100,["تاكو"]],
  ["Quesadilla","Quesadilla","prepared","usa",290,14,22,16,1,2,560,150,["كيساديلا"]],
  ["Guacamole","Guacamole","condiments","usa",160,2,9,15,7,1,360,50,["جواكامولي"]],
  ["Grilled Cheese Sandwich","Grilled Cheese","prepared","usa",350,14,28,18,1,4,680,150,["ساندويتش جبن مشوي"]],
  ["PB&J Sandwich","Sandwich Beurre de Cacahuète et Confiture","prepared","usa",340,12,42,16,2,14,350,100,["بي آند جي"]],
  ["Apple Pie","Tarte aux Pommes","desserts","usa",237,2,34,11,1.5,18,200,100,["باي تفاح"]],
  ["S'mores","S'mores","desserts","usa",350,4,48,16,0.5,30,100,40,["سمورز"]],
  ["Chicken Wings","Ailes de Poulet","prepared","usa",240,20,2,16,0,0.5,580,100,["أجنحة دجاج"]],
  ["Corn Dog","Corn Dog","snacks","usa",280,10,22,16,1,4,580,100,["كورن دوج"]],
  ["French Fries","Frites","snacks","usa",312,3.4,41,15,3.8,0.3,210,100,["بطاطس مقلية"]],
  ["Onion Rings","Anneaux d'Oignon","snacks","usa",330,4,40,16,1.5,4,480,80,["حلقات بصل"]],
  ["Ranch Dressing","Sauce Ranch","sauces","usa",446,2.2,6,45,0.2,3.5,780,30,["رانش"]],
  ["Blueberry Muffin","Muffin aux Myrtilles","baked","usa",340,5,50,12,1.5,22,380,80,["مافين بلوبيري"]],
  ["Chocolate Chip Cookie","Cookie Pépites de Chocolat","baked","usa",488,5.4,64,23.5,1.5,35,350,30,["كوكيز شوكولاتة"]],
  ["Brownie","Brownie","baked","usa",455,6,52,25,2.5,35,200,60,["براوني"]],
  ["Key Lime Pie","Tarte au Citron Vert","desserts","usa",350,4,48,16,0.5,22,150,100,["باي لايم"]],
  ["Pecan Pie","Tarte aux Noix de Pécan","desserts","usa",410,5,48,22,2,28,160,100,["باي بيكان"]],
  ["Pulled Pork","Porc Effiloché","prepared","usa",250,18,6,16,1,5,520,150,["بولد بورك"]],
  ["Cornbread","Pain de Maïs","breads","usa",190,4,26,6,1.5,4,400,60,["كورن بريد"]],
  ["Grits","Grits","grains","usa",60,1.5,13,1,0.5,0.5,200,200,["غريتس"]],
  ["Sriracha Sauce","Sauce Sriracha","sauces","usa",101,1.3,24,0.6,1.3,16,1426,5,["صوص سيراتشا"]],
];

for (const f of usFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// MEXICO
// ═══════════════════════════════════════════════════════════════════
const mexicanFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Tacos al Pastor","Tacos al Pastor","prepared","mexico",180,14,12,8,1,3,480,100,["تاكو الباستور"]],
  ["Enchiladas","Enchiladas","prepared","mexico",200,10,18,10,2,3,520,200,["إنتشيلادا"]],
  ["Tamales","Tamales","prepared","mexico",220,8,22,10,2,3,480,120,["تامالس"]],
  ["Pozole","Pozole","prepared","mexico",120,8,10,3,2,1,420,300,["بوزولي"]],
  ["Mole Poblano","Mole Poblano","prepared","mexico",230,10,18,14,2,5,480,250,["مولي بوبلانو"]],
  ["Chilaquiles","Chilaquiles","prepared","mexico",200,8,22,10,2,3,420,200,["تشلاكيليس"]],
  ["Ceviche","Ceviche","prepared","mexico",110,16,8,3,0.5,1.5,480,150,["سيبيتشي"]],
  ["Elote","Elote","prepared","mexico",130,4,18,6,2.5,4,320,100,["إلوتي"]],
  ["Horchata","Horchata","beverages","mexico",80,1,16,2,0.5,12,50,250,["أورشاتا"]],
  ["Guacamole Fresco","Guacamole Frais","condiments","mexico",160,2,9,15,7,1,360,50,["جواكامولي طازج"]],
  ["Salsa Verde","Sauce Verte","sauces","mexico",40,1,8,1.5,1,4,400,30,["سالسا فيردي"]],
  ["Salsa Roja","Sauce Rouge","sauces","mexico",45,1,8,2,1.5,4,450,30,["سالسا روخا"]],
  ["Queso Fresco","Queso Fresco","dairy","mexico",300,20,4,24,0,1,500,30,["كيسو فريسكو"]],
  ["Jalapeño Poppers","Jalapeño Farcis","snacks","mexico",300,10,18,20,1,1.5,520,40,["جالابينو محشي"]],
  ["Tostada","Tostada","snacks","mexico",230,8,24,10,1.5,2,400,60,["توستادا"]],
  ["Menudo","Menudo","prepared","mexico",100,8,4,3,1,0.5,450,300,["مينودو"]],
  ["Birria","Birria","prepared","mexico",220,18,6,12,1,2,480,200,["بيريا"]],
  ["Carnitas","Carnitas","prepared","mexico",260,20,4,18,0,1,400,150,["كارنيتاس"]],
  ["Churros Mexicanos","Churros Mexicains","snacks","mexico",400,5,50,18,1,10,300,80,["تشوروس مكسيكي"]],
  ["Margarita Pizza","Pizza Margarita","prepared","mexico",260,10,32,10,1.5,3,600,200,["بيتزا مارغريتا"]],
  ["Burrito Bowl","Bol de Burrito","prepared","mexico",300,16,28,10,3,3,580,300,["بول بوريتو"]],
];

for (const f of mexicanFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// BRAZIL
// ═══════════════════════════════════════════════════════════════════
const brazilFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Feijoada","Feijoada","prepared","brazil",180,12,16,6,5,1,400,300,["فيجوادا"]],
  ["Pão de Queijo","Pain au Fromage Brésilien","snacks","brazil",350,8,30,16,1,3,400,30,["باو دي كيijo"]],
  ["Açaí Bowl","Bol Açaí","prepared","brazil",120,2,20,5,4,12,30,200,["آساي بول"]],
  ["Brigadeiro","Brigadeiro","confectionery","brazil",380,3,50,18,0,36,50,15,["بريجاديرو"]],
  ["Coxinha","Coxinha","snacks","brazil",280,10,22,16,0.5,1.5,480,60,["كوشينيا"]],
  ["Empada","Empada","snacks","brazil",260,9,20,15,1,2,440,60,["إمبادا"]],
  ["Tapioca","Tapioca","prepared","brazil",200,3,38,8,1.5,2,200,100,["تاپيوكا"]],
  ["Moqueca","Moqueca","prepared","brazil",140,14,8,6,1,2,380,250,["موكاكا"]],
  ["Churrasco","Churrasco","prepared","brazil",250,28,0,16,0,0,400,200,["شوراسكو"]],
  ["Guaraná Soda","Soda Guarana","beverages","brazil",42,0,10.5,0,0,10.5,10,330,["غوارانا"]],
  ["Farofa","Farofa","grains","brazil",360,3,60,10,5,1,80,30,["فاروفا"]],
  ["Bauru Sandwich","Sandwich Bauru","prepared","brazil",320,16,22,18,1.5,3,580,200,["ساندويتش باورو"]],
  ["Quindim","Quindim","desserts","brazil",320,4,42,16,0,34,60,40,["كوينديم"]],
  ["Pastel","Pastel","snacks","brazil",280,10,24,14,1.5,2,480,60,["باستل"]],
  ["Pudim","Pudim","desserts","brazil",250,5,30,10,0,24,50,100,["بوديم"]],
  ["Acarajé","Acarajé","snacks","brazil",310,8,28,16,2,2,420,60,["أكاراجيه"]],
  ["Bobó de Camarão","Bobó de Camarão","prepared","brazil",140,10,12,6,1,2,400,250,["بوبو كاماراو"]],
  ["Baião de Dois","Baião de Dois","prepared","brazil",150,8,18,5,3,1,380,250,["باياو دي دويس"]],
  ["Tapioca Pudding","Pudding Tapioca","desserts","brazil",80,1,18,2,0.5,14,20,150,["بودينغ تابيوكا"]],
];

for (const f of brazilFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// ARGENTINA
// ═══════════════════════════════════════════════════════════════════
const argentinaFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Empanadas Argentinas","Empanadas Argentines","snacks","argentina",260,10,24,14,1.5,2,480,60,["إمبانادا أرجنتينية"]],
  ["Asado","Asado","prepared","argentina",300,28,0,20,0,0,400,200,["أسادو"]],
  ["Chimichurri","Chimichurri","condiments","argentina",130,2,6,12,3,1,450,15,["تشيميشوري"]],
  ["Alfajores","Alfajores","pastries","argentina",380,5,48,16,0.5,28,80,30,["ألفاخورس"]],
  ["Dulce de Leche","Dulce de Leche","condiments","argentina",320,5,55,8,0,52,80,30,["دولسي دي ليتشي"]],
  ["Milanesa","Milanesa","prepared","argentina",220,16,14,10,1,1,480,150,["ميلانيسا"]],
  ["Maté","Maté","beverages","argentina",1,0,0.2,0,0,0,5,200,["ماتيه"]],
  ["Medialunas","Medialunas","breads","argentina",380,8,48,16,1,10,420,40,["ميديالوناس"]],
  ["Facturas","Facturas","pastries","argentina",370,7,46,16,1,12,400,30,["فاكتوراس"]],
  ["Provoleta","Provoleta","prepared","argentina",320,20,2,25,0,0.5,520,100,["بروفوليتا"]],
];

for (const f of argentinaFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// JAPAN
// ═══════════════════════════════════════════════════════════════════
const japanFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Sushi Nigiri","Sushi Nigiri","prepared","japan",150,12,22,3,0.5,3,480,100,["سوشي نيغيري"]],
  ["Sushi Maki","Sushi Maki","prepared","japan",140,8,24,2,0.5,3,450,150,["سوشي ماكي"]],
  ["Sashimi Salmon","Sashimi Saumon","prepared","japan",130,22,0,5,0,0,50,100,["ساشيمي سلمون"]],
  ["Sashimi Tuna","Sashimi Thon","prepared","japan",130,28,0,1,0,0,50,100,["ساشيمي تونة"]],
  ["Ramen Tonkotsu","Ramen Tonkotsu","prepared","japan",200,10,28,7,1,2,680,300,["رامن تونكوتسو"]],
  ["Ramen Shoyu","Ramen Shoyu","prepared","japan",190,10,28,6,1,2,650,300,["رامن شويا"]],
  ["Udon Noodle","Nouilles Udon","prepared","japan",124,4.4,24.9,0.6,0.6,0.5,150,140,["أودون"]],
  ["Tempura Shrimp","Tempura Crevettes","prepared","japan",200,12,16,10,0.8,1,350,100,["تمبورا جمبري"]],
  ["Tempura Vegetables","Tempura Légumes","prepared","japan",160,4,18,8,1.5,1,320,120,["تمبورا خضار"]],
  ["Teriyaki Chicken","Poulet Teriyaki","prepared","japan",180,22,10,6,0.5,5,520,150,["تيرياكي دجاج"]],
  ["Teriyaki Salmon","Saumon Teriyaki","prepared","japan",200,20,8,10,0.5,5,540,150,["تيرياكي سلمون"]],
  ["Miso Soup","Soupe Miso","prepared","japan",40,3,5,1.5,0.8,1,520,200,["ميسو شوربة"]],
  ["Edamame","Edamame","legumes","japan",121,11,9,5,5,3,5,80,["إيدامامي"]],
  ["Onigiri","Onigiri","prepared","japan",180,4,36,1,0.5,0.5,350,100,["أونيجيري"]],
  ["Gyoza","Gyoza","prepared","japan",220,10,22,10,1,1.5,420,100,["غيوزا"]],
  ["Tonkatsu","Tonkatsu","prepared","japan",260,16,18,14,1,1,400,150,["تونكاتسو"]],
  ["Yakitori","Yakitori","prepared","japan",180,22,6,8,0.5,2,480,100,["ياكيتوري"]],
  ["Katsudon","Katsudon","prepared","japan",380,16,40,14,0.5,6,520,250,["كاتسودون"]],
  ["Oyakodon","Oyakodon","prepared","japan",350,16,38,12,0.5,6,500,250,["أوياكودون"]],
  ["Takoyaki","Takoyaki","snacks","japan",220,7,22,10,0.5,2,380,50,["تاكوياكي"]],
  ["Okonomiyaki","Okonomiyaki","prepared","japan",220,9,22,10,1,3,400,200,["أوكونومياكي"]],
  ["Matcha Latte","Matcha Latte","beverages","japan",120,3,15,4,1,12,50,250,["ماشا لاتيه"]],
  ["Green Tea","Thé Vert","beverages","japan",1,0,0.3,0,0,0,5,200,["شاي أخضر ياباني"]],
  ["Pocky","Pocky","confectionery","japan",460,6,62,22,0.5,50,80,30,["بوكي"]],
  ["Mochi","Mochi","confectionery","japan",150,2,32,0.5,0.5,8,20,30,["موتشي"]],
  ["Dorayaki","Dorayaki","desserts","japan",280,5,44,10,0.5,22,80,60,["دوراياكي"]],
  ["Taiyaki","Taiyaki","snacks","japan",260,5,40,10,0.5,18,80,60,["تايياكي"]],
  ["Soba Noodle","Soba","prepared","japan",99,5,21,0.1,0.5,0.2,200,140,["سوبا"]],
  ["Japanese Curry","Curry Japonais","prepared","japan",200,8,24,8,2,4,480,250,["كاري ياباني"]],
  ["Tamagoyaki","Tamagoyaki","prepared","japan",130,10,3,9,0,2,200,40,["تاماغوياكي"]],
  ["Sukiyaki","Sukiyaki","prepared","japan",200,18,8,10,1,5,500,200,["سوكيياكي"]],
];

for (const f of japanFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// INDIA
// ═══════════════════════════════════════════════════════════════════
const indiaFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Butter Chicken","Poulet au Beurre","prepared","india",200,18,8,10,1,3,520,200,["بيتر تشيكن"]],
  ["Chicken Tikka Masala","Tikka Masala Poulet","prepared","india",180,15,10,10,1,3,480,200,["تيكا ماسالا"]],
  ["Biryani Chicken","Biryani Poulet","prepared","india",200,12,25,6,1,1,450,250,["برياني دجاج"]],
  ["Biryani Lamb","Biryani Agneau","prepared","india",220,14,22,8,1,1,480,250,["برياني لحم"]],
  ["Samosa","Samosa","snacks","india",260,5,25,13,2,2,450,40,["سموسة"]],
  ["Naan Bread","Pain Naan","breads","india",290,9.8,52,5.5,2.1,2.5,410,90,["نان"]],
  ["Garlic Naan","Naan à l'Ail","breads","india",300,10,50,6,2.5,3,430,90,["نان بالثوم"]],
  ["Butter Naan","Naan au Beurre","breads","india",310,10,50,8,2.5,3,440,90,["نان بالزبدة"]],
  ["Palak Paneer","Palak Paneer","prepared","india",140,8,8,9,3,2,420,200,["بالاك بانير"]],
  ["Daal Tadka","Daal Tadka","prepared","india",120,7,14,4,3,1,400,200,["دال تادكا"]],
  ["Aloo Gobi","Aloo Gobi","prepared","india",130,3,18,6,3,2,380,200,["ألو غوبي"]],
  ["Tandoori Chicken","Poulet Tandoori","prepared","india",180,28,3,6,0.5,1,450,150,["تندوري دجاج"]],
  ["Masala Chai","Thé Masala","beverages","india",60,1,10,2,0,8,40,200,["ماسالا تشاي"]],
  ["Mango Lassi","Lassi Mangue","beverages","india",120,3,20,3,0.5,18,30,250,["لاسي مانجو"]],
  ["Gulab Jamun","Gulab Jamun","desserts","india",380,3,52,14,0.5,42,80,40,["جولاب جامون"]],
  ["Jalebi","Jalebi","desserts","india",390,3,58,14,0.5,42,80,40,["جيليبي"]],
  ["Raita","Raita","condiments","india",50,3,4,2.5,0.5,3,250,100,["رايته"]],
  ["Chapati","Chapati","breads","india",240,8,38,4,3,0.5,200,60,["تشباتي"]],
  ["Roti","Roti","breads","india",250,8,38,4,3,0.5,200,60,["روتي"]],
  ["Paratha","Paratha","breads","india",300,8,42,12,3,1,250,80,["باراثا"]],
  ["Idli","Idli","prepared","india",40,2,8,0.1,0.5,0.3,350,40,["إدلي"]],
  ["Dosa","Dosa","prepared","india",120,4,20,4,1,0.5,350,100,["دوسا"]],
  ["Vada","Vada","prepared","india",200,6,22,12,2,2,380,40,["فادا"]],
  ["Chicken Korma","Korma Poulet","prepared","india",190,14,10,10,1,3,480,200,["كورما دجاج"]],
  ["Rogan Josh","Rogan Josh","prepared","india",200,16,8,12,1,2,500,200,["روغان جوش"]],
  ["Pav Bhaji","Pav Bhaji","prepared","india",200,6,24,8,3,4,480,200,["باف بهاجي"]],
  ["Pani Puri","Pani Puri","snacks","india",150,3,18,6,2,3,350,60,["باني بوري"]],
  ["Kulfi","Kulfi","desserts","india",200,3,30,8,0,22,40,50,["كولفي"]],
  ["Chicken Biryani Hyderabadi","Biryani Hyderabadi","prepared","india",210,13,24,7,1,1,460,250,["برياني حيدرآبادي"]],
];

for (const f of indiaFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// THAILAND
// ═══════════════════════════════════════════════════════════════════
const thaiFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Pad Thai","Pad Thaï","prepared","thailand",200,10,26,8,1,4,480,200,["باد تاي"]],
  ["Tom Yum Goong","Tom Yum Crevettes","prepared","thailand",80,10,5,3,0.5,1,480,250,["توم يام غونغ"]],
  ["Tom Yum Chicken","Tom Yum Poulet","prepared","thailand",70,8,5,2.5,0.5,1,460,250,["توم يوم دجاج"]],
  ["Green Curry","Curry Vert","prepared","thailand",150,10,10,8,1,3,480,200,["كاري أخضر"]],
  ["Red Curry","Curry Rouge","prepared","thailand",160,10,10,9,1,3,500,200,["كاري أحمر"]],
  ["Massaman Curry","Curry Massaman","prepared","thailand",180,12,14,8,1,4,480,200,["ماسامان كاري"]],
  ["Som Tum","Som Tum","prepared","thailand",90,2,12,4,2,5,400,100,["سوم تام"]],
  ["Mango Sticky Rice","Riz Gluant Mangue","desserts","thailand",250,3,42,6,0.5,30,80,150,["أرز مانجو"]],
  ["Satay Chicken","Satay Poulet","prepared","thailand",250,18,10,15,1,3,520,100,["ساتيه"]],
  ["Thai Iced Tea","Thé Glacé Thaï","beverages","thailand",100,0,20,0,0,18,10,250,["شاي تايلاندي"]],
  ["Larb","Larb","prepared","thailand",160,18,6,8,1,2,450,150,["لارب"]],
  ["Papaya Salad","Salade de Papaye","prepared","thailand",80,2,12,3,2,6,350,150,["سلطة بابايا"]],
  ["Pad See Ew","Pad See Ew","prepared","thailand",200,8,24,8,1,4,460,200,["باد سي إيو"]],
  ["Thai Fried Rice","Riz Frit Thaï","prepared","thailand",220,8,28,8,1.5,3,480,250,["أرز مقلي تايلاندي"]],
  ["Khao Pad","Khao Pad","prepared","thailand",220,8,28,8,1.5,3,480,250,["خاو باد"]],
  ["Coconut Soup","Soupe au Coco","prepared","thailand",60,3,4,4,1,2,350,250,["شوربة جوز الهند"]],
  ["Spring Rolls Thai","Rouleaux de Printemps Thaï","snacks","thailand",250,5,24,12,1,2,380,40,["سبرنج رول تايلاندي"]],
  ["Sticky Rice","Riz Gluant","grains","thailand",170,3,37,0.5,0.5,0,5,150,["أرز لزج"]],
  ["Thai Basil Chicken","Poulet Basilic Thaï","prepared","thailand",180,18,10,8,1,3,480,200,["دجاج بزل ثاي"]],
  ["Panang Curry","Curry Panang","prepared","thailand",170,12,12,8,1,3,500,200,["كاري بنانغ"]],
];

for (const f of thaiFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// KOREA
// ═══════════════════════════════════════════════════════════════════
const koreaFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Bibimbap","Bibimbap","prepared","korea",200,10,28,6,3,2,480,300,["بيبيمباب"]],
  ["Kimchi","Kimchi","condiments","korea",15,1,3,0.5,2,1.5,500,100,["كيمتشي"]],
  ["Bulgogi","Bulgogi","prepared","korea",200,20,8,10,0.5,4,500,150,["بولغوغي"]],
  ["Japchae","Japchae","prepared","korea",160,8,22,5,2,5,400,200,["جابجاي"]],
  ["Kimbap","Kimbap","prepared","korea",200,7,30,4,1.5,2,450,200,["كيمباب"]],
  ["Tteokbokki","Tteokbokki","prepared","korea",220,4,38,6,1,8,500,150,["تيوكبوكي"]],
  ["Korean BBQ","BBQ Coréen","prepared","korea",250,22,8,14,0.5,5,500,200,["باربيكيو كوري"]],
  ["Korean Fried Chicken","Poulet Frit Coréen","prepared","korea",280,18,14,16,0,2,480,150,["دجاج مقلي كوري"]],
  ["Kimchi Jjigae","Kimchi Jjigae","prepared","korea",80,6,6,3,2,2,520,250,["كيمتشي جيغاي"]],
  ["Doenjang Jjigae","Doenjang Jjigae","prepared","korea",70,6,5,3,2,1,500,250,["دينجانغ جيغاي"]],
  ["Sundubu Jjigae","Sundubu Jjigae","prepared","korea",90,10,4,5,1,1,450,250,["سوندوبو جيغاي"]],
  ["Hotteok","Hotteok","desserts","korea",180,2,38,0.5,0.5,18,60,40,["هوتوك"]],
  ["Korean Pancake","Pancake Coréen","snacks","korea",220,6,26,8,1,2,400,120,["بامجيون"]],
  ["Kimchi Fried Rice","Riz Frit Kimchi","prepared","korea",210,8,28,8,2,2,480,250,["أرز مقلي كيمتشي"]],
  ["Banchan Assorted","Banchan","prepared","korea",80,4,8,3,2,2,350,50,["بانشان"]],
];

for (const f of koreaFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// VIETNAM
// ═══════════════════════════════════════════════════════════════════
const vietnamFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Pho Bo","Pho Boeuf","prepared","vietnam",100,6,12,2,0.5,1.5,380,300,["فو بوف"]],
  ["Pho Ga","Pho Poulet","prepared","vietnam",100,7,11,2,0.5,1.5,360,300,["فو غا"]],
  ["Banh Mi","Banh Mi","prepared","vietnam",250,12,30,8,2,3,480,150,["بان مي"]],
  ["Goi Cuon","Goi Cuon","prepared","vietnam",80,2,8,1,0.5,0.5,300,60,["غوي كوون"]],
  ["Bun Bo Hue","Bun Bo Hue","prepared","vietnam",120,10,10,4,0.5,2,450,300,["بان بوهوي"]],
  ["Bun Cha","Bun Cha","prepared","vietnam",250,16,16,12,1,3,420,250,["بان تشا"]],
  ["Vietnamese Iced Coffee","Café Glacé Vietnamien","beverages","vietnam",80,1,12,4,0,8,20,200,["قهوة فيتنامية"]],
  ["Banh Xeo","Banh Xeo","prepared","vietnam",200,8,22,10,1,2,380,150,["بان شيو"]],
  ["Com Tam","Com Tam","prepared","vietnam",140,5,16,6,2,3,400,150,["كوم تام"]],
  ["Chao Tom","Chao Tom","prepared","vietnam",160,10,10,8,0.5,2,380,60,["تشاو توم"]],
  ["Spring Rolls","Rouleaux de Printemps","snacks","vietnam",250,5,24,12,1,2,380,40,["سبرنج رول"]],
  ["Banh Cuon","Banh Cuon","breads","vietnam",150,4,22,4,1,0.5,300,100,["بان كون"]],
  ["Ca Phe","Ca Phe","prepared","vietnam",180,14,10,8,1,2,420,150,["كا في"]],
];

for (const f of vietnamFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// AUSTRALIA
// ═══════════════════════════════════════════════════════════════════
const australiaFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Meat Pie","Tourte à la Viande","prepared","australia",320,12,30,18,1.5,3,480,200,["فطيرة لحم"]],
  ["Lamington","Lamington","desserts","australia",380,4,52,15,1,30,100,50,["لامينغتون"]],
  ["Pavlova","Pavlova","desserts","australia",300,4,46,8,0.5,28,60,80,["بافلوفا"]],
  ["Vegemite Toast","Toast Vegemite","prepared","australia",250,8,32,10,1.5,2,350,30,["فيجيميت توست"]],
  ["Tim Tam","Tim Tam","confectionery","australia",520,5,62,26,1,28,80,20,["تيم تام"]],
  ["ANZAC Biscuit","Biscuit ANZAC","baked","australia",400,7,48,14,2.5,12,180,25,["أنزاك بسكويت"]],
  ["Barramundi Grilled","Barramundi Grillé","prepared","australia",130,20,0,5,0,0,60,150,["باراموندي مشوي"]],
  ["Chicken Parmigiana","Parmigiana Poulet","prepared","australia",300,20,18,16,1.5,4,580,200,["بارميجيانا دجاج"]],
  ["Sausage Roll","Rouleau de Saucisse","snacks","australia",300,12,26,16,1,2,480,60,["رول سجق"]],
  ["Pavlova with Berries","Pavlova aux Baies","desserts","australia",280,4,44,8,0.5,28,60,100,["بافلوفا بالتوت"]],
  ["Kangaroo Steak","Steak de Kangourou","meats","australia",120,24,0,2,0,0,50,150,["ستيك كنغر"]],
  ["Vegemite Scroll","Scroll Vegemite","baked","australia",350,7,42,14,2,12,400,40,["فيجيميت رول"]],
  ["Fairy Bread","Pain Fée","snacks","australia",320,6,44,14,1,10,200,60,["فيري بريد"]],
  ["Lamington Slice","Tranche Lamington","desserts","australia",370,4,50,16,1,28,100,50,["لامينغتون شريحة"]],
];

for (const f of australiaFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// CHINA
// ═══════════════════════════════════════════════════════════════════
const chinaFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Kung Pao Chicken","Poulet Kung Pao","prepared","china",200,16,10,10,1,3,520,200,["كونغ باو دجاج"]],
  ["Sweet and Sour Pork","Porc Aigre-Douce","prepared","china",220,12,18,10,1,8,480,200,["سويت أور بورك"]],
  ["Fried Rice","Riz Frit","prepared","china",200,5,28,7,1,1,380,200,["أرز مقلي"]],
  ["Dim Sum Har Gow","Dim Sum Har Gow","prepared","china",70,5,10,2,0.5,1,350,50,["ديم سام هار غو"]],
  ["Dim Sum Siu Mai","Dim Sum Siu Mai","prepared","china",80,8,8,3,0.5,2,380,50,["ديم سام سيو ماي"]],
  ["Dim Sum Char Siu Bao","Char Siu Bao","prepared","china",200,8,28,4,1.5,5,320,60,["تشا سيو باو"]],
  ["Mapo Tofu","Mapo Tofu","prepared","china",140,8,6,10,2,2,480,200,["مابو توفو"]],
  ["Peking Duck","Canard de Pékin","prepared","china",280,20,4,20,0,0,420,200,["بط بكين"]],
  ["Spring Rolls Chinese","Rouleaux de Printemps Chinois","snacks","china",250,5,24,12,1,2,380,40,["سبرنج رول صيني"]],
  ["Wonton Soup","Soupe Wonton","prepared","china",60,4,6,2,0.5,0.5,350,250,["شوربة وانتون"]],
  ["Hot Pot","Fondue Chinoise","prepared","china",250,15,8,14,2,3,520,300,["هوت بوت"]],
  ["Baozi Pork","Baozi au Porc","prepared","china",200,8,28,4,1.5,5,320,60,["باوزي باللحم"]],
  ["Congee Rice Porridge","Congee","prepared","china",60,2,12,1.5,0.5,0.5,200,250,["كونجي"]],
  ["Chow Mein","Chow Mein","prepared","china",190,8,24,8,1.5,2,460,200,["تشاو مين"]],
  ["Char Siu","Char Siu","meats","china",280,18,8,16,0.5,8,520,50,["تشا سيو"]],
  ["Dan Dan Noodles","Nouilles Dan Dan","prepared","china",220,10,24,8,1,3,480,200,["نودلز دان دان"]],
  ["Xiao Long Bao","Xiao Long Bao","prepared","china",200,10,25,6,1,2,450,50,["شياو لون باو"]],
  ["Sichuan Hotpot","Fondue du Sichuan","prepared","china",260,14,8,16,2,4,550,300,["هوت بوت سيتشوان"]],
  ["Red Bean Soup","Soupe aux Haricots Rouges","prepared","china",70,4,10,1,3,4,250,250,["شوربة فول أحمر"]],
  ["Scallion Pancake","Crêpe à la Cive","prepared","china",230,6,30,8,1,1,380,120,["بان كيك بصل أخضر"]],
  ["Jianbing","Jianbing","prepared","china",250,8,28,10,1.5,2,400,120,["جيانبينغ"]],
];

for (const f of chinaFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

// ═══════════════════════════════════════════════════════════════════
// MIDDLE EAST / NORTH AFRICA (Morocco, Egypt, Lebanon, Saudi, etc.)
// ═══════════════════════════════════════════════════════════════════
const menaFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Moroccan Tagine","Tajine Marocain","prepared","morocco",170,12,12,7,2,3,420,250,["طاجين مغربي"]],
  ["Couscous Royal","Couscous Royal","prepared","morocco",180,10,22,5,2,3,400,300,["كسكس ملكي"]],
  ["Pastilla","Bastilla","prepared","morocco",260,12,20,14,1,6,380,150,["باستيلا"]],
  ["Harira","Harira","prepared","morocco",80,4,10,3,3,2,400,300,["حريرة"]],
  ["Zaalouk","Zaalouk","prepared","morocco",70,2,7,4,3,5,220,150,["زعلوك"]],
  ["Moroccan Mint Tea","Thé à la Menthe Marocain","beverages","morocco",1,0,0.3,0,0,0,5,200,["شاي مغربي بالنعناع"]],
  ["Koshari","Koshari","prepared","egypt",180,8,28,5,3,2,400,250,["كشري"]],
  ["Ful Medames","Ful Medames","prepared","egypt",110,8,18,2,6,0.5,320,200,["فول مدمس"]],
  ["Molokhia","Molokhia","prepared","egypt",90,5,10,3.5,3,1,380,300,["ملوخية"]],
  ["Fattah","Fattah","prepared","egypt",160,10,18,6,2,2,380,250,["فتة"]],
  ["Shawarma Egypt","Chawarma Égypte","prepared","egypt",260,16,15,14,1.5,3,500,200,["شاورما مصرية"]],
  ["Hawawshi","Hawawshi","prepared","egypt",280,14,22,14,1.5,3,480,120,["هواشي"]],
  ["Basbousa Egyptian","Basbousa Égyptienne","desserts","egypt",350,4,50,14,0.5,30,100,60,["بسبوسة مصرية"]],
  ["Kunafa Egyptian","Kunafa Égyptienne","pastries","egypt",380,8,42,20,0.5,28,150,100,["كنافة مصرية"]],
  ["Om Ali","Om Ali","desserts","egypt",280,6,32,12,0.5,20,80,150,["أم علي"]],
  ["Shakshouka","Shakshouka","prepared","tunisia",110,7,5,7,1.5,3.5,380,250,["شكشوكة"]],
  ["Manakish Zaatar","Manakish Zaatar","breads","lebanon",280,8,42,8,2.5,1,400,80,["مناقيش زعتر"]],
  ["Manakish Cheese","Manakish Fromage","breads","lebanon",300,9,38,12,2,2,420,80,["مناقيش بالجبنة"]],
  ["Falafel","Falafel","snacks","lebanon",330,13,32,18,4,3,400,50,["فلافل"]],
  ["Hummus Lebanese","Hummus Libanais","condiments","lebanon",166,8,14,10,6,0.5,380,50,["حمص لبناني"]],
  ["Tabbouleh Lebanese","Tabbouleh Libanais","prepared","lebanon",93,2,15,3,4,1,320,100,["تبولة لبنانية"]],
  ["Fattoush Lebanese","Fattoush Libanais","prepared","lebanon",110,3,12,6,3,3,350,150,["فتوش لبناني"]],
  ["Shawarma Lebanon","Chawarma Liban","prepared","lebanon",260,16,15,14,1.5,3,500,200,["شاورما لبناني"]],
  ["Kibbeh","Kibbeh","prepared","lebanon",250,14,18,14,2,2,480,60,["كبة"]],
  ["Kaak Warka","Kaak Warka","pastries","tunisia",380,6,50,17,1.5,28,70,30,["قعقور وركة"]],
  ["Makroudh","Makroudh","pastries","tunisia",410,7,48,22,2,30,100,40,["مقروض"]],
  ["Kunafa Tunisian","Kunafa Tunisienne","pastries","tunisia",380,8,42,20,0.5,28,150,100,["كنافة تونسية"]],
  ["Saudi Kabsa","Kabsa Saoudienne","prepared","saudi",210,15,24,5,1,2,480,300,["كبسة سعودية"]],
  ["Saudi Mandi","Mandi Saoudien","prepared","saudi",180,14,20,6,0.5,1,400,300,["مندي سعودية"]],
  ["Saudi Shawarma","Shawarma Saoudienne","prepared","saudi",260,16,15,14,1.5,3,500,200,["شاورما سعودية"]],
  ["Saudi Harees","Harees Saoudien","prepared","saudi",120,8,14,3,0.5,0.5,350,300,["هريس سعودي"]],
  ["Jareesh","Jareesh Saoudien","grains","saudi",130,5,24,2,3,0.5,380,200,["جريش سعودي"]],
  ["Saudi Luqaimat","Luqaimat Saoudien","desserts","saudi",320,3,52,12,0.5,30,80,80,["لقيمات سعودية"]],
  ["Saudi Fatir","Fatir","breads","saudi",300,8,48,6,2,1,380,80,["فطير سعودي"]],
];

for ( const f of menaFoods ) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

console.log(`International foods added: ${intlCount}`);

// ─────────────────────────────────────────────────────────────────────
// 8. FAST FOOD CHAINS (global brands)
// ─────────────────────────────────────────────────────────────────────
const fastFoodItems: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Big Mac","Big Mac","prepared","usa",530,25,46,27,2.5,8,950,200,["بيغ ماك"],"McDonald's"],
  ["Quarter Pounder","Quarter Pounder","prepared","usa",420,28,33,20,1.5,5,750,200,["كوارتر باوندر"],"McDonald's"],
  ["McChicken","McChicken","prepared","usa",400,14,38,18,1,5,580,150,["ماك تشيكن"],"McDonald's"],
  ["McNuggets","McNuggets","snacks","usa",302,15.5,16,19.6,0.5,0.2,540,100,["ماك ناجتس"],"McDonald's"],
  ["Whopper","Whopper","prepared","usa",290,17,28,18,1.5,4,580,280,["ووبرجر"],"Burger King"],
  ["Chicken Royale","Chicken Royal","prepared","france",380,16,30,18,1,4,600,220,["تشكن رويال"],"Burger King"],
  ["Spicy Chicken Sandwich","Sandwich Poulet Épicé","prepared","usa",460,18,34,22,1,5,680,200,["ساندويتش دجاج حار"],"McDonald's"],
  ["Filet-O-Fish","Filet-O-Fish","prepared","usa",320,13,32,14,1.5,2,580,150,["فيليه أو فيش"],"McDonald's"],
  ["Double Cheeseburger","Double Cheeseburger","prepared","usa",490,28,34,32,1,5,880,200,["دابل تشيزبرغر"],"McDonald's"],
  ["Baconator","Baconator","prepared","usa",420,20,30,24,1,5,880,210,["بيكوناتور"],"Wendy's"],
  ["Chicken Sandwich","Sandwich Poulet","prepared","usa",380,16,30,18,1,4,600,200,["ساندويتش دجاج"],"Wendy's"],
  ["Pepperoni Pizza","Pizza Pepperoni","prepared","usa",266,11,33,10,2.5,4,680,300,["بيتزا بيبروني"],"Pizza Hut"],
  ["Margherita Pizza","Pizza Margherita","prepared","usa",226,9,30,8,2,3,520,300,["بيتزا مارغريتا"],"Pizza Hut"],
  ["Cheese Pizza","Pizza Fromage","prepared","usa",268,11,33,10,2.5,4,680,300,["بيتزا جبن"],"Pizza Hut"],
  ["Subway Club","Sub Club","prepared","usa",220,12,24,6,2.5,3,480,200,["ساب كلاب"],"Subway"],
  ["BLT Sandwich","Sandwich BLT","prepared","usa",330,16,24,18,1,3,620,150,["ساندويتش بلت"],"Subway"],
  ["Meatball Sub","Sub Boulettes","prepared","usa",300,16,24,12,1.5,4,580,200,["ساب كراتلل"],"Subway"],
  ["KFC Original Recipe","Poulet Recette Originale","prepared","usa",350,25,15,21,0.5,0.5,860,150,["كي أف سي أوريجينال"],"KFC"],
  ["KFC Zinger","Zinger KFC","prepared","usa",400,18,22,22,1,2,900,150,["زنجر كي أف سي"],"KFC"],
  ["KFC Coleslaw","Coleslaw KFC","prepared","usa",120,1,14,8,2,10,240,60,["كولسلاو كي أف سي"],"KFC"],
  ["Dominator Pizza","Pizza Dominator","prepared","usa",280,12,34,12,2,4,720,300,["بيتزا دوميناتور"],"Domino's"],
  ["Domino's Pepperoni","Pepperoni Domino's","prepared","usa",268,11,33,10,2.5,4,680,300,["بيبروني دومينوز"],"Domino's"],
  ["Taco Bell Crunchwrap","Crunchwrap Taco Bell","prepared","usa",350,12,32,16,1.5,3,520,150,["كرانش راب تاكو bell"],"Taco Bell"],
  ["Nuggets Meal","Repas Nuggets","prepared","usa",320,15,18,16,0.5,1,580,150,["وجبة ناجتس"],"McDonald's"],
];

for (const f of fastFoodItems) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

console.log(`Fast food chain items added (total intl now: ${intlCount})`);

// ─────────────────────────────────────────────────────────────────────
// NOTE: Supplements are in their own table (supplements), not global_foods.
// See generate-supplements-csv.ts for the supplements CSV.
// ─────────────────────────────────────────────────────────────────────

// ═══════════════════════════════════════════════════════════════════
// UAE / DUBAI – EXPANDED FAST FOOD & STREET FOOD
// ═══════════════════════════════════════════════════════════════════
const uaeFastFood: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  // Al Baik – legendary Saudi fried chicken, huge in UAE
  ["Al Baik Broasted Chicken","Poulet Frit Al Baik","prepared","saudi",260,18,14,14,0.5,1,680,150,["البايك دجاج"],"Al Baik"],
  ["Al Baik Shrimps","Crevettes Al Baik","prepared","saudi",240,14,16,12,0.5,1,720,120,["البايك جمبري"],"Al Baik"],
  ["Al Baik Fillet Burger","Burger Filet Al Baik","prepared","saudi",350,16,28,18,1,3,750,180,["البايك فيليه برجر"],"Al Baik"],
  ["Al Baik Nuggets","Nuggets Al Baik","snacks","saudi",280,15,18,16,0.5,0.5,620,100,["البايك ناجتس"],"Al Baik"],
  // Herfy – Saudi fast food chain
  ["Herfy Burger","Burger Herfy","prepared","saudi",380,18,30,20,1,4,650,200,["برجر هرفي"],"Herfy"],
  ["Herfy Chicken Fillet","Filet de Poulet Herfy","prepared","saudi",320,16,24,16,1,2,600,180,["دجاج هرفي"],"Herfy"],
  ["Herfy Broasted Chicken","Poulet Frit Herfy","prepared","saudi",280,20,12,18,0.5,1,700,150,["دجاج مقلي هرفي"],"Herfy"],
  // Kudu – popular UAE/Saudi fast food
  ["Kudu Burger","Burger Kudu","prepared","uae",360,17,28,20,1,4,620,200,["برجر كودو"],"Kudu"],
  ["Kudu Mega Burger","Mega Burger Kudu","prepared","uae",480,22,34,28,1,5,780,250,["ميغا برجر كودو"],"Kudu"],
  ["Kudu Chicken Sandwich","Sandwich Poulet Kudu","prepared","uae",340,16,28,16,1,3,580,180,["ساندويتش دجاج كودو"],"Kudu"],
  // Shawarma joints
  ["Shawarma Al Safadi","Chawarma Al Safadi","prepared","lebanon",280,15,18,16,1,3,520,200,["شاورما الصفدي"],"Al Safadi"],
  ["Shawarma Zahrat Lebnan","Chawarma Zahrat Lebnan","prepared","lebanon",270,14,17,16,1,3,500,200,["شاورما زهرة لبنان"],"Zahrat Lebnan"],
  ["Shawarma Bait El Khetyar","Chawarma Bait El Khetyar","prepared","uae",275,15,16,17,1,2,540,200,["شاورما بيت الخيار"],"Bait El Khetyar"],
  // Dubai street food
  ["Falafel Abu Shakra","Falafel Abu Shakra","snacks","uae",330,13,32,18,4,3,400,50,["فلافل أبو شكرة"],"Abu Shakra"],
  ["Manakish Spinach","Manakish Épinards","breads","uae",260,7,36,8,2,2,400,80,["مناقيش سبانخ"]],
  ["Manakish Labneh","Manakish Labneh","breads","uae",250,8,34,7,2,1,380,80,["مناقيش لبنة"]],
  ["Manakish Meat","Manakish Viande","breads","uae",310,14,30,14,1.5,2,480,80,["مناقيش باللحم"]],
  ["Cheese Manakish","Manakish Fromage","breads","uae",320,10,34,14,1,3,520,80,["مناقيش جبنة"]],
  // Dubai café culture
  ["Karak Chai Special","Karak Chai Spécial","beverages","uae",100,2,15,3,0,12,60,200,["كراك شاي خاص"]],
  ["Saffron Karak","Karak au Safran","beverages","uae",90,2,14,2.5,0,11,55,200,["كراك بالزعفران"]],
  ["Pistachio Karak","Karak Pistache","beverages","uae",110,2,14,3.5,0.5,11,50,200,["كراك فستق"]],
  ["Turkish Coffee Dubai","Café Turc Dubaï","beverages","uae",2,0.2,0.3,0,0,0,5,40,["قهوة تركية دبي"]],
  ["Arabic Coffee Cardamom","Café Arabe au Cardamome","beverages","uae",5,0.2,1,0,0,0.5,5,50,["قهوة عربية بالهيل"]],
  ["Qahwa Arabic","Qahwa","beverages","uae",3,0.1,0.8,0,0,0.3,3,40,["قهوة عربية"]],
  ["Camel Milk Latte","Lait de Chameau Latte","beverages","uae",120,4,14,4,0,10,60,250,["لاتيه حليب إبل"],"Camelicious"],
  ["Camel Milk Fresh","Lait de Chameau Frais","dairy","uae",45,3.2,4.5,1.8,0,4.5,50,250,["حليب إبل طازج"],"Camelicious"],
  // Dubai / UAE specialty dishes
  ["Harees Dubai","Harees Dubaï","prepared","uae",120,8,14,3,0.5,0.5,350,300,["هريس دبي"]],
  ["Machboos Dubai","Machboos Dubaï","prepared","uae",210,15,22,7,1,2,440,300,["مجبوس دبي"]],
  ["Madrooba","Madrooba","prepared","uae",150,8,18,5,1,2,400,250,["مدروبة"]],
  ["Gers Ogaily","Gers Ogaily","desserts","uae",380,6,48,18,1,28,120,80,["غيرس عقعلي"]],
  ["Khanfaroosh","Khanfaroosh","desserts","uae",360,5,48,16,1,28,100,40,["خنفروش"]],
  ["Rigag","Rigag","breads","uae",280,7,30,14,1,3,350,50,["رقاق دبي"]],
  ["Dango","Dango","desserts","uae",340,4,48,14,1,30,80,40,["دانقو"]],
  ["Balaleet Sweet","Balaleet Sucré","prepared","uae",240,8,30,8,1,14,200,200,["بلاليط حلو"]],
  ["Margoog","Margoog","prepared","uae",130,10,14,4,2,2,380,250,["مرقوق"]],
  ["Wagafi Bread","Pain Wagafi","breads","uae",300,7,52,4,2,1,420,80,["خبز الوقفي"]],
  // International fast food popular in Dubai
  ["McArabia","McArabia","prepared","uae",480,16,44,24,2,4,780,220,["مكعربية"],"McDonald's"],
  ["McArabia Chicken","McArabia Poulet","prepared","uae",440,16,42,20,2,3,720,220,["مكعربية دجاج"],"McDonald's"],
  ["Zinger Box Meal","Repas Zinger","prepared","uae",580,22,42,30,1,3,950,300,["وجبة زنجر"],"KFC"],
  ["Big Tasty","Big Tasty","prepared","uae",520,22,40,26,2,5,820,220,["بيغ تيستي"],"McDonald's"],
  ["Double Whopper","Double Whopper","prepared","uae",480,24,30,30,2,5,780,280,["دابل ووبرجر"],"Burger King"],
  ["Long Chicken","Long Chicken","prepared","uae",420,16,36,20,1,4,680,220,["لونغ تشيكن"],"Burger King"],
  ["Stuffed Crust Pizza","Pizza Croûte Farcie","prepared","uae",300,12,34,14,2,4,700,300,["بيتزا كروست محشية"],"Pizza Hut"],
  ["Garlic Bread Pizza Hut","Pain à l'Ail Pizza Hut","snacks","uae",320,8,36,16,1.5,3,520,80,["خبز ثوم بيتزا هت"],"Pizza Hut"],
  ["Twister KFC","Twister KFC","prepared","uae",300,14,28,14,1,3,650,180,["توستر كي أف سي"],"KFC"],
  ["Hot Wings KFC","Ailes Piquantes KFC","prepared","uae",280,20,8,18,0,1,800,100,["هوت وينغز كي أف سي"],"KFC"],
  ["Mighty Burger","Mighty Burger","prepared","uae",520,24,36,28,2,5,850,220,["مايتي برجر"],"Burger King"],
  ["Grand Chicken Burger","Grand Chicken Burger","prepared","uae",420,18,32,22,1,4,720,200,["جراند تشيكن برجر"],"McDonald's"],
  ["Chicken Fajita Sub","Sub Fajita Poulet","prepared","uae",280,14,28,10,2,3,520,200,["ساب فاهيتا دجاج"],"Subway"],
  ["Italian BMT Subway","BMT Italien Subway","prepared","uae",300,16,28,14,1.5,3,580,200,["ساب بي إم تي"],"Subway"],
  // More UAE fast food / casual dining
  ["Halloumi Wrap","Wrap Halloumi","prepared","uae",320,12,28,18,1,3,520,180,["راب لبنة"]],
  ["Chicken Shawarma Wrap","Wrap Chawarma Poulet","prepared","uae",290,15,20,16,1,3,540,180,["راب شاورما دجاج"]],
  ["Beef Shawarma Wrap","Wrap Chawarma Boeuf","prepared","uae",320,16,18,20,1,2,560,180,["راب شاورما لحم"]],
  ["Falafel Wrap","Wrap Falafel","prepared","uae",280,10,30,14,3,3,480,180,["راب فلافل"]],
  ["Grilled Chicken Wrap","Wrap Poulet Grillé","prepared","uae",250,22,18,10,1,2,480,180,["راب دجاج مشوي"]],
  ["Mixed Meat Platter","Assiette Mixte Viandes","prepared","uae",400,28,10,26,1,2,700,300,["طبق لحوم مشكل"]],
  ["Mezze Platter","Assiette Mezze","prepared","uae",220,6,18,14,3,3,480,200,["طبق مزة"]],
  ["Labneh Bowl","Bol Labneh","prepared","uae",120,6,8,8,0.5,2,280,100,["بول لبنة"]],
  ["Olive Oil Zaatar Dip","Dip Huile d'Olive Zaatar","condiments","uae",480,1,8,50,2,0.5,520,15,["ديب زيت زعتر"]],
  // Middle Eastern beverages
  ["Jallab","Jallab","beverages","lebanon",160,0,38,0,0,34,10,250,["جلاب"]],
  ["Tamar Hindi","Tamarind Drink","beverages","uae",120,0,28,0,0,24,10,250,["تمر هندي"]],
  ["Amar El Din","Amar El Din","beverages","egypt",130,0,30,0,0,26,10,250,["عمار الدين"]],
  ["Kammouneh Juice","Jus Kammouneh","beverages","lebanon",50,1,10,0.2,0.5,6,5,200,["عصير كموننة"]],
  ["Sikanjabin","Sikanjabin","beverages","iran",80,0,20,0,0,16,10,200,["سكنجبين"]],
  ["Doogh Iranian","Doogh","beverages","iran",50,2,4,2,0,3,30,250,["دوغ"]],
  ["Faloodeh","Faloodeh","desserts","iran",120,2,24,0.5,0,16,20,100,["فالوده"]],
  // Persian / Iranian foods popular in Dubai
  ["Chelo Kebab","Chelo Kebab","prepared","iran",280,20,28,10,1,2,450,300,["چلو کباب"]],
  ["Koobideh Kebab","Koobideh","prepared","iran",260,18,22,12,1,2,480,200,["کباب کوبیده"]],
  ["Joojeh Kebab","Joojeh Kebab","prepared","iran",220,26,8,10,0.5,1,420,150,["جوجه کباب"]],
  ["Barg Kebab","Barg Kebab","prepared","iran",240,24,4,14,0,0.5,500,150,["کباب برگ"]],
  ["Ghormeh Sabzi","Ghormeh Sabzi","prepared","iran",150,10,12,8,3,1,480,250,["قورمه سبزی"]],
  ["Fesenjan","Fesenjan","prepared","iran",220,12,18,14,2,8,420,200,["فسنجان"]],
  ["Zereshk Polo","Zereshk Polo","prepared","iran",200,6,34,4,1,8,300,200,["زرشک پلو"]],
  ["Tahdig","Tahdig","prepared","iran",350,6,55,10,1,1,400,80,["ته دیگ"]],
  ["Ash Reshteh","Ash Reshteh","prepared","iran",100,4,14,3,3,1,380,250,["آش رشته"]],
  ["Mirza Ghasemi","Mirza Ghasemi","prepared","iran",130,6,8,9,2,3,380,150,["میرزا قاسمی"]],
  ["Kashk-e Bademjan","Kashk Bademjan","prepared","iran",140,4,8,10,3,2,420,150,["کشک بادمجان"]],
];

for (const f of uaeFastFood) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

console.log(`UAE/Dubai expanded fast food added (total intl now: ${intlCount})`);

// ═══════════════════════════════════════════════════════════════════
// INTERNATIONAL FAST FOOD – CHAINS & ITEMS
// ═══════════════════════════════════════════════════════════════════
const intlFastFood: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  // McDonald's international variants
  ["McSpicy Chicken","McSpicy Poulet","prepared","uae",420,16,36,22,1,3,720,180,["ماك سبايسي تشيكن"],"McDonald's"],
  ["McFlurry Oreo","McFlurry Oreo","desserts","usa",340,5,52,14,0.5,36,80,150,["ماك فلوري أوريو"],"McDonald's"],
  ["McFlurry M&M","McFlurry M&M","desserts","usa",350,5,54,14,0.5,38,80,150,["ماك فلوري إم آند إم"],"McDonald's"],
  ["Apple Pie McDonald's","Tarte aux Pommes McDonald's","desserts","usa",230,2,34,11,1.5,15,200,80,["تارت تفاح ماكدونالدز"],"McDonald's"],
  ["Hash Brown","Hash Brown","snacks","usa",170,2,22,10,1.5,0.5,380,50,["هاش براون"],"McDonald's"],
  ["French Fries Large","Grandes Frites","snacks","usa",380,4,48,18,4.5,0.5,320,170,["بطاطس مقلية كبيرة"],"McDonald's"],
  ["McChicken Deluxe","McChicken Deluxe","prepared","uk",460,18,38,22,1,4,700,200,["ماك تشيكن ديلوكس"],"McDonald's"],
  ["McChicken Premier","McChicken Premier","prepared","uk",440,16,36,22,1,4,680,200,["ماك تشيكن بريمير"],"McDonald's"],
  // Burger King additions
  ["Chicken Fries","Frites de Poulet","snacks","usa",290,14,24,16,0.5,0.5,680,80,["تشكن فرايز"],"Burger King"],
  ["Onion Rings BK","Anneaux d'Oignon BK","snacks","usa",340,4,40,18,2,4,560,80,["حلقات بصل برجر كينغ"],"Burger King"],
  ["Whopper Jr","Whopper Jr","prepared","usa",260,14,24,12,1,3,480,150,["ووبرجر جونيور"],"Burger King"],
  ["BK Veggie Burger","Burger Végétarien BK","prepared","usa",220,10,28,8,3,3,500,150,["برجر نباتي برجر كينغ"],"Burger King"],
  ["Steakhouse Burger","Burger Steakhouse","prepared","uae",500,24,34,28,2,5,820,220,["برجر ستيك هاوس"],"Burger King"],
  // KFC additions
  ["Popcorn Chicken","Poulet Popcorn","snacks","usa",300,18,16,18,0.5,0.5,760,100,["بوب كورن تشيكن"],"KFC"],
  ["Crispy Chicken Strip","Filet Croustillant","prepared","usa",260,20,12,14,0.5,0.5,620,100,["سترب تشيكن مقرمش"],"KFC"],
  ["Corn on the Cob KFC","Épi de Maïs KFC","prepared","usa",100,3,18,2,2,4,250,100,["كورن أون ذا كوب كي أف سي"],"KFC"],
  ["Mashed Potato Gravy","Purée Sauce","prepared","usa",80,2,10,3,1,1,380,100,["بيوريه بالصوص كي أف سي"],"KFC"],
  ["Chicken Bucket","Seau de Poulet","prepared","usa",300,22,12,20,0.5,0.5,800,150,["سطل دجاج"],"KFC"],
  ["Famous Bowl","Famous Bowl KFC","prepared","usa",380,16,32,18,2,3,780,300,["فييمس بول كي أف سي"],"KFC"],
  // Pizza Hut additions
  ["Hawaiian Pizza","Pizza Hawaïenne","prepared","usa",250,10,30,10,2,5,680,300,["بيتزا هاوايينة"],"Pizza Hut"],
  ["BBQ Chicken Pizza","Pizza Poulet BBQ","prepared","usa",270,12,30,11,2,4,700,300,["بيتزا دجاج باربيكيو"],"Pizza Hut"],
  ["Meat Lovers Pizza","Pizza Carnivore","prepared","usa",290,14,28,14,2,4,820,300,["بيتزا عشاق اللحم"],"Pizza Hut"],
  ["Supreme Pizza","Pizza Suprême","prepared","usa",270,11,30,12,2,4,720,300,["بيتزا سوبريم"],"Pizza Hut"],
  ["Garlic Breadsticks","Bâtonnets à l'Ail","snacks","usa",300,8,38,14,1.5,2,520,60,["خبز بالثوم"],"Pizza Hut"],
  ["Cheesy Bites Pizza","Pizza Bouches Fromage","prepared","usa",290,12,32,13,2,4,700,300,["بيتزا تشيزي بايتس"],"Pizza Hut"],
  // Domino's additions
  ["BBQ Pizza Domino's","Pizza BBQ Domino's","prepared","usa",270,12,30,12,2,5,720,300,["بيتزا باربيكيو دومينوز"],"Domino's"],
  ["Veggie Pizza Domino's","Pizza Végétarienne","prepared","usa",220,8,30,8,3,4,580,300,["بيتزا خضار دومينوز"],"Domino's"],
  ["Pepperoni Passion","Passion Pepperoni","prepared","usa",280,12,32,13,2.5,4,720,300,["بيبروني باشن"],"Domino's"],
  ["Chicken Feast Pizza","Pizza Festin Poulet","prepared","usa",260,12,30,11,2,3,680,300,["بيتزا فيست تشيكن"],"Domino's"],
  ["BBQ Wings Domino's","Ailes BBQ Domino's","prepared","usa",280,18,8,18,0.5,4,620,120,["أجنحة باربيكيو دومينوز"],"Domino's"],
  ["Cinna Stix","Cinna Stix","desserts","usa",360,6,52,14,1,18,320,80,["سيننا ستيكس"],"Domino's"],
  ["Chocolate Lava Cake","Fondant au Chocolat","desserts","usa",350,4,42,18,1,28,200,80,["كيك لافا شوكولاتة"],"Domino's"],
  // Subway additions
  ["Turkey Breast Subway","Dinde Subway","prepared","usa",200,14,24,4,2,3,480,200,["ساب ديك رومي"],"Subway"],
  ["Tuna Subway","Thon Subway","prepared","usa",280,16,24,12,1,3,520,200,["ساب تونة"],"Subway"],
  ["Steak and Cheese","Steak et Fromage","prepared","usa",320,18,28,16,1,3,680,200,["ساب ستيك جبن"],"Subway"],
  ["Veggie Delite","Végétarien Delite","prepared","usa",180,8,28,4,3,4,380,200,["ساب فيجي ديليت"],"Subway"],
  ["Rotisserie Chicken Subway","Poulet Rôti Subway","prepared","usa",240,16,26,8,1.5,3,520,200,["ساب دجاج مشوي"],"Subway"],
  ["Sweet Onion Teriyaki","Oignon Sucré Teriyaki","prepared","usa",220,10,28,6,2,5,480,200,["ساب ترياكي"],"Subway"],
  ["Chicken Teriyaki Subway","Poulet Teriyaki Subway","prepared","usa",250,14,30,6,1.5,5,520,200,["ساب دجاج ترياكي"],"Subway"],
  // Taco Bell additions
  ["Cheesy Gordita Crunch","Cheesy Gordita Crunch","prepared","usa",380,14,32,18,1,3,560,150,["تشيزي غورديتا كرانش"],"Taco Bell"],
  ["Cheesy Burrito","Burrito Fromage","prepared","usa",360,14,34,16,2,3,620,200,["بوريتو جبن"],"Taco Bell"],
  ["Nachos BellGrande","Nachos BellGrande","snacks","usa",420,12,40,20,2,3,720,200,["ناتشوس بيل غراند"],"Taco Bell"],
  ["Quesarito","Quesarito","prepared","usa",400,16,38,18,2,3,680,180,["كويساريتو"],"Taco Bell"],
  ["Cinnabon Delights","Cinnabon Delights","desserts","usa",360,4,48,16,0.5,28,320,60,["سينابون ديلايتس"],"Taco Bell"],
  ["Crunchy Taco Supreme","Taco Supreme Croustillant","prepared","usa",200,8,18,10,2,2,480,80,["تاكو سوبريم مقرمش"],"Taco Bell"],
  // Starbucks (beverages popular globally)
  ["Caramel Frappuccino","Frappuccino Caramel","beverages","usa",380,5,60,15,0,55,65,350,["كاراميل فرابوتشينو"],"Starbucks"],
  ["Mocha Frappuccino","Frappuccino Mocha","beverages","usa",370,5,58,16,0.5,52,70,350,["موكا فرابوتشينو"],"Starbucks"],
  ["Vanilla Latte","Latte Vanille","beverages","usa",200,6,24,7,0,20,80,350,["لاتيه فانيليا"],"Starbucks"],
  ["Caramel Macchiato","Caramel Macchiato","beverages","usa",250,7,34,8,0,28,80,350,["كاراميل ماكياتو"],"Starbucks"],
  ["Iced Caramel Latte","Latte Glacé Caramel","beverages","usa",180,5,28,6,0,24,70,350,["لاتيه كاراميل مثلج"],"Starbucks"],
  ["Flat White","Flat White","beverages","usa",120,7,12,5,0,11,60,240,["فلات وايت"],"Starbucks"],
  ["Pumpkin Spice Latte","Latte Épice Citrouille","beverages","usa",380,7,55,14,0,48,80,350,["لاتيه يقطين بالتوابل"],"Starbucks"],
  ["Chai Tea Latte Starbucks","Chai Tea Latte","beverages","usa",240,4,40,6,0,35,60,350,["شاي لاتيه ستاربكس"],"Starbucks"],
  ["Matcha Latte Starbucks","Matcha Latte","beverages","usa",230,5,38,7,1,30,65,350,["ماشا لاتيه ستاربكس"],"Starbucks"],
  ["Espresso Con Panna","Espresso Con Panna","beverages","usa",30,1,2,2,0,1.5,10,60,["إسبريسو كون بانا"],"Starbucks"],
  // Cinnabon
  ["Classic Cinnamon Roll","Rouleau Cannelle Classique","desserts","usa",420,5,60,18,1,38,320,100,["رول سينامون كلاسيك"],"Cinnabon"],
  ["Pecanbon Cinnamon Roll","Pecanbon","desserts","usa",460,5,58,22,1,36,340,110,["بيكانبون سينامون"],"Cinnabon"],
  ["Cinnabon Minibon","Minibon Cinnabon","desserts","usa",300,4,44,14,0.5,28,260,55,["مينيبون سينابون"],"Cinnabon"],
  // Shake Shack
  ["ShackBurger","ShackBurger","prepared","usa",490,26,38,28,1,5,680,200,["شاك برجر"],"Shake Shack"],
  ["Shack Stack","Shack Stack","prepared","usa",560,28,42,30,1,6,750,200,["شاك ستاك"],"Shake Shack"],
  ["SmokeShack","SmokeShack","prepared","usa",520,26,36,30,1,5,780,200,["سماك شاك"],"Shake Shack"],
  ["Chicken Shack","Chicken Shack","prepared","usa",450,22,40,20,1,4,720,200,["تشكن شاك"],"Shake Shack"],
  ["Shack Fries","Frites Shack","snacks","usa",340,4,42,18,4,0.5,340,120,["فريز شاك"],"Shake Shack"],
  // Five Guys
  ["Five Guys Hamburger","Hamburger Five Guys","prepared","usa",480,26,40,26,2,5,680,200,["هامبورغر فايف غايز"],"Five Guys"],
  ["Five Guys Cheeseburger","Cheeseburger Five Guys","prepared","usa",540,28,40,32,2,5,780,200,["تشيزبرغر فايف غايز"],"Five Guys"],
  ["Five Guys Bacon Burger","Bacon Burger Five Guys","prepared","usa",620,30,42,38,2,6,880,220,["بيكون برغر فايف غايز"],"Five Guys"],
  ["Five Guys Fries Regular","Frites Five Guys","snacks","usa",450,6,55,22,4,0.5,340,130,["فريز فايف غايز"],"Five Guys"],
  ["Five Guys Fries Large","Grandes Frites Five Guys","snacks","usa",620,8,76,30,5.5,0.5,460,250,["فريز كبيرة فايف غايز"],"Five Guys"],
  // Tim Hortons (very popular in UAE/GCC)
  ["Tim Hortons Double Double","Double Double","beverages","canada",140,2,20,4,0,18,50,240,["دابل دابل تيم هورتونز"],"Tim Hortons"],
  ["Tim Hortons Iced Capp","Iced Capp","beverages","canada",220,3,38,6,0,30,60,350,["آيس كاب تيم هورتونز"],"Tim Hortons"],
  ["Tim Hortons Bagel BLT","Bagel BLT","prepared","canada",340,12,36,16,1,2,620,120,["بيغل بلت تيم هورتونز"],"Tim Hortons"],
  ["Tim Hortons Turkey Bacon Club","Turkey Bacon Club","prepared","canada",380,18,36,16,2,3,680,200,["توركي بيكون كلوب"],"Tim Hortons"],
  ["Tim Hortons Chocolate Donut","Donut Chocolat","baked","canada",340,4,50,14,1,22,380,60,["دونات شوكولاتة تيم هورتونز"],"Tim Hortons"],
  ["Tim Hortons Cruller","Cruller","baked","canada",320,4,46,14,0.5,18,340,60,["كرويلر تيم هورتونز"],"Tim Hortons"],
  ["Tim Hortons Timbit Chocolate","Timbit Chocolat","snacks","canada",160,2,22,6,0.5,10,180,20,["تيم بت شوكولاتة"],"Tim Hortons"],
  ["Tim Hortons Timbit Honey","Timbit Miel","snacks","canada",150,2,20,6,0.5,10,150,20,["تيم بت عسل"],"Tim Hortons"],
  // Hardee's / Carl's Jr
  ["Thickburger Hardee's","Thickburger Hardee's","prepared","usa",520,26,36,30,1,5,850,220,["ثيك برجر هارديز"],"Hardee's"],
  ["Monster Thickburger","Monster Thickburger","prepared","usa",620,30,40,38,1,6,980,250,["مونستر ثيك برجر"],"Hardee's"],
  ["Western Bacon Burger","Western Bacon Burger","prepared","usa",540,24,38,32,1,6,880,220,["ويسترن بيكون برجر"],"Hardee's"],
  ["Charbroiled Chicken Sandwich","Sandwich Poulet Grillé","prepared","usa",380,18,30,18,1,3,680,200,["ساندويتش دجاج مشوي هارديز"],"Hardee's"],
  ["Hardee's Breakfast Burrito","Burrito Petit Déjeuner","prepared","usa",340,14,28,18,2,3,620,180,["بوريتو فطور هارديز"],"Hardee's"],
  ["Hand-Breaded Chicken Tenders","Tenders Poulet","prepared","usa",260,18,14,16,0.5,0.5,680,100,["تيندرز دجاج هارديز"],"Hardee's"],
  // Popeyes
  ["Popeyes Chicken Sandwich","Sandwich Poulet Popeyes","prepared","usa",450,20,38,24,1,3,780,200,["ساندويتش دجاج بوبايز"],"Popeyes"],
  ["Popeyes Spicy Chicken","Poulet Épicé Popeyes","prepared","usa",300,22,12,20,0.5,0.5,800,150,["دجاج حار بوبايز"],"Popeyes"],
  ["Popeyes Red Beans Rice","Haricots Rouges Riz","prepared","usa",160,6,22,4,4,2,480,200,["فول أحمر بالأرز بوبايز"],"Popeyes"],
  ["Popeyes Biscuit","Biscuit Popeyes","breads","usa",340,5,44,16,1,4,680,60,["بسكويت بوبايز"],"Popeyes"],
  ["Popeyes Mac & Cheese","Macaroni au Fromage","prepared","usa",220,8,22,10,1,2,520,150,["ماك تشيز بوبايز"],"Popeyes"],
  ["Popeyes Cajun Fries","Frites Cajun","snacks","usa",280,4,32,14,3,0.5,480,100,["فريز كاجون بوبايز"],"Popeyes"],
  ["Popeyes Chicken Wings","Ailes de Poulet Popeyes","prepared","usa",260,20,6,18,0,0.5,700,100,["أجنحة دجاج بوبايز"],"Popeyes"],
  // Chili's
  ["Chili's Burger","Burger Chili's","prepared","usa",520,26,36,30,2,5,820,220,["برجر تشيليز"],"Chili's"],
  ["Chili's Fajitas","Fajitas Chili's","prepared","usa",350,18,22,18,3,3,650,300,["فاهيتاس تشيليز"],"Chili's"],
  ["Southwestern Eggrolls","Eggrolls Sud-Ouest","snacks","usa",400,12,34,22,2,3,720,100,["إغرول ساوث ويسترن تشيليز"],"Chili's"],
  ["Molten Chocolate Cake","Fondant Chocolat","desserts","usa",400,5,48,22,1,32,200,120,["كيك شوكولاتة منصهر تشيليز"],"Chili's"],
  ["Chili's Quesadilla","Quesadilla Chili's","prepared","usa",380,16,30,20,1,2,680,180,["كيساديلا تشيليز"],"Chili's"],
  ["Chili's Classic Nachos","Nachos Classiques","snacks","usa",420,12,38,22,2,3,720,180,["ناتشوس تشيليز"],"Chili's"],
  // Nando's (peri-peri chicken, very popular in Dubai)
  ["Nando's Quarter Chicken","Quart de Poulet Nando's","prepared","uk",200,28,4,8,0.5,1,480,150,["ربع دجاج ناندوز"],"Nando's"],
  ["Nando's Half Chicken","Demi Poulet Nando's","prepared","uk",210,28,4,9,0.5,1,500,250,["نصف دجاج ناندوز"],"Nando's"],
  ["Nando's Chicken Burger","Burger Poulet Nando's","prepared","uk",380,18,30,20,1,3,680,200,["برجر دجاج ناندوز"],"Nando's"],
  ["Nando's Peri Peri Wings","Ailes Peri Peri","prepared","uk",260,20,6,18,0,0.5,720,100,["أجنحة بيري بيري ناندوز"],"Nando's"],
  ["Nando's Coleslaw","Coleslaw Nando's","prepared","uk",120,1,14,8,2,10,240,60,["كولسلاو ناندوز"],"Nando's"],
  ["Nando's Garlic Bread","Pain à l'Ail Nando's","snacks","uk",320,8,36,16,1.5,2,520,60,["خبز ثوم ناندوز"],"Nando's"],
  ["Nando's Spicy Rice","Riz Épicé Nando's","prepared","uk",160,4,28,4,1,2,400,150,["أرز حار ناندوز"],"Nando's"],
  ["Nando's Corn on the Cob","Épi de Maïs Nando's","prepared","uk",120,3,18,4,2,6,250,100,["كورن ناندوز"],"Nando's"],
  // Costa Coffee
  ["Costa Caramel Latte","Latte Caramel Costa","beverages","uk",220,6,28,8,0,22,80,350,["لاتيه كاراميل كوستا"],"Costa Coffee"],
  ["Costa Flat White","Flat White Costa","beverages","uk",120,7,12,5,0,11,60,240,["فلات وايت كوستا"],"Costa Coffee"],
  ["Costa Americano","Americano Costa","beverages","uk",10,0.5,2,0,0,0,10,350,["أمريكانو كوستا"],"Costa Coffee"],
  ["Costa Mocha","Mocha Costa","beverages","uk",280,6,36,12,0.5,28,75,350,["موكا كوستا"],"Costa Coffee"],
  // Dunkin Donuts
  ["Glazed Donut","Donut Glaçage","baked","usa",300,4,44,14,0.5,20,320,60,["دونات جليزيد"],"Dunkin Donuts"],
  ["Chocolate Donut","Donut Chocolat","baked","usa",320,4,46,16,0.5,22,340,60,["دونات شوكولاتة"],"Dunkin Donuts"],
  ["Boston Kreme Donut","Donut Boston Kreme","baked","usa",350,4,48,18,0.5,24,380,60,["بوسطن كريم دونات"],"Dunkin Donuts"],
  ["Dunkin Iced Coffee","Café Glacé Dunkin","beverages","usa",120,2,18,4,0,14,60,350,["آيس كوفي دانكن"],"Dunkin Donuts"],
  ["Dunkin Munchkins Glazed","Munchkins Glaçage","snacks","usa",300,4,46,14,0.5,22,340,30,["مانشكنز دانكن"],"Dunkin Donuts"],
  ["Dunkin Croissant","Croissant Dunkin","breads","usa",340,7,38,18,1,8,420,60,["كرواسون دانكن"],"Dunkin Donuts"],
  // Krispy Kreme
  ["Original Glazed Donut","Donut Original Glacé","baked","usa",300,4,44,14,0.5,20,320,50,["أوريجينال جليزيد دونات"],"Krispy Kreme"],
  ["Chocolate Iced Donut","Donut Chocolat Glaçé","baked","usa",340,4,48,16,0.5,22,340,50,["شوكولاتة آيسد دونات"],"Krispy Kreme"],
  ["Krispy Kreme Raspberry","Donut Framboise","baked","usa",310,4,46,14,0.5,22,320,50,["دونات فراولة كريسبي كريم"],"Krispy Kreme"],
  // In-N-Out (Dubai pop-up / global interest)
  ["In-N-Out Double Double","Double Double","prepared","usa",520,28,40,30,2,5,780,200,["دابل دابل إين إن آوت"],"In-N-Out"],
  ["In-N-Out Cheeseburger","Cheeseburger","prepared","usa",420,22,38,22,1,5,680,180,["تشيزبرغر إين إن آوت"],"In-N-Out"],
  ["In-N-Out Animal Style Fries","Frites Animal Style","snacks","usa",480,8,48,28,2,3,820,180,["فريز أنيمال ستايل إين إن آوت"],"In-N-Out"],
  ["In-N-Out Protein Style","Burger Protéiné","prepared","uae",350,26,8,24,1,3,520,180,["برجر بروتين إين إن آوت"],"In-N-Out"],
  // Fuddruckers
  ["Fuddruckers Burger","Burger Fuddruckers","prepared","usa",480,26,36,26,1,4,680,220,["برجر فادراكرز"],"Fuddruckers"],
  ["Fuddruckers Cheeseburger","Cheeseburger Fuddruckers","prepared","usa",540,28,36,32,1,4,780,220,["تشيزبرغر فادراكرز"],"Fuddruckers"],
  // Johnny Rockets (popular in Dubai)
  ["Johnny Rockets Hamburger","Hamburger Johnny Rockets","prepared","uae",460,24,34,26,1.5,5,680,200,["هامبورغر جوني روكتس"],"Johnny Rockets"],
  ["Johnny Rockets Bacon Burger","Bacon Burger Johnny Rockets","prepared","uae",520,26,34,30,1.5,5,780,220,["بيكون برجر جوني روكتس"],"Johnny Rockets"],
  ["Johnny Rockets Streamliner","Streamliner Veggie","prepared","uae",360,12,40,16,3,4,680,200,["ستريملينر جوني روكتس"],"Johnny Rockets"],
  ["Johnny Rockets Shakes","Milkshake Johnny Rockets","beverages","uae",380,8,52,14,0,40,150,350,["ميلك شيك جوني روكتس"],"Johnny Rockets"],
  ["Johnny Rockets Fries","Frites Johnny Rockets","snacks","uae",340,4,42,18,4,0.5,340,120,["فريز جوني روكتس"],"Johnny Rockets"],
  // Texas Roadhouse
  ["Roadhouse Burger","Burger Roadhouse","prepared","usa",520,26,34,30,2,5,820,220,["برجر تكساس رودهاوس"],"Texas Roadhouse"],
  ["Ribs Texas Roadhouse","Côtes Levées Texas","prepared","usa",380,24,8,28,0.5,6,650,200,["ريب تكساس رودهاوس"],"Texas Roadhouse"],
  ["Cinnamon Butter Roll","Roll Beurre Cannelle","breads","usa",240,4,30,10,1,12,320,40,["رول سينامون بترد رودهاوس"],"Texas Roadhouse"],
  // Elevation Burger (UAE)
  ["Elevation Burger","Elevation Burger","prepared","uae",420,24,30,26,2,4,680,180,["إليفايشن برجر"],"Elevation Burger"],
  ["Elevation Cheeseburger","Cheeseburger Elevation","prepared","uae",480,26,30,30,2,4,780,200,["إليفايشن تشيزبرجر"],"Elevation Burger"],
  // Gourmet Burger Kitchen (GBK) - popular in Dubai
  ["GBK Classic Burger","Burger Classique GBK","prepared","uae",460,24,34,26,1.5,4,680,200,["برجر كلاسيك جي بي كيه"],"GBK"],
  ["GBK Chicken Avocado","Poulet Avocat GBK","prepared","uae",380,22,28,18,3,3,520,200,["دجاج أفوكادو جي بي كيه"],"GBK"],
  // The Cheesecake Factory
  ["Factory Cheeseburger","Cheeseburger Factory","prepared","usa",580,30,38,34,2,6,880,250,["تشيزبرغر فاكتوري"],"Cheesecake Factory"],
  ["Chicken Madeira","Poulet Madère","prepared","usa",380,22,22,20,1,5,680,300,["دجاج ماديرا فاكتوري"],"Cheesecake Factory"],
  ["Original Cheesecake","Cheesecake Original","desserts","usa",440,6,46,28,0.5,32,200,120,["تشيز كيك أوريجينال"],"Cheesecake Factory"],
  ["Godiva Chocolate Cheesecake","Cheesecake Godiva","desserts","usa",480,6,48,30,0.5,38,220,120,["تشيز كيك جوديفا"],"Cheesecake Factory"],
  ["Oreo Dream Cheesecake","Cheesecake Oreo","desserts","usa",500,6,52,30,0.5,40,250,120,["تشيز كيك أوريو دريم"],"Cheesecake Factory"],
  ["Red Velvet Cheesecake","Cheesecake Red Velvet","desserts","usa",460,6,50,26,0.5,36,220,120,["تشيز كيك ريد فلفت"],"Cheesecake Factory"],
  // PF Chang's (Asian chain in Dubai)
  ["PF Chang's Lettuce Wraps","Wraps Laitue PF Chang's","prepared","usa",140,8,10,6,2,4,480,100,["رابس الخس بي أف تشانغز"],"PF Chang's"],
  ["PF Chang's Chang's Spicy Chicken","Poulet Épicé Chang's","prepared","usa",280,18,18,14,1,5,520,200,["دجاج حار تشانغز"],"PF Chang's"],
  ["PF Chang's Fried Rice","Riz Frit Chang's","prepared","usa",240,6,30,8,1.5,2,480,200,["أرز مقلي تشانغز"],"PF Chang's"],
  ["PF Chang's Dynamite Shrimp","Crevettes Dynamite","prepared","usa",260,14,16,14,1,4,520,100,["جمبري داينامايت تشانغز"],"PF Chang's"],
  // Chipotle
  ["Chipotle Burrito","Burrito Chipotle","prepared","usa",450,18,48,18,4,3,1060,250,["بوريتو تشيبوتلي"],"Chipotle"],
  ["Chipotle Bowl","Bol Chipotle","prepared","usa",400,20,42,14,5,3,980,300,["بول تشيبوتلي"],"Chipotle"],
  ["Chipotle Tacos","Tacos Chipotle","prepared","usa",340,16,30,16,3,2,780,150,["تاكو تشيبوتلي"],"Chipotle"],
  ["Chipotle Quesadilla","Quesadilla Chipotle","prepared","usa",380,16,34,20,2,2,880,180,["كيساديلا تشيبوتلي"],"Chipotle"],
  ["Chips and Guacamole","Chips et Guacamole","snacks","usa",260,4,30,14,4,1,520,120,["تشبس جواكامولي تشيبوتلي"],"Chipotle"],
  // Additional International Desserts
  ["Boba Tea Taro","Thé aux Perles Taro","beverages","taiwan",140,2,28,3,0.5,22,40,350,["بابا تيتشو تارو"]],
  ["Boba Tea Brown Sugar","Thé aux Perles Sucre Brun","beverages","taiwan",160,2,30,4,0,24,50,350,["بابا تيتشو سكر بني"]],
  ["Boba Tea Classic Milk","Thé aux Perles Lait","beverages","taiwan",130,2,26,3,0,20,40,350,["بابا تيتشو كلاسيك"]],
  ["Açaí Smoothie Bowl","Smoothie Bowl Açaí","prepared","brazil",140,3,24,6,4,14,30,250,["سموثي بول آساي"]],
  ["Churros Chocolate Sauce","Churros Sauce Chocolat","desserts","spain",420,6,56,20,1,22,350,120,["تشوروس بالشوكولاتة"]],
];

for (const f of intlFastFood) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

console.log(`International fast food chains added (total intl now: ${intlCount})`);

// ═══════════════════════════════════════════════════════════════════
// MORE UAE/DUBAI SPECIFIC FOODS & DISHES
// ═══════════════════════════════════════════════════════════════════
const uaeSpecialty: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  // Emirati traditional dishes
  ["Machboos Shrimp","Machboos Crevettes","prepared","uae",180,14,20,4,1,2,480,300,["مجبوس جمبري"]],
  ["Harees Mutton","Harees Mouton","prepared","uae",130,9,14,3,0.5,0.5,360,300,["هريس غنم"]],
  ["Gers Ogaily Sweet","Gers Ogaily Sucré","desserts","uae",400,6,52,18,1,30,130,80,["غيرس عقعلي حلو"]],
  ["Khameer Bread","Pain Khameer","breads","uae",310,8,48,8,2,2,400,80,["خمير"]],
  ["Chebab","Chebab","breads","uae",320,7,50,10,1.5,3,380,60,["شباب"]],
  ["Batheeth","Batheeth","desserts","uae",420,6,56,20,2,30,80,40,["بثيث"]],
  ["Saqr","Saqr","desserts","uae",380,5,52,18,1.5,28,100,40,["صقر"]],
  ["Asida","Asida","prepared","uae",180,4,30,6,1,8,200,150,["عصيدة"]],
  ["Maqlooba","Maqlooba","prepared","uae",170,10,18,8,2,3,420,300,["مقلوبة"]],
  ["Madrooba Chicken","Madrooba Poulet","prepared","uae",160,12,14,6,1.5,2,440,250,["مدروبة دجاج"]],
  ["Qabab Gulf","Qabab","prepared","uae",260,20,6,18,0.5,1,500,120,["قباب خليجي"]],
  ["Mutarrah","Mutarrah","prepared","uae",140,6,18,5,2,2,400,250,["مطرح"]],
  ["Yumna","Yumna","desserts","uae",350,4,48,16,1,28,100,40,["يمنة"]],
  ["Gahwa","Gahwa","beverages","uae",2,0.1,0.5,0,0,0.2,3,30,["قهوة إماراتية"]],
  ["Majboos Lamb Dubai","Majboos Agneau Dubaï","prepared","uae",220,16,22,8,1,2,460,300,["مجبوس دبي"]],
  ["Danghees","Danghees","desserts","uae",360,5,50,16,1,28,120,60,["دنقيس"]],
  ["Khabeesa","Khabeesa","desserts","uae",340,4,52,14,1,26,100,60,["خبيصة"]],
  ["Shaaby","Shaaby","prepared","uae",200,12,16,8,1,2,440,250,["شعبي"]],
  // Dubai modern / fusion foods
  ["Dubai Chocolate Bar","Barre Chocolat Dubaï","confectionery","uae",520,6,56,30,2,42,80,50,["شوكولاتة دبي"],"Fix Dessert"],
  ["Kunafa Dubai Chocolate","Kunafa Chocolat Dubaï","pastries","uae",420,8,48,22,1,34,180,100,["كنافة شوكولاتة دبي"],"Fix Dessert"],
  ["Pistachio Kunafa","Kunafa Pistache","pastries","uae",400,8,44,22,1,32,160,100,["كنافة فستق"]],
  ["Kunafa Cream Dubai","Kunafa Crème Dubaï","pastries","uae",370,5,48,18,0.5,30,140,100,["كنافة كريمة دبي"]],
  // Breads popular in Dubai
  ["Iranian Barbari Bread","Pain Barbari Iranien","breads","iran",290,8,52,4,2,2,480,80,["خبز بربري إيراني"]],
  ["Iranian Sangak Bread","Pain Sangak Iranien","breads","iran",260,8,48,3,3,1.5,420,80,["خبز سنك إيراني"]],
  ["Lavash Bread","Pain Lavash","breads","iran",260,8,50,2,2.5,1,400,60,["خبز لافاش"]],
  ["Tandoori Naan UAE","Naan Tandoori","breads","uae",300,10,50,6,2,3,440,90,["نان تندوري"]],
  ["Markook Bread","Pain Markook","breads","uae",280,8,48,4,2,1,400,70,["خبز مرقوق"]],
  ["Shrak Bread","Pain Shrak","breads","uae",270,8,46,4,2,1,380,50,["خبز شراك"]],
  // Dubai cafés and desserts
  ["Kunafa Nabulsi","Kunafa Nabulsi","pastries","palestine",400,8,44,22,1,32,150,100,["كنافة نابلسية"]],
  ["Nabulsi Cheese Pastry","Pâtisserie Fromage Nabulsi","pastries","palestine",380,8,42,20,1,30,140,80,["معجنات نابلسية"]],
  ["Mutabbaq","Mutabbaq","prepared","saudi",280,10,28,14,1,3,480,120,["مطبق"]],
  ["Aseed","Aseed","prepared","yemen",180,4,30,4,1,6,200,200,["عصيد"]],
  ["Mandi Yemeni","Mandi Yéménite","prepared","yemen",190,14,20,6,0.5,1,400,300,["مندي يمني"]],
  ["Mandag Yemni","Mandag Yéménite","prepared","yemen",180,12,22,5,1,1,420,300,["مندق يمني"]],
  ["Saltah","Saltah","prepared","yemen",150,10,14,6,2,2,480,250,["سلتة"]],
  ["Fattah UAE","Fattah EAU","prepared","uae",180,10,18,8,2,2,400,250,["فتة إماراتية"]],
  ["Bathith","Bathith","desserts","uae",400,5,55,18,2,32,90,40,["بثيث إماراتي"]],
];

for (const f of uaeSpecialty) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

console.log(`UAE/Dubai specialty foods added (total intl now: ${intlCount})`);

// ═══════════════════════════════════════════════════════════════════
// MORE UK / COMMONWEALTH FOODS
// ═══════════════════════════════════════════════════════════════════
const ukExpanded: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Full English Breakfast","Petit Déjeuner Anglais Complet","prepared","uk",450,22,30,28,2,4,850,400,["فول إنجليش"]],
  ["Bangers and Mash","Saucisses et Purée","prepared","uk",380,16,30,20,2,3,680,300,["سوسيج ومش"]],
  ["Shepherd's Pie","Hachis Parmentier Mouton","prepared","uk",200,12,18,8,2,3,480,250,["باي الراعي"]],
  ["Cottage Pie","Hachis Parmentier Bœuf","prepared","uk",200,14,16,8,2,2,460,250,["باي الكوخ"]],
  ["Toad in the Hole","Toad in the Hole","prepared","uk",320,14,28,16,1,3,580,250,["تود إن ذا هول"]],
  ["Steak and Kidney Pie","Tourte Steak et Rognons","prepared","uk",280,16,22,12,2,3,520,200,["باي ستيك وكلاوي"]],
  ["Cornish Pasty","Pasty Cornouailles","prepared","uk",350,12,32,20,2,3,480,200,["باستي كورنيش"]],
  ["Scotch Egg","Œuf Écossais","prepared","uk",300,14,16,22,1,1,520,100,["سكوتش إيغ"]],
  ["Eton Mess","Eton Mess","desserts","uk",220,4,28,10,0.5,22,60,120,["إيتون ميس"]],
  ["Sticky Toffee Pudding","Pudding Toffee","desserts","uk",380,4,50,16,1,32,200,120,["بودينغ تافي لزج"]],
  ["Trifle","Trifle","desserts","uk",200,3,26,8,0.5,20,60,120,["ترايفل"]],
  ["Yorkshire Pudding","Pudding Yorkshire","breads","uk",220,7,26,9,1,2,380,60,["بودينغ يوركشاير"]],
  ["Black Pudding","Boudin Noir","meats","uk",280,14,8,20,0,0.5,680,50,["بودينغ أسود"]],
  ["Haggis","Haggis","meats","uk",260,16,18,14,2,1,480,100,["هاجس"]],
  ["Ploughman's Lunch","Déjeuner du Laboureur","prepared","uk",350,16,22,20,3,4,680,300,["بلاومانز لنش"]],
  ["Chicken Tikka Masala UK","Tikka Masala UK","prepared","uk",200,16,12,10,1,3,520,250,["تيكا ماسالا بريطانية"]],
  ["Jacket Potato","Pomme de Terre au Four","prepared","uk",160,4,30,2,2.5,2,200,200,["جاتكوت بوتاتو"]],
  ["Cottage Pie UK","Cottage Pie UK","prepared","uk",180,14,14,6,2,2,440,250,["كوتيدج باي"]],
  ["Welsh Rarebit","Welsh Rarebit","prepared","uk",320,14,24,18,1,3,520,100,["ويلش راربيت"]],
  ["Bangers and Mash UK","Saucisses Purée UK","prepared","uk",380,16,30,20,2,3,680,300,["بينجرز آند ماش"]],
];

for (const f of ukExpanded) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

console.log(`UK/Commonwealth expanded foods added (total intl now: ${intlCount})`);

// ═══════════════════════════════════════════════════════════════════
// MORE SOUTHEAST ASIAN / INDONESIA / PHILIPPINES
// ═══════════════════════════════════════════════════════════════════
const seaFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  ["Nasi Goreng","Nasi Goreng","prepared","indonesia",200,6,30,8,1.5,3,480,250,["ناسي غورينغ"]],
  ["Mie Goreng","Mie Goreng","prepared","indonesia",220,8,30,8,1,3,520,200,["مي غورينغ"]],
  ["Satay Ayam","Satay Poulet","prepared","indonesia",250,18,10,15,1,3,520,100,["ساتيه أيام"]],
  ["Gado-Gado","Gado-Gado","prepared","indonesia",150,8,12,8,3,4,380,200,["جادو غادو"]],
  ["Rendang","Rendang","prepared","indonesia",200,18,6,14,1,2,500,150,["رندانغ"]],
  ["Bakso","Bakso","prepared","indonesia",100,6,14,3,0.5,2,400,200,["باكسو"]],
  ["Lumpia","Lumpia","snacks","philippines",250,5,24,12,1,2,380,40,["لومبيا"]],
  ["Chicken Adobo","Poulet Adobo","prepared","philippines",180,16,6,10,0.5,2,480,200,["أدوبو دجاج"]],
  ["Pancit Canton","Pancit Canton","prepared","philippines",200,8,28,8,1.5,2,480,200,["بانسيت كانتون"]],
  ["Lechon","Lechon","prepared","philippines",320,24,0,24,0,0,400,150,["ليشون"]],
  ["Sinigang","Sinigang","prepared","philippines",80,6,8,3,2,2,400,250,["سينيغانغ"]],
  ["Halo-Halo","Halo-Halo","desserts","philippines",180,3,34,4,1,22,40,250,["هالو هالو"]],
  ["Lumpia Shanghai","Lumpia Shanghai","snacks","philippines",280,10,26,14,1,2,480,40,["لومبيا شانغهاي"]],
  ["Taho","Taho","desserts","philippines",100,3,18,2,0,14,20,200,["تاهو"]],
  ["Pad Kra Pao","Pad Kra Pao","prepared","thailand",200,16,14,8,1,3,480,200,["باد كرا باو"]],
  ["Khao Soi","Khao Soi","prepared","thailand",220,12,24,8,1,3,480,300,["خاو صوي"]],
  ["Som Tum Thai","Som Tum","prepared","thailand",90,2,12,4,2,5,400,100,["سوم تام"]],
];

for (const f of seaFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

console.log(`Southeast Asian foods added (total intl now: ${intlCount})`);

// ═══════════════════════════════════════════════════════════════════
// CARIBBEAN / WEST AFRICAN / ETHIOPIAN
// ═══════════════════════════════════════════════════════════════════
const africaCaribbeanFoods: [string,string,string,string,number,number,number,number,number?,number?,number?,number?,string[]?,string?][] = [
  // Ethiopian
  ["Injera","Injera","breads","ethiopia",160,4,34,1,2,0.5,360,100,["إنجيرا"]],
  ["Doro Wat","Doro Wat","prepared","ethiopia",180,14,10,10,2,3,480,200,["دورو وات"]],
  ["Misir Wot","Misir Wot","prepared","ethiopia",140,6,18,4,4,2,420,200,["ميسير ووت"]],
  ["Kitfo","Kitfo","prepared","ethiopia",250,18,4,18,0,0.5,480,120,["كيتفو"]],
  ["Shiro Wat","Shiro Wat","prepared","ethiopia",120,6,14,4,4,2,400,200,["شيرو وات"]],
  // West African
  ["Jollof Rice","Riz Jollof","prepared","nigeria",180,5,28,6,1.5,3,400,250,["جولوف رايس"]],
  ["Suya","Suya","prepared","nigeria",260,22,4,18,0.5,2,580,100,["سويا"]],
  ["Egusi Soup","Soupe Egusi","prepared","nigeria",160,8,10,12,3,2,480,250,["إيغوسي"]],
  ["Fufu","Fufu","grains","nigeria",80,1,18,0.5,0.5,0.5,10,100,["فوفو"]],
  ["Pounded Yam","Igname Pilé","grains","nigeria",100,1,22,0.5,0.5,0.5,10,100,["يام مقشور"]],
  ["Moambe Chicken","Poulet Moambe","prepared","congo",220,16,12,14,2,3,480,250,["موامبي دجاج"]],
  ["Thieboudienne","Thieboudienne","prepared","senegal",190,10,24,6,2,3,420,300,["تيبودين"]],
  ["Chakalaka","Chakalaka","condiments","south_africa",80,2,10,4,2,4,480,100,["تشاكالاكا"]],
  ["Biltong","Biltong","meats","south_africa",280,36,8,10,0,2,1200,30,["بيلتونغ"]],
  ["Bobotie","Bobotie","prepared","south_africa",200,14,14,10,1,4,480,200,["بابوتي"]],
  // Caribbean
  ["Jerk Chicken","Poulet Jerk","prepared","jamaica",220,22,8,10,1,3,520,150,["جيرك تشيكن"]],
  ["Ackee and Saltfish","Ackee et Poisson Salé","prepared","jamaica",150,12,8,6,2,1,480,200,["أكي وسالت فيش"]],
  ["Curry Goat","Curry Chèvre","prepared","jamaica",230,18,8,14,1,2,480,200,["كاري ماعز"]],
  ["Roti Caribbean","Roti Caraïbes","breads","trinidad",280,8,38,10,2,1,400,100,["روتي كاريبي"]],
  ["Doubles","Doubles","snacks","trinidad",260,8,28,14,2,3,480,80,["دابلز"]],
  ["Plantain Fried","Plantain Frit","prepared","caribbean",150,1,30,6,1.5,8,40,100,["بلنتين مقلي"]],
  ["Callaloo","Callaloo","prepared","caribbean",60,4,6,2,3,1,280,150,["كالالو"]],
  ["Pepper Pot","Pepper Pot","prepared","guyana",100,6,4,6,2,2,480,250,["بيبر بوت"]],
];

for (const f of africaCaribbeanFoods) {
  addRaw(f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8] as number, f[9] as number, f[10] as number, f[11] as number, f[12] as string[], f[13] as string);
  intlCount++;
}

console.log(`African/Caribbean foods added (total intl now: ${intlCount})`);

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

const outPath = join(dir, "global_foods_ver2.csv");
writeFileSync(outPath, lines.join("\n") + "\n", "utf-8");

console.log(`\n═════════════════════════════════════════════`);
console.log(`  Total unique items written: ${lines.length - 1}`);
console.log(`  Output: ${outPath}`);
console.log(`  CSV columns: ${HEADERS.length}`);
console.log(`═════════════════════════════════════════════`);
