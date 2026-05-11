#!/usr/bin/env bun
/**
 * Massive Food Database Generator
 * Generates 5000+ foods for Supabase global_foods table import
 * Usage: bun run scripts/generate-food-db.ts
 */

import { writeFileSync } from "fs";
import { randomUUID } from "crypto";

// ============================================================
// Compact food format: [cat, orig, brand, kcal, prot, carb, fat, fiber, sugar, sodium, serving_g, name_en, name_fr, name_ar, ...aliases]
// cat = category, orig = "T" (tunisian) | "P" (packaged) | "I" (imported/international)
// ============================================================

type FoodRow = [
  string,   // category
  string,   // origin: T=tunisian, P=packaged, I=international
  string,   // brand (empty if none)
  number,   // calories_per_100g
  number,   // protein_per_100g
  number,   // carbs_per_100g
  number,   // fats_per_100g
  number,   // fiber_per_100g
  number,   // sugar_per_100g
  number,   // sodium_per_100g (mg)
  number,   // typical_serving_grams
  string,   // name_en (used as primary name)
  string,   // name_fr
  string,   // name_ar
  ...string[] // aliases
];

const now = new Date().toISOString().replace("T", " ").replace("Z", "+00");

function toRow(f: FoodRow): string {
  const [cat, orig, brand, kcal, prot, carb, fat, fiber, sugar, sodium, serving, nameEn, nameFr, nameAr, ...aliases] = f;
  const origin = orig === "T" ? "tunisian" : orig === "P" ? "packaged" : "international";
  const id = randomUUID();
  const brandVal = brand || "";
  const aliasesJson = JSON.stringify(aliases.filter(a => a.length > 0));
  return `${id},${nameEn},${nameEn},${nameFr},${cat},${origin},${brandVal},,${kcal.toFixed(2)},${prot.toFixed(2)},${carb.toFixed(2)},${fat.toFixed(2)},${fiber.toFixed(2)},${sugar.toFixed(2)},${sodium.toFixed(2)},${serving},${aliasesJson},,${now},${now},active`;
}

