/**
 * generate-supplements-csv-v2.ts
 *
 * MASSIVE supplements database — 300+ products across all major categories.
 * All values are PER SERVING (not per-100g).
 *
 * Run:  bun run scripts/generate-supplements-csv-v2.ts
 */

import { mkdirSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

// ─────────────────────────────────────────────────────────────────────
// CSV HEADERS  (32 writable columns)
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
interface S {
  name: string; brand: string; category: string;
  ss: number; su: string;
  cal: number; pro: number; carb: number; fat: number;
  a?: number; c?: number; d?: number; e?: number; vk?: number;
  b1?: number; b2?: number; b3?: number; b6?: number;
  fol?: number; b12?: number; bio?: number; pa?: number;
  ca?: number; fe?: number; mg?: number; zn?: number;
  se?: number; pk?: number; om3?: number;
  notes?: string;
}

// ─────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────
const r = (n: number | undefined, fb = 0) => Math.round((n ?? fb) * 10) / 10;
function esc(v: string): string {
  if (v.includes(",") || v.includes('"') || v.includes("\n"))
    return `"${v.replace(/"/g, '""')}"`;
  return v;
}
function row(i: S): string {
  return [
    esc(i.name), esc(i.brand), "", esc(i.category),
    i.ss, esc(i.su),
    r(i.cal), r(i.pro), r(i.carb), r(i.fat),
    r(i.a), r(i.c), r(i.d), r(i.e), r(i.vk),
    r(i.b1), r(i.b2), r(i.b3), r(i.b6),
    r(i.fol), r(i.b12), r(i.bio), r(i.pa),
    r(i.ca), r(i.fe), r(i.mg), r(i.zn),
    r(i.se), r(i.pk), r(i.om3),
    "manual", "false", esc(i.notes ?? ""),
  ].join(",");
}

// Shorthand
function s(name: string, brand: string, cat: string, ss: number, su: string,
  cal: number, pro: number, carb: number, fat: number,
  notes = "", opts: Partial<Omit<S, "name"|"brand"|"category"|"ss"|"su"|"cal"|"pro"|"carb"|"fat"|"notes">> = {}
): S {
  return { name, brand, category: cat, ss, su, cal, pro, carb, fat, notes, ...opts };
}

// ─────────────────────────────────────────────────────────────────────
// SUPPLEMENT DATA
// ─────────────────────────────────────────────────────────────────────
const items: S[] = [

// ═══════════════════════════════════════════════════════════════════
// 1. PROTEIN POWDERS — WHEY (25 items)
// ═══════════════════════════════════════════════════════════════════
s("Whey Protein Isolate","Generic","protein powder",30,"g",90,25,1,0.5,"Pure isolate, minimal lactose",{ca:50,pk:120}),
s("Whey Protein Concentrate","Generic","protein powder",30,"g",120,24,3,1.5,"Standard whey concentrate",{ca:60,pk:130}),
s("Whey Protein Chocolate","Generic","protein powder",30,"g",130,24,4,2,"Chocolate flavored whey",{ca:55,pk:125,fe:1.2}),
s("Whey Protein Vanilla","Generic","protein powder",30,"g",125,24,3.5,1.5,"Vanilla flavored whey",{ca:55,pk:125}),
s("Whey Protein Strawberry","Generic","protein powder",30,"g",128,24,4,1.5,"Strawberry flavored whey",{ca:55,pk:125}),
s("Whey Protein Banana","Generic","protein powder",30,"g",132,24,4.5,1.5,"Banana flavored whey",{ca:55,pk:125}),
s("Whey Protein Cookies & Cream","Generic","protein powder",30,"g",135,24,5,2,"Cookies and cream whey",{ca:55,pk:125}),
s("Whey Protein Hydrolyzed","Generic","protein powder",30,"g",100,26,1,0.5,"Hydrolyzed whey for fast absorption",{ca:50,pk:100}),
s("Whey Protein Unflavored","Generic","protein powder",30,"g",110,24,2,1,"No artificial sweeteners",{ca:55,pk:120}),
s("Gold Standard Whey Double Chocolate","Optimum Nutrition","protein powder",30.4,"g",120,24,3,1.5,"Double Rich Chocolate",{ca:80,fe:1,pk:140}),
s("Gold Standard Whey Vanilla Ice Cream","Optimum Nutrition","protein powder",30.4,"g",120,24,3,1.5,"Vanilla Ice Cream",{ca:80,fe:1,pk:140}),
s("Gold Standard Whey Extreme Milk Chocolate","Optimum Nutrition","protein powder",30.4,"g",120,24,3,1.5,"Extreme Milk Chocolate",{ca:80,fe:1,pk:140}),
s("Impact Whey Isolate Unflavored","MyProtein","protein powder",25,"g",92,22,1,0.5,"Unflavored whey isolate",{ca:50,pk:80}),
s("Impact Whey Isolate Chocolate","MyProtein","protein powder",25,"g",98,22,1.5,0.5,"Chocolate flavor",{ca:50,pk:80}),
s("Impact Whey Protein Chocolate","MyProtein","protein powder",25,"g",103,21,3,1.5,"Chocolate whey concentrate",{ca:60,pk:110}),
s("ISO100 Hydrolyzed Chocolate","Dymatize","protein powder",30,"g",110,25,2,0.5,"Hydrolyzed 100% whey isolate",{ca:60,pk:120}),
s("ISO100 Hydrolyzed Vanilla","Dymatize","protein powder",30,"g",110,25,2,0.5,"Vanilla isolate",{ca:60,pk:120}),
s("Syntha-6 Chocolate","BSN","protein powder",36,"g",200,22,15,6,"Protein blend matrix",{ca:100,pk:180}),
s("Syntha-6 Vanilla","BSN","protein powder",36,"g",200,22,15,6,"Vanilla protein blend",{ca:100,pk:180}),
s("Syntha-6 Strawberry","BSN","protein powder",36,"g",200,22,15,6,"Strawberry protein blend",{ca:100,pk:180}),
s("NitroTech Whey Gold Chocolate","MuscleTech","protein powder",36,"g",130,30,4,1.5,"Whey isolate + peptides",{ca:80,fe:2.7,pk:130}),
s("NitroTech Whey Gold Vanilla","MuscleTech","protein powder",36,"g",130,30,4,1.5,"Vanilla whey isolate",{ca:80,fe:2.7,pk:130}),
s("Ghost Whey Chips Ahoy","Ghost","protein powder",34,"g",130,25,5,2,"Chips Ahoy flavor",{ca:70,pk:130}),
s("Ghost Whey Cocoa Cereal","Ghost","protein powder",34,"g",130,25,5,2,"Cocoa Cereal flavor",{ca:70,pk:130}),
s("Ryse Loaded Whey Chocolate","Ryse","protein powder",28,"g",120,24,3,1.5,"Chocolate loaded whey",{ca:60,pk:110}),
s("Rule One Proteins Whey Blend","Rule1","protein powder",30,"g",130,24,4,1.5,"Whey protein blend",{ca:80,pk:120}),

// ═══════════════════════════════════════════════════════════════════
// 2. PROTEIN POWDERS — CASEIN (5 items)
// ═══════════════════════════════════════════════════════════════════
s("Casein Protein","Generic","protein powder",30,"g",120,24,3,1,"Slow-release micellar casein",{ca:600,pk:180}),
s("Casein Protein Chocolate","Generic","protein powder",30,"g",130,24,4,1.5,"Chocolate casein",{ca:600,pk:180}),
s("Gold Standard 100% Casein Chocolate","Optimum Nutrition","protein powder",34,"g",120,24,3,1,"Micellar casein",{ca:500,pk:160}),
s("Dymatize Elite Casein Chocolate","Dymatize","protein powder",33,"g",120,24,3,1,"100% casein protein",{ca:500,pk:150}),
s("MyProtein Micellar Casein Unflavored","MyProtein","protein powder",30,"g",110,23,2,1,"Slow-digesting casein",{ca:600,pk:180}),

// ═══════════════════════════════════════════════════════════════════
// 3. PROTEIN POWDERS — PLANT-BASED (10 items)
// ═══════════════════════════════════════════════════════════════════
s("Soy Protein Isolate","Generic","protein powder",30,"g",95,22,2,1,"Plant-based soy isolate",{ca:60,fe:3,pk:300}),
s("Pea Protein","Generic","protein powder",30,"g",100,21,2,2,"Plant-based pea protein",{fe:5,pk:200}),
s("Rice Protein","Generic","protein powder",30,"g",110,20,3,1.5,"Plant-based rice protein",{fe:2}),
s("Hemp Protein","Generic","protein powder",30,"g",120,15,6,5,"Hemp seed protein with omega-3",{om3:1200,fe:3.5,mg:120,zn:3}),
s("Mixed Plant Protein Chocolate","Generic","protein powder",30,"g",120,22,4,2,"Pea + rice + hemp blend",{ca:80,fe:4,pk:180}),
s("Vega One All-in-One Vanilla","Vega","protein powder",33,"g",120,20,8,3,"Plant-based all-in-one shake",{ca:200,fe:4,mg:60,pk:200,zn:4,om3:500}),
s("Vega Sport Protein Chocolate","Vega","protein powder",30,"g",130,25,4,1.5,"Sport performance plant protein",{ca:50,fe:3,pk:150}),
s("Garden of Life Raw Organic Protein Vanilla","Garden of Life","protein powder",22,"g",100,22,3,1,"Raw sprouted protein",{ca:40,fe:2,pk:100}),
s("Orgain Organic Protein Chocolate","Orgain","protein powder",36,"g",150,21,15,5,"Organic plant protein + greens",{ca:150,fe:3,mg:60,pk:200}),
s("Sunwarrior Warrior Blend Vanilla","Sunwarrior","protein powder",25,"g",100,19,4,2,"Pea + hemp + goji protein",{ca:40,fe:3,pk:100,om3:300}),

// ═══════════════════════════════════════════════════════════════════
// 4. PROTEIN POWDERS — EGG / BEEF / OTHER (5 items)
// ═══════════════════════════════════════════════════════════════════
s("Egg White Protein","Generic","protein powder",30,"g",100,24,2,0,"Dairy-free egg protein",{pk:200,b2:0.8}),
s("Beef Protein Isolate","Generic","protein powder",30,"g",105,24,1.5,0.5,"Hydrolyzed beef protein",{fe:2.5,zn:3,b12:1.5}),
s("Collagen Peptides Unflavored","Generic","protein powder",10,"g",35,9,0,0,"Hydrolyzed collagen type I & III"),
s("Collagen Peptides Flavored","Generic","protein powder",10,"g",40,9,1,0,"Flavored collagen peptides"),
s("Bone Broth Protein Vanilla","Generic","protein powder",20,"g",80,18,3,0.5,"Hydrolyzed bone broth protein",{ca:30,pk:150}),

// ═══════════════════════════════════════════════════════════════════
// 5. COLLAGEN / BEAUTY PROTEIN (8 items)
// ═══════════════════════════════════════════════════════════════════
s("Vital Proteins Collagen Peptides","Vital Proteins","protein powder",10,"g",35,9,0,0,"Grass-fed pasture-raised collagen"),
s("Vital Proteins Collagen Peptides Unflavored","Vital Proteins","protein powder",20,"g",70,18,0,0,"20g serving collagen"),
s("Sports Research Collagen Peptides","Sports Research","protein powder",11,"g",40,10,0,0,"Type I & III collagen peptides"),
s("Further Food Collagen Peptides","Further Food","protein powder",10,"g",35,9,0,0,"Unflavored multi-type collagen"),
s("Ancient Nutrition Multi Collagen","Ancient Nutrition","protein powder",9,"g",35,9,0,0,"5 type collagen from 4 sources"),
s("NeoCell Super Collagen C","NeoCell","protein powder",6,"tablets",10,3,1,0,"Collagen + vitamin C",{c:60}),
s("Neocell Collagen Powder Unflavored","NeoCell","protein powder",11,"g",40,9,0,0,"Type 1 & 3 hydrolyzed collagen"),
s("Vital Proteins Beauty Collagen","Vital Proteins","protein powder",10,"g",35,9,1,0,"Collagen + biotin + vitamin C",{c:30,bio:150}),

// ═══════════════════════════════════════════════════════════════════
// 6. MASS GAINERS (6 items)
// ═══════════════════════════════════════════════════════════════════
s("Mass Gainer Chocolate","Generic","mass gainer",150,"g",600,25,88,8,"High-calorie mass builder",{ca:200,fe:4,pk:400}),
s("Mass Gainer Vanilla","Generic","mass gainer",150,"g",580,25,85,8,"Vanilla mass gainer",{ca:200,fe:4,pk:400}),
s("Lean Mass Gainer","Generic","mass gainer",100,"g",380,30,42,6,"Higher protein ratio mass gainer",{ca:150,pk:300}),
s("Serious Mass Chocolate","Optimum Nutrition","mass gainer",334,"g",1250,50,252,4,"High-calorie weight gainer",{ca:750,fe:6,pk:1000}),
s("True Mass Vanilla","BSN","mass gainer",145,"g",700,30,90,12,"Ultra-premium mass gainer",{ca:200,fe:4,pk:500}),
s("Super Mass Gainer Chocolate","Dymatize","mass gainer",332,"g",1280,52,246,6,"Maximum mass gainer",{ca:600,fe:8,pk:800}),

// ═══════════════════════════════════════════════════════════════════
// 7. MEAL REPLACEMENT (5 items)
// ═══════════════════════════════════════════════════════════════════
s("Huel Powder Vanilla","Huel","meal replacement",100,"g",400,30,46,13,"Complete nutrition meal",{ca:200,fe:8,mg:100,pk:500,zn:4}),
s("Soylent Powder Original","Soylent","meal replacement",100,"g",400,20,48,21,"Complete meal replacement",{ca:100,fe:3,mg:40,pk:280}),
s("Ensure Original Vanilla","Ensure","meal replacement",237,"ml",220,9,31,6,"Nutritional shake",{ca:300,fe:4.5,mg:100,pk:450,vitD:3}),
s("Labrada Lean Body Vanilla","Labrada","meal replacement",64,"g",280,40,22,6,"High-protein meal replacement",{ca:350,fe:4.5,pk:250}),
s("SlimFast Original Vanilla","SlimFast","meal replacement",32,"g",110,10,18,3,"Weight management shake",{ca:200,fe:5,mg:80,pk:350}),

// ═══════════════════════════════════════════════════════════════════
// 8. AMINO ACIDS — BCAA / EAA (12 items)
// ═══════════════════════════════════════════════════════════════════
s("BCAA Powder 2:1:1","Generic","amino acids",7,"g",0,0,0,0,"Leucine:Isoleucine:Valine 2:1:1"),
s("BCAA Powder 4:1:1","Generic","amino acids",7,"g",0,0,0,0,"High leucine BCAA ratio"),
s("BCAA with Calories","Generic","amino acids",10,"g",40,8,5,0,"BCAA with added carbs"),
s("EAA Powder","Generic","amino acids",10,"g",15,8,0.5,0,"Essential amino acids blend"),
s("Xtend BCAAs Mango","Scivation","amino acids",7,"g",0,0,0,0,"7g BCAA + electrolytes + glutamine",{pk:150,mg:50}),
s("BCAA 5000 Powder","Optimum Nutrition","amino acids",6,"g",0,0,0,0,"Instantized BCAA blend"),
s("Cellucor BCAA Sport Watermelon","Cellucor","amino acids",9.5,"g",0,0,0,0,"BCAA + glutamine + citrulline"),
s("Amino Energy Grape","Optimum Nutrition","amino acids",8,"g",10,0.5,1,0,"Green tea extract + BCAA + caffeine"),
s("Essential Amino Energy","Optimum Nutrition","amino acids",9,"g",15,5,2,0,"Natural amino energy support"),
s("Kaged EAA Fruit Punch","Kaged","amino acids",10,"g",10,7,0.5,0,"Fermented EAAs with hydration"),
s("EAA Hydration","Kaged","amino acids",12,"g",15,7,2,0,"Amino acids + electrolytes",{pk:200,mg:80}),
s("BCAA Recovery","Generic","amino acids",8,"g",20,5,3,0,"BCAA with glutamine + electrolytes",{pk:120,mg:50}),

// ═══════════════════════════════════════════════════════════════════
// 9. AMINO ACIDS — OTHER (10 items)
// ═══════════════════════════════════════════════════════════════════
s("L-Glutamine Powder","Generic","amino acids",5,"g",0,0,0,0,"L-Glutamine for recovery"),
s("Citrulline Malate 2:1","Generic","amino acids",6,"g",0,0,0,0,"2:1 Citrulline Malate for pumps"),
s("Beta-Alanine","Generic","amino acids",3.2,"g",0,0,0,0,"Beta-alanine for endurance"),
s("Arginine AKG","Generic","amino acids",3,"g",0,0,0,0,"Arginine alpha-ketoglutarate"),
s("L-Carnitine Tartrate","Generic","amino acids",2,"g",0,0,0,0,"L-Carnitine for fat metabolism"),
s("L-Carnitine Liquid","Generic","amino acids",15,"ml",0,0,0,0,"Liquid carnitine 1000mg"),
s("NAC 600mg","Generic","amino acids",1,"capsule",0,0,0,0,"N-Acetyl Cysteine for antioxidant support"),
s("L-Tyrosine 500mg","Generic","amino acids",1,"capsule",0,0,0,0,"L-Tyrosine for focus support"),
s("Taurine 1000mg","Generic","amino acids",1,"capsule",0,0,0,0,"Taurine for cardiovascular support"),
s("L-Lysine 1000mg","Generic","amino acids",2,"tablets",0,0,0,0,"L-Lysine for immune support"),

// ═══════════════════════════════════════════════════════════════════
// 10. CREATINE (8 items)
// ═══════════════════════════════════════════════════════════════════
s("Creatine Monohydrate","Generic","creatine",5,"g",0,0,0,0,"Micronized creatine monohydrate"),
s("Creatine HCL","Generic","creatine",2,"g",0,0,0,0,"Creatine hydrochloride, more concentrated"),
s("Creatine Monohydrate Micronized","Optimum Nutrition","creatine",5,"g",0,0,0,0,"Micronized creatine 60 servings"),
s("Creatine HCL Capsules","MuscleTech","creatine",2,"g",0,0,0,0,"Concentrated creatine HCL"),
s("Creatine Powder Unflavored","MyProtein","creatine",5,"g",0,0,0,0,"100% creatine monohydrate"),
s("Creatine Monohydrate Powder","NOW Foods","creatine",5,"g",0,0,0,0,"Creapure creatine monohydrate"),
s("CreaClear 10 Creatine","Kaged","creatine",5,"g",0,0,0,0,"Micronized creatine with betaine"),
s("Creatine Blend","Generic","creatine",5,"g",5,0.5,0.5,0,"Creatine monohydrate + HCL blend"),

// ═══════════════════════════════════════════════════════════════════
// 11. PRE-WORKOUT (20 items)
// ═══════════════════════════════════════════════════════════════════
s("Pre-Workout Supplement","Generic","pre-workout",10,"g",10,0,2,0,"Caffeine + beta-alanine pre-workout",{b12:12,b3:30,b6:2}),
s("Caffeine Pills 200mg","Generic","pre-workout",1,"pill",0,0,0,0,"200mg caffeine anhydrous per pill"),
s("Caffeine Pills 100mg","Generic","pre-workout",1,"pill",0,0,0,0,"100mg caffeine per pill"),
s("Nitric Oxide Booster","Generic","pre-workout",8,"g",5,0,1,0,"Citrulline + arginine NO booster"),
s("C4 Original Fruit Punch","Cellucor","pre-workout",6,"g",5,0,1,0,"Explosive energy pre-workout",{c:250,b3:30,b6:2,b12:6}),
s("C4 Sport Blue Raspberry","Cellucor","pre-workout",7.5,"g",5,0,1,0,"NSF certified sport pre-workout",{c:135,b3:10,b6:1,b12:1}),
s("C4 Extreme Strawberry","Cellucor","pre-workout",8,"g",5,0,1,0,"High stimulant pre-workout",{c:200,b3:30,b6:2,b12:6}),
s("NO-Xplode Grape","BSN","pre-workout",11,"g",10,0,2,0,"Pre-workout igniter",{b3:25,b6:2,b12:6}),
s("Gold Standard Pre-Workout Watermelon","Optimum Nutrition","pre-workout",8.5,"g",5,0,1,0,"Caffeine + creatine pre-workout",{c:175,b3:25,b12:3}),
s("Pre-Kaged Pink Lemonade","Kaged","pre-workout",14.4,"g",10,0,2,0,"Pre-workout with purcaf caffeine",{c:188,b3:30,b12:5}),
s("Gorilla Mode Strawberry","Gorilla Mind","pre-workout",17.5,"g",5,0,1,0,"High stimulant + nootropics pre-workout"),
s("Ghost Legend V2 Blue Raspberry","Ghost","pre-workout",9,"g",5,0,1,0,"Ghost pre-workout energy"),
s("Total War Watermelon","Redcon1","pre-workout",8.3,"g",5,0,1,0,"High energy pre-workout"),
s("Bucked Up Rocket Pop","Bucked Up","pre-workout",10,"g",5,0,1,0,"High stim pre-workout + nootropics"),
s("Ryse Godzilla Mango","Ryse","pre-workout",10,"g",5,0,1,0,"Citrulline-heavy pre-workout"),
s("N.O. Ignite Black","Force Factor","pre-workout",14,"g",10,0,2,0,"Nitric oxide + energy pre-workout"),
s("JYM Pre JYM Pink Lemonade","JYM","pre-workout",20,"g",15,0,3,0,"Science-based pre-workout"),
s("Mr. Hyde NitroX Cherry","ProSupps","pre-workout",10,"g",5,0,1,0,"High stimulant pre-workout"),
s("Wrecked Enraged","Huge Supplements","pre-workout",15,"g",5,0,1,0,"Maximum energy pre-workout"),
s("Pre-Workout Powder Fruit Punch","Generic","pre-workout",12,"g",10,0,2,0,"Budget pre-workout with caffeine + BCAA"),

// ═══════════════════════════════════════════════════════════════════
// 12. INTRA-WORKOUT / POST-WORKOUT (6 items)
// ═══════════════════════════════════════════════════════════════════
s("Intra-Workout BCAA + Carbs","Generic","intra-workout",20,"g",80,5,18,0,"Intra-workout energy + recovery"),
s("Post-Workout Recovery Shake","Generic","post-workout",30,"g",120,20,15,1,"Post-workout protein + carbs"),
s("Intra-Kaged Watermelon","Kaged","intra-workout",20,"g",40,5,8,0,"Intra-workout EAAs + electrolytes",{pk:250,mg:100,ca:100}),
s("Amino Build Fruit Punch","MuscleTech","intra-workout",12,"g",15,5,3,0,"BCAA + creatine intra-workout"),
s("Transparent Labs Intra-Workout","Generic","intra-workout",25,"g",60,8,12,0,"Clean intra-workout fuel",{pk:300,mg:120}),
s("BCAA + Glutamine Recovery","Generic","post-workout",10,"g",15,5,3,0,"Recovery amino blend"),

// ═══════════════════════════════════════════════════════════════════
// 13. MULTIVITAMINS (20 items)
// ═══════════════════════════════════════════════════════════════════
s("Daily Multivitamin","Generic","multivitamin",1,"tablet",2,0,0.5,0,"Complete daily multivitamin",{a:800,c:60,d:10,e:10,pk:60,b1:1.2,b2:1.4,b3:16,b6:1.5,fol:200,b12:2.5,bio:30,pa:5,ca:200,fe:8,mg:80,zn:10,se:25,pk:30}),
s("Men's Multivitamin","Generic","multivitamin",1,"tablet",2,0,0.5,0,"Men's daily multivitamin (no iron)",{a:900,c:90,d:15,e:15,pk:80,b1:1.5,b2:1.7,b3:20,b6:2,fol:400,b12:6,bio:30,pa:10,ca:200,fe:0,mg:100,zn:15,se:55,pk:40}),
s("Women's Multivitamin","Generic","multivitamin",1,"tablet",2,0,0.5,0,"Women's daily multivitamin (with iron)",{a:700,c:60,d:15,e:10,pk:60,b1:1.2,b2:1.4,b3:14,b6:1.5,fol:400,b12:2.4,bio:30,pa:5,ca:300,fe:18,mg:100,zn:10,se:30,pk:40}),
s("Prenatal Multivitamin","Generic","multivitamin",1,"tablet",5,0,1,0,"Prenatal vitamins (high folate & iron)",{a:800,c:85,d:15,e:12,pk:70,b1:1.4,b2:1.4,b3:18,b6:1.9,fol:600,b12:2.6,bio:30,pa:10,ca:250,fe:27,mg:100,zn:15,se:30,pk:40}),
s("Senior Multivitamin 50+","Generic","multivitamin",1,"tablet",2,0,0.5,0,"50+ multivitamin (high B12, no iron)",{a:600,c:90,d:20,e:15,pk:60,b1:1.5,b2:1.7,b3:20,b6:2,fol:400,b12:12,bio:30,pa:10,ca:300,fe:0,mg:120,zn:12,se:40,pk:50}),
s("Kids Multivitamin Gummy","Generic","multivitamin",2,"gummies",8,0,2,0,"Children's gummy multivitamin ages 4+",{a:200,c:30,d:5,e:4,b1:0.4,b2:0.5,b3:6,b6:0.5,fol:100,b12:1,bio:6,pa:2,ca:50,fe:0,mg:20,zn:2.5}),
s("Centrum Adults Multivitamin","Centrum","multivitamin",1,"tablet",2,0,0.5,0,"A to Zinc multivitamin",{a:900,c:60,d:10,e:15,pk:25,b1:1.5,b2:1.7,b3:20,b6:2,fol:400,b12:6,bio:30,pa:10,ca:200,fe:8,mg:50,zn:11,se:55,pk:80}),
s("One A Day Men's 50+","One A Day","multivitamin",1,"tablet",2,0,0.5,0,"Men's 50+ multivitamin",{a:900,c:90,d:25,e:30,pk:0,b1:2.3,b2:2.6,b3:35,b6:4,fol:400,b12:25,bio:30,pa:10,ca:220,fe:0,mg:50,zn:15,se:100,pk:40}),
s("One A Day Women's","One A Day","multivitamin",1,"tablet",2,0,0.5,0,"Women's daily multivitamin",{a:900,c:60,d:15,e:11,pk:20,b1:1.5,b2:1.7,b3:18,b6:2,fol:400,b12:8,bio:30,pa:10,ca:300,fe:18,mg:50,zn:15,se:55,pk:40}),
s("GNC Mega Men Sport","GNC","multivitamin",2,"tablets",4,0,1,0,"Sport multivitamin for active men",{a:1800,c:180,d:25,e:30,b1:3,b2:3.4,b3:40,b6:4,fol:400,b12:12,bio:30,pa:10,ca:400,fe:0,mg:200,zn:15,se:50,pk:60}),
s("GNC Mega Women","GNC","multivitamin",2,"tablets",4,0,1,0,"Women's multivitamin",{a:1200,c:120,d:20,e:15,b1:1.5,b2:1.7,b3:20,b6:2,fol:400,b12:12,bio:30,pa:10,ca:600,fe:18,mg:100,zn:15,se:100,pk:60}),
s("Garden of Life Vitamin Code Men","Garden of Life","multivitamin",4,"capsules",6,0.5,1,0.1,"Raw whole food multivitamin for men",{a:1200,c:120,d:12,e:15,b1:2,b2:2,b3:20,b6:2,fol:400,b12:4,bio:30,pa:10,ca:200,fe:4,mg:200,zn:10,se:40,pk:80}),
s("Garden of Life Vitamin Code Women","Garden of Life","multivitamin",4,"capsules",6,0.5,1,0.1,"Raw whole food multivitamin for women",{a:900,c:120,d:12,e:15,b1:2,b2:2,b3:20,b6:2,fol:400,b12:4,bio:30,pa:10,ca:300,fe:9,mg:200,zn:10,se:40,pk:80}),
s("SmartyPants Men's Complete","SmartyPants","multivitamin",4,"gummies",30,0,6,0,"Men's gummy multivitamin + omega-3",{a:720,c:90,d:12,e:15,b1:1.5,b2:1.7,b3:20,b6:2,fol:400,b12:15,bio:30,pa:10,ca:200,fe:0,mg:100,zn:11,se:55,pk:40,om3:100}),
s("SmartyPants Women's Complete","SmartyPants","multivitamin",4,"gummies",30,0,6,0,"Women's gummy multivitamin + omega-3",{a:720,c:90,d:12,e:15,b1:1.5,b2:1.7,b3:20,b6:2,fol:800,b12:15,bio:30,pa:10,ca:300,fe:18,mg:100,zn:11,se:55,pk:40,om3:100}),
s("SmartyPants Kids Complete","SmartyPants","multivitamin",4,"gummies",15,0,3,0,"Kids gummy multivitamin",{a:600,c:45,d:8,e:6,b1:0.8,b2:1,b3:8,b6:0.8,fol:200,b12:5,bio:30,pa:5,ca:100,fe:0,mg:40,zn:3,se:20,pk:40,om3:50}),
s("Ritual Essential for Men","Ritual","multivitamin",2,"capsules",2,0,0,0.2,"Vegan men's multivitamin",{a:0,c:0,d:25,e:13.5,b1:0.8,b2:1,b3:15,b6:1.5,fol:400,b12:8,bio:30,pa:5,ca:200,fe:0,mg:50,zn:11,se:55,pk:0}),
s("Ritual Essential for Women","Ritual","multivitamin",2,"capsules",2,0,0,0.2,"Vegan women's multivitamin",{a:0,c:0,d:25,e:13.5,b1:0.8,b2:1,b3:15,b6:1.5,fol:400,b12:8,bio:30,pa:5,ca:200,fe:18,mg:50,zn:11,se:55,pk:0}),
s("Rainbow Light Men's One","Rainbow Light","multivitamin",1,"tablet",5,0,1,0,"Food-based men's multivitamin",{a:1000,c:250,d:20,e:30,b1:7.5,b2:8.5,b3:50,b6:5,fol:400,b12:25,bio:30,pa:10,ca:400,fe:0,mg:100,zn:15,se:100,pk:40}),
s("Thorne Basic Nutrients","Thorne","multivitamin",3,"capsules",3,0,0.5,0,"Hypoallergenic multivitamin",{a:750,c:90,d:12.5,e:15,b1:3.5,b2:3,b3:20,b6:2,fol:200,b12:25,bio:15,pa:5,ca:50,fe:0,mg:70,zn:15,se:55,pk:10}),

// ═══════════════════════════════════════════════════════════════════
// 14. INDIVIDUAL VITAMINS (25 items)
// ═══════════════════════════════════════════════════════════════════
s("Vitamin D3 1000 IU","Generic","vitamin",1,"softgel",1,0,0,0.1,"Vitamin D3 (cholecalciferol) 1000 IU",{d:25}),
s("Vitamin D3 2000 IU","Generic","vitamin",1,"softgel",1,0,0,0.1,"Vitamin D3 2000 IU",{d:50}),
s("Vitamin D3 5000 IU","Generic","vitamin",1,"softgel",1,0,0,0.1,"Vitamin D3 5000 IU (high dose)",{d:125}),
s("Vitamin D3 10000 IU","Generic","vitamin",1,"softgel",1,0,0,0.1,"Vitamin D3 10000 IU (therapeutic)",{d:250}),
s("Vitamin C 500mg","Generic","vitamin",1,"tablet",0,0,0,0,"Ascorbic acid 500mg",{c:500}),
s("Vitamin C 1000mg","Generic","vitamin",1,"tablet",0,0,0,0,"Ascorbic acid 1000mg",{c:1000}),
s("Vitamin C 500mg Rose Hips","Generic","vitamin",1,"tablet",0,0,0,0,"Vitamin C with rose hips",{c:500}),
s("Vitamin B12 1000mcg","Generic","vitamin",1,"tablet",0,0,0,0,"Methylcobalamin B12 sublingual",{b12:1000}),
s("Vitamin B12 5000mcg","Generic","vitamin",1,"tablet",0,0,0,0,"High-dose B12 methylcobalamin",{b12:5000}),
s("B-Complex 50","Generic","vitamin",1,"tablet",1,0,0,0,"High-potency B-complex",{b1:50,b2:50,b3:50,b6:50,b12:50,bio:50,pa:50,fol:400}),
s("B-Complex 100","Generic","vitamin",1,"capsule",1,0,0,0,"Ultra high-potency B-complex",{b1:100,b2:100,b3:100,b6:100,b12:100,bio:100,pa:100,fol:400}),
s("B-Complex Stress","Generic","vitamin",1,"tablet",1,0,0,0,"B-complex with vitamin C for stress",{c:500,b1:10,b2:10,b3:50,b6:10,b12:25,bio:50,pa:25,fol:400}),
s("Vitamin E 400 IU","Generic","vitamin",1,"softgel",3,0,0,0.5,"d-Alpha tocopherol 400 IU",{e:270}),
s("Vitamin E 1000 IU","Generic","vitamin",1,"softgel",5,0,0,0.5,"High-dose vitamin E",{e:670}),
s("Vitamin K2 MK-7 100mcg","Generic","vitamin",1,"capsule",0,0,0,0,"Menaquinone-7 100mcg",{vk:90}),
s("Vitamin K2 MK-7 200mcg","Generic","vitamin",1,"capsule",0,0,0,0,"Menaquinone-7 200mcg",{vk:180}),
s("Biotin 1000mcg","Generic","vitamin",1,"tablet",0,0,0,0,"Biotin 1000mcg for hair/nails",{bio:1000}),
s("Biotin 5000mcg","Generic","vitamin",1,"capsule",0,0,0,0,"High-dose biotin for hair/nails",{bio:5000}),
s("Biotin 10000mcg","Generic","vitamin",1,"capsule",0,0,0,0,"Ultra-high biotin for hair growth",{bio:10000}),
s("Folic Acid 400mcg","Generic","vitamin",1,"tablet",0,0,0,0,"Folic acid supplement",{fol:400}),
s("Folic Acid 800mcg","Generic","vitamin",1,"tablet",0,0,0,0,"Prenatal folic acid",{fol:800}),
s("Vitamin A 10000 IU","Generic","vitamin",1,"softgel",3,0,0,0.5,"Beta-carotene & retinyl palmitate",{a:3000}),
s("Vitamin A 25000 IU","Generic","vitamin",1,"softgel",5,0,0,0.5,"High-dose vitamin A from fish oil",{a:7500}),
s("Niacin 500mg Flush Free","Generic","vitamin",1,"capsule",0,0,0,0,"Niacinamide 500mg no-flush",{b3:500}),
s("Vitamin D3 + K2","Generic","vitamin",1,"softgel",1,0,0,0.1,"D3 5000 IU + K2 MK-7 100mcg",{d:125,vk:90}),
s("Nature Made Vitamin D3 1000 IU","Nature Made","vitamin",1,"softgel",0,0,0,0,"Vitamin D3 1000 IU",{d:25}),

// ═══════════════════════════════════════════════════════════════════
// 15. MINERALS (20 items)
// ═══════════════════════════════════════════════════════════════════
s("Calcium 500mg","Generic","mineral",1,"tablet",0,0,0,0,"Calcium carbonate with D3",{ca:500,d:5}),
s("Calcium 600mg + D3","Generic","mineral",2,"tablets",0,0,0,0,"Calcium citrate + D3",{ca:600,d:10}),
s("Magnesium 200mg","Generic","mineral",1,"tablet",0,0,0,0,"Magnesium oxide",{mg:200}),
s("Magnesium Glycinate 400mg","Generic","mineral",2,"capsules",0,0,0,0,"Highly bioavailable magnesium glycinate",{mg:400}),
s("Magnesium Citrate 200mg","Generic","mineral",2,"tablets",0,0,0,0,"Magnesium citrate",{mg:200}),
s("Magnesium L-Threonate","Generic","mineral",2,"capsules",0,0,0,0,"Magnesium for brain/cognitive support",{mg:144}),
s("Zinc 50mg","Generic","mineral",1,"tablet",0,0,0,0,"Zinc picolinate",{zn:50}),
s("Zinc 30mg","Generic","mineral",1,"tablet",0,0,0,0,"Zinc gluconate",{zn:30}),
s("Zinc 15mg Picolinate","Generic","mineral",1,"capsule",0,0,0,0,"Zinc picolinate",{zn:15}),
s("Iron 65mg","Generic","mineral",1,"tablet",0,0,0,0,"Ferrous sulfate with vitamin C",{fe:65,c:60}),
s("Iron 25mg Bisglycinate","Generic","mineral",1,"capsule",0,0,0,0,"Gentle iron bisglycinate",{fe:25,c:50}),
s("Selenium 100mcg","Generic","mineral",1,"tablet",0,0,0,0,"Selenium yeast",{se:100}),
s("Selenium 200mcg","Generic","mineral",1,"capsule",0,0,0,0,"High-dose selenium",{se:200}),
s("Potassium 99mg","Generic","mineral",1,"tablet",0,0,0,0,"Potassium gluconate",{pk:99}),
s("Iodine 150mcg","Generic","mineral",1,"tablet",0,0,0,0,"Kelp-based iodine"),
s("Chromium Picolinate 200mcg","Generic","mineral",1,"capsule",0,0,0,0,"Chromium picolinate for blood sugar"),
s("Copper 2mg","Generic","mineral",1,"capsule",0,0,0,0,"Copper sebacate"),
s("Manganese 8mg","Generic","mineral",1,"capsule",0,0,0,0,"Manganese gluconate"),
s("ZMA (Zinc Magnesium Aspartate)","Generic","mineral",3,"capsules",0,0,0,0,"ZMA for sleep and recovery",{zn:30,mg:450,b6:10.5}),
s("Cal-Mag-Zinc","Generic","mineral",3,"tablets",0,0,0,0,"Calcium + Magnesium + Zinc combo",{ca:333,mg:133,zn:10,d:5}),

// ═══════════════════════════════════════════════════════════════════
// 16. OMEGA-3 / FISH OIL (15 items)
// ═══════════════════════════════════════════════════════════════════
s("Fish Oil 1000mg","Generic","omega-3",3,"softgels",9,0,0,1,"EPA 360mg + DHA 240mg per serving",{om3:900,a:15,d:2}),
s("Omega-3 Fish Oil 1200mg","Generic","omega-3",2,"softgels",12,0,0,1.5,"High-concentration EPA/DHA",{om3:1200}),
s("Fish Oil Enteric Coated","Generic","omega-3",2,"softgels",10,0,0,1.2,"Enteric coated no fishy aftertaste",{om3:1000}),
s("Krill Oil 500mg","Generic","omega-3",2,"softgels",6,0.5,0.2,0.5,"Krill oil with phospholipids + astaxanthin",{om3:300}),
s("Flaxseed Oil 1000mg","Generic","omega-3",3,"softgels",15,0,1,1.5,"Plant-based ALA omega-3",{om3:1500}),
s("Algae Oil Vegan DHA","Generic","omega-3",2,"softgels",10,0,0.5,1,"Vegan DHA from algae",{om3:600}),
s("Cod Liver Oil","Generic","omega-3",5,"ml",40,0,0,4.5,"Traditional cod liver oil",{om3:800,a:450,d:4.5}),
s("Nordic Naturals Ultimate Omega","Nordic Naturals","omega-3",2,"softgels",12,0,0,1.5,"High-potency EPA/DHA",{om3:1200,e:6,d:8}),
s("Nordic Naturals Omega-3","Nordic Naturals","omega-3",3,"softgels",10,0,0,1,"Wild-caught fish oil",{om3:690,e:6,d:4}),
s("Carlson Labs Fish Oil","Carlson","omega-3",2,"softgels",12,0,0,1.5,"Norwegian fish oil",{om3:1100,d:4}),
s("NOW Foods Omega-3 1000mg","NOW Foods","omega-3",3,"softgels",10,0,0,1,"Molecularly distilled fish oil",{om3:1000,e:6}),
s("Sports Research Omega-3","Sports Research","omega-3",3,"softgels",15,0,0,1.5,"Triple-strength fish oil",{om3:2400}),
s("Viva Naturals Omega-3","Viva Naturals","omega-3",3,"softgels",15,0,0,1.5,"Burpless fish oil",{om3:2200}),
s("Nature Made Fish Oil 1200mg","Nature Made","omega-3",2,"softgels",10,0,0,1,"Purified fish oil",{om3:720,d:4}),
s("Garden of Life Omega-3","Garden of Life","omega-3",3,"softgels",10,0,0,1,"Algae-based omega-3 vegan",{om3:640}),

// ═══════════════════════════════════════════════════════════════════
// 17. JOINT HEALTH (12 items)
// ═══════════════════════════════════════════════════════════════════
s("Glucosamine Chondroitin","Generic","joint health",3,"capsules",2,0,0.5,0,"Glucosamine 1500mg + Chondroitin 1200mg"),
s("MSM 1000mg","Generic","joint health",2,"capsules",0,0,0,0,"Methylsulfonylmethane for joint flexibility"),
s("Collagen Type 2","Generic","joint health",2,"capsules",5,1,0,0,"Undenatured type II collagen"),
s("Boswellia Extract 500mg","Generic","joint health",1,"capsule",0,0,0,0,"Boswellia serrata for joint comfort"),
s("Turmeric Curcumin 500mg","Generic","joint health",2,"capsules",0,0,0,0,"Turmeric extract with bioperine"),
s("Turmeric Curcumin 1000mg","Generic","joint health",2,"capsules",0,0,0,0,"High-dose turmeric with black pepper"),
s("Hyaluronic Acid 100mg","Generic","joint health",2,"capsules",0,0,0,0,"Hyaluronic acid for joints and skin"),
s("Move Free Advanced","Schiff","joint health",3,"tablets",5,0,1,0,"Glucosamine + chondroitin + MSM + HA"),
s("Osteo Bi-Flex Triple Strength","Osteo Bi-Flex","joint health",3,"tablets",5,0,1,0,"Joint comfort + cartilage support"),
s("Doctor's Best Glucosamine","Doctor's Best","joint health",2,"capsules",2,0,0.5,0,"Glucosamine sulfate potassium-free"),
s("Joint Support Complex","Generic","joint health",3,"capsules",5,0,1,0,"Multi-ingredient joint formula"),
s("Devil's Claw 500mg","Generic","joint health",2,"capsules",0,0,0,0,"Devil's claw for back/joint pain"),

// ═══════════════════════════════════════════════════════════════════
// 18. SLEEP / STRESS / ADAPTOGENS (15 items)
// ═══════════════════════════════════════════════════════════════════
s("Melatonin 1mg","Generic","sleep aid",1,"tablet",0,0,0,0,"Low-dose melatonin for mild sleep support"),
s("Melatonin 3mg","Generic","sleep aid",1,"tablet",0,0,0,0,"Melatonin 3mg for sleep support"),
s("Melatonin 5mg","Generic","sleep aid",1,"tablet",0,0,0,0,"Melatonin 5mg fast-dissolve"),
s("Melatonin 10mg","Generic","sleep aid",1,"tablet",0,0,0,0,"High-dose melatonin for jet lag"),
s("Valerian Root 300mg","Generic","sleep aid",2,"capsules",0,0,0,0,"Valerian root for natural sleep"),
s("Passionflower 400mg","Generic","sleep aid",2,"capsules",0,0,0,0,"Passionflower for relaxation"),
s("GABA 500mg","Generic","sleep aid",2,"capsules",0,0,0,0,"GABA for calming neurotransmitter support"),
s("5-HTP 100mg","Generic","sleep aid",1,"capsule",0,0,0,0,"5-Hydroxytryptophan for mood + sleep"),
s("L-Theanine 200mg","Generic","sleep aid",1,"capsule",0,0,0,0,"L-Theanine for relaxation without drowsiness"),
s("Magnesium Glycinate Sleep","Generic","sleep aid",2,"capsules",0,0,0,0,"Magnesium + L-Theanine for sleep",{mg:200}),
s("Ashwagandha KSM-66 600mg","Generic","adaptogen",2,"capsules",0,0,0.5,0,"KSM-66 ashwagandha root extract"),
s("Rhodiola Rosea 400mg","Generic","adaptogen",1,"capsule",0,0,0,0,"Standardized 3% rosavins for stress"),
s("Panax Ginseng 500mg","Generic","adaptogen",2,"capsules",0,0,0,0,"Panax ginseng for energy and stamina"),
s("American Ginseng 500mg","Generic","adaptogen",2,"capsules",0,0,0,0,"American ginseng for adaptogen support"),
s("Maca Root 500mg","Generic","adaptogen",2,"capsules",0,0,0.5,0,"Gelatinized maca for energy and libido"),

// ═══════════════════════════════════════════════════════════════════
// 19. DIGESTIVE HEALTH (15 items)
// ═══════════════════════════════════════════════════════════════════
s("Probiotic 10 Billion CFU","Generic","probiotic",1,"capsule",2,0,0.5,0,"Multi-strain probiotic 10 billion CFU"),
s("Probiotic 30 Billion CFU","Generic","probiotic",1,"capsule",2,0,0.5,0,"30 billion CFU probiotic"),
s("Probiotic 50 Billion CFU","Generic","probiotic",1,"capsule",2,0,0.5,0,"50 billion CFU high-potency probiotic"),
s("Probiotic 100 Billion CFU","Generic","probiotic",1,"capsule",2,0,0.5,0,"100 billion CFU therapeutic probiotic"),
s("Saccharomyces Boulardii 5 Billion","Generic","probiotic",1,"capsule",0,0,0,0,"Beneficial yeast for diarrhea"),
s("Culturelle Digestive Health","Culturelle","probiotic",1,"capsule",0,0,0,0,"Lactobacillus GG 10 billion CFU"),
s("Align Digestive Support","Align","probiotic",1,"capsule",0,0,0,0,"Bifidobacterium 35624 for IBS"),
s("Renew Life Ultimate Flora 50 Billion","Renew Life","probiotic",1,"capsule",2,0,0.5,0,"50 billion CFU 12 strain probiotic"),
s("Garden of Life Dr. Formulated Probiotics","Garden of Life","probiotic",1,"capsule",2,0,0.5,0,"50 billion CFU raw probiotic"),
s("Digestive Enzymes Broad Spectrum","Generic","digestive",1,"capsule",5,0,1,0,"Amylase protease lipase enzyme blend"),
s("Lactase 3000 FCC","Generic","digestive",1,"tablet",0,0,0.5,0,"Lactase enzyme for lactose intolerance"),
s("Betaine HCl 650mg","Generic","digestive",1,"capsule",0,0,0,0,"Betaine HCl with pepsin for digestion"),
s("Psyllium Husk 5g","Generic","fiber",1,"scoop",15,0,4,0,"Soluble fiber for digestive health"),
s("Apple Cider Vinegar 500mg","Generic","digestive",2,"capsules",0,0,0.5,0,"Unfiltered ACV with the mother"),
s("L-Glutamine Gut Health 5g","Generic","digestive",1,"scoop",10,0,0,0,"L-Glutamine powder for gut lining repair"),

// ═══════════════════════════════════════════════════════════════════
// 20. IMMUNE SUPPORT (10 items)
// ═══════════════════════════════════════════════════════════════════
s("Elderberry Sambucus","Generic","immune support",1,"capsule",0,0,0,0,"Black elderberry extract for immune"),
s("Zinc + Vitamin C + D3","Generic","immune support",1,"tablet",0,0,0,0,"Immune triple defense",{c:500,d:15,zn:11}),
s("Echinacea 400mg","Generic","immune support",2,"capsules",0,0,0,0,"Echinacea purpurea for immune support"),
s("Vitamin C + Zinc + Elderberry","Generic","immune support",2,"gummies",10,0,2,0,"Immune gummies",{c:250,zn:7}),
s("Reishi Mushroom 600mg","Generic","immune support",2,"capsules",0,0,0,0,"Reishi mushroom extract for immune"),
s("Turkey Tail Mushroom 500mg","Generic","immune support",2,"capsules",0,0,0,0,"Turkey tail for immune modulation"),
s("Lion's Mane Mushroom 500mg","Generic","immune support",2,"capsules",0,0,0,0,"Lion's mane for immune + cognitive"),
s("AHCC 500mg","Generic","immune support",2,"capsules",0,0,0,0,"Active hexose correlated compound"),
s("Beta-Glucan 250mg","Generic","immune support",1,"capsule",0,0,0,0,"Beta 1,3/1,6 glucan for immune"),
s("Oregano Oil 500mg","Generic","immune support",1,"softgel",0,0,0,0,"Wild oregano oil for immune + antimicrobial"),

// ═══════════════════════════════════════════════════════════════════
// 21. FAT BURNERS / WEIGHT MANAGEMENT (12 items)
// ═══════════════════════════════════════════════════════════════════
s("CLA 1000mg","Generic","fat burner",2,"softgels",10,0,0,1,"Conjugated linoleic acid from safflower"),
s("Green Tea Extract 500mg","Generic","fat burner",1,"capsule",0,0,0,0,"50% EGCG green tea catechins",{c:5}),
s("Green Tea Extract 725mg","Generic","fat burner",2,"capsules",0,0,0,0,"High-potency EGCG",{c:7}),
s("Green Coffee Bean Extract 800mg","Generic","fat burner",2,"capsules",0,0,0.5,0,"50% chlorogenic acid green coffee"),
s("Garcinia Cambogia 1500mg","Generic","fat burner",3,"capsules",0,0,0,0,"60% HCA garcinia cambogia"),
s("L-Carnitine Liquid 1500mg","Generic","fat burner",15,"ml",0,0,0,0,"Liquid L-carnitine for fat metabolism"),
s("Raspberry Ketones 200mg","Generic","fat burner",2,"capsules",0,0,0,0,"Raspberry ketones for fat loss"),
s("Cayenne Pepper 500mg","Generic","fat burner",1,"capsule",0,0,0,0,"Capsaicin for thermogenesis"),
s("Forskolin 250mg","Generic","fat burner",2,"capsules",0,0,0,0,"Coleus forskohlii extract 10%"),
s("Yohimbine 5mg","Generic","fat burner",2,"capsules",0,0,0,0,"Yohimbine HCL for stubborn fat"),
s("Caffeine + Green Tea Extract","Generic","fat burner",2,"capsules",0,0,0,0,"Thermogenic fat burner combo",{c:200}),
s("Dietary Fiber Glucomannan 1000mg","Generic","fat burner",3,"capsules",5,0,1,0,"Glucomannan for appetite suppression"),

// ═══════════════════════════════════════════════════════════════════
// 22. NOOTROPICS / BRAIN HEALTH (12 items)
// ═══════════════════════════════════════════════════════════════════
s("Alpha GPC 300mg","Generic","nootropic",2,"capsules",0,0,0,0,"Alpha-glycerophosphocholine for cognitive support"),
s("Citicoline 250mg","Generic","nootropic",2,"capsules",0,0,0,0,"CDP-Choline for brain function"),
s("Phosphatidylserine 100mg","Generic","nootropic",1,"softgel",3,0,0,0.5,"Phosphatidylserine for memory"),
s("Bacopa Monnieri 500mg","Generic","nootropic",2,"capsules",0,0,0,0,"Bacopa for memory and focus"),
s("Ginkgo Biloba 120mg","Generic","nootropic",1,"capsule",0,0,0,0,"Ginkgo for circulation and cognition"),
s("Lion's Mane 500mg","Generic","nootropic",2,"capsules",0,0,0,0,"Lion's mane mushroom for nerve growth"),
s("L-Theanine 200mg + Caffeine 100mg","Generic","nootropic",1,"capsule",0,0,0,0,"Calm focused energy combo"),
s("Acetyl-L-Carnitine 1000mg","Generic","nootropic",2,"capsules",0,0,0,0,"ALCAR for brain energy"),
s("CoQ10 100mg","Generic","nootropic",1,"softgel",3,0,0,0.5,"Coenzyme Q10 for cellular energy"),
s("CoQ10 200mg Ubiquinol","Generic","nootropic",1,"softgel",3,0,0,0.5,"Ubiquinol active form CoQ10"),
s("PQQ 20mg","Generic","nootropic",1,"capsule",0,0,0,0,"Pyrroloquinoline quinone for mitochondria"),
s("Rhodiola Rosea for Focus","Generic","nootropic",1,"capsule",0,0,0,0,"Rhodiola for cognitive performance"),

// ═══════════════════════════════════════════════════════════════════
// 23. HEART HEALTH (8 items)
// ═══════════════════════════════════════════════════════════════════
s("CoQ10 200mg Heart Health","Generic","heart health",1,"softgel",3,0,0,0.5,"CoQ10 for cardiovascular support"),
s("Omega-3 for Heart","Generic","heart health",3,"softgels",10,0,0,1,"High EPA/DHA for heart",{om3:1500}),
s("Garlic Extract 600mg","Generic","heart health",1,"tablet",0,0,0,0,"Aged garlic extract for cholesterol"),
s("Hawthorn Berry 500mg","Generic","heart health",2,"capsules",0,0,0,0,"Hawthorn for heart function"),
s("Red Yeast Rice 600mg","Generic","heart health",2,"capsules",0,0,0,0,"Red yeast rice for cholesterol support"),
s("Nattokinase 2000 FU","Generic","heart health",1,"capsule",0,0,0,0,"Nattokinase for blood flow support"),
s("Berberine 500mg","Generic","heart health",1,"capsule",0,0,0,0,"Berberine for blood sugar + cholesterol"),
s("Plant Sterols 400mg","Generic","heart health",2,"tablets",0,0,0,0,"Plant sterols for cholesterol lowering"),

// ═══════════════════════════════════════════════════════════════════
// 24. HAIR SKIN NAILS (8 items)
// ═══════════════════════════════════════════════════════════════════
s("Biotin 10000mcg Hair Growth","Generic","hair skin nails",1,"capsule",0,0,0,0,"Ultra-high biotin for hair growth",{bio:10000}),
s("MSM for Skin 1000mg","Generic","hair skin nails",2,"capsules",0,0,0,0,"MSM for skin health"),
s("Hyaluronic Acid for Skin 100mg","Generic","hair skin nails",2,"capsules",0,0,0,0,"Hyaluronic acid skin hydration"),
s("Saw Palmetto 450mg","Generic","hair skin nails",1,"capsule",0,0,0,0,"Saw palmetto for hair loss prevention"),
s("Keratin 500mg","Generic","hair skin nails",1,"capsule",0,0,0,0,"Keratin for hair and nail strength"),
s("Collagen Beauty Blend","Generic","hair skin nails",10,"g",35,9,0,0,"Collagen + biotin + vitamin C",{bio:150,c:60}),
s("Nature's Bounty Hair Skin Nails","Nature's Bounty","hair skin nails",3,"tablets",5,0,1,0,"Biotin + arginine + vitamin C",{bio:3000,c:120,a:150}),
s("SugarBearHair Vitamins","SugarBearHair","hair skin nails",2,"gummies",15,0,3,0,"Gummy hair vitamins with biotin",{bio:5000,c:60,b12:5,e:5}),

// ═══════════════════════════════════════════════════════════════════
// 25. EYE HEALTH (5 items)
// ═══════════════════════════════════════════════════════════════════
s("Lutein + Zeaxanthin 20mg","Generic","eye health",1,"softgel",3,0,0,0.5,"Lutein 20mg + Zeaxanthin for macular health",{a:300}),
s("Bilberry Extract 500mg","Generic","eye health",2,"capsules",0,0,0,0,"Bilberry for night vision"),
s("Astaxanthin 12mg","Generic","eye health",1,"softgel",3,0,0,0.5,"Astaxanthin antioxidant for eyes"),
s("Eye Vitamins A-Z","Generic","eye health",2,"tablets",2,0,0.5,0,"Complete eye health multivitamin",{a:600,c:250,d:10,e:15,zinc:15}),
s("PreserVision AREDS 2 Formula","Generic","eye health",2,"softgels",4,0,0,0.5,"AREDS 2 formula for AMD prevention",{a:286,c:452,d:18,e:13.5,zinc:34.8}),

// ═══════════════════════════════════════════════════════════════════
// 26. BLOOD SUGAR SUPPORT (6 items)
// ═══════════════════════════════════════════════════════════════════
s("Berberine 500mg","Generic","blood sugar",1,"capsule",0,0,0,0,"Berberine HCL for blood sugar support"),
s("Chromium Picolinate 1000mcg","Generic","blood sugar",1,"capsule",0,0,0,0,"High-dose chromium for glucose metabolism"),
s("Alpha Lipoic Acid 600mg","Generic","blood sugar",1,"capsule",0,0,0,0,"ALA antioxidant for blood sugar"),
s("Gymnema Sylvestre 400mg","Generic","blood sugar",2,"capsules",0,0,0,0,"Gymnema for sugar cravings"),
s("Cinnamon Extract 500mg","Generic","blood sugar",2,"capsules",0,0,0,0,"Cinnamon for blood sugar regulation"),
s("Fenugreek 500mg","Generic","blood sugar",2,"capsules",0,0,0,0,"Fenugreek for glucose metabolism"),

// ═══════════════════════════════════════════════════════════════════
// 27. LIVER HEALTH (5 items)
// ═══════════════════════════════════════════════════════════════════
s("Milk Thistle 150mg","Generic","liver health",1,"capsule",0,0,0,0,"Silymarin 80% milk thistle extract"),
s("Milk Thistle 1000mg","Generic","liver health",2,"capsules",0,0,0,0,"High-dose milk thistle extract"),
s("NAC 600mg Liver","Generic","liver health",1,"capsule",0,0,0,0,"NAC for liver detox support"),
s("Dandelion Root 500mg","Generic","liver health",2,"capsules",0,0,0,0,"Dandelion root for liver + kidney"),
s("TUDCA 250mg","Generic","liver health",1,"capsule",0,0,0,0,"Tauroursodeoxycholic acid for liver"),

// ═══════════════════════════════════════════════════════════════════
// 28. ELECTROLYTES / HYDRATION (8 items)
// ═══════════════════════════════════════════════════════════════════
s("Electrolyte Powder","Generic","electrolyte",1,"scoop",10,0,2,0,"Electrolyte blend for hydration",{ca:100,mg:100,pk:200,zn:2}),
s("Magnesium + Potassium","Generic","electrolyte",2,"capsules",0,0,0,0,"Electrolyte mineral combo",{mg:200,pk:99}),
s("Sodium Chloride Salt Tablet","Generic","electrolyte",1,"tablet",0,0,0,0,"670mg sodium for hydration"),
s("LMNT Electrolyte Mix","LMNT","electrolyte",1,"stick",0,0,0,0,"1g sodium + no sugar electrolytes",{pk:1000,mg:200}),
s("Nuun Hydration Tablet","Nuun","electrolyte",1,"tablet",10,0,1,0,"Effervescent hydration tablet",{ca:80,pk:200,mg:50,zn:1}),
s("Liquid I.V. Lemon Lime","Liquid I.V.","electrolyte",1,"stick",45,0,11,0,"Hydration multiplier",{ca:500,pk:370,mg:200}),
s("Key Nutrients Electrolytes","Generic","electrolyte",1,"scoop",5,0,0,0,"Zero-sugar electrolyte powder",{pk:500,mg:200,ca:100}),
s("Electrolyte Capsules","Generic","electrolyte",4,"capsules",0,0,0,0,"On-the-go electrolyte capsules",{pk:300,mg:100,ca:100}),

// ═══════════════════════════════════════════════════════════════════
// 29. MEN'S HEALTH (5 items)
// ═══════════════════════════════════════════════════════════════════
s("Tongkat Ali 400mg","Generic","testosterone booster",1,"capsule",0,0,0,0,"Eurycoma longifolia 200:1 extract"),
s("Tribulus Terrestris 500mg","Generic","testosterone booster",1,"capsule",0,0,0,0,"90% saponins tribulus extract"),
s("Saw Palmetto Berry 450mg","Generic","men's health",1,"capsule",0,0,0,0,"Saw palmetto for prostate health"),
s("Zinc + Magnesium + B6 Men's","Generic","men's health",3,"capsules",0,0,0,0,"Men's mineral support",{zn:30,mg:450,b6:10.5}),
s("D-Aspartic Acid 3000mg","Generic","testosterone booster",3,"capsules",0,0,0,0,"DAA for natural testosterone support"),

// ═══════════════════════════════════════════════════════════════════
// 30. WOMEN'S HEALTH (5 items)
// ═══════════════════════════════════════════════════════════════════
s("Cranberry Extract 500mg","Generic","women's health",2,"capsules",0,0,0,0,"Cranberry for UTI prevention"),
s("Evening Primrose Oil 1000mg","Generic","women's health",2,"softgels",10,0,1,1,"Evening primrose oil for PMS"),
s("Iron Bisglycinate 25mg","Generic","women's health",1,"capsule",0,0,0,0,"Gentle iron for women",{fe:25,c:50}),
s("Vitex Chasteberry 400mg","Generic","women's health",1,"capsule",0,0,0,0,"Vitex agnus-castus for hormonal balance"),
s("Dong Quai 520mg","Generic","women's health",2,"capsules",0,0,0,0,"Dong Quai for women's health"),

// ═══════════════════════════════════════════════════════════════════
// 31. MORE POPULAR BRAND PRODUCTS (10 items)
// ═══════════════════════════════════════════════════════════════════
s("MuscleTech Mass Tech Chocolate","MuscleTech","mass gainer",217,"g",1080,32,194,6,"Advanced mass gainer",{ca:600,fe:8,pk:800}),
s("Nature's Bounty Fish Oil 1200mg","Nature's Bounty","omega-3",2,"softgels",10,0,0,1,"Odorless fish oil",{om3:720,d:4}),
s("Vitafusion Vitamin D3 2000 IU","Vitafusion","vitamin",2,"gummies",15,0,3,0,"Vitamin D3 gummies",{d:50}),
s("Vitafusion Biotin 5000mcg","Vitafusion","vitamin",2,"gummies",15,0,3,0,"Biotin hair skin nails gummies",{bio:5000}),
s("Olly Undeniable Beauty","Olly","hair skin nails",2,"gummies",15,0,3,0,"Beauty gummy with biotin + keratin",{bio:2500,c:60,e:5}),
s("Olly Sleep","Olly","sleep aid",2,"gummies",10,0,2,0,"Sleep gummy with melatonin + L-theanine"),
s("Solaray Vitamin D3 5000 IU","Solaray","vitamin",1,"capsule",0,0,0,0,"Vitamin D3 5000 IU",{d:125}),
s("Jarrow Formulas B-Right","Jarrow","vitamin",1,"capsule",1,0,0,0,"Optimized B-complex",{b1:12.5,b2:12.5,b3:50,b6:25,b12:500,bio:200,pa:100,fol:400}),
s("Life Extension Mix","Life Extension","multivitamin",3,"tablets",10,1,1,0.5,"Multi-nutrient formula",{a:800,c:520,d:20,e:134,b1:15,b2:15,b3:100,b6:25,fol:400,b12:100,bio:300,pa:25,ca:200,fe:0,mg:400,zn:15,se:100,pk:99}),
s("Pure Encapsulations O.N.E. Multivitamin","Pure Encapsulations","multivitamin",2,"capsules",2,0,0.5,0,"Ortho Molecular multi",{a:900,c:200,d:12.5,e:67,b1:5,b2:3,b3:50,b6:5,fol:400,b12:25,bio:100,pa:10,ca:200,fe:0,mg:200,zn:15,se:110,pk:20}),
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

// Category summary
const cats = new Map<string, number>();
for (const item of items) {
  cats.set(item.category, (cats.get(item.category) ?? 0) + 1);
}

console.log(`\n═══════════════════════════════════════════════════════`);
console.log(`  Total supplements written: ${lines.length - 1}`);
console.log(`  Output: ${outPath}`);
console.log(`  CSV columns: ${HEADERS.length}`);
console.log(`\n  Category breakdown:`);
for (const [cat, count] of [...cats.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`    ${cat}: ${count}`);
}
console.log(`═══════════════════════════════════════════════════════`);
