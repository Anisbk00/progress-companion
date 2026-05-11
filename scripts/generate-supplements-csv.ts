/**
 * generate-supplements-csv.ts
 *
 * Generates supplements.csv with supplement data matching the
 * Supabase `supplements` table schema.
 *
 * Run:  bun run scripts/generate-supplements-csv.ts
 *
 * supplements table columns (excl. id, created_at, updated_at):
 *   name, brand, barcode, category, serving_size, serving_unit,
 *   calories_per_serving, protein_per_serving, carbs_per_serving, fat_per_serving,
 *   vitamin_a_mcg, vitamin_c_mg, vitamin_d_mcg, vitamin_e_mg, vitamin_k_mcg,
 *   thiamin_mg, riboflavin_mg, niacin_mg, b6_mg, folate_mcg, b12_mcg,
 *   biotin_mcg, pantothenic_acid_mg, calcium_mg, iron_mg, magnesium_mg,
 *   zinc_mg, selenium_mcg, potassium_mg, omega3_mg,
 *   source, verified, notes
 */

import { mkdirSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

// ─────────────────────────────────────────────────────────────────────
// CSV HEADERS  (32 writable columns – NO id, created_at, updated_at)
// ─────────────────────────────────────────────────────────────────────
const HEADERS = [
  "name", "brand", "barcode", "category",
  "serving_size", "serving_unit",
  "calories_per_serving", "protein_per_serving", "carbs_per_serving", "fat_per_serving",
  "vitamin_a_mcg", "vitamin_c_mg", "vitamin_d_mcg", "vitamin_e_mg", "vitamin_k_mcg",
  "thiamin_mg", "riboflavin_mg", "niacin_mg", "b6_mg", "folate_mcg", "b12_mcg",
  "biotin_mcg", "pantothenic_acid_mg",
  "calcium_mg", "iron_mg", "magnesium_mg", "zinc_mg", "selenium_mcg", "potassium_mg", "omega3_mg",
  "source", "verified", "notes",
];

// ─────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────
interface SupplementItem {
  name: string;
  brand: string;
  category: string;
  servingSize: number;
  servingUnit: string;
  cal: number;
  pro: number;
  carb: number;
  fat: number;
  vitA?: number; vitC?: number; vitD?: number; vitE?: number; vitK?: number;
  thiamin?: number; riboflavin?: number; niacin?: number; b6?: number;
  folate?: number; b12?: number; biotin?: number; pantothenicAcid?: number;
  calcium?: number; iron?: number; magnesium?: number; zinc?: number;
  selenium?: number; potassium?: number; omega3?: number;
  notes?: string;
}

// ─────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────
const r = (n: number | undefined, fallback = 0) => Math.round((n ?? fallback) * 10) / 10;

function esc(val: string): string {
  if (val.includes(",") || val.includes('"') || val.includes("\n")) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

function row(item: SupplementItem): string {
  return [
    esc(item.name),
    esc(item.brand),
    "", // barcode
    esc(item.category),
    item.servingSize,
    esc(item.servingUnit),
    r(item.cal), r(item.pro), r(item.carb), r(item.fat),
    r(item.vitA), r(item.vitC), r(item.vitD), r(item.vitE), r(item.vitK),
    r(item.thiamin), r(item.riboflavin), r(item.niacin), r(item.b6),
    r(item.folate), r(item.b12), r(item.biotin), r(item.pantothenicAcid),
    r(item.calcium), r(item.iron), r(item.magnesium), r(item.zinc),
    r(item.selenium), r(item.potassium), r(item.omega3),
    "manual", "false", esc(item.notes ?? ""),
  ].join(",");
}

// ─────────────────────────────────────────────────────────────────────
// SUPPLEMENT DATA
// ─────────────────────────────────────────────────────────────────────
const items: SupplementItem[] = [
  // ── PROTEIN POWDERS ───────────────────────────────────────────────
  {
    name: "Whey Protein Isolate", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 90, pro: 25, carb: 1, fat: 0.5,
    calcium: 50, potassium: 120, notes: "Pure isolate, minimal lactose"
  },
  {
    name: "Whey Protein Concentrate", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 120, pro: 24, carb: 3, fat: 1.5,
    calcium: 60, potassium: 130, notes: "Standard whey concentrate"
  },
  {
    name: "Whey Protein Chocolate", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 130, pro: 24, carb: 4, fat: 2,
    calcium: 55, potassium: 125, iron: 1.2, notes: "Chocolate flavored whey"
  },
  {
    name: "Whey Protein Vanilla", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 125, pro: 24, carb: 3.5, fat: 1.5,
    calcium: 55, potassium: 125, notes: "Vanilla flavored whey"
  },
  {
    name: "Whey Protein Strawberry", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 128, pro: 24, carb: 4, fat: 1.5,
    calcium: 55, potassium: 125, notes: "Strawberry flavored whey"
  },
  {
    name: "Whey Protein Banana", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 132, pro: 24, carb: 4.5, fat: 1.5,
    calcium: 55, potassium: 125, notes: "Banana flavored whey"
  },
  {
    name: "Whey Protein Cookies & Cream", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 135, pro: 24, carb: 5, fat: 2,
    calcium: 55, potassium: 125, notes: "Cookies and cream flavored whey"
  },
  {
    name: "Casein Protein", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 120, pro: 24, carb: 3, fat: 1,
    calcium: 600, potassium: 180, notes: "Slow-release micellar casein"
  },
  {
    name: "Casein Protein Chocolate", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 130, pro: 24, carb: 4, fat: 1.5,
    calcium: 600, potassium: 180, notes: "Chocolate casein"
  },
  {
    name: "Egg White Protein", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 100, pro: 24, carb: 2, fat: 0,
    potassium: 200, riboflavin: 0.8, notes: "Dairy-free protein"
  },
  {
    name: "Soy Protein Isolate", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 95, pro: 22, carb: 2, fat: 1,
    calcium: 60, iron: 3, potassium: 300, notes: "Plant-based soy isolate"
  },
  {
    name: "Pea Protein", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 100, pro: 21, carb: 2, fat: 2,
    iron: 5, potassium: 200, notes: "Plant-based pea protein"
  },
  {
    name: "Rice Protein", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 110, pro: 20, carb: 3, fat: 1.5,
    iron: 2, notes: "Plant-based rice protein"
  },
  {
    name: "Hemp Protein", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 120, pro: 15, carb: 6, fat: 5,
    omega3: 1200, iron: 3.5, magnesium: 120, zinc: 3, notes: "Hemp seed protein with omega-3"
  },
  {
    name: "Beef Protein Isolate", brand: "Generic", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 105, pro: 24, carb: 1.5, fat: 0.5,
    iron: 2.5, zinc: 3, b12: 1.5, notes: "Hydrolyzed beef protein"
  },
  {
    name: "Collagen Peptides", brand: "Generic", category: "protein powder",
    servingSize: 10, servingUnit: "g", cal: 35, pro: 9, carb: 0, fat: 0,
    notes: "Unflavored hydrolyzed collagen"
  },
  {
    name: "Collagen Peptides Flavored", brand: "Generic", category: "protein powder",
    servingSize: 10, servingUnit: "g", cal: 40, pro: 9, carb: 1, fat: 0,
    notes: "Flavored collagen peptides"
  },

  // ── MASS GAINERS ─────────────────────────────────────────────────
  {
    name: "Mass Gainer Chocolate", brand: "Generic", category: "mass gainer",
    servingSize: 150, servingUnit: "g", cal: 600, pro: 25, carb: 88, fat: 8,
    calcium: 200, iron: 4, potassium: 400, notes: "High-calorie mass builder"
  },
  {
    name: "Mass Gainer Vanilla", brand: "Generic", category: "mass gainer",
    servingSize: 150, servingUnit: "g", cal: 580, pro: 25, carb: 85, fat: 8,
    calcium: 200, iron: 4, potassium: 400, notes: "Vanilla mass gainer"
  },
  {
    name: "Lean Mass Gainer", brand: "Generic", category: "mass gainer",
    servingSize: 100, servingUnit: "g", cal: 380, pro: 30, carb: 42, fat: 6,
    calcium: 150, potassium: 300, notes: "Higher protein ratio mass gainer"
  },

  // ── AMINO ACIDS / BCAA / EAA ─────────────────────────────────────
  {
    name: "BCAA Powder 2:1:1", brand: "Generic", category: "amino acids",
    servingSize: 7, servingUnit: "g", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Leucine:Isoleucine:Valine 2:1:1"
  },
  {
    name: "BCAA with Calories", brand: "Generic", category: "amino acids",
    servingSize: 10, servingUnit: "g", cal: 40, pro: 8, carb: 5, fat: 0,
    notes: "BCAA with added carbs"
  },
  {
    name: "EAA Powder", brand: "Generic", category: "amino acids",
    servingSize: 10, servingUnit: "g", cal: 15, pro: 8, carb: 0.5, fat: 0,
    notes: "Essential amino acids blend"
  },
  {
    name: "Glutamine Powder", brand: "Generic", category: "amino acids",
    servingSize: 5, servingUnit: "g", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "L-Glutamine for recovery"
  },
  {
    name: "Citrulline Malate", brand: "Generic", category: "amino acids",
    servingSize: 6, servingUnit: "g", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "2:1 Citrulline Malate for pumps"
  },
  {
    name: "Beta-Alanine", brand: "Generic", category: "amino acids",
    servingSize: 3.2, servingUnit: "g", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Beta-alanine for endurance"
  },
  {
    name: "Arginine AKG", brand: "Generic", category: "amino acids",
    servingSize: 3, servingUnit: "g", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Arginine alpha-ketoglutarate"
  },
  {
    name: "L-Carnitine", brand: "Generic", category: "amino acids",
    servingSize: 2, servingUnit: "g", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "L-Carnitine Tartrate for fat metabolism"
  },

  // ── CREATINE ─────────────────────────────────────────────────────
  {
    name: "Creatine Monohydrate", brand: "Generic", category: "creatine",
    servingSize: 5, servingUnit: "g", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Micronized creatine monohydrate"
  },
  {
    name: "Creatine HCL", brand: "Generic", category: "creatine",
    servingSize: 2, servingUnit: "g", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Creatine hydrochloride, more concentrated"
  },
  {
    name: "Creatine Blend", brand: "Generic", category: "creatine",
    servingSize: 5, servingUnit: "g", cal: 5, pro: 0.5, carb: 0.5, fat: 0,
    notes: "Creatine monohydrate + HCL blend"
  },

  // ── PRE-WORKOUT ──────────────────────────────────────────────────
  {
    name: "Pre-Workout Supplement", brand: "Generic", category: "pre-workout",
    servingSize: 10, servingUnit: "g", cal: 10, pro: 0, carb: 2, fat: 0,
    vitamin_b12: 12, niacin: 30, b6: 2, notes: "Caffeine + beta-alanine pre-workout"
  },
  {
    name: "Caffeine Pills 200mg", brand: "Generic", category: "pre-workout",
    servingSize: 1, servingUnit: "pill", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "200mg caffeine anhydrous per pill"
  },
  {
    name: "Caffeine Pills 100mg", brand: "Generic", category: "pre-workout",
    servingSize: 1, servingUnit: "pill", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "100mg caffeine per pill"
  },
  {
    name: "Nitric Oxide Booster", brand: "Generic", category: "pre-workout",
    servingSize: 8, servingUnit: "g", cal: 5, pro: 0, carb: 1, fat: 0,
    notes: "Citrulline + arginine NO booster"
  },

  // ── MULTIVITAMINS ────────────────────────────────────────────────
  {
    name: "Daily Multivitamin", brand: "Generic", category: "multivitamin",
    servingSize: 1, servingUnit: "tablet", cal: 2, pro: 0, carb: 0.5, fat: 0,
    vitA: 800, vitC: 60, vitD: 10, vitE: 10, vitK: 60,
    thiamin: 1.2, riboflavin: 1.4, niacin: 16, b6: 1.5,
    folate: 200, b12: 2.5, biotin: 30, pantothenicAcid: 5,
    calcium: 200, iron: 8, magnesium: 80, zinc: 10, selenium: 25,
    potassium: 30, notes: "Complete daily multivitamin"
  },
  {
    name: "Men's Multivitamin", brand: "Generic", category: "multivitamin",
    servingSize: 1, servingUnit: "tablet", cal: 2, pro: 0, carb: 0.5, fat: 0,
    vitA: 900, vitC: 90, vitD: 15, vitE: 15, vitK: 80,
    thiamin: 1.5, riboflavin: 1.7, niacin: 20, b6: 2,
    folate: 400, b12: 6, biotin: 30, pantothenicAcid: 10,
    calcium: 200, iron: 0, magnesium: 100, zinc: 15, selenium: 55,
    potassium: 40, notes: "Men's daily multivitamin (no iron)"
  },
  {
    name: "Women's Multivitamin", brand: "Generic", category: "multivitamin",
    servingSize: 1, servingUnit: "tablet", cal: 2, pro: 0, carb: 0.5, fat: 0,
    vitA: 700, vitC: 60, vitD: 15, vitE: 10, vitK: 60,
    thiamin: 1.2, riboflavin: 1.4, niacin: 14, b6: 1.5,
    folate: 400, b12: 2.4, biotin: 30, pantothenicAcid: 5,
    calcium: 300, iron: 18, magnesium: 100, zinc: 10, selenium: 30,
    potassium: 40, notes: "Women's daily multivitamin (with iron)"
  },
  {
    name: "Prenatal Multivitamin", brand: "Generic", category: "multivitamin",
    servingSize: 1, servingUnit: "tablet", cal: 5, pro: 0, carb: 1, fat: 0,
    vitA: 800, vitC: 85, vitD: 15, vitE: 12, vitK: 70,
    thiamin: 1.4, riboflavin: 1.4, niacin: 18, b6: 1.9,
    folate: 600, b12: 2.6, biotin: 30, pantothenicAcid: 10,
    calcium: 250, iron: 27, magnesium: 100, zinc: 15, selenium: 30,
    potassium: 40, notes: "Prenatal vitamins (high folate & iron)"
  },
  {
    name: "Senior Multivitamin 50+", brand: "Generic", category: "multivitamin",
    servingSize: 1, servingUnit: "tablet", cal: 2, pro: 0, carb: 0.5, fat: 0,
    vitA: 600, vitC: 90, vitD: 20, vitE: 15, vitK: 60,
    thiamin: 1.5, riboflavin: 1.7, niacin: 20, b6: 2,
    folate: 400, b12: 12, biotin: 30, pantothenicAcid: 10,
    calcium: 300, iron: 0, magnesium: 120, zinc: 12, selenium: 40,
    potassium: 50, notes: "50+ multivitamin (high B12, no iron)"
  },
  {
    name: "Kids Multivitamin Gummy", brand: "Generic", category: "multivitamin",
    servingSize: 2, servingUnit: "gummies", cal: 8, pro: 0, carb: 2, fat: 0,
    vitA: 200, vitC: 30, vitD: 5, vitE: 4,
    thiamin: 0.4, riboflavin: 0.5, niacin: 6, b6: 0.5,
    folate: 100, b12: 1, biotin: 6, pantothenicAcid: 2,
    calcium: 50, iron: 0, magnesium: 20, zinc: 2.5,
    notes: "Children's gummy multivitamin ages 4+"
  },

  // ── INDIVIDUAL VITAMINS ─────────────────────────────────────────
  {
    name: "Vitamin D3 1000 IU", brand: "Generic", category: "vitamin",
    servingSize: 1, servingUnit: "softgel", cal: 1, pro: 0, carb: 0, fat: 0.1,
    vitD: 25, notes: "Vitamin D3 (cholecalciferol) 1000 IU"
  },
  {
    name: "Vitamin D3 2000 IU", brand: "Generic", category: "vitamin",
    servingSize: 1, servingUnit: "softgel", cal: 1, pro: 0, carb: 0, fat: 0.1,
    vitD: 50, notes: "Vitamin D3 2000 IU"
  },
  {
    name: "Vitamin D3 5000 IU", brand: "Generic", category: "vitamin",
    servingSize: 1, servingUnit: "softgel", cal: 1, pro: 0, carb: 0, fat: 0.1,
    vitD: 125, notes: "Vitamin D3 5000 IU (high dose)"
  },
  {
    name: "Vitamin C 500mg", brand: "Generic", category: "vitamin",
    servingSize: 1, servingUnit: "tablet", cal: 0, pro: 0, carb: 0, fat: 0,
    vitC: 500, notes: "Ascorbic acid 500mg"
  },
  {
    name: "Vitamin C 1000mg", brand: "Generic", category: "vitamin",
    servingSize: 1, servingUnit: "tablet", cal: 0, pro: 0, carb: 0, fat: 0,
    vitC: 1000, notes: "Ascorbic acid 1000mg"
  },
  {
    name: "Vitamin B12 1000mcg", brand: "Generic", category: "vitamin",
    servingSize: 1, servingUnit: "tablet", cal: 0, pro: 0, carb: 0, fat: 0,
    b12: 1000, notes: "Methylcobalamin B12 sublingual"
  },
  {
    name: "B-Complex 50", brand: "Generic", category: "vitamin",
    servingSize: 1, servingUnit: "tablet", cal: 1, pro: 0, carb: 0, fat: 0,
    thiamin: 50, riboflavin: 50, niacin: 50, b6: 50,
    b12: 50, biotin: 50, pantothenicAcid: 50, folate: 400,
    notes: "High-potency B-complex"
  },
  {
    name: "Vitamin E 400 IU", brand: "Generic", category: "vitamin",
    servingSize: 1, servingUnit: "softgel", cal: 3, pro: 0, carb: 0, fat: 0.5,
    vitE: 270, notes: "d-Alpha tocopherol 400 IU"
  },
  {
    name: "Vitamin K2 MK-7", brand: "Generic", category: "vitamin",
    servingSize: 1, servingUnit: "capsule", cal: 0, pro: 0, carb: 0, fat: 0,
    vitK: 90, notes: "Menaquinone-7 100mcg"
  },
  {
    name: "Biotin 5000mcg", brand: "Generic", category: "vitamin",
    servingSize: 1, servingUnit: "capsule", cal: 0, pro: 0, carb: 0, fat: 0,
    biotin: 5000, notes: "High-dose biotin for hair/nails"
  },
  {
    name: "Folic Acid 400mcg", brand: "Generic", category: "vitamin",
    servingSize: 1, servingUnit: "tablet", cal: 0, pro: 0, carb: 0, fat: 0,
    folate: 400, notes: "Folic acid supplement"
  },
  {
    name: "Vitamin A 10000 IU", brand: "Generic", category: "vitamin",
    servingSize: 1, servingUnit: "softgel", cal: 3, pro: 0, carb: 0, fat: 0.5,
    vitA: 3000, notes: "Beta-carotene & retinyl palmitate"
  },

  // ── MINERALS ─────────────────────────────────────────────────────
  {
    name: "Calcium 500mg", brand: "Generic", category: "mineral",
    servingSize: 1, servingUnit: "tablet", cal: 0, pro: 0, carb: 0, fat: 0,
    calcium: 500, vitD: 5, notes: "Calcium carbonate with D3"
  },
  {
    name: "Calcium 600mg + D3", brand: "Generic", category: "mineral",
    servingSize: 2, servingUnit: "tablets", cal: 0, pro: 0, carb: 0, fat: 0,
    calcium: 600, vitD: 10, notes: "Calcium citrate + D3"
  },
  {
    name: "Magnesium 200mg", brand: "Generic", category: "mineral",
    servingSize: 1, servingUnit: "tablet", cal: 0, pro: 0, carb: 0, fat: 0,
    magnesium: 200, notes: "Magnesium oxide"
  },
  {
    name: "Magnesium Glycinate 400mg", brand: "Generic", category: "mineral",
    servingSize: 2, servingUnit: "capsules", cal: 0, pro: 0, carb: 0, fat: 0,
    magnesium: 400, notes: "Highly bioavailable magnesium glycinate"
  },
  {
    name: "Zinc 50mg", brand: "Generic", category: "mineral",
    servingSize: 1, servingUnit: "tablet", cal: 0, pro: 0, carb: 0, fat: 0,
    zinc: 50, notes: "Zinc picolinate"
  },
  {
    name: "Iron 65mg", brand: "Generic", category: "mineral",
    servingSize: 1, servingUnit: "tablet", cal: 0, pro: 0, carb: 0, fat: 0,
    iron: 65, vitC: 60, notes: "Ferrous sulfate with vitamin C"
  },
  {
    name: "Selenium 100mcg", brand: "Generic", category: "mineral",
    servingSize: 1, servingUnit: "tablet", cal: 0, pro: 0, carb: 0, fat: 0,
    selenium: 100, notes: "Selenium yeast"
  },
  {
    name: "Potassium 99mg", brand: "Generic", category: "mineral",
    servingSize: 1, servingUnit: "tablet", cal: 0, pro: 0, carb: 0, fat: 0,
    potassium: 99, notes: "Potassium gluconate"
  },
  {
    name: "Iodine 150mcg", brand: "Generic", category: "mineral",
    servingSize: 1, servingUnit: "tablet", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Kelp-based iodine"
  },
  {
    name: "Chromium Picolinate 200mcg", brand: "Generic", category: "mineral",
    servingSize: 1, servingUnit: "capsule", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Chromium picolinate for blood sugar support"
  },
  {
    name: "ZMA (Zinc Magnesium Aspartate)", brand: "Generic", category: "mineral",
    servingSize: 3, servingUnit: "capsules", cal: 0, pro: 0, carb: 0, fat: 0,
    zinc: 30, magnesium: 450, b6: 10.5, notes: "ZMA for sleep and recovery"
  },

  // ── OMEGA-3 / FISH OIL ──────────────────────────────────────────
  {
    name: "Fish Oil 1000mg", brand: "Generic", category: "omega-3",
    servingSize: 3, servingUnit: "softgels", cal: 9, pro: 0, carb: 0, fat: 1,
    omega3: 900, vitA: 15, vitD: 2, notes: "EPA 360mg + DHA 240mg per serving"
  },
  {
    name: "Omega-3 Fish Oil 1200mg", brand: "Generic", category: "omega-3",
    servingSize: 2, servingUnit: "softgels", cal: 12, pro: 0, carb: 0, fat: 1.5,
    omega3: 1200, notes: "High-concentration EPA/DHA fish oil"
  },
  {
    name: "Fish Oil Enteric Coated", brand: "Generic", category: "omega-3",
    servingSize: 2, servingUnit: "softgels", cal: 10, pro: 0, carb: 0, fat: 1.2,
    omega3: 1000, notes: "Enteric coated, no fishy aftertaste"
  },
  {
    name: "Krill Oil 500mg", brand: "Generic", category: "omega-3",
    servingSize: 2, servingUnit: "softgels", cal: 6, pro: 0.5, carb: 0.2, fat: 0.5,
    omega3: 300, notes: "Krill oil with phospholipids + astaxanthin"
  },
  {
    name: "Flaxseed Oil 1000mg", brand: "Generic", category: "omega-3",
    servingSize: 3, servingUnit: "softgels", cal: 15, pro: 0, carb: 1, fat: 1.5,
    omega3: 1500, notes: "Plant-based ALA omega-3"
  },
  {
    name: "Algae Oil (Vegan Omega-3)", brand: "Generic", category: "omega-3",
    servingSize: 2, servingUnit: "softgels", cal: 10, pro: 0, carb: 0.5, fat: 1,
    omega3: 600, notes: "Vegan DHA from algae"
  },

  // ── JOINT / BONE HEALTH ──────────────────────────────────────────
  {
    name: "Glucosamine Chondroitin", brand: "Generic", category: "joint health",
    servingSize: 3, servingUnit: "capsules", cal: 2, pro: 0, carb: 0.5, fat: 0,
    notes: "Glucosamine 1500mg + Chondroitin 1200mg"
  },
  {
    name: "MSM 1000mg", brand: "Generic", category: "joint health",
    servingSize: 2, servingUnit: "capsules", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Methylsulfonylmethane for joint flexibility"
  },
  {
    name: "Collagen Type 2", brand: "Generic", category: "joint health",
    servingSize: 2, servingUnit: "capsules", cal: 5, pro: 1, carb: 0, fat: 0,
    notes: "Undenatured type II collagen"
  },
  {
    name: "Boswellia Extract 500mg", brand: "Generic", category: "joint health",
    servingSize: 1, servingUnit: "capsule", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Boswellia serrata for joint comfort"
  },

  // ── SLEEP / STRESS ──────────────────────────────────────────────
  {
    name: "Melatonin 3mg", brand: "Generic", category: "sleep aid",
    servingSize: 1, servingUnit: "tablet", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Melatonin 3mg for sleep support"
  },
  {
    name: "Melatonin 5mg", brand: "Generic", category: "sleep aid",
    servingSize: 1, servingUnit: "tablet", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Melatonin 5mg fast-dissolve"
  },
  {
    name: "Magnesium + L-Theanine", brand: "Generic", category: "sleep aid",
    servingSize: 2, servingUnit: "capsules", cal: 0, pro: 0, carb: 0, fat: 0,
    magnesium: 200, notes: "Calming magnesium with theanine"
  },
  {
    name: "Ashwagandha 600mg", brand: "Generic", category: "adaptogen",
    servingSize: 2, servingUnit: "capsules", cal: 0, pro: 0, carb: 0.5, fat: 0,
    notes: "KSM-66 ashwagandha root extract"
  },
  {
    name: "Rhodiola Rosea 400mg", brand: "Generic", category: "adaptogen",
    servingSize: 1, servingUnit: "capsule", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Standardized 3% rosavins for stress"
  },

  // ── DIGESTIVE ───────────────────────────────────────────────────
  {
    name: "Probiotic 10 Billion CFU", brand: "Generic", category: "probiotic",
    servingSize: 1, servingUnit: "capsule", cal: 2, pro: 0, carb: 0.5, fat: 0,
    notes: "10 billion CFU multi-strain probiotic"
  },
  {
    name: "Probiotic 50 Billion CFU", brand: "Generic", category: "probiotic",
    servingSize: 1, servingUnit: "capsule", cal: 2, pro: 0, carb: 0.5, fat: 0,
    notes: "50 billion CFU high-potency probiotic"
  },
  {
    name: "Digestive Enzymes", brand: "Generic", category: "digestive",
    servingSize: 1, servingUnit: "capsule", cal: 5, pro: 0, carb: 1, fat: 0,
    notes: "Multi-enzyme blend (amylase, protease, lipase)"
  },
  {
    name: "Psyllium Husk 5g", brand: "Generic", category: "fiber",
    servingSize: 1, servingUnit: "scoop", cal: 15, pro: 0, carb: 4, fat: 0,
    notes: "Soluble fiber for digestive health"
  },
  {
    name: "Apple Cider Vinegar 500mg", brand: "Generic", category: "digestive",
    servingSize: 2, servingUnit: "capsules", cal: 0, pro: 0, carb: 0.5, fat: 0,
    notes: "Unfiltered ACV with the mother"
  },

  // ── PERFORMANCE / SPECIALTY ─────────────────────────────────────
  {
    name: "Tongkat Ali 400mg", brand: "Generic", category: "testosterone booster",
    servingSize: 1, servingUnit: "capsule", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Eurycoma longifolia 200:1 extract"
  },
  {
    name: "Tribulus Terrestris 500mg", brand: "Generic", category: "testosterone booster",
    servingSize: 1, servingUnit: "capsule", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "90% saponins tribulus extract"
  },
  {
    name: "Green Tea Extract 500mg", brand: "Generic", category: "fat burner",
    servingSize: 1, servingUnit: "capsule", cal: 0, pro: 0, carb: 0, fat: 0,
    vitC: 5, notes: "50% EGCG green tea catechins"
  },
  {
    name: "CLA 1000mg", brand: "Generic", category: "fat burner",
    servingSize: 2, servingUnit: "softgels", cal: 10, pro: 0, carb: 0, fat: 1,
    notes: "Conjugated linoleic acid from safflower"
  },
  {
    name: "L-Tyrosine 500mg", brand: "Generic", category: "nootropic",
    servingSize: 1, servingUnit: "capsule", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "L-Tyrosine for focus and dopamine support"
  },
  {
    name: "Alpha GPC 300mg", brand: "Generic", category: "nootropic",
    servingSize: 2, servingUnit: "capsules", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Alpha-glycerophosphocholine for cognitive support"
  },

  // ── POPULAR BRANDS (UAE/Tunisia available) ───────────────────────
  {
    name: "Optimum Nutrition Gold Standard Whey", brand: "Optimum Nutrition", category: "protein powder",
    servingSize: 30.4, servingUnit: "g", cal: 120, pro: 24, carb: 3, fat: 1.5,
    calcium: 80, iron: 1, potassium: 140, notes: "Double Rich Chocolate"
  },
  {
    name: "MyProtein Impact Whey Isolate", brand: "MyProtein", category: "protein powder",
    servingSize: 25, servingUnit: "g", cal: 92, pro: 22, carb: 1, fat: 0.5,
    calcium: 50, potassium: 80, notes: "Unflavored whey isolate"
  },
  {
    name: "Dymatize ISO100", brand: "Dymatize", category: "protein powder",
    servingSize: 30, servingUnit: "g", cal: 110, pro: 25, carb: 2, fat: 0.5,
    calcium: 60, potassium: 120, notes: "Hydrolyzed 100% whey isolate"
  },
  {
    name: "BSN Syntha-6", brand: "BSN", category: "protein powder",
    servingSize: 36, servingUnit: "g", cal: 200, pro: 22, carb: 15, fat: 6,
    calcium: 100, potassium: 180, notes: "Protein blend matrix"
  },
  {
    name: "MuscleTech NitroTech", brand: "MuscleTech", category: "protein powder",
    servingSize: 36, servingUnit: "g", cal: 130, pro: 30, carb: 4, fat: 1.5,
    calcium: 80, iron: 2.7, potassium: 130, notes: "Whey protein isolate + peptides"
  },
  {
    name: "C4 Original Pre-Workout", brand: "Cellucor", category: "pre-workout",
    servingSize: 6, servingUnit: "g", cal: 5, pro: 0, carb: 1, fat: 0,
    vitC: 250, niacin: 30, b12: 6, b6: 2, notes: "Explosive energy pre-workout"
  },
  {
    name: "GNC Mega Men Sport", brand: "GNC", category: "multivitamin",
    servingSize: 2, servingUnit: "tablets", cal: 4, pro: 0, carb: 1, fat: 0,
    vitA: 1800, vitC: 180, vitD: 25, vitE: 30,
    thiamin: 3, riboflavin: 3.4, niacin: 40, b6: 4,
    folate: 400, b12: 12, biotin: 30, pantothenicAcid: 10,
    calcium: 400, iron: 0, magnesium: 200, zinc: 15, selenium: 50,
    potassium: 60, notes: "Sport multivitamin for active men"
  },
  {
    name: "Nature Made Vitamin D3", brand: "Nature Made", category: "vitamin",
    servingSize: 1, servingUnit: "softgel", cal: 0, pro: 0, carb: 0, fat: 0,
    vitD: 25, notes: "Vitamin D3 1000 IU, 365 softgels"
  },
  {
    name: "NOW Foods Omega-3", brand: "NOW Foods", category: "omega-3",
    servingSize: 3, servingUnit: "softgels", cal: 10, pro: 0, carb: 0, fat: 1,
    omega3: 1000, vitE: 6, notes: "Molecularly distilled fish oil"
  },
  {
    name: "Garden of Life Vitamin Code", brand: "Garden of Life", category: "multivitamin",
    servingSize: 4, servingUnit: "capsules", cal: 6, pro: 0.5, carb: 1, fat: 0.1,
    vitA: 1200, vitC: 120, vitD: 12, vitE: 15,
    thiamin: 2, riboflavin: 2, niacin: 20, b6: 2,
    folate: 400, b12: 4, biotin: 30, pantothenicAcid: 10,
    calcium: 200, iron: 4, magnesium: 200, zinc: 10, selenium: 40,
    potassium: 80, notes: "Raw whole food multivitamin"
  },
  {
    name: "Optimum Nutrition Creatine Powder", brand: "Optimum Nutrition", category: "creatine",
    servingSize: 5, servingUnit: "g", cal: 0, pro: 0, carb: 0, fat: 0,
    notes: "Micronized creatine monohydrate, 60 servings"
  },
  {
    name: "BSN NO-Xplode", brand: "BSN", category: "pre-workout",
    servingSize: 11, servingUnit: "g", cal: 10, pro: 0, carb: 2, fat: 0,
    niacin: 25, b12: 6, b6: 2, notes: "Pre-workout igniter"
  },
];

// ─────────────────────────────────────────────────────────────────────
// GENERATE CSV
// ─────────────────────────────────────────────────────────────────────
const dir = join(dirname(fileURLToPath(import.meta.url)), "output");
if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

const lines: string[] = [HEADERS.join(",")];
for (const item of items) {
  lines.push(row(item));
}

const outPath = join(dir, "supplements.csv");
writeFileSync(outPath, lines.join("\n") + "\n", "utf-8");

console.log(`\n═══════════════════════════════════════════════════════`);
console.log(`  Total supplements written: ${lines.length - 1}`);
console.log(`  Output: ${outPath}`);
console.log(`  CSV columns: ${HEADERS.length}`);
console.log(`═══════════════════════════════════════════════════════`);