// ============================================================
// 1. TUNISIAN TRADITIONAL DISHES (~200)
// ============================================================
const tunisianDishes: FoodRow[] = [
  // Couscous variants
  ["couscous","T","",225,16.8,27,7.5,2.5,0.8,380,400,"Couscous with Beef","Couscous au Bœuf","كسكس باللحم","beef couscous","kosksi bil lahem"],
  ["couscous","T","",198,16.2,27.5,4.8,2.2,0.5,320,250,"Couscous with Chicken","Couscous au Poulet","كسكس بالدجاج","chicken couscous","kosksi bil djaj"],
  ["couscous","T","",150,5.2,32,1.8,3.5,2,180,200,"Couscous with Vegetables","Couscous aux Légumes","كسكس بالخضار","vegetable couscous","kosksi"],
  ["couscous","T","",248,14.5,25.5,9.8,2.5,0.5,380,280,"Couscous with Merguez","Couscous aux Merguez","كسكس بالمركاز","merguez couscous"],
  ["couscous","T","",215,14.5,28,6.2,2.8,0.5,350,250,"Couscous with Lamb","Couscous à l'Agneau","كسكس بالغنم","lamb couscous","kosksi bil ghanem"],
  ["couscous","T","",195,13.2,26.5,5,2.5,0.5,340,380,"Couscous with Turkey","Couscous à la Dinde","كسكس بالديك الرومي","turkey couscous"],
  ["couscous","T","",185,12,28,4.5,3,1,320,300,"Couscous with Fish","Couscous au Poisson","كسكس بالسمك","fish couscous"],
  ["couscous","T","",165,8.5,30,2.8,3,1.2,280,250,"Couscous with Chickpeas","Couscous aux Pois Chiches","كسكس بالحمص","couscous chickpeas"],
  ["couscous","T","",178,9.5,29,3.5,2.8,0.8,310,270,"Couscous with Seven Vegetables","Couscous aux Sept Légumes","كسكس بسبع خضروات","seven vegetable couscous"],

  // Tagines / Stews
  ["tagines","T","",235,18.5,8.2,14.2,2.5,3,680,200,"Tunisian Tagine with Lamb","Tajine Tunisien à l'Agneau","طاجن باللحم","tajine","tajine lam"],
  ["tagines","T","",198,19.2,7.8,9.5,2,2.5,620,200,"Tunisian Tagine with Chicken","Tajine au Poulet","طاجن بالدجاج","chicken tagine"],
  ["tagines","T","",175,12.5,10.5,11,2.5,3,580,200,"Tunisian Tagine with Potatoes","Tajine aux Pommes de Terre","طاجن بالبطاطا","potato tagine"],
  ["tagines","T","",185,10.5,8.2,12.8,2,3.5,620,200,"Ojja with Merguez","Ojja aux Merguez","عجة بالمركاز","ojja merguez","shakshuka merguez"],
  ["tagines","T","",155,9.5,8.5,10.2,2,3,550,200,"Ojja with Eggs","Ojja aux Œufs","عجة بالبيض","ojja","shakshuka"],
  ["tagines","T","",195,17.5,8,10.5,2.5,2,600,280,"Nwanoua","Nwanoua","نوانوا","nwanoua","tunisian stew"],
  ["tagines","T","",175,12.5,10.5,11,2.5,3,580,300,"Pkaïla","Pkaïla","بكايلا","pkaïla","spinach stew"],
  ["tagines","T","",165,8.2,12,8.5,3,2,450,250,"Mloukhia","Mloukhia","ملوخية","molokhia","jute stew"],
  ["tagines","T","",188,15,6.5,12.5,2,2.5,650,200,"Tajine Zitoune","Tajine aux Olives","طاجن بالزيتون","olive tagine"],
  ["tagines","T","",205,16.5,7.2,13,2.2,2.8,680,200,"Charmoula","Charmoula","شرمولة","charmoula","tunisian sauce dish"],
  ["tagines","T","",195,14.8,8.5,12,2,2.5,620,250,"Osban","Osban","عصبان","osban","stuffed tripe"],
  ["tagines","T","",178,12.5,9.8,10.5,2.5,3,550,250,"Bamia","Bamia","بامية","bamia","okra stew"],
  ["tagines","T","",210,18,5.5,14,1.5,2,720,200,"Mtabga","Mtabga","متبقة","mtabga","tunisian stuffed pastry"],
  ["tagines","T","",195,15.2,6.8,13.5,2,2,650,220,"Hout Mella","Hout Mella","هوت ملا","hout mella","tunisian fish stew"],
  ["tagines","T","",225,16.8,5.5,16.2,1.8,2.5,750,200,"Tfaya","Tfaya","تقاوة","tfaya","onion date tagine"],
  ["tagines","T","",205,14.5,7.2,14,2,3,680,250,"Mhamsa","Mhamsa","محاصة","mhamsa","tunisian stew"],
  ["tagines","T","",185,12,10.5,11.5,3,2.5,580,300,"Chorba Frik","Chorba Frik","شربة فريك","chorba","freekeh soup"],
  ["tagines","T","",168,10.2,11.5,9.8,2.5,2,480,250,"Chorba","Chorba","شربة","chorba tunisienne","tunisian soup"],
  ["tagines","T","",175,13.5,8.8,11.2,2.2,2.5,620,200,"Tunisian Stew with Beans","Ragoût Tunisien aux Haricots","طواجن بالفاصوليا","bean stew"],
  ["tagines","T","",192,15.5,7.5,12.8,2,2.8,650,200,"Tunisian Kefta Stew","Tajine aux Kefta","طاجن بالكفتة","kefta tagine"],

  // Grilled meats
  ["grilledMeats","T","",178,26.5,0,7.2,0,0,85,200,"Grilled Chicken","Poulet Grillé","دجاج مشوي","grilled chicken","djaj meshwi"],
  ["grilledMeats","T","",342,25.8,0,26.5,0,0,95,100,"Grilled Lamb Chops","Côtes d'Agneau Grillées","مقطعات غنم مشوية","lamb chops","mechoui"],
  ["grilledMeats","T","",298,28.5,0,19.8,0,0,90,150,"Mechoui Lamb","Méchoui d'Agneau","مشوي غنم","mechoui","roasted lamb"],
  ["grilledMeats","T","",295,14.2,2.5,25.8,0.3,0.5,780,80,"Merguez Sausage","Merguez Tunisienne","مركاز تونسي","merguez","merguez sausage"],
  ["grilledMeats","T","",245,16.5,8.5,16,0.5,0.5,520,180,"Meatballs Tunisian Style","Boulettes Tunisiennes","كفتة تونسية","tunisian meatballs","kafta"],
  ["grilledMeats","T","",265,22,0,19.5,0,0,100,120,"Grilled Lamb Kebab","Brochette d'Agneau","دجاج مشوي","lamb kebab","brochette agneau"],
  ["grilledMeats","T","",195,28,0.5,8.5,0,0,75,150,"Grilled Turkey","Dinde Grillée","ديك رومي مشوي","grilled turkey"],
  ["grilledMeats","T","",225,18.5,2,16.5,0,0,110,120,"Grilled Beef Kebab","Brochette de Bœuf","شاورما لحم","beef kebab","brochette"],
  ["grilledMeats","T","",210,15.5,3,15.8,0.2,0.5,650,100,"Grilled Liver","Foie Grillé","كبد مشوي","grilled liver"],
  ["grilledMeats","T","",285,18,0,23,0,0,105,100,"Lamb Ribs Grill","Côtes de Mouton","ضلوع غنم مشوية","lamb ribs"],
  ["grilledMeats","T","",172,30,0,5.5,0,0,80,200,"Chicken Breast Grilled","Poitrine de Poulet Grillée","صدور دجاج مشوية","chicken breast grilled"],
  ["grilledMeats","T","",255,15,1.5,21,0,0,120,100,"Grilled Steak","Steak Grillé","ستيك مشوي","steak"],

  // Seafood
  ["seafood","T","",118,22.5,0,3.2,0,0,520,150,"Grilled Fish Daurade","Daurade Grillée","دنيس مشوي","sea bream","daurade","denis meshwi"],
  ["seafood","T","",165,19.2,4.5,8.2,0,0.6,520,200,"Grilled Fish Kebab","Brochette de Poisson","بروكت سمك","fish kebab","brochette poisson"],
  ["seafood","T","",112,23,0,2,0,0,380,150,"Grilled Sea Bream","Loups de Mer Grillé","مرجان مشوي","sea bass"],
  ["seafood","T","",145,20.5,0,6.5,0,0,480,150,"Grilled Sardines","Sardines Grillées","سردين مشوي","sardines grilled"],
  ["seafood","T","",165,18,2,9,0,0,550,150,"Fried Calamari","Calamars Frits","حبار مقلي","fried squid","calamari"],
  ["seafood","T","",130,25,0,3.5,0,0,420,150,"Shrimp Grilled","Crevettes Grillées","جمبري مشوي","grilled shrimp"],
  ["seafood","T","",210,15,5,15,0,0,580,120,"Fried Fish","Poisson Frit","سمك مقلي","fried fish"],
  ["seafood","T","",125,22,0,4,0,0,450,150,"Grilled Octopus","Poulpe Grillé","أخطبوط مشوي","octopus grilled"],
  ["seafood","T","",95,18,0,2.5,0,0,350,200,"Fish Soup","Soupe de Poisson","شربة سمك","fish soup"],
  ["seafood","T","",175,20,0,10,0,0,500,120,"Tuna Steak","Steak de Thon","ستيك تونة","tuna steak"],
  ["seafood","T","",155,22,0,7,0,0,420,150,"Grilled Red Mullet","Rouget Grillé","مرجان أحمر مشوي","red mullet"],
  ["seafood","T","",140,21,0,6,0,0,400,150,"Grilled Octopus Salad","Salade de Poulpe","سلطة أخطبوط","octopus salad"],

  // Sandwiches / Street Food
  ["sandwiches","T","",228,11.5,26.5,10.5,2,3.5,580,250,"Cassecroute Tunisien","Cassecroute","كاسكروت","cassecroute"],
  ["sandwiches","T","",255,14.5,25,12.5,1.5,3,650,220,"Shawarma Tunisia","Chawarma","شاورما","shawarma"],
  ["sandwiches","T","",295,12.5,30,14,2,4,720,180,"Fricassé","Fricassé","فريكاسي","fricassé","frissee"],
  ["sandwiches","T","",275,13,28,13.5,1.8,3.5,680,180,"Fricassé with Tuna","Fricassé au Thon","فريكاسي بالتونة","fricassé thon"],
  ["sandwiches","T","",265,11.5,32,12,2,3,620,200,"Fricassé with Egg","Fricassé à l'Œuf","فريكاسي بالبيض","fricassé egg"],
  ["sandwiches","T","",235,10.5,28,10.5,1.5,3,580,200,"Mlawi with Tuna","Mlawi au Thon","ملوي بالتونة","mlawi thon"],
  ["sandwiches","T","",225,9.5,30,9.5,1.5,3,520,200,"Mlawi with Egg","Mlawi aux Œufs","ملوي بالبيض","mlawi egg"],
  ["sandwiches","T","",245,12,27,11.5,2,3.5,600,220,"Sfaxi Sandwich","Sandwich Sfaxien","ساندويتش صفاقسي","sfaxi sandwich"],
  ["sandwiches","T","",235,10.5,28,10.5,1.8,3,580,200,"Mlawi with Cheese","Mlawi au Fromage","ملوي بالجبنة","mlawi cheese"],
  ["sandwiches","T","",215,8.5,32,8.5,1.5,3,500,180,"Mlawi Plain","Mlawi Simple","ملوي عادي","mlawi plain"],
  ["sandwiches","T","",258,14.5,25,12,1.5,3,650,220,"Doner Kebab","Doner Kebab","دونر كباب","doner"],
  ["sandwiches","T","",235,11,27,11,2,3.5,620,200,"Falafel Wrap","Falafel Wrap","فلافل","falafel sandwich"],
  ["sandwiches","T","",220,9.5,28,10,2,3,550,180,"Baguette Sandwich Tunisian","Sandwich Baguette Tunisien","ساندويتش باغيت","baguette sandwich"],

  // Salads
  ["salads","T","",85,3.2,8.5,4.8,2.5,3,380,100,"Mechouia Salad","Salade Mechouia","سلطة مشوية","mechouia","grilled salad"],
  ["salads","T","",95,2.5,7,7.5,2,2.5,420,100,"Tunisian Salad","Salade Tunisienne","سلطة تونسية","tunisian salad"],
  ["salads","T","",78,3.5,8,4,3,3.5,350,120,"Slata Batata","Salade de Pommes de Terre","سلطة بطاطا","potato salad tunisian"],
  ["salads","T","",65,2,6,4.5,2.5,3,320,100,"Zitoun Salad","Salade d'Oliviers","سلطة زيتون","olive salad"],
  ["salads","T","",45,1.5,8,1.5,2,4,280,100,"Slata Mekla","Salade Méklé","سلطة مقلية","fried salad"],
  ["salads","T","",72,2.8,7.5,4.2,2.5,3.5,380,120,"Salade de Concombre","Salade de Concombre","سلطة خيار","cucumber salad"],
  ["salads","T","",55,1.8,9,2,2,5.5,250,100,"Slata Frik","Salade de Frik","سلطة فريك","frikeh salad"],

  // Pastries & Sweets
  ["pastries","T","",285,8.5,22,18.5,1.5,5,320,120,"Brik à l'Oeuf","Brik à l'Œuf","بريك بالبيض","brik","brick"],
  ["pastries","T","",425,6.5,48.2,24.5,2,28,180,50,"Baklava","Baklava","بقلاوة","baklawa","honey pastry"],
  ["pastries","T","",458,5.2,55.5,25.5,1.5,32,150,45,"Chebakia","Chebakia","شباكية","chebakia"],
  ["pastries","T","",385,5.8,58.5,16.2,1.2,22,120,70,"Makroudh","Makroudh","مقروض","makroud","date pastry"],
  ["pastries","T","",420,6.5,48,23,1.2,25,160,40,"Kaab Ghzala","Kaab Ghzala","كعب غزالة","gazelle horn","kaab ghzala"],
  ["pastries","T","",395,5.2,55.8,17.5,1.2,20,150,45,"Maamoul Dates","Maamoul aux Dattes","معمول بالتمر","maamoul","date cookies"],
  ["pastries","T","",378,3.5,62.5,13.8,1,42,100,40,"Zlabia","Zlabia","زلابية","zlabia","honey spiral"],
  ["pastries","T","",468,0,12.5,52.8,1.5,35,180,40,"Tunisian Halwa","Halwa Tunisienne","حلوى تونسية","halwa","halva"],
  ["pastries","T","",395,5.8,58.2,16.5,1.2,19.8,150,45,"Kaak Warka","Kaak Warka","كعك ورقة","kaak warka"],
  ["pastries","T","",385,5.5,55,16.5,1.5,18,165,60,"Saïda Kaak","Kaak Saïda","سعيدة كعك","saida kaak"],
  ["pastries","T","",312,5.8,48.2,11.5,1.2,12.5,210,80,"Bambalouni","Bambalouni","بامبلوني","bambalouni","tunisian donut"],
  ["pastries","T","",365,4.8,52,17.5,1,28,140,50,"Samsa Tunisian","Samsa Tunisienne","سمسا","samsa"],
  ["pastries","T","",415,5.5,48,22,1.5,25,170,45,"Mhancha","Mhancha","محنجة","mhancha","snake pastry"],
  ["pastries","T","",388,6.2,56,16.8,1.2,22,155,50,"Bouza","Bouza","بوزة","bouza","tunisian sweet"],
  ["pastries","T","",355,5,52,15.5,1.5,20,145,55,"Makroud Semolina","Makroud Semoule","مقروض سليق","makroud semolina"],
  ["pastries","T","",185,4.8,32.5,5,2,18,120,200,"Assidat Zgougou","Assidat Zgougou","عصيدة زقوقو","assidat","zgougou"],
  ["pastries","T","",435,5.8,50,24,1.2,28,175,45,"Baklawa Tunisian","Baklawa Tunisienne","بقلاوة تونسية","tunisian baklava"],
  ["pastries","T","",340,4.5,58,11.5,0.8,22,130,60,"Yoyo Tunisian","Yoyo Tunisien","يويو","yoyo pastry"],

  // Soups
  ["soups","T","",125,6.2,18.5,3.5,3,2.5,580,300,"Lablabi","Lablabi","لبلابي","chickpea soup","lablebi"],
  ["soups","T","",95,6.8,8.2,4.5,2.5,1.5,450,250,"Mloukhia","Mloukhia","ملوخية","jute stew"],
  ["soups","T","",168,10.2,11.5,9.8,2.5,2,480,250,"Chorba Frik","Chorba Frik","شربة فريك","chorba"],
  ["soups","T","",142,8.5,12,7.5,2,1.5,420,250,"Chorba","Chorba","شربة","tunisian soup"],
  ["soups","T","",155,9,14,7,2.5,2,520,300,"Haleem","Haleem","حليم","haleem"],
  ["soups","T","",175,12.5,10.5,10,2.5,2,580,250,"Soupe de Poisson","Soupe de Poisson","شربة سمك","fish soup"],

  // Breads
  ["breads","T","",265,9.2,54.5,2.8,2.5,1.5,480,200,"Tabouna Bread","Pain Tabouna","خبز طابونة","tabouna","tunisian bread"],
  ["breads","T","",275,8.5,52,3.2,2.5,1.2,520,80,"Kesra Bread","Pain Kesra","كسرة","kesra","tunisian flatbread"],
  ["breads","T","",312,7.8,48.5,10.5,2,1.5,580,150,"Mlawi Bread","Mlawi","ملوي","mlawi","tunisian pancake"],
  ["breads","T","",295,8.2,50,8.5,2.2,1.5,550,100,"Bread Mtabga","Mtabga","متبقة خبز","mtabga bread"],
  ["breads","T","",268,7.5,53,3,2.8,1.5,490,180,"Boutarga Bread","Pain à la Poutargue","خبز بوتارغ","bread boutarga"],
  ["breads","T","",285,9,49.5,6.5,2.5,1.5,520,120,"Semolina Bread","Pain à la Semoule","خبز سليق","semolina bread"],
  ["breads","T","",320,8,48,12,2,1.5,580,60,"Mille-Feuille Bread","Mille-Feuille","ميل فوي","mille-feuille bread"],

  // Dips & Condiments
  ["condiments","T","",50,2,6,2,1.5,0.5,680,15,"Harissa Sauce","Harissa","هريسة","harissa"],
  ["condiments","P","",145,3.8,11.5,8.5,1.5,2,520,15,"SICAM Harissa","Harissa SICAM","هريسة سيكام","sicam harissa"],
  ["condiments","P","",148,4.2,12.8,8.8,1.2,1.5,480,15,"SICAM Harissa Jar","Harissa Pot SICAM","هريسة سيكام قارورة","sicam harissa jar"],
  ["condiments","P","",138,3.8,11.5,8.2,1.2,1.5,450,15,"SICAM Harissa Mild","Harissa Douce SICAM","هريسة سيكام خفيفة","sicam mild harissa"],
  ["condiments","P","",145,4.5,12.5,8.5,1.5,2,520,15,"SICAM Harissa Tube","Harissa Tube SICAM","هريسة سيكام أنبوب","sicam harissa tube"],
  ["condiments","T","",298,2.5,4.5,28,0,0,580,10,"Tunisian Olive Oil","Huile d'Olive Tunisienne","زيت زيتون تونسي","olive oil tunisian"],
  ["condiments","T","",884,0,0,100,0,0,0,14,"Olive Oil Extra Virgin","Huile d'Olive Extra Vierge","زيت زيتون بكر","extra virgin olive oil"],
  ["condiments","T","",66,0.5,4,6,3.5,0.5,420,5,"Mustard Tunisian","Moutarde","خردل","mustard"],
  ["condiments","T","",120,1.5,15,5,1,10,380,15,"Date Paste","Pâte de Dattes","معجون تمر","date paste","date spread"],
  ["condiments","P","",320,5,6,30,3,0.5,15,15,"Numidia Olive Paste","Pâte d'Olive Numidia","معجون زيتون نوميديا","numidia tapenade"],
  ["condiments","T","",180,2.5,20,9,2.5,12,350,30,"Tunisian Tomato Paste","Concentré de Tomates","معجون طماطم","tomato paste"],
  ["condiments","T","",75,1.5,12,2.5,2,8,580,20,"Tunisian Relish","Ragoût de Légumes","صلصة","relish"],
  ["condiments","P","",275,1.8,69.5,0.5,2.2,65,15,30,"Date Paste SICAM","Pâte de Dattes SICAM","معجون تمر سيكام","sicam date paste"],
  ["condiments","T","",375,10.5,41.2,14.5,11.2,0,100,5,"Caraway Seeds","Graines de Carvi","بابونج كراوية","caraway seeds"],
  ["condiments","T","",298,11.8,52.2,12,12.5,0,110,5,"Coriander Powder","Poudre de Coriandre","كزبرة مطحونة","coriander powder"],

  // Desserts
  ["desserts","T","",345,5.8,42.5,17,1,19.8,150,95,"Waffle with Chocolate","Gaufre au Chocolat","وافل شوكولاتة","chocolate waffle"],
  ["desserts","T","",285,6.2,36,13.5,1,15,120,80,"Waffle Plain","Gaufre Simple","وافل عادي","plain waffle"],
  ["desserts","T","",195,3.5,23.5,9.5,0.5,18,80,60,"Ice Cream Chocolate","Glace Chocolat","آيس كريم شوكولاتة","chocolate ice cream"],
  ["desserts","T","",185,3.2,24,8.5,0.5,20,75,60,"Ice Cream Vanilla","Glace Vanille","آيس كريم فانيلا","vanilla ice cream"],
  ["desserts","T","",318,6.2,42.5,14,1,22,95,100,"Crepe with Nutella","Crêpe Nutella","كريب نوتيلا","nutella crepe"],
  ["desserts","T","",210,4.5,32,7.5,0.5,18,85,120,"Mhalbiya","Mhalbiya","محلبية","rice pudding"],
  ["desserts","T","",225,5,28,10.5,0.8,22,90,100,"Bouza Ice Cream","Bouza Glacée","بوزة","bouza ice cream"],
  ["desserts","T","",195,3.8,35,4.5,0.5,28,65,100,"Tunisian Cake","Gâteau Tunisien","كعك تونسي","tunisian cake"],

  // Drinks - Tunisian
  ["beverages","T","",45,0.8,10.5,0.2,0,10.5,0,250,"Orange Juice Fresh","Jus d'Orange Frais","عصير برتقال","orange juice"],
  ["beverages","T","",35,0.2,8.5,0.2,0.5,8,0,200,"Lemon Juice","Jus de Citron","عصير ليمون","lemon juice"],
  ["beverages","T","",42,0.2,10.5,0,0,10.5,5,150,"Tunisian Mint Tea","Thé à la Menthe","أتاي بالنعناع","atay","mint tea"],
  ["beverages","T","",2,0.1,0.3,0,0,0,5,40,"Espresso","Espresso","اسبريسو","espresso"],
  ["beverages","T","",35,0,2.2,3.8,0,4,5,200,"Café au Lait","Café au Lait","قهوة بالحليب","cafe au lait"],
  ["beverages","T","",45,0.5,11.2,0.1,0.2,10.5,5,250,"Legmi","Legmi","لغمي","lagmi","palm sap"],
  ["beverages","T","",52,0,3.5,6.5,0,3.5,45,250,"Raib Yogurt Drink","Raib","رايب","raib","yogurt drink"],
  ["beverages","T","",35,2.8,4.2,1.2,0,4,45,200,"Lben","Lben","لبن","lben","buttermilk"],
  ["beverages","T","",85,1.2,19.5,0.5,2.5,16,15,200,"Carob Drink","Boisson de Caroube","شربة خروب","carob drink"],
  ["beverages","T","",55,0.5,13,0,0,12,5,180,"Cinnamon Tea","Thé à la Cannelle","شاي بالقرفة","cinnamon tea"],
  ["beverages","T","",0,2,0,0,0,0,0,200,"Tunisian Black Tea","Thé Noir Tunisien","شاي أسود","black tea"],
  ["beverages","T","",85,0.8,18,1,0.5,15,10,200,"Almond Milk Fresh","Lait d'Amande Frais","حليب لوز","almond milk fresh"],
  ["beverages","T","",65,1.5,14,0.5,0.5,11,8,250,"Cocktail de Fruits","Cocktail de Fruits","كوكتيل فواكه","fruit cocktail"],

  // Spreads
  ["pantry","P","",884,0,0,100,0,0,0,14,"Numidia Olive Oil","Huile d'Olive Numidia","زيت زيتون نوميديا","numidia olive oil"],
  ["pantry","T","",533,6.8,56,31,3.5,56,45,20,"Nutella","Nutella","نوتيلا","nutella"],

  // Rice & Grains Tunisian style
  ["main","T","",158,5.2,25,5,1.5,0.8,380,280,"Risotto","Risotto","ريزوتو","risotto"],
  ["main","T","",245,18.5,15,14,2,3,520,200,"Tunisian Meatballs with Rice","Kefta avec Riz","كفتة بالرز","kefta rice"],
  ["main","T","",195,12,22,8.5,2.5,2.5,480,250,"Stuffed Peppers","Poivrons Farcis","فلفل محشي","stuffed peppers"],
  ["main","T","",215,14.5,18,12.5,2,2.5,550,200,"Stuffed Zucchini","Courgettes Farcies","كورجات محشية","stuffed zucchini"],
  ["main","T","",225,15.5,16,13.5,2,2.5,580,200,"Stuffed Grape Leaves","Feuilles de Vigne Farcies","ورق عنب محشي","stuffed grape leaves","dolma"],
  ["main","T","",205,12.5,20,10.5,2,3,520,250,"Jardchée","Jardchée","جرطش","jardchee","tunisian rice dish"],
  ["main","T","",185,10,24,7.5,2.5,2.5,450,280,"Shakshuka with Bread","Chakchouka au Pain","شكشوكة بالخبز","shakshuka bread"],

  // Main dishes
  ["main","T","",178,15,8,10.5,2,2.5,520,250,"Recheuta","Recheuta","رشوتة","recheuta"],
  ["main","T","",198,14.5,12,12.5,2.5,3,580,250,"Tchicha","Tchicha","طشيشة","tchicha","barley dish"],
  ["main","T","",165,10,18,8,3,2,450,250,"Mhamsa with Chicken","Mhamsa au Poulet","محاصة بالدجاج","mhamsa chicken"],
  ["main","T","",175,12.5,15.5,10,2.5,2.5,520,200,"Houmma","Houmma","حمام","houmma"],

  // Appetizers
  ["appetizers","T","",120,4.5,12,6.5,2,2.5,480,80,"Brik à l'Oeuf Mini","Mini Brik","بريك صغير","mini brik"],
  ["appetizers","T","",95,5.5,8,5.5,3,2,420,80,"Kefta Appetizer","Kefta","كفتة مشوية","kefta appetizer"],
  ["appetizers","T","",110,3.5,10,7,2.5,3,350,60,"Bourek","Bourek","بوريك","bourek"],
  ["appetizers","T","",85,2.5,12,3.5,2,2.5,380,80,"Chakchouka Appetizer","Chakchouka","شكشوكة","chakchouka"],
  ["appetizers","T","",145,6.5,10,9.5,1.5,2,520,60,"Kelela","Kelela","قليلة","kelela"],
  ["appetizers","T","",98,3.2,11,4.5,3,2.5,420,80,"Tunisian Salad Appetizer","Salade Tunisienne","سلطة تونسية صغيرة","salad appetizer"],

  // Fast Food - Tunisian
  ["fastFood","T","",257,11.8,20.5,13.5,1,4.5,680,214,"McDonald's Big Mac","Big Mac McDonald's","بيج ماك","big mac"],
  ["fastFood","T","",278,14.5,15.5,16.5,0.5,3.5,750,95,"McDonald's Nuggets Tunisia","Nuggets McDonald's","ناجتس ماكدونالدز","mcdonalds nuggets"],
  ["fastFood","T","",248,11.8,22.5,13.2,0.8,5,720,280,"Burger King Whopper","Whopper Burger King","ووبر برجر كينج","whopper"],
  ["fastFood","T","",245,18.5,8.5,15.8,0.5,2.5,680,120,"KFC Original Chicken","Poulet KFC","دجاج كنتاكي","kfc chicken"],
  ["fastFood","T","",298,12.5,30.5,14.5,1,5.5,780,110,"Pizza Hut Tunisienne","Pizza Tunisienne","بيتزا تونسية","pizza hut tunisienne"],
  ["fastFood","T","",215,12.5,28.5,7.5,1.5,5,620,280,"Subway Italian BMT","Subway Italian BMT","صب واي","subway bmt"],
  ["fastFood","T","",248,9.5,32.5,9.2,1.5,5.5,650,100,"Pizza Hut Margherita","Pizza Margherita","بيتزا مارغريتا","pizza hut margherita"],
  ["fastFood","T","",285,15.5,22,15.5,1,4,720,220,"Quick Tunisia Burger","Burger Quick Tunisie","برغر كويك","quick burger"],

  // Condiments - more
  ["condiments","T","",5,0.2,1.2,0,0,0,480,5,"Salt","Sel","ملح","salt"],
  ["condiments","T","",0,0,0,0,0,0,20,5,"Vinegar White","Vinaigre Blanc","خل أبيض","white vinegar"],
  ["condiments","T","",18,0.3,4,0,0,3.5,35,15,"Lemon Juice Concentrate","Jus de Citron Concentré","عصير ليمون مركز","lemon juice concentrate"],
  ["condiments","T","",88,0.5,22,0,0,22,5,20,"Honey","Miel","عسل","honey"],
  ["condiments","P","",240,0.5,60,0.2,0,58,80,15,"Tunisian Honey","Miel Tunisien","عسل تونسي","tunisian honey"],
  ["condiments","T","",320,1,30,20,1.5,15,380,20,"Tahini","Tahina","طحينة","tahini","tahina"],
  ["condiments","T","",35,1.8,5.5,0.5,2.5,2.5,850,30,"Soy Sauce","Sauce Soja","صلصة صويا","soy sauce"],
  ["condiments","T","",125,0.2,30,0.2,0,28,650,20,"Ketchup","Ketchup","كتشب","ketchup"],
  ["condiments","T","",680,0.5,0.5,75,0,0.5,680,15,"Mayonnaise","Mayonnaise","مايونيز","mayo","mayonnaise"],
  ["condiments","T","",25,0.3,5.5,0,0.5,4,380,30,"Dijon Mustard","Moutarde de Dijon","خردل ديجون","dijon mustard"],
  ["condiments","T","",85,0.2,20,0,0.3,18,350,30,"BBQ Sauce","Sauce BBQ","صلصة باربكيو","bbq sauce"],
  ["condiments","T","",45,0.5,8,1.5,0.5,6,680,15,"Hot Sauce","Sauce Piquante","صلصة حارة","hot sauce"],
  ["condiments","T","",50,1.5,10,0.5,0.5,8,420,20,"Tunisian Marinade","Marinade Tunisienne","تتبيلة تونسية","tunisian marinade"],
];

console.log(`Tunisian dishes: ${tunisianDishes.length}`);
