import { writeFileSync } from "fs";
import { randomUUID } from "crypto";

// ============================================================
// MASSIVE FOOD DATASET GENERATOR - 5000+ Foods
// For Progress Companion - Supabase global_foods table import
// ============================================================

interface FoodData {
  id: string;
  name: string;
  name_en: string;
  name_fr: string;
  category: string;
  origin: string;
  brand: string;
  barcode: string;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fats_per_100g: number;
  fiber_per_100g: number;
  sugar_per_100g: number;
  sodium_per_100g: number;
  typical_serving_grams: number;
  aliases: string[];
  verified: boolean;
  created_at: string;
  updated_at: string;
  status: string;
}

const NOW = "2026-03-06T12:00:00.000Z";
const uuid = () => randomUUID();

function makeFood(
  name: string,
  name_en: string,
  name_fr: string,
  category: string,
  origin: string,
  cal: number,
  pro: number,
  carb: number,
  fat: number,
  serving: number,
  opts: Partial<{
    brand: string;
    fiber: number;
    sugar: number;
    sodium: number;
    aliases: string[];
    verified: boolean;
  }> = {}
): FoodData {
  return {
    id: uuid(),
    name,
    name_en,
    name_fr,
    category,
    origin,
    brand: opts.brand || "",
    barcode: "",
    calories_per_100g: cal,
    protein_per_100g: pro,
    carbs_per_100g: carb,
    fats_per_100g: fat,
    fiber_per_100g: opts.fiber ?? 0,
    sugar_per_100g: opts.sugar ?? 0,
    sodium_per_100g: opts.sodium ?? 0,
    typical_serving_grams: serving,
    aliases: JSON.stringify(opts.aliases || []),
    verified: opts.verified ?? false,
    created_at: NOW,
    updated_at: NOW,
    status: "active",
  };
}

const foods: FoodData[] = [];

// ============================================================
// 1. FRUITS (~220 items)
// ============================================================
const fruits = [
  // Common fruits
  ["Apple", "Apple", "Pomme", "fruit", "tunisian", 52, 0.3, 14, 0.2, 182, { fiber: 2.4, sugar: 10.4, aliases: ["تفاح"] }],
  ["Apple - Fuji", "Fuji Apple", "Pomme Fuji", "fruit", "tunisian", 63, 0.4, 15.5, 0.3, 182, { fiber: 2.3, sugar: 12, aliases: ["تفاح فوجي"] }],
  ["Apple - Gala", "Gala Apple", "Pomme Gala", "fruit", "tunisian", 57, 0.3, 13.5, 0.2, 150, { fiber: 2.1, sugar: 10.5, aliases: ["تفاح غالا"] }],
  ["Apple - Granny Smith", "Granny Smith Apple", "Pomme Granny Smith", "fruit", "tunisian", 58, 0.4, 13.6, 0.4, 182, { fiber: 2.8, sugar: 9.6, aliases: ["تفاح غراني سميث"] }],
  ["Apple - Red Delicious", "Red Delicious Apple", "Pomme Red Delicious", "fruit", "tunisian", 55, 0.3, 14.5, 0.2, 178, { fiber: 2.4, sugar: 10.5, aliases: ["تفاح أحمر"] }],
  ["Apple - Golden Delicious", "Golden Delicious Apple", "Pomme Golden Delicious", "fruit", "tunisian", 53, 0.3, 14, 0.2, 180, { fiber: 2.2, sugar: 10.2, aliases: ["تفاح ذهبي"] }],
  ["Apple - Pink Lady", "Pink Lady Apple", "Pomme Pink Lady", "fruit", "tunisian", 60, 0.3, 14.5, 0.2, 150, { fiber: 2, sugar: 11, aliases: ["تفاح بينك ليدي"] }],
  ["Pear", "Pear", "Poire", "fruit", "tunisian", 57, 0.4, 15, 0.1, 178, { fiber: 3.1, sugar: 9.8, aliases: ["كمثرى"] }],
  ["Pear - Conference", "Conference Pear", "Poire Conference", "fruit", "tunisian", 56, 0.4, 14.5, 0.1, 170, { fiber: 3.2, sugar: 9.5, aliases: ["كمثرى كونفرانس"] }],
  ["Pear - Williams", "Williams Pear", "Poire Williams", "fruit", "tunisian", 58, 0.4, 15.2, 0.1, 175, { fiber: 3, sugar: 10, aliases: ["كمثرى ويليامز"] }],
  ["Banana", "Banana", "Banane", "fruit", "tunisian", 89, 1.1, 22.8, 0.3, 118, { fiber: 2.6, sugar: 12, aliases: ["موز"] }],
  ["Banana - Green", "Green Banana", "Banane Verte", "fruit", "tunisian", 95, 1.2, 23, 0.2, 118, { fiber: 2.8, sugar: 5, aliases: ["موز أخضر"] }],
  ["Banana - Plantain", "Plantain", "Plantain", "fruit", "tunisian", 122, 1.3, 31.9, 0.3, 120, { fiber: 2.3, sugar: 15, aliases: ["موز بلنتين"] }],
  ["Orange", "Orange", "Orange", "fruit", "tunisian", 47, 0.9, 11.8, 0.1, 180, { fiber: 2.4, sugar: 9.4, aliases: ["برتقال"] }],
  ["Orange - Navel", "Navel Orange", "Orange Navel", "fruit", "tunisian", 49, 0.9, 12.5, 0.2, 180, { fiber: 2.6, sugar: 9.5, aliases: ["برتقال نافل"] }],
  ["Orange - Blood", "Blood Orange", "Orange Sanguine", "fruit", "tunisian", 46, 0.9, 11, 0.1, 180, { fiber: 2.2, sugar: 9, aliases: ["برتقال دم"] }],
  ["Orange - Mandarin", "Mandarin Orange", "Mandarine", "fruit", "tunisian", 53, 0.8, 13.3, 0.3, 100, { fiber: 1.8, sugar: 10.6, aliases: ["ماندرين"] }],
  ["Tangerine", "Tangerine", "Clémentine", "fruit", "tunisian", 44, 0.7, 11.5, 0.2, 90, { fiber: 1.7, sugar: 9, aliases: ["كلمنتين", "يوسفي"] }],
  ["Clementine", "Clementine", "Clémentine", "fruit", "tunisian", 47, 0.9, 12, 0.2, 85, { fiber: 1.7, sugar: 9.2, aliases: ["كلمنتين"] }],
  ["Grapefruit", "Grapefruit", "Pamplemousse", "fruit", "tunisian", 42, 0.8, 10.7, 0.1, 200, { fiber: 1.6, sugar: 6.9, aliases: ["جريب فروت"] }],
  ["Grapefruit - Red", "Red Grapefruit", "Pamplemousse Rouge", "fruit", "tunisian", 40, 0.8, 10, 0.1, 200, { fiber: 1.5, sugar: 6.5, aliases: ["جريب فروت أحمر"] }],
  ["Lemon", "Lemon", "Citron", "fruit", "tunisian", 29, 1.1, 9, 0.3, 58, { fiber: 2.8, sugar: 2.5, aliases: ["ليمون"] }],
  ["Lime", "Lime", "Citron Vert", "fruit", "tunisian", 30, 0.7, 10.5, 0.2, 67, { fiber: 2.8, sugar: 1.7, aliases: ["ليمون أخضر", "لايم"] }],
  ["Watermelon", "Watermelon", "Pastèque", "fruit", "tunisian", 30, 0.6, 7.6, 0.2, 286, { fiber: 0.4, sugar: 6, aliases: ["دلاع"] }],
  ["Cantaloupe", "Cantaloupe", "Cantaloup", "fruit", "tunisian", 34, 0.8, 8.2, 0.2, 160, { fiber: 0.9, sugar: 7.9, aliases: ["شمام كنتالوب"] }],
  ["Honeydew Melon", "Honeydew Melon", "Melon Miellé", "fruit", "tunisian", 36, 0.5, 9, 0.1, 170, { fiber: 0.8, sugar: 8, aliases: ["شمام عسلي"] }],
  ["Galia Melon", "Galia Melon", "Melon Galia", "fruit", "tunisian", 34, 0.8, 8, 0.2, 170, { fiber: 0.9, sugar: 7.5, aliases: ["شمام غاليا"] }],
  ["Strawberry", "Strawberry", "Fraise", "fruit", "tunisian", 32, 0.7, 7.7, 0.3, 150, { fiber: 2, sugar: 4.9, aliases: ["فراولة"] }],
  ["Blueberry", "Blueberry", "Myrtille", "fruit", "tunisian", 57, 0.7, 14.5, 0.3, 150, { fiber: 2.4, sugar: 10, aliases: ["توت أزرق"] }],
  ["Raspberry", "Raspberry", "Framboise", "fruit", "tunisian", 52, 1.2, 11.9, 0.7, 120, { fiber: 6.5, sugar: 4.4, aliases: ["توت أحمر"] }],
  ["Blackberry", "Blackberry", "Mûre", "fruit", "tunisian", 43, 1.4, 9.6, 0.5, 140, { fiber: 5.3, sugar: 4.9, aliases: ["توت أسود"] }],
  ["Cranberry", "Cranberry", "Canneberge", "fruit", "tunisian", 46, 0.5, 12.2, 0.1, 100, { fiber: 4.6, sugar: 4, aliases: ["توت كراني"] }],
  ["Grape", "Grape", "Raisin", "fruit", "tunisian", 69, 0.7, 18, 0.2, 150, { fiber: 0.9, sugar: 15.5, aliases: ["عنب"] }],
  ["Grape - Red", "Red Grape", "Raisin Rouge", "fruit", "tunisian", 70, 0.7, 18.1, 0.2, 150, { fiber: 0.9, sugar: 15.5, aliases: ["عنب أحمر"] }],
  ["Grape - Green", "Green Grape", "Raisin Vert", "fruit", "tunisian", 67, 0.6, 17.2, 0.2, 150, { fiber: 0.9, sugar: 15, aliases: ["عنب أخضر"] }],
  ["Grape - Black", "Black Grape", "Raisin Noir", "fruit", "tunisian", 72, 0.7, 18.5, 0.2, 150, { fiber: 0.9, sugar: 16, aliases: ["عنب أسود"] }],
  ["Peach", "Peach", "Pêche", "fruit", "tunisian", 39, 0.9, 9.5, 0.3, 150, { fiber: 1.5, sugar: 8.4, aliases: ["دراق", "خوخ"] }],
  ["Peach - White", "White Peach", "Pêche Blanche", "fruit", "tunisian", 39, 0.9, 9.8, 0.2, 150, { fiber: 1.5, sugar: 8.5, aliases: ["خوخ أبيض"] }],
  ["Nectarine", "Nectarine", "Nectarine", "fruit", "tunisian", 44, 1.1, 10.5, 0.3, 140, { fiber: 1.7, sugar: 7.9, aliases: ["نكتارين"] }],
  ["Plum", "Plum", "Prune", "fruit", "tunisian", 46, 0.7, 11.4, 0.3, 70, { fiber: 1.4, sugar: 9.6, aliases: ["برقوق"] }],
  ["Plum - Black", "Black Plum", "Prune Noire", "fruit", "tunisian", 47, 0.7, 11.6, 0.3, 70, { fiber: 1.5, sugar: 9.8, aliases: ["برقوق أسود"] }],
  ["Plum - Red", "Red Plum", "Prune Rouge", "fruit", "tunisian", 45, 0.7, 11, 0.3, 70, { fiber: 1.4, sugar: 9.2, aliases: ["برقوق أحمر"] }],
  ["Cherry", "Cherry", "Cerise", "fruit", "tunisian", 50, 1, 12.2, 0.3, 120, { fiber: 2.1, sugar: 8.5, aliases: ["كرز"] }],
  ["Cherry - Sweet", "Sweet Cherry", "Cerise Douce", "fruit", "tunisian", 63, 1.1, 16, 0.2, 120, { fiber: 2.1, sugar: 12.8, aliases: ["كرز حلو"] }],
  ["Cherry - Sour", "Sour Cherry", "Griotte", "fruit", "tunisian", 50, 1, 12, 0.3, 100, { fiber: 1.6, sugar: 8.5, aliases: ["كرز حامض"] }],
  ["Mango", "Mango", "Mangue", "fruit", "tunisian", 60, 0.8, 15, 0.4, 200, { fiber: 1.6, sugar: 13.7, aliases: ["مانجو", "مANGESO"] }],
  ["Mango - Alphonso", "Alphonso Mango", "Mangue Alphonso", "fruit", "tunisian", 60, 0.8, 14.5, 0.4, 200, { fiber: 1.5, sugar: 13, aliases: ["مانجو ألفونسو"] }],
  ["Pineapple", "Pineapple", "Ananas", "fruit", "tunisian", 50, 0.5, 13.1, 0.1, 165, { fiber: 1.4, sugar: 9.9, aliases: ["أناناس"] }],
  ["Papaya", "Papaya", "Papaye", "fruit", "tunisian", 43, 0.5, 10.8, 0.3, 200, { fiber: 1.7, sugar: 7.8, aliases: ["بابايا"] }],
  ["Kiwi", "Kiwi", "Kiwi", "fruit", "tunisian", 61, 1.1, 14.7, 0.5, 75, { fiber: 3, sugar: 9, aliases: ["كيوي"] }],
  ["Kiwi - Golden", "Golden Kiwi", "Kiwi Doré", "fruit", "tunisian", 63, 1.2, 15, 0.5, 75, { fiber: 2.5, sugar: 10, aliases: ["كيوي ذهبي"] }],
  ["Pomegranate", "Pomegranate", "Grenade", "fruit", "tunisian", 83, 1.7, 18.7, 1.2, 200, { fiber: 4, sugar: 13.7, aliases: ["رمان"] }],
  ["Fig", "Fig", "Figue", "fruit", "tunisian", 74, 0.8, 19.2, 0.3, 60, { fiber: 2.9, sugar: 16, aliases: ["تين"] }],
  ["Fig - Fresh", "Fresh Fig", "Figue Fraîche", "fruit", "tunisian", 74, 0.8, 19.2, 0.3, 60, { fiber: 2.9, sugar: 16, aliases: ["تين طازج"] }],
  ["Fig - Dried", "Dried Fig", "Figue Séchée", "fruit", "tunisian", 249, 3.3, 63.9, 0.9, 40, { fiber: 9.8, sugar: 47.9, aliases: ["تين مجفف"] }],
  ["Apricot", "Apricot", "Abricot", "fruit", "tunisian", 48, 1.4, 11, 0.4, 35, { fiber: 2, sugar: 9.2, aliases: ["مشمش"] }],
  ["Date - Deglet Nour", "Deglet Nour Date", "Datte Deglet Nour", "fruit", "tunisian", 277, 1.8, 75, 0.2, 15, { fiber: 3.1, sugar: 63, aliases: ["دقلع نور"] }],
  ["Date - Medjool", "Medjool Date", "Datte Medjool", "fruit", "tunisian", 277, 1.8, 75, 0.2, 24, { fiber: 3, sugar: 66, aliases: ["تمر ميدجول"] }],
  ["Date - Fresh", "Fresh Date", "Datte Fraîche", "fruit", "tunisian", 142, 1.9, 36, 0.2, 20, { fiber: 3.5, sugar: 30, aliases: ["تمر طازج"] }],
  ["Date - Kenta", "Kenta Date", "Datte Kenta", "fruit", "tunisian", 268, 2.5, 68, 0.2, 15, { fiber: 4, sugar: 58, aliases: ["تمر كنتا"] }],
  ["Avocado", "Avocado", "Avocat", "fruit", "tunisian", 160, 2, 8.5, 14.7, 100, { fiber: 6.7, sugar: 0.7, aliases: ["أفوكادو"] }],
  ["Avocado - Hass", "Hass Avocado", "Avocat Hass", "fruit", "tunisian", 160, 2, 8.5, 14.7, 100, { fiber: 6.7, sugar: 0.7, aliases: ["أفوكادو هاس"] }],
  ["Coconut - Fresh", "Fresh Coconut", "Noix de Coco Fraîche", "fruit", "tunisian", 354, 3.3, 15.2, 33.5, 80, { fiber: 9, sugar: 6.2, aliases: ["جوز الهند طازج"] }],
  ["Coconut - Meat", "Coconut Meat", "Chair de Coco", "fruit", "tunisian", 354, 3.3, 15.2, 33.5, 40, { fiber: 9, sugar: 6.2, aliases: ["لحم جوز الهند"] }],
  ["Coconut Water", "Coconut Water", "Eau de Coco", "beverages", "tunisian", 19, 0.7, 3.7, 0.2, 250, { fiber: 1.1, sugar: 2.6, aliases: ["ماء جوز الهند"] }],
  ["Passion Fruit", "Passion Fruit", "Fruit de la Passion", "fruit", "tunisian", 97, 2.2, 23.4, 0.7, 50, { fiber: 10.4, sugar: 11.2, aliases: ["فاكهة الآلام", "ماراكويا"] }],
  ["Guava", "Guava", "Goyave", "fruit", "tunisian", 68, 2.6, 14.3, 1, 100, { fiber: 5.4, sugar: 8.9, aliases: ["جوافة"] }],
  ["Lychee", "Lychee", "Litchi", "fruit", "tunisian", 66, 0.8, 16.5, 0.4, 100, { fiber: 1.3, sugar: 15.2, aliases: ["ليتشي"] }],
  ["Dragon Fruit - White", "White Dragon Fruit", "Pitaya Blanche", "fruit", "tunisian", 50, 1.8, 11, 0.1, 200, { fiber: 3, sugar: 7, aliases: ["فاكهة التنين البيضاء"] }],
  ["Dragon Fruit - Red", "Red Dragon Fruit", "Pitaya Rouge", "fruit", "tunisian", 50, 1.8, 11, 0.1, 200, { fiber: 3, sugar: 7, aliases: ["فاكهة التنين الحمراء"] }],
  ["Persimmon", "Persimmon", "Kaki", "fruit", "tunisian", 70, 0.6, 18.6, 0.3, 120, { fiber: 3.6, sugar: 12.5, aliases: ["كاكي", "خرما"] }],
  ["Star Fruit", "Star Fruit", "Carambole", "fruit", "tunisian", 31, 1, 7.3, 0.3, 100, { fiber: 2.8, sugar: 3.98, aliases: ["فاكهة النجمة", "كارامبولا"] }],
  ["Loquat", "Loquat", "Nèfle", "fruit", "tunisian", 47, 0.4, 12, 0.2, 60, { fiber: 1.7, sugar: 7, aliases: ["نفس", "أكيدنيا"] }],
  ["Mulberry", "Mulberry", "Mûre Blanche", "fruit", "tunisian", 43, 1.4, 9.8, 0.4, 100, { fiber: 1.7, sugar: 8.1, aliases: ["توت أبيض"] }],
  ["Rambutan", "Rambutan", "Ramboutan", "fruit", "tunisian", 68, 0.9, 18, 0.2, 80, { fiber: 0.9, sugar: 16, aliases: ["رامبوتان"] }],
  ["Jackfruit", "Jackfruit", "Jacquier", "fruit", "tunisian", 95, 1.7, 23, 0.6, 100, { fiber: 1.5, sugar: 19, aliases: ["جاك فروت"] }],
  ["Durian", "Durian", "Durian", "fruit", "tunisian", 147, 1.5, 27.1, 5.3, 100, { fiber: 3.8, sugar: 20, aliases: ["دوريان"] }],
  ["Pomelo", "Pomelo", "Pomelo", "fruit", "tunisian", 38, 0.8, 9.6, 0.1, 250, { fiber: 1, sugar: 6.7, aliases: ["بوميلو"] }],
  ["Quince", "Quince", "Coing", "fruit", "tunisian", 57, 0.4, 15, 0.1, 100, { fiber: 1.9, sugar: 12.5, aliases: ["سفرجل"] }],
  ["Blackcurrant", "Blackcurrant", "Cassis", "fruit", "tunisian", 63, 1.4, 15.4, 0.4, 100, { fiber: 4.3, sugar: 8, aliases: ["كاسيس", "عنب أسود"] }],
  ["Gooseberry", "Gooseberry", "Groseille", "fruit", "tunisian", 44, 0.9, 10, 0.6, 50, { fiber: 4.3, sugar: 6, aliases: ["عنب الثعلب"] }],
  ["Acerola", "Acerola", "Acerola", "fruit", "tunisian", 32, 0.4, 7.7, 0.3, 15, { fiber: 1.1, sugar: 4.4, aliases: ["أسيرولا"] }],
  ["Longan", "Longan", "Longane", "fruit", "tunisian", 60, 1.3, 15, 0.1, 80, { fiber: 1.1, sugar: 13, aliases: ["لونجان"] }],
  ["Soursop", "Soursop", "Corossol", "fruit", "tunisian", 66, 0.8, 16.8, 0.3, 150, { fiber: 3.3, sugar: 13, aliases: ["غرينادilla", "غريفولا"] }],
  ["Prickly Pear", "Prickly Pear", "Figues de Barbarie", "fruit", "tunisian", 41, 0.7, 9.6, 0.5, 100, { fiber: 3.6, sugar: 6.3, aliases: ["صبار", "الهندي"] }],
  ["Carob", "Carob", "Caroube", "fruit", "tunisian", 222, 2.9, 49, 0.6, 20, { fiber: 38.8, sugar: 35, aliases: ["خرنوب"] }],
  ["Tamarind", "Tamarind", "Tamarin", "fruit", "tunisian", 239, 2.8, 62.5, 0.6, 20, { fiber: 5.1, sugar: 38.8, aliases: ["تمر هندي"] }],
  ["Dried Raisin", "Raisin", "Raisin Sec", "fruit", "tunisian", 299, 3.1, 79.2, 0.5, 30, { fiber: 3.7, sugar: 59.2, aliases: ["زبيب"] }],
  ["Dried Apricot", "Dried Apricot", "Abricot Sec", "fruit", "tunisian", 241, 3.4, 62.6, 0.5, 30, { fiber: 7.3, sugar: 53.4, aliases: ["مشمش مجفف"] }],
  ["Dried Cranberry", "Dried Cranberry", "Canneberge Séchée", "fruit", "tunisian", 308, 0.2, 83, 1.1, 20, { fiber: 5.3, sugar: 65, aliases: ["توت كراني مجفف"] }],
  ["Dried Mango", "Dried Mango", "Mangue Séchée", "fruit", "tunisian", 314, 2.4, 78, 1.2, 30, { fiber: 2.4, sugar: 63, aliases: ["مانجو مجفف"] }],
  ["Dried Banana", "Dried Banana", "Banane Séchée", "fruit", "tunisian", 346, 3.9, 88.3, 1.1, 30, { fiber: 3.8, sugar: 47.3, aliases: ["موز مجفف"] }],
  ["Dried Apple", "Dried Apple", "Pomme Séchée", "fruit", "tunisian", 246, 1.4, 65.9, 0.3, 30, { fiber: 5.4, sugar: 57.2, aliases: ["تفاح مجفف"] }],
  ["Dried Fig", "Dried Fig", "Figue Séchée", "fruit", "tunisian", 249, 3.3, 63.9, 0.9, 40, { fiber: 9.8, sugar: 47.9, aliases: ["تين مجفف"] }],
  ["Frozen Mixed Berries", "Frozen Mixed Berries", "Fruits Rouges Surgelés", "fruit", "tunisian", 50, 1, 12, 0.3, 100, { fiber: 3, sugar: 8, aliases: ["فواكه مجمدة"] }],
  ["Frozen Mango", "Frozen Mango", "Mangue Surgelée", "fruit", "tunisian", 60, 0.8, 15, 0.4, 100, { fiber: 1.6, sugar: 13.7, aliases: ["مانجو مجمد"] }],
  ["Frozen Strawberry", "Frozen Strawberry", "Fraise Surgelée", "fruit", "tunisian", 32, 0.7, 7.7, 0.3, 100, { fiber: 2, sugar: 4.9, aliases: ["فراولة مجمدة"] }],
  ["Apple Juice", "Apple Juice", "Jus de Pomme", "beverages", "tunisian", 46, 0.1, 11.3, 0.1, 250, { sugar: 10.4, aliases: ["عصير تفاح"] }],
  ["Orange Juice", "Orange Juice", "Jus d'Orange", "beverages", "tunisian", 45, 0.7, 10.4, 0.2, 250, { fiber: 0.2, sugar: 8.4, aliases: ["عصير برتقال"] }],
  ["Grape Juice", "Grape Juice", "Jus de Raisin", "beverages", "tunisian", 61, 0.4, 15, 0.1, 250, { sugar: 13.8, aliases: ["عصير عنب"] }],
  ["Pineapple Juice", "Pineapple Juice", "Jus d'Ananas", "beverages", "tunisian", 53, 0.4, 13, 0.1, 250, { sugar: 11, aliases: ["عصير أناناس"] }],
  ["Pomegranate Juice", "Pomegranate Juice", "Jus de Grenade", "beverages", "tunisian", 54, 0.2, 13, 0.3, 250, { sugar: 12.3, aliases: ["عصير رمان"] }],
  ["Mango Juice", "Mango Juice", "Jus de Mangue", "beverages", "tunisian", 51, 0.3, 13, 0.1, 250, { sugar: 12, aliases: ["عصير مانجو"] }],
  ["Prune Juice", "Prune Juice", "Jus de Pruneaux", "beverages", "tunisian", 71, 0.6, 17.5, 0.1, 250, { fiber: 1.2, sugar: 16, aliases: ["عصير برقوق"] }],
  ["Cranberry Juice", "Cranberry Juice", "Jus de Canneberge", "beverages", "tunisian", 46, 0.4, 12, 0.1, 250, { sugar: 11, aliases: ["عصير كرانبيري"] }],
  ["Grapefruit Juice", "Grapefruit Juice", "Jus de Pamplemousse", "beverages", "tunisian", 39, 0.5, 9.2, 0.1, 250, { sugar: 8.4, aliases: ["عصير جريب فروت"] }],
  ["Lemon Juice", "Lemon Juice", "Jus de Citron", "beverages", "tunisian", 22, 0.4, 6.9, 0.2, 50, { fiber: 0.3, sugar: 2.5, aliases: ["عصير ليمون"] }],
  ["Tomato Juice", "Tomato Juice", "Jus de Tomate", "beverages", "tunisian", 18, 0.9, 3.9, 0.1, 250, { fiber: 0.4, sugar: 2.6, aliases: ["عصير طماطم"] }],
  ["Carrot Juice", "Carrot Juice", "Jus de Carotte", "beverages", "tunisian", 41, 0.9, 9.6, 0.2, 250, { fiber: 1.5, sugar: 5.5, aliases: ["عصير جزر"] }],
  ["Beetroot Juice", "Beetroot Juice", "Jus de Betterave", "beverages", "tunisian", 43, 1, 10, 0.1, 250, { fiber: 1, sugar: 7, aliases: ["عصير بنجر"] }],
  ["Watermelon Juice", "Watermelon Juice", "Jus de Pastèque", "beverages", "tunisian", 30, 0.4, 7.5, 0.1, 250, { sugar: 6, aliases: ["عصير دلاع"] }],
  ["Guava Juice", "Guava Juice", "Jus de Goyave", "beverages", "tunisian", 53, 0.4, 13, 0.1, 250, { sugar: 11, aliases: ["عصير جوافة"] }],
  ["Mixed Fruit Juice", "Mixed Fruit Juice", "Jus de Fruits Mélangés", "beverages", "tunisian", 45, 0.5, 11, 0.1, 250, { sugar: 10, aliases: ["عصير فواكه مشكل"] }],
];

fruits.forEach(([name, en, fr, cat, org, cal, pro, carb, fat, srv, opts]) => {
  foods.push(makeFood(name, en, fr, cat, org, cal, pro, carb, fat, srv, opts));
});

console.log(`Fruits: ${fruits.length}`);
