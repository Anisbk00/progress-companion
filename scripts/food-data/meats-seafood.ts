import { FoodTuple } from "./helpers";

// MEATS, POULTRY & SEAFOOD (~252 items)
export const meatsSeafood: FoodTuple[] = [
  // ═══════════════════════════════════════════
  // CHICKEN (21 items)
  // ═══════════════════════════════════════════
  ["Chicken Breast Raw", "Chicken Breast Raw", "Blanc de Poulet Cru", "poultry", "tunisian", 110, 23.1, 0, 1.7, 100, { sodium: 60, aliases: ["صدر دجاج نيء", "بياض الدجاج"] }],
  ["Chicken Breast Skinless Raw", "Chicken Breast Skinless Raw", "Blanc de Poulet Sans Peau Cru", "poultry", "tunisian", 110, 23.1, 0, 1.7, 100, { sodium: 60, aliases: ["صدر دجاج بدون جلد", "دجاج منزوع الجلد"] }],
  ["Chicken Breast with Skin Raw", "Chicken Breast with Skin Raw", "Blanc de Poulet avec Peau Cru", "poultry", "tunisian", 153, 22.5, 0, 6.4, 100, { sodium: 55, aliases: ["صدر دجاج بالجلد", "دجاج بالجلد"] }],
  ["Chicken Breast Grilled Skinless", "Chicken Breast Grilled", "Blanc de Poulet Grillé", "grilledMeats", "tunisian", 165, 31, 0, 3.6, 100, { sodium: 75, aliases: ["صدر دجاج مشوي", "دجاج مشوي"] }],
  ["Chicken Breast Roasted", "Chicken Breast Roasted", "Blanc de Poulet Rôti", "poultry", "tunisian", 165, 31, 0, 3.6, 100, { sodium: 80, aliases: ["صدر دجاج محمر", "فرخ محمر"] }],
  ["Chicken Breast Fried Breaded", "Fried Chicken Breast", "Blanc de Poulet Pané Frit", "grilledMeats", "tunisian", 250, 20, 12, 14, 100, { sodium: 420, aliases: ["صدر دجاج مقلي", "دجاج مقلي"] }],
  ["Chicken Thigh Raw", "Chicken Thigh Raw", "Cuisse de Poulet Crue", "poultry", "tunisian", 177, 18.5, 0, 11.6, 100, { sodium: 70, aliases: ["فخذ دجاج نيء", "فخذ فرخ"] }],
  ["Chicken Thigh Grilled", "Chicken Thigh Grilled", "Cuisse de Poulet Grillée", "grilledMeats", "tunisian", 209, 26, 0, 10.9, 100, { sodium: 85, aliases: ["فخذ دجاج مشوي", "فخذ مشوي"] }],
  ["Chicken Thigh Roasted", "Chicken Thigh Roasted", "Cuisse de Poulet Rôtie", "poultry", "tunisian", 209, 26, 0, 10.9, 100, { sodium: 85, aliases: ["فخذ دجاج محمر", "فخذ فرخ محمر"] }],
  ["Chicken Wing Raw", "Chicken Wing Raw", "Aile de Poulet Crue", "poultry", "tunisian", 203, 17.5, 0, 14.4, 100, { sodium: 65, aliases: ["جناح دجاج نيء", "أجنحة الدجاج"] }],
  ["Chicken Wing Fried", "Fried Chicken Wing", "Aile de Poulet Frite", "grilledMeats", "tunisian", 290, 20, 8.5, 19, 100, { sodium: 520, aliases: ["جناح دجاج مقلي", "أجنحة مقلية"] }],
  ["Chicken Leg Quarter Raw", "Chicken Leg Quarter Raw", "Quartier de Poulet Cru", "poultry", "tunisian", 184, 18.3, 0, 12, 100, { sodium: 68, aliases: ["ربع دجاج نيء", "رجل دجاج"] }],
  ["Chicken Drumstick Raw", "Chicken Drumstick Raw", "Pilón de Poulet Cru", "poultry", "tunisian", 172, 18.2, 0, 10.4, 100, { sodium: 70, aliases: ["ساق دجاج نيء", "ساق فرخ"] }],
  ["Chicken Drumstick Roasted", "Chicken Drumstick Roasted", "Pilón de Poulet Rôti", "poultry", "tunisian", 195, 24, 0, 10.3, 100, { sodium: 80, aliases: ["ساق دجاج محمر", "ساق مشوية"] }],
  ["Chicken Ground Raw", "Ground Chicken Raw", "Poulet Haché Cru", "poultry", "tunisian", 189, 17.4, 0.7, 12.6, 100, { sodium: 65, aliases: ["دجاج مفروم نيء", "لحم دجاج مفروم"] }],
  ["Chicken Ground Cooked", "Cooked Ground Chicken", "Poulet Haché Cuit", "poultry", "tunisian", 236, 27.3, 0, 13.3, 100, { sodium: 75, aliases: ["دجاج مفروم مطبوخ", "لحم دجاج مطبوخ"] }],
  ["Chicken Whole Roasted", "Roasted Whole Chicken", "Poulet Entier Rôti", "poultry", "tunisian", 190, 24.5, 0.2, 9.4, 100, { sodium: 75, aliases: ["دجاج كامل محمر", "فرخ كامل"] }],
  ["Chicken Tenderloin Raw", "Chicken Tenderloin Raw", "Filet Mignon de Poulet Cru", "poultry", "tunisian", 98, 22.5, 0, 0.9, 100, { sodium: 55, aliases: ["لانجون دجاج نيء", "شرائح دجاج"] }],
  ["Chicken Tenderloin Grilled", "Grilled Chicken Tenderloin", "Filet Mignon de Poulet Grillé", "grilledMeats", "tunisian", 148, 29.5, 0, 2.1, 100, { sodium: 70, aliases: ["لانجون دجاج مشوي", "شرائح مشوية"] }],
  ["Chicken Liver Cooked", "Cooked Chicken Liver", "Foie de Poulet Cuit", "meats", "tunisian", 167, 24.5, 0.9, 6.5, 100, { sodium: 80, aliases: ["كبد دجاج مطبوخ", "كبد فرخ"] }],
  ["Chicken Heart Cooked", "Cooked Chicken Heart", "Cœur de Poulet Cuit", "meats", "tunisian", 172, 25.8, 0.3, 7, 100, { sodium: 85, aliases: ["قلب دجاج مطبوخ", "قلوب الدجاج"] }],

  // ═══════════════════════════════════════════
  // BEEF (28 items)
  // ═══════════════════════════════════════════
  ["Beef Sirloin Steak Raw", "Beef Sirloin Steak Raw", "Steak de Filet de Bœuf Cru", "meats", "tunisian", 155, 20.6, 0, 7.3, 100, { sodium: 55, aliases: ["ستيك سيرلون نيء", "لحم بقري سيرلون"] }],
  ["Beef Sirloin Steak Grilled", "Grilled Beef Sirloin", "Steak de Filet de Bœuf Grillé", "grilledMeats", "tunisian", 206, 28.7, 0, 9.4, 100, { sodium: 65, aliases: ["ستيك سيرلون مشوي", "لحم بقري مشوي"] }],
  ["Beef Ribeye Steak Raw", "Beef Ribeye Steak Raw", "Entrecôte de Bœuf Crue", "meats", "tunisian", 217, 19.3, 0, 15, 100, { sodium: 52, aliases: ["ستيك ريبآي نيء", "أنتريكوت نيء"] }],
  ["Beef Ribeye Steak Grilled", "Grilled Beef Ribeye", "Entrecôte de Bœuf Grillée", "grilledMeats", "tunisian", 291, 24.1, 0, 20.6, 100, { sodium: 65, aliases: ["ستيك ريبآي مشوي", "أنتريكوت مشوي"] }],
  ["Beef T-Bone Steak Raw", "Beef T-Bone Steak Raw", "T-Bone de Bœuf Cru", "meats", "tunisian", 198, 19.1, 0, 12.8, 100, { sodium: 54, aliases: ["ستيك تي بون نيء", "تي بون"] }],
  ["Beef T-Bone Steak Grilled", "Grilled Beef T-Bone", "T-Bone de Bœuf Grillé", "grilledMeats", "tunisian", 262, 25.6, 0, 16.3, 100, { sodium: 68, aliases: ["ستيك تي بون مشوي", "تي بون مشوي"] }],
  ["Beef Filet Mignon Raw", "Beef Filet Mignon Raw", "Filet Mignon de Bœuf Cru", "meats", "tunisian", 162, 21.3, 0, 7.9, 100, { sodium: 50, aliases: ["فيليه مينيون نيء", "فيليه لحم"] }],
  ["Beef Filet Mignon Grilled", "Grilled Beef Filet Mignon", "Filet Mignon de Bœuf Grillé", "grilledMeats", "tunisian", 218, 28.5, 0, 10.7, 100, { sodium: 62, aliases: ["فيليه مينيون مشوي", "فيليه مشوي"] }],
  ["Beef Rump Roast Raw", "Beef Rump Roast Raw", "Rôti de Rond de Bœuf Cru", "meats", "tunisian", 162, 19.6, 0, 8.5, 100, { sodium: 53, aliases: ["لحم الردف نيء", "رواست رام"] }],
  ["Beef Rump Roast Cooked", "Cooked Beef Rump Roast", "Rôti de Rond de Bœuf Cuit", "meats", "tunisian", 220, 28.2, 0, 10.8, 100, { sodium: 58, aliases: ["لحم الردف مطبوخ", "رواست مطبوخة"] }],
  ["Beef Chuck Roast Raw", "Beef Chuck Roast Raw", "Rôti de Palette de Bœuf Cru", "meats", "tunisian", 189, 18.7, 0, 12.2, 100, { sodium: 55, aliases: ["لحم الكتف نيء", "شاك رام"] }],
  ["Beef Chuck Roast Cooked", "Cooked Beef Chuck Roast", "Rôti de Palette de Bœuf Cuit", "meats", "tunisian", 256, 27.3, 0, 14.9, 100, { sodium: 62, aliases: ["لحم الكتف مطبوخ", "شاك مطبوخ"] }],
  ["Beef Brisket Raw", "Beef Brisket Raw", "Poitrine de Bœuf Crue", "meats", "tunisian", 221, 16.8, 0, 16.8, 100, { sodium: 57, aliases: ["لحم الصدر نيء", "بريسكيت"] }],
  ["Beef Brisket Cooked", "Cooked Beef Brisket", "Poitrine de Bœuf Cuite", "meats", "tunisian", 289, 23.1, 0, 21, 100, { sodium: 68, aliases: ["لحم الصدر مطبوخ", "بريسكيت مطبوخ"] }],
  ["Beef Ground 5% Fat Raw", "Extra Lean Ground Beef Raw", "Bœuf Haché Extra-Maigre Cru", "meats", "tunisian", 137, 21.6, 0, 5.2, 100, { sodium: 60, aliases: ["لحم بقري مفروم 5% دسم", "لحم مفروم قليل الدسم"] }],
  ["Beef Ground 15% Fat Raw", "Lean Ground Beef Raw", "Bœuf Haché Maigre Cru", "meats", "tunisian", 215, 20, 0, 15, 100, { sodium: 62, aliases: ["لحم بقري مفروم 15% دسم", "لحم مفروم"] }],
  ["Beef Ground 20% Fat Raw", "Regular Ground Beef Raw", "Bœuf Haché Régulier Cru", "meats", "tunisian", 254, 17.2, 0, 20, 100, { sodium: 65, aliases: ["لحم بقري مفروم 20% دسم", "لحم مفروم عادي"] }],
  ["Beef Ground Lean Cooked", "Cooked Lean Ground Beef", "Bœuf Haché Maigre Cuit", "meats", "tunisian", 289, 26.1, 0, 19.5, 100, { sodium: 72, aliases: ["لحم مفروم مطبوخ", "كفتة لحم"] }],
  ["Beef Ground Regular Cooked", "Cooked Regular Ground Beef", "Bœuf Haché Régulier Cuit", "meats", "tunisian", 310, 24.1, 0, 22.6, 100, { sodium: 75, aliases: ["لحم مفروم عادي مطبوخ", "لحم بقري مطبوخ"] }],
  ["Beef Short Ribs Raw", "Beef Short Ribs Raw", "Côtes Courtes de Bœuf Crues", "meats", "tunisian", 250, 16.5, 0, 20.3, 100, { sodium: 58, aliases: ["ضلوع لحم بقري نيئة", "ريب شورت"] }],
  ["Beef Short Ribs Braised", "Braised Beef Short Ribs", "Côtes Courtes de Bœuf Braisées", "meats", "tunisian", 330, 22.5, 0, 25.8, 100, { sodium: 72, aliases: ["ضلوع لحم بقري مطبوخة", "ريب شورت مطبوخ"] }],
  ["Beef Stew Meat Raw", "Beef Stew Meat Raw", "Viande à Bourguignon Crue", "meats", "tunisian", 186, 19.1, 0, 11.3, 100, { sodium: 56, aliases: ["لحم يخنة نيء", "لحم مفتل"] }],
  ["Beef Stew Meat Cooked", "Cooked Beef Stew Meat", "Viande à Bourguignon Cuite", "meats", "tunisian", 251, 27.3, 0, 13.9, 100, { sodium: 65, aliases: ["لحم يخنة مطبوخ", "لحم مفتل مطبوخ"] }],
  ["Beef Liver Cooked", "Cooked Beef Liver", "Foie de Bœuf Cuit", "meats", "tunisian", 135, 20.4, 3.9, 3.6, 100, { sodium: 65, aliases: ["كبد بقري مطبوخ", "كبدة"] }],
  ["Beef Tongue Cooked", "Cooked Beef Tongue", "Langue de Bœuf Cuite", "meats", "tunisian", 231, 22.3, 0.3, 15.4, 100, { sodium: 85, aliases: ["لسان بقري مطبوخ", "لسان"] }],
  ["Beef Tripe Cooked", "Cooked Beef Tripe", "Tripes de Bœuf Cuites", "meats", "tunisian", 94, 10.8, 1.8, 4.2, 100, { sodium: 155, aliases: ["كرشة بقر مطبوخة", "كرشة"] }],
  ["Beef Kidney Cooked", "Cooked Beef Kidney", "Rognon de Bœuf Cuit", "meats", "tunisian", 122, 20.4, 0.5, 3.9, 100, { sodium: 190, aliases: ["كلى بقري مطبوخ", "كلاوي"] }],
  ["Beef Oxtail Cooked", "Cooked Beef Oxtail", "Queue de Bœuf Cuite", "meats", "tunisian", 262, 18.6, 0, 20.2, 100, { sodium: 70, aliases: ["ذيل بقري مطبوخ", "ذيل الثور"] }],

  // ═══════════════════════════════════════════
  // LAMB (15 items)
  // ═══════════════════════════════════════════
  ["Lamb Leg Raw", "Lamb Leg Raw", "Gigot d'Agneau Cru", "meats", "tunisian", 197, 18.5, 0, 13.6, 100, { sodium: 55, aliases: ["أرجل حمل نيئة", " gigot"] }],
  ["Lamb Leg Roasted", "Roasted Lamb Leg", "Gigot d'Agneau Rôti", "meats", "tunisian", 258, 25.5, 0, 16.5, 100, { sodium: 65, aliases: ["أرجل حمل محمرة", "جيجوت مشوي"] }],
  ["Lamb Shoulder Raw", "Lamb Shoulder Raw", "Épaule d'Agneau Crue", "meats", "tunisian", 214, 17.1, 0, 15.6, 100, { sodium: 58, aliases: ["كتف حمل نيء", "كتيفة"] }],
  ["Lamb Shoulder Roasted", "Roasted Lamb Shoulder", "Épaule d'Agneau Rôtie", "meats", "tunisian", 283, 24.2, 0, 20, 100, { sodium: 68, aliases: ["كتف حمل محمر", "كتيفة مشوية"] }],
  ["Lamb Chops Raw", "Lamb Chops Raw", "Côtelettes d'Agneau Crues", "meats", "tunisian", 216, 17.9, 0, 15.3, 100, { sodium: 55, aliases: ["ريش حمل نيئة", "كوتليات"] }],
  ["Lamb Chops Grilled", "Grilled Lamb Chops", "Côtelettes d'Agneau Grillées", "grilledMeats", "tunisian", 282, 24.8, 0, 19.3, 100, { sodium: 68, aliases: ["ريش حمل مشوية", "كوتليات مشوية"] }],
  ["Lamb Rack Raw", "Lamb Rack Raw", "Carré d'Agneau Cru", "meats", "tunisian", 224, 18.5, 0, 16.1, 100, { sodium: 54, aliases: ["رف حمل نيء", "كاريه"] }],
  ["Lamb Rack Roasted", "Roasted Lamb Rack", "Carré d'Agneau Rôti", "meats", "tunisian", 291, 25.1, 0, 20.4, 100, { sodium: 66, aliases: ["رف حمل محمر", "كاريه مشوي"] }],
  ["Lamb Ground Raw", "Ground Lamb Raw", "Agneau Haché Cru", "meats", "tunisian", 219, 16.5, 0, 16.5, 100, { sodium: 60, aliases: ["لحم حمل مفروم نيء", "لحم مفروم"] }],
  ["Lamb Ground Cooked", "Cooked Ground Lamb", "Agneau Haché Cuit", "meats", "tunisian", 285, 24.5, 0, 19.6, 100, { sodium: 72, aliases: ["لحم حمل مفروم مطبوخ", "لحم حمل مطبوخ"] }],
  ["Lamb Shank Braised", "Braised Lamb Shank", "Souris d'Agneau Braisée", "meats", "tunisian", 275, 24.8, 0, 18.8, 100, { sodium: 70, aliases: ["ساق حمل مطبوخ", "سواريك"] }],
  ["Lamb Breast Roasted", "Roasted Lamb Breast", "Poitrine d'Agneau Rôtie", "meats", "tunisian", 316, 17.8, 0, 26.8, 100, { sodium: 65, aliases: ["صدر حمل محمر", "مقلوبة"] }],
  ["Lamb Loin Chops Grilled", "Grilled Lamb Loin Chops", "Côtelettes de Filet d'Agneau Grillées", "grilledMeats", "tunisian", 253, 22.6, 0, 17.4, 100, { sodium: 62, aliases: ["فيليه حمل مشوي", "ريش فيليه"] }],
  ["Lamb Liver Cooked", "Cooked Lamb Liver", "Foie d'Agneau Cuit", "meats", "tunisian", 147, 21.4, 2.5, 5.5, 100, { sodium: 72, aliases: ["كبد حمل مطبوخ", "كبدة الغنم"] }],
  ["Lamb Neck Sliced", "Lamb Neck Sliced", "Collier d'Agneau Tranché", "meats", "tunisian", 243, 16.8, 0, 18.6, 100, { sodium: 62, aliases: ["عنق حمل", "رقبة الغنم"] }],

  // ═══════════════════════════════════════════
  // PORK (24 items)
  // ═══════════════════════════════════════════
  ["Pork Chop Raw", "Pork Chop Raw", "Côtelette de Porc Crue", "meats", "tunisian", 196, 19.3, 0, 12.3, 100, { sodium: 48, aliases: ["ريش لحم خنزير نيئة", "ريش خنزير"] }],
  ["Pork Chop Grilled", "Grilled Pork Chop", "Côtelette de Porc Grillée", "grilledMeats", "tunisian", 257, 27.1, 0, 15.4, 100, { sodium: 60, aliases: ["ريش لحم خنزير مشوية", "ريش مشوية"] }],
  ["Pork Tenderloin Raw", "Pork Tenderloin Raw", "Filet Mignon de Porc Cru", "meats", "tunisian", 143, 21.4, 0, 5.6, 100, { sodium: 45, aliases: ["فيليه لحم خنزير نيء", "فيليه خنزير"] }],
  ["Pork Tenderloin Roasted", "Roasted Pork Tenderloin", "Filet Mignon de Porc Rôti", "meats", "tunisian", 187, 28.6, 0, 7.1, 100, { sodium: 55, aliases: ["فيليه لحم خنزير محمر", "فيليه محمر"] }],
  ["Pork Loin Raw", "Pork Loin Raw", "Filet de Porc Cru", "meats", "tunisian", 164, 20.4, 0, 8.4, 100, { sodium: 46, aliases: ["لحم خنزير نيء", "لون لحم"] }],
  ["Pork Loin Roasted", "Roasted Pork Loin", "Filet de Porc Rôti", "meats", "tunisian", 216, 27.3, 0, 10.7, 100, { sodium: 55, aliases: ["لحم خنزير محمر", "لون محمر"] }],
  ["Pork Belly Raw", "Pork Belly Raw", "Poitrine de Porc Crue", "meats", "tunisian", 346, 10.9, 0, 33.5, 100, { sodium: 50, aliases: ["بطن لحم خنزير نيء", "سلقين"] }],
  ["Pork Ground Raw", "Ground Pork Raw", "Porc Haché Cru", "meats", "tunisian", 247, 15.9, 0, 19.5, 100, { sodium: 55, aliases: ["لحم خنزير مفروم نيء", "لحم مفروم"] }],
  ["Pork Ground Cooked", "Cooked Ground Pork", "Porc Haché Cuit", "meats", "tunisian", 327, 23.5, 0, 24.8, 100, { sodium: 65, aliases: ["لحم خنزير مفروم مطبوخ", "لحم خنزير مطبوخ"] }],
  ["Pork Ribs Raw", "Pork Ribs Raw", "Côtes de Porc Crues", "meats", "tunisian", 231, 16.9, 0, 17.8, 100, { sodium: 48, aliases: ["ضلوع لحم خنزير نيئة", "ريب خنزير"] }],
  ["Pork Ribs Smoked", "Smoked Pork Ribs", "Côtes de Porc Fumées", "meats", "tunisian", 320, 21, 1.2, 25, 100, { sodium: 480, aliases: ["ضلوع لحم خنزير مدخنة", "ريب مدخن"] }],
  ["Pork Ham Raw", "Pork Ham Raw", "Jambon de Porc Cru", "meats", "tunisian", 145, 19.9, 0.5, 5.8, 100, { sodium: 52, aliases: ["لحم خنزير نيء", "هام نيء"] }],
  ["Pork Ham Roasted", "Roasted Pork Ham", "Jambon de Porc Rôti", "meats", "tunisian", 178, 24.5, 0.5, 7.2, 100, { sodium: 60, aliases: ["لحم خنزير محمر", "هام محمر"] }],
  ["Pork Ham Cured", "Cured Pork Ham", "Jambon de Porc Fumé", "meats", "tunisian", 145, 18.5, 1.5, 6.8, 100, { sodium: 900, aliases: ["لحم خنزير المالح", "هام مدخن"] }],
  ["Pork Bacon Raw", "Pork Bacon Raw", "Lard de Porc Cru", "meats", "tunisian", 371, 9.5, 0.8, 36.2, 100, { sodium: 1100, aliases: ["لحم خنزير المقدد نيء", "بيكون"] }],
  ["Pork Bacon Cooked", "Cooked Pork Bacon", "Lard de Porc Cuit", "meats", "tunisian", 541, 37, 1.4, 42, 100, { sodium: 1717, aliases: ["لحم خنزير المقدد مقرمش", "بيكون مقرمش"] }],
  ["Pork Shoulder Raw", "Pork Shoulder Raw", "Épaule de Porc Crue", "meats", "tunisian", 209, 17.8, 0, 14.8, 100, { sodium: 50, aliases: ["كتف لحم خنزير نيء", "كتيفة خنزير"] }],
  ["Pork Shoulder Roasted", "Roasted Pork Shoulder", "Épaule de Porc Rôtie", "meats", "tunisian", 274, 23.8, 0, 18.7, 100, { sodium: 60, aliases: ["كتف لحم خنزير محمر", "كتيفة محمرة"] }],
  ["Pork Sausage Fresh Raw", "Fresh Pork Sausage Raw", "Saucisse de Porc Fraîche Crue", "meats", "tunisian", 268, 15.1, 1.2, 22.1, 100, { sodium: 680, aliases: ["سجق لحم خنزير نيء", "ميرغيز"] }],
  ["Pork Sausage Cooked", "Cooked Pork Sausage", "Saucisse de Porc Cuite", "meats", "tunisian", 338, 19.4, 1.5, 27.5, 100, { sodium: 820, aliases: ["سجق لحم خنزير مطبوخ", "سجق"] }],
  ["Pork Liver Cooked", "Cooked Pork Liver", "Foie de Porc Cuit", "meats", "tunisian", 137, 20.3, 3.4, 3.9, 100, { sodium: 68, aliases: ["كبد لحم خنزير مطبوخ", "كبدة الخنزير"] }],
  ["Pork Kidney Cooked", "Cooked Pork Kidney", "Rognon de Porc Cuit", "meats", "tunisian", 113, 19.3, 0.4, 3.4, 100, { sodium: 180, aliases: ["كلى لحم خنزير مطبوخ", "كلاوي خنزير"] }],
  ["Pork Knuckle Raw", "Pork Knuckle Raw", "Gigue de Porc Crue", "meats", "tunisian", 195, 16.5, 0, 14, 100, { sodium: 48, aliases: ["ركبة لحم خنزير نيئة", "هوف"] }],
  ["Pork Ear Boiled", "Boiled Pork Ear", "Oreille de Porc Bouillie", "meats", "tunisian", 190, 17, 0, 13.5, 100, { sodium: 120, aliases: ["أذن لحم خنزير مسلوقة", "أذن الخنزير"] }],

  // ═══════════════════════════════════════════
  // TURKEY (12 items)
  // ═══════════════════════════════════════════
  ["Turkey Breast Raw", "Turkey Breast Raw", "Blanc de Dinde Cru", "poultry", "tunisian", 104, 22.4, 0, 1.5, 100, { sodium: 48, aliases: ["صدر ديك رومي نيء", "بياض ديك رومي"] }],
  ["Turkey Breast Roasted", "Roasted Turkey Breast", "Blanc de Dinde Rôti", "poultry", "tunisian", 135, 29.6, 0, 1.7, 100, { sodium: 55, aliases: ["صدر ديك رومي محمر", "ديك رومي محمر"] }],
  ["Turkey Thigh Raw", "Turkey Thigh Raw", "Cuisse de Dinde Crue", "poultry", "tunisian", 144, 19.5, 0, 6.4, 100, { sodium: 55, aliases: ["فخذ ديك رومي نيء", "فخذ ديك رومي"] }],
  ["Turkey Thigh Roasted", "Roasted Turkey Thigh", "Cuisse de Dinde Rôtie", "poultry", "tunisian", 185, 26.1, 0, 8, 100, { sodium: 65, aliases: ["فخذ ديك رومي محمر", "فخذ محمر"] }],
  ["Turkey Ground Raw", "Ground Turkey Raw", "Dinde Hachée Crue", "poultry", "tunisian", 170, 19.5, 0, 9.5, 100, { sodium: 55, aliases: ["ديك رومي مفروم نيء", "لحم ديك رومي مفروم"] }],
  ["Turkey Ground Cooked", "Cooked Ground Turkey", "Dinde Hachée Cuite", "poultry", "tunisian", 228, 27.8, 0, 12.3, 100, { sodium: 65, aliases: ["ديك رومي مفروم مطبوخ", "لحم ديك رومي مطبوخ"] }],
  ["Turkey Whole Roasted", "Roasted Whole Turkey", "Dinde Entière Rôtie", "poultry", "tunisian", 170, 28.6, 0.3, 5, 100, { sodium: 55, aliases: ["ديك رومي كامل محمر", "ديك رومي كامل"] }],
  ["Turkey Wing Raw", "Turkey Wing Raw", "Aile de Dinde Crue", "poultry", "tunisian", 197, 20.4, 0, 12.4, 100, { sodium: 52, aliases: ["جناح ديك رومي نيء", "أجنحة ديك رومي"] }],
  ["Turkey Drumstick Raw", "Turkey Drumstick Raw", "Pilón de Dinde Cru", "poultry", "tunisian", 144, 19.5, 0, 6.4, 100, { sodium: 55, aliases: ["ساق ديك رومي نيء", "ساق ديك رومي"] }],
  ["Turkey Bacon", "Turkey Bacon", "Lard de Dinde", "meats", "tunisian", 250, 22.5, 2, 16, 100, { sodium: 1020, aliases: ["بيكون ديك رومي", "لحم ديك رومي المقدد"] }],
  ["Turkey Sausage Cooked", "Cooked Turkey Sausage", "Saucisse de Dinde Cuite", "meats", "tunisian", 196, 20.7, 2, 10.8, 100, { sodium: 710, aliases: ["سجق ديك رومي مطبوخ", "سجق ديك رومي"] }],
  ["Turkey Liver Cooked", "Cooked Turkey Liver", "Foie de Dinde Cuit", "meats", "tunisian", 148, 22.5, 1.1, 5.5, 100, { sodium: 75, aliases: ["كبد ديك رومي مطبوخ", "كبدة ديك رومي"] }],

  // ═══════════════════════════════════════════
  // DUCK (6 items)
  // ═══════════════════════════════════════════
  ["Duck Breast Raw", "Duck Breast Raw", "Magret de Canard Cru", "meats", "tunisian", 172, 18, 0, 11, 100, { sodium: 55, aliases: ["صدر بطة نيء", "ماغريه"] }],
  ["Duck Breast Cooked", "Cooked Duck Breast", "Magret de Canard Cuit", "meats", "tunisian", 236, 22.8, 0, 15.5, 100, { sodium: 65, aliases: ["صدر بطة مطبوخ", "ماغريه مشوي"] }],
  ["Duck Leg Raw", "Duck Leg Raw", "Cuisse de Canard Crue", "meats", "tunisian", 218, 16, 0, 17.2, 100, { sodium: 58, aliases: ["فخذ بطة نيء", "فخذ بطة"] }],
  ["Duck Leg Confit", "Duck Leg Confit", "Confit de Canard", "meats", "tunisian", 335, 18, 0, 28.5, 100, { sodium: 580, aliases: ["فخذ بطة كونفي", "كونفي"] }],
  ["Duck Whole Roasted", "Roasted Whole Duck", "Canard Entier Rôti", "meats", "tunisian", 247, 18.5, 0, 18.8, 100, { sodium: 65, aliases: ["بطة كاملة محمرة", "بطة مشوية"] }],
  ["Duck Fat Rendered", "Rendered Duck Fat", "Graisse de Canard", "meats", "tunisian", 882, 0, 0, 99.8, 14, { sodium: 85, aliases: ["شحم بطة", "دهن البطة"] }],

  // ═══════════════════════════════════════════
  // VEAL (6 items)
  // ═══════════════════════════════════════════
  ["Veal Cutlet Raw", "Veal Cutlet Raw", "Escalope de Veau Cru", "meats", "tunisian", 172, 20.8, 0, 8.8, 100, { sodium: 60, aliases: ["ستيك عجل نيء", "إسكالوب"] }],
  ["Veal Cutlet Breaded Fried", "Breaded Fried Veal Cutlet", "Escalope de Veau Panée", "meats", "tunisian", 234, 19.8, 11, 11.5, 100, { sodium: 350, aliases: ["إسكالوب مقلي", "شنيطلة"] }],
  ["Veal Chop Raw", "Veal Chop Raw", "Côtelette de Veau Crue", "meats", "tunisian", 186, 20.2, 0, 10.7, 100, { sodium: 58, aliases: ["ريش عجل نيئة", "كوتليت عجل"] }],
  ["Veal Loin Raw", "Veal Loin Raw", "Filet de Veau Cru", "meats", "tunisian", 172, 20.8, 0, 8.8, 100, { sodium: 55, aliases: ["فيليه عجل نيء", "لحم عجل"] }],
  ["Veal Shoulder Roast", "Veal Shoulder Roast", "Épaule de Veau Rôtie", "meats", "tunisian", 195, 23.3, 0, 10.3, 100, { sodium: 62, aliases: ["كتف عجل محمر", "كتيفة عجل"] }],
  ["Veal Liver Cooked", "Cooked Veal Liver", "Foie de Veau Cuit", "meats", "tunisian", 135, 19.7, 3.6, 4.4, 100, { sodium: 68, aliases: ["كبد عجل مطبوخ", "كبدة العجل"] }],

  // ═══════════════════════════════════════════
  // RABBIT (2 items)
  // ═══════════════════════════════════════════
  ["Rabbit Whole Raw", "Rabbit Whole Raw", "Lapin Entier Cru", "meats", "tunisian", 158, 20.8, 0, 7.8, 100, { sodium: 50, aliases: ["أرنب كامل نيء", "لحم أرنب"] }],
  ["Rabbit Stewed", "Stewed Rabbit", "Lapin en Ragoût", "meats", "tunisian", 197, 27.5, 0, 8.6, 100, { sodium: 68, aliases: ["أرنب مطبوخ", "أرنب يخنة"] }],

  // ═══════════════════════════════════════════
  // PROCESSED MEATS (13 items)
  // ═══════════════════════════════════════════
  ["Beef Sausage Cooked", "Cooked Beef Sausage", "Saucisse de Bœuf Cuite", "meats", "tunisian", 301, 18.5, 2.5, 23.5, 100, { sodium: 780, aliases: ["سجق لحم بقري مطبوخ", "سجق بقري"] }],
  ["Pork Hot Dog Grilled", "Grilled Pork Hot Dog", "Hot Dog de Porc Grillé", "meats", "tunisian", 290, 10.4, 4, 25.2, 100, { sodium: 810, aliases: ["هوت دوج لحم خنزير", "نقانق"] }],
  ["Beef Hot Dog Grilled", "Grilled Beef Hot Dog", "Hot Dog de Bœuf Grillé", "meats", "tunisian", 263, 11.8, 3.2, 21.2, 100, { sodium: 790, aliases: ["هوت دوج لحم بقري", "نقانق بقري"] }],
  ["Chicken Hot Dog", "Chicken Hot Dog", "Hot Dog de Poulet", "meats", "tunisian", 226, 12.3, 4.5, 16.8, 100, { sodium: 720, aliases: ["هوت دوج دجاج", "نقانق دجاج"] }],
  ["Salami", "Salami", "Salami", "meats", "tunisian", 336, 22.6, 1.2, 26.7, 100, { sodium: 1740, aliases: ["سلميوني", "سلامي"] }],
  ["Prosciutto", "Prosciutto", "Prosciutto", "meats", "tunisian", 271, 25.7, 0, 18.4, 100, { sodium: 2170, aliases: ["بروشوتو", "لحم خنزير المجفف"] }],
  ["Turkey Bacon Cooked", "Cooked Turkey Bacon", "Lard de Dinde Cuit", "meats", "tunisian", 280, 25.5, 1.5, 18.5, 100, { sodium: 1120, aliases: ["بيكون ديك رومي مطبوخ", "لحم ديك رومي مقرمش"] }],
  ["Chicken Sausage Cooked", "Cooked Chicken Sausage", "Saucisse de Poulet Cuite", "meats", "tunisian", 196, 18.5, 3.5, 11, 100, { sodium: 680, aliases: ["سجق دجاج مطبوخ", "سجق فرخ"] }],
  ["Merguez", "Merguez Sausage", "Merguez", "meats", "tunisian", 297, 16.8, 1.5, 25.2, 100, { sodium: 850, aliases: ["مركوز", "سجق تونسي"] }],
  ["Bologna", "Bologna Sausage", "Bologna", "meats", "tunisian", 310, 12, 2, 27.4, 100, { sodium: 890, aliases: ["بولونيا", "لحم بالونيا"] }],
  ["Pepperoni", "Pepperoni", "Pepperoni", "meats", "tunisian", 504, 19.3, 1.5, 46.3, 100, { sodium: 1580, aliases: ["بيبروني", "سجق حار"] }],
  ["Beef Jerky", "Beef Jerky", "Bœuf Séché", "meats", "tunisian", 410, 33.2, 11, 25.6, 100, { sodium: 1667, aliases: ["لحم بقري مجفف", "جيركي"] }],
  ["Mortadella", "Mortadella", "Mortadelle", "meats", "tunisian", 311, 16.1, 2.2, 25.4, 100, { sodium: 950, aliases: ["مورتاديلا", "مرتاديلا"] }],

  // ═══════════════════════════════════════════
  // SALMON (8 items)
  // ═══════════════════════════════════════════
  ["Salmon Atlantic Raw", "Atlantic Salmon Raw", "Saumon de l'Atlantique Cru", "seafood", "tunisian", 208, 20.4, 0, 13.4, 100, { sodium: 44, aliases: ["سلمون أطلسي نيء", "سلمون"] }],
  ["Salmon Atlantic Baked", "Baked Atlantic Salmon", "Saumon de l'Atlantique Cuit au Four", "seafood", "tunisian", 231, 24.6, 0, 13.9, 100, { sodium: 56, aliases: ["سلمون أطلسي مخبوز", "سلمون مشوي"] }],
  ["Salmon Wild Raw", "Wild Salmon Raw", "Saumon Sauvage Cru", "seafood", "tunisian", 142, 21.6, 0, 6, 100, { sodium: 44, aliases: ["سلمون بري نيء", "سلمون فري"] }],
  ["Salmon Wild Grilled", "Grilled Wild Salmon", "Saumon Sauvage Grillé", "seafood", "tunisian", 178, 27.1, 0, 7.2, 100, { sodium: 55, aliases: ["سلمون بري مشوي", "سلمون فري مشوي"] }],
  ["Salmon Farmed Raw", "Farmed Salmon Raw", "Saumon d'Élevage Cru", "seafood", "tunisian", 208, 20.4, 0, 13.4, 100, { sodium: 48, aliases: ["سلمون مزارع نيء", "سلمون مستزرع"] }],
  ["Salmon Farmed Baked", "Baked Farmed Salmon", "Saumon d'Élevage Cuit au Four", "seafood", "tunisian", 232, 24.7, 0, 14, 100, { sodium: 58, aliases: ["سلمون مزارع مخبوز", "سلمون مستزرع مطبوخ"] }],
  ["Salmon Smoked", "Smoked Salmon", "Saumon Fumé", "seafood", "tunisian", 117, 18.3, 0, 4.3, 100, { sodium: 672, aliases: ["سلمون مدخن", "سلمون سموكد"] }],
  ["Salmon Canned", "Canned Salmon", "Saumon en Conserve", "seafood", "tunisian", 141, 19.9, 0, 6.3, 100, { sodium: 345, aliases: ["سلمون معلب", "سلمون محفوظ"] }],

  // ═══════════════════════════════════════════
  // TUNA (5 items)
  // ═══════════════════════════════════════════
  ["Tuna Fresh Raw", "Fresh Tuna Raw", "Thon Frais Cru", "seafood", "tunisian", 132, 28.2, 0, 1.3, 100, { sodium: 39, aliases: ["تونة طازجة نيئة", "تونة"] }],
  ["Tuna Fresh Grilled", "Grilled Fresh Tuna", "Thon Frais Grillé", "grilledMeats", "tunisian", 184, 38.1, 0, 2.5, 100, { sodium: 50, aliases: ["تونة طازجة مشوية", "ستيك تونة"] }],
  ["Tuna Canned in Water", "Canned Tuna in Water", "Thon en Conserve à l'Eau", "seafood", "tunisian", 116, 25.5, 0, 0.8, 100, { sodium: 338, aliases: ["تونة معلبة بالماء", "تونة محفوظة"] }],
  ["Tuna Canned in Oil", "Canned Tuna in Oil", "Thon en Conserve à l'Huile", "seafood", "tunisian", 198, 24.1, 0, 10.6, 100, { sodium: 330, aliases: ["تونة معلبة بالزيت", "تونة بالزيت"] }],
  ["Tuna Steak Seared", "Seared Tuna Steak", "Steak de Thon Saisi", "grilledMeats", "tunisian", 184, 37.5, 0, 2.5, 100, { sodium: 52, aliases: ["ستيك تونة مشوي", "تونة سير"] }],

  // ═══════════════════════════════════════════
  // WHITE FISH (20 items)
  // ═══════════════════════════════════════════
  ["Cod Raw", "Cod Raw", "Cabillaud Cru", "seafood", "tunisian", 82, 17.8, 0, 0.7, 100, { sodium: 54, aliases: ["قد نيء", "كابيلا"] }],
  ["Cod Baked", "Baked Cod", "Cabillaud Cuit au Four", "seafood", "tunisian", 105, 22.8, 0, 0.9, 100, { sodium: 68, aliases: ["قد مخبوز", "كابيلا مشوي"] }],
  ["Haddock Raw", "Haddock Raw", "Églefin Cru", "seafood", "tunisian", 82, 17.2, 0, 0.6, 100, { sodium: 54, aliases: ["هادوك نيء", "أيقليفين"] }],
  ["Haddock Cooked", "Cooked Haddock", "Églefin Cuit", "seafood", "tunisian", 105, 22.3, 0, 0.8, 100, { sodium: 68, aliases: ["هادوك مطبوخ", "أيقليفين مطبوخ"] }],
  ["Halibut Raw", "Halibut Raw", "Flétan Cru", "seafood", "tunisian", 110, 20.8, 0, 2.6, 100, { sodium: 54, aliases: ["هليبوت نيء", "فليتان"] }],
  ["Halibut Baked", "Baked Halibut", "Flétan Cuit au Four", "seafood", "tunisian", 140, 26.5, 0, 3.3, 100, { sodium: 68, aliases: ["هليبوت مخبوز", "فليتان مشوي"] }],
  ["Pollock Raw", "Pollock Raw", "Lieu Noir Cru", "seafood", "tunisian", 92, 19.4, 0, 0.8, 100, { sodium: 60, aliases: ["بولوك نيء", "لويو"] }],
  ["Pollock Cooked", "Cooked Pollock", "Lieu Noir Cuit", "seafood", "tunisian", 118, 24.9, 0, 1, 100, { sodium: 76, aliases: ["بولوك مطبوخ", "لويو مطبوخ"] }],
  ["Tilapia Raw", "Tilapia Raw", "Tilapia Cru", "seafood", "tunisian", 96, 20.1, 0, 1.7, 100, { sodium: 52, aliases: ["بوري نيء", "تيلابيا"] }],
  ["Tilapia Cooked", "Cooked Tilapia", "Tilapia Cuit", "seafood", "tunisian", 128, 26.1, 0, 2.3, 100, { sodium: 66, aliases: ["بوري مطبوخ", "تيلابيا مطبوخ"] }],
  ["Sea Bass Raw", "Sea Bass Raw", "Bar de Mer Cru", "seafood", "tunisian", 97, 18.4, 0, 2.6, 100, { sodium: 68, aliases: ["باس البحر نيء", "لوت مير"] }],
  ["Sea Bass Grilled", "Grilled Sea Bass", "Bar de Mer Grillé", "grilledMeats", "tunisian", 124, 23.6, 0, 3.3, 100, { sodium: 85, aliases: ["باس البحر مشوي", "لوت مير مشوي"] }],
  ["Swordfish Raw", "Swordfish Raw", "Espadon Cru", "seafood", "tunisian", 172, 19.8, 0, 9.7, 100, { sodium: 68, aliases: ["سيف السمك نيء", "أسبادون"] }],
  ["Swordfish Grilled", "Grilled Swordfish", "Espadon Grillé", "grilledMeats", "tunisian", 215, 24.9, 0, 12, 100, { sodium: 85, aliases: ["سيف السمك مشوي", "أسبادون مشوي"] }],
  ["Mahi Mahi Raw", "Mahi Mahi Raw", "Mahi-Mahi Cru", "seafood", "tunisian", 109, 18.5, 0, 3.6, 100, { sodium: 85, aliases: ["ماهي ماهي نيء", "دولفين فيش"] }],
  ["Mahi Mahi Grilled", "Grilled Mahi Mahi", "Mahi-Mahi Grillé", "grilledMeats", "tunisian", 137, 23.3, 0, 4.5, 100, { sodium: 105, aliases: ["ماهي ماهي مشوي", "دولفين فيش مشوي"] }],
  ["Sole Raw", "Sole Raw", "Sole Cru", "seafood", "tunisian", 82, 17.6, 0, 0.9, 100, { sodium: 80, aliases: ["سولي نيء", "موهي"] }],
  ["Sole Cooked", "Cooked Sole", "Sole Cuit", "seafood", "tunisian", 105, 22.5, 0, 1.2, 100, { sodium: 100, aliases: ["سولي مطبوخ", "موهي مطبوخ"] }],
  ["Flounder Raw", "Flounder Raw", "Flet Cru", "seafood", "tunisian", 91, 18.8, 0, 1.2, 100, { sodium: 57, aliases: ["فلاندر نيء", "سليمان"] }],
  ["Flounder Cooked", "Cooked Flounder", "Flet Cuit", "seafood", "tunisian", 117, 24.1, 0, 1.5, 100, { sodium: 72, aliases: ["فلاندر مطبوخ", "سليمان مطبوخ"] }],

  // ═══════════════════════════════════════════
  // OILY FISH (14 items)
  // ═══════════════════════════════════════════
  ["Sardines Fresh Raw", "Fresh Sardines Raw", "Sardines Fraîches Crues", "seafood", "tunisian", 141, 19.8, 0, 6, 100, { sodium: 72, aliases: ["سردين طازجة نيئة", "ساردين"] }],
  ["Sardines Grilled", "Grilled Sardines", "Sardines Grillées", "grilledMeats", "tunisian", 178, 24.6, 0, 7.8, 100, { sodium: 90, aliases: ["سردين مشوية", "ساردين مشوي"] }],
  ["Sardines Canned in Oil", "Canned Sardines in Oil", "Sardines en Conserve à l'Huile", "seafood", "tunisian", 208, 24.6, 0, 11.5, 100, { sodium: 430, aliases: ["سردين معلبة بالزيت", "ساردين معلب"] }],
  ["Mackerel Raw", "Mackerel Raw", "Maquereau Cru", "seafood", "tunisian", 205, 18.6, 0, 13.9, 100, { sodium: 90, aliases: ["ماكريل نيء", "مكرون"] }],
  ["Mackerel Grilled", "Grilled Mackerel", "Maquereau Grillé", "grilledMeats", "tunisian", 252, 23.1, 0, 16.9, 100, { sodium: 115, aliases: ["ماكريل مشوي", "مكرون مشوي"] }],
  ["Mackerel Canned", "Canned Mackerel", "Maquereau en Conserve", "seafood", "tunisian", 258, 21.2, 0, 18, 100, { sodium: 380, aliases: ["ماكريل معلب", "مكرون معلب"] }],
  ["Trout Rainbow Raw", "Rainbow Trout Raw", "Truite Arc-en-Ciel Crue", "seafood", "tunisian", 141, 19.9, 0, 6.2, 100, { sodium: 40, aliases: ["تراوت قوس قزح نيء", "تراوت"] }],
  ["Trout Cooked", "Cooked Trout", "Truite Cuite", "seafood", "tunisian", 182, 25.6, 0, 8, 100, { sodium: 52, aliases: ["تراوت مطبوخ", "تراوت مشوي"] }],
  ["Trout Smoked", "Smoked Trout", "Truite Fumée", "seafood", "tunisian", 117, 21.5, 0, 3.4, 100, { sodium: 620, aliases: ["تراوت مدخن", "تراوت سموكد"] }],
  ["Anchovies Fresh", "Fresh Anchovies", "Anchois Frais", "seafood", "tunisian", 131, 20.4, 0, 4.8, 100, { sodium: 95, aliases: ["أنشوفة طازجة", "انشوية"] }],
  ["Anchovies Canned in Oil", "Canned Anchovies in Oil", "Anchois en Conserve à l'Huile", "seafood", "tunisian", 210, 28.9, 0, 9.7, 100, { sodium: 3668, aliases: ["أنشوفة معلبة بالزيت", "أنشوفة محفوظة"] }],
  ["Herring Raw", "Herring Raw", "Hareng Cru", "seafood", "tunisian", 158, 17.9, 0, 9, 100, { sodium: 90, aliases: ["رنجة نيئة", "هارينغ"] }],
  ["Herring Pickled", "Pickled Herring", "Hareng Mariné", "seafood", "tunisian", 262, 14.2, 9.6, 17, 100, { sodium: 990, aliases: ["رنجة مملحة", "هارينغ مملح"] }],
  ["Herring Smoked", "Smoked Herring", "Hareng Fumé", "seafood", "tunisian", 201, 18.6, 0, 13.6, 100, { sodium: 680, aliases: ["رنجة مدخنة", "هارينغ مدخن"] }],

  // ═══════════════════════════════════════════
  // MORE FISH (16 items)
  // ═══════════════════════════════════════════
  ["Perch Raw", "Perch Raw", "Perche Cru", "seafood", "tunisian", 91, 19.4, 0, 0.9, 100, { sodium: 54, aliases: ["فرخ البحر نيء", "بيرش"] }],
  ["Perch Cooked", "Cooked Perch", "Perche Cuit", "seafood", "tunisian", 117, 24.9, 0, 1.2, 100, { sodium: 68, aliases: ["فرخ البحر مطبوخ", "بيرش مطبوخ"] }],
  ["Catfish Raw", "Catfish Raw", "Poisson-Chat Cru", "seafood", "tunisian", 105, 18.4, 0, 3.6, 100, { sodium: 51, aliases: ["قاروص نيء", "بوري أمريكي"] }],
  ["Catfish Fried", "Fried Catfish", "Poisson-Chat Frit", "seafood", "tunisian", 232, 16.6, 8, 15.1, 100, { sodium: 280, aliases: ["قاروص مقلي", "بوري مقلي"] }],
  ["Snapper Raw", "Red Snapper Raw", "Vivaneau Cru", "seafood", "tunisian", 100, 20.5, 0, 1.3, 100, { sodium: 64, aliases: ["سنابر نيء", "عنب البحر"] }],
  ["Snapper Grilled", "Grilled Red Snapper", "Vivaneau Grillé", "grilledMeats", "tunisian", 128, 26.2, 0, 1.7, 100, { sodium: 82, aliases: ["سنابر مشوي", "عنب البحر مشوي"] }],
  ["Grouper Raw", "Grouper Raw", "Mérou Cru", "seafood", "tunisian", 92, 19.4, 0, 1, 100, { sodium: 53, aliases: ["ميرو نيء", "قاروص"] }],
  ["Grouper Grilled", "Grilled Grouper", "Mérou Grillé", "grilledMeats", "tunisian", 118, 24.9, 0, 1.3, 100, { sodium: 68, aliases: ["ميرو مشوي", "قاروص مشوي"] }],
  ["Barramundi Raw", "Barramundi Raw", "Barramundi Cru", "seafood", "tunisian", 95, 18.5, 0, 2.3, 100, { sodium: 58, aliases: ["باراموندي نيء", "باس آسيوي"] }],
  ["Barramundi Grilled", "Grilled Barramundi", "Barramundi Grillé", "grilledMeats", "tunisian", 122, 23.7, 0, 2.9, 100, { sodium: 72, aliases: ["باراموندي مشوي", "باس آسيوي مشوي"] }],
  ["Monkfish Raw", "Monkfish Raw", "Baudroie Cru", "seafood", "tunisian", 76, 14.5, 0, 1.3, 100, { sodium: 60, aliases: ["أنقليس بحري نيء", "بودروي"] }],
  ["Red Mullet Raw", "Red Mullet Raw", "Rouget Cru", "seafood", "tunisian", 117, 19.2, 0, 3.8, 100, { sodium: 68, aliases: ["مولي أحمر نيء", "روجي"] }],
  ["John Dory Raw", "John Dory Raw", "Saint-Pierre Cru", "seafood", "tunisian", 82, 17.2, 0, 1, 100, { sodium: 65, aliases: ["جون دوري نيء", "سان بيار"] }],
  ["Turbot Raw", "Turbot Raw", "Turbot Cru", "seafood", "tunisian", 96, 18.3, 0, 2.3, 100, { sodium: 72, aliases: ["تربوت نيء", "طربوت"] }],
  ["Eel Raw", "Eel Raw", "Anguille Cru", "seafood", "tunisian", 184, 18.4, 0, 11.7, 100, { sodium: 52, aliases: ["أنقليس نيء", "سلوك"] }],
  ["Pike Raw", "Pike Raw", "Brochet Cru", "seafood", "tunisian", 88, 18.6, 0, 0.9, 100, { sodium: 50, aliases: ["بيك نيء", "بروشي"] }],

  // ═══════════════════════════════════════════
  // SHRIMP & PRAWNS (10 items)
  // ═══════════════════════════════════════════
  ["Shrimp Small Raw", "Small Shrimp Raw", "Petites Crevettes Crues", "seafood", "tunisian", 85, 20.1, 0.2, 0.5, 100, { sodium: 111, aliases: ["جمبري صغير نيء", "كريفت"] }],
  ["Shrimp Small Cooked", "Cooked Small Shrimp", "Petites Crevettes Cuites", "seafood", "tunisian", 99, 24, 0.2, 0.3, 100, { sodium: 111, aliases: ["جمبري صغير مطبوخ", "كريفت مطبوخ"] }],
  ["Shrimp Large Raw", "Large Shrimp Raw", "Grosses Crevettes Crues", "seafood", "tunisian", 85, 20.1, 0.2, 0.5, 100, { sodium: 111, aliases: ["جمبري كبير نيء", "كامبرون"] }],
  ["Shrimp Large Cooked", "Cooked Large Shrimp", "Grosses Crevettes Cuites", "seafood", "tunisian", 99, 24, 0.2, 0.3, 100, { sodium: 111, aliases: ["جمبري كبير مطبوخ", "كامبرون مطبوخ"] }],
  ["Shrimp Tiger Raw", "Tiger Shrimp Raw", "Crevettes Tigres Crues", "seafood", "tunisian", 87, 20.3, 0.2, 0.6, 100, { sodium: 115, aliases: ["جمبري نمر نيء", "جمبري ببر"] }],
  ["Shrimp Tiger Cooked", "Cooked Tiger Shrimp", "Crevettes Tigres Cuites", "seafood", "tunisian", 102, 24.2, 0.2, 0.3, 100, { sodium: 115, aliases: ["جمبري نمر مطبوخ", "جمبري ببر مطبوخ"] }],
  ["Prawns Raw", "Prawns Raw", "Crevettes Géantes Crues", "seafood", "tunisian", 87, 20.3, 0.2, 0.6, 100, { sodium: 110, aliases: ["كريفات نيئة", "جمبري بحري"] }],
  ["Prawns Grilled", "Grilled Prawns", "Crevettes Géantes Grillées", "grilledMeats", "tunisian", 104, 24.5, 0.3, 0.5, 100, { sodium: 130, aliases: ["كريفات مشوية", "جمبري مشوي"] }],
  ["Shrimp Dried", "Dried Shrimp", "Crevettes Séchées", "seafood", "tunisian", 286, 51, 3, 3.3, 15, { sodium: 1890, aliases: ["جمبري مجفف", "كريفت مجفف"] }],
  ["Shrimp Paste", "Shrimp Paste", "Pâte de Crevettes", "seafood", "tunisian", 99, 10.5, 5.1, 2.8, 15, { sodium: 5500, aliases: ["معجون جمبري", "صماغ جمبري"] }],

  // ═══════════════════════════════════════════
  // CRUSTACEANS (8 items)
  // ═══════════════════════════════════════════
  ["Lobster Raw", "Lobster Raw", "Homard Cru", "seafood", "tunisian", 89, 18.8, 0, 0.9, 100, { sodium: 250, aliases: ["كركند نيء", "هومار"] }],
  ["Lobster Steamed", "Steamed Lobster", "Homard Cuit à la Vapeur", "seafood", "tunisian", 112, 23.8, 0, 1, 100, { sodium: 324, aliases: ["كركند مطبوخ", "هومار مطبوخ"] }],
  ["Crab Meat Raw", "Crab Meat Raw", "Viande de Crabe Crue", "seafood", "tunisian", 87, 18.1, 0, 1.1, 100, { sodium: 243, aliases: ["لحم سرطان نيء", "كراب"] }],
  ["Crab Meat Cooked", "Cooked Crab Meat", "Viande de Crabe Cuite", "seafood", "tunisian", 112, 23.3, 0, 1.3, 100, { sodium: 309, aliases: ["لحم سرطان مطبوخ", "كراب مطبوخ"] }],
  ["Crab Legs Steamed", "Steamed Crab Legs", "Pattes de Crabe Cuites à la Vapeur", "seafood", "tunisian", 115, 23.5, 0, 1.4, 100, { sodium: 1010, aliases: ["أرجل سرطان مطبوخة", "أرجل كراب"] }],
  ["Crawfish Raw", "Crawfish Raw", "Écrevisse Crue", "seafood", "tunisian", 77, 15.9, 0, 0.6, 100, { sodium: 50, aliases: ["أكريلاس نيئة", "إكرفيس"] }],
  ["Crawfish Boiled", "Boiled Crawfish", "Écrevisse Bouillie", "seafood", "tunisian", 97, 20.3, 0, 0.8, 100, { sodium: 180, aliases: ["أكريلاس مسلوقة", "إكرفيس مطبوخ"] }],
  ["Langoustine Raw", "Langoustine Raw", "Langoustine Crue", "seafood", "tunisian", 87, 19.4, 0.3, 0.5, 100, { sodium: 120, aliases: ["لانغوستين نيئة", "سكامبي"] }],

  // ═══════════════════════════════════════════
  // MOLLUSKS (12 items)
  // ═══════════════════════════════════════════
  ["Squid Raw", "Squid Raw", "Calamar Cru", "seafood", "tunisian", 92, 15.6, 2.2, 1.3, 100, { sodium: 44, aliases: ["كالامار نيء", "حبار"] }],
  ["Squid Cooked", "Cooked Squid", "Calamar Cuit", "seafood", "tunisian", 110, 18.9, 2.6, 1.5, 100, { sodium: 52, aliases: ["كالامار مطبوخ", "حبار مطبوخ"] }],
  ["Calamari Fried", "Fried Calamari", "Calamar Frit", "grilledMeats", "tunisian", 175, 15.3, 10.8, 8.3, 100, { sodium: 280, aliases: ["كالامار مقلي", "حبار مقلي"] }],
  ["Octopus Raw", "Octopus Raw", "Poulpe Cru", "seafood", "tunisian", 82, 14.9, 2.2, 1, 100, { sodium: 53, aliases: ["أخطبوط نيء", "بولب"] }],
  ["Octopus Cooked", "Cooked Octopus", "Poulpe Cuit", "seafood", "tunisian", 99, 18.2, 2.8, 1.2, 100, { sodium: 65, aliases: ["أخطبوط مطبوخ", "بولب مطبوخ"] }],
  ["Scallops Raw", "Scallops Raw", "Coquilles Saint-Jacques Crues", "seafood", "tunisian", 94, 16.8, 4.5, 0.8, 100, { sodium: 161, aliases: ["محار ملكي نيء", "سان جاك"] }],
  ["Scallops Seared", "Seared Scallops", "Coquilles Saint-Jacques Poêlées", "seafood", "tunisian", 125, 22.4, 6, 1.1, 100, { sodium: 200, aliases: ["محار ملكي مقلي", "سان جاك مشوي"] }],
  ["Clams Raw", "Clams Raw", "Palourdes Crues", "seafood", "tunisian", 74, 12.8, 2.6, 1, 100, { sodium: 56, aliases: ["محار نيء", "بالورد"] }],
  ["Clams Steamed", "Steamed Clams", "Palourdes Cuites à la Vapeur", "seafood", "tunisian", 86, 14.7, 3, 1.1, 100, { sodium: 67, aliases: ["محار مطبوخ", "بالورد مطبوخ"] }],
  ["Mussels Raw", "Mussels Raw", "Moules Crues", "seafood", "tunisian", 86, 11.9, 3.7, 2.2, 100, { sodium: 286, aliases: ["مussels نيئة", "مول"] }],
  ["Mussels Steamed", "Steamed Mussels", "Moules Cuites à la Vapeur", "seafood", "tunisian", 103, 14.4, 4.5, 2.6, 100, { sodium: 340, aliases: ["مussels مطبوخة", "مول مطبوخ"] }],
  ["Oysters Raw", "Oysters Raw", "Huîtres Crues", "seafood", "tunisian", 68, 9.5, 3.9, 2.1, 100, { sodium: 117, aliases: ["محار نيء", "أويستر"] }],

  // ═══════════════════════════════════════════
  // MORE MOLLUSKS (6 items)
  // ═══════════════════════════════════════════
  ["Oysters Steamed", "Steamed Oysters", "Huîtres Cuites à la Vapeur", "seafood", "tunisian", 81, 11.4, 4.6, 2.5, 100, { sodium: 140, aliases: ["محار مطبوخ", "أويستر مطبوخ"] }],
  ["Cuttlefish Raw", "Cuttlefish Raw", "Seiche Crue", "seafood", "tunisian", 79, 15.3, 1.1, 0.7, 100, { sodium: 352, aliases: ["سيبيا نيئة", "حبر"] }],
  ["Abalone Raw", "Abalone Raw", "Ormeau Cru", "seafood", "tunisian", 99, 17.1, 2.2, 2.1, 100, { sodium: 201, aliases: ["أبالون نيء", "أذن البحر"] }],
  ["Conch Raw", "Conch Raw", "Conque Cru", "seafood", "tunisian", 124, 16.8, 3.5, 4.3, 100, { sodium: 77, aliases: ["كونك نيء", "سهم البحر"] }],
  ["Sea Urchin Raw", "Sea Urchin Raw", "Oursin Cru", "seafood", "tunisian", 120, 13.2, 5.5, 4.9, 100, { sodium: 150, aliases: ["قنفذ البحر نيء", "أورسين"] }],
  ["Razor Clams Raw", "Razor Clams Raw", "Couteaux Crus", "seafood", "tunisian", 77, 13.8, 2.5, 0.9, 100, { sodium: 52, aliases: ["محار سكيني نيء", "كوتو"] }],

  // ═══════════════════════════════════════════
  // PREPARED SEAFOOD (10 items)
  // ═══════════════════════════════════════════
  ["Fish Sticks Baked", "Baked Fish Sticks", "Bâtonnets de Poisson au Four", "seafood", "tunisian", 197, 12.5, 20, 7.5, 100, { sodium: 400, aliases: ["أعواد سمك مخبوزة", "فيش ستكس"] }],
  ["Fish Sticks Fried", "Fried Fish Sticks", "Bâtonnets de Poisson Frits", "seafood", "tunisian", 243, 11.5, 19, 13.5, 100, { sodium: 450, aliases: ["أعواد سمك مقلية", "فيش ستكس مقلي"] }],
  ["Breaded Shrimp Fried", "Fried Breaded Shrimp", "Crevettes Panées Frites", "seafood", "tunisian", 264, 14, 18, 15, 100, { sodium: 520, aliases: ["جمبري مقلي بالبقسماط", "كريفت مقلي"] }],
  ["Fish Cakes Pan-Fried", "Pan-Fried Fish Cakes", "Croquettes de Poisson Poêlées", "seafood", "tunisian", 232, 12, 14, 15, 100, { sodium: 450, aliases: ["كعك السمك مقلي", "كروكيت سمك"] }],
  ["Crab Cakes Pan-Fried", "Pan-Fried Crab Cakes", "Croquettes de Crabe Poêlées", "seafood", "tunisian", 218, 10.5, 12, 14.5, 100, { sodium: 520, aliases: ["كعك السرطان مقلي", "كروكيت كراب"] }],
  ["Shrimp Tempura", "Shrimp Tempura", "Tempura de Crevettes", "seafood", "tunisian", 280, 12, 22, 16, 100, { sodium: 480, aliases: ["جمبري تيمبورا", "كريفت تيمبورا"] }],
  ["Fish Fingers Baked", "Baked Fish Fingers", "Doigts de Poisson au Four", "seafood", "tunisian", 195, 12, 19, 8, 100, { sodium: 390, aliases: ["أصابع السمك مخبوزة", "فيش فنقرز"] }],
  ["Surimi Imitation Crab", "Surimi Imitation Crab", "Surimi Imitation Crabe", "seafood", "tunisian", 99, 10.5, 12, 2.5, 100, { sodium: 740, aliases: ["سوريمي تقليد السرطان", "كراب ستكس"] }],
  ["Salted Cod", "Salted Cod", "Morue Salée", "seafood", "tunisian", 94, 21.4, 0, 0.6, 100, { sodium: 8168, aliases: ["سمك ملح", "موروي"] }],
  ["Smoked Haddock", "Smoked Haddock", "Églefin Fumé", "seafood", "tunisian", 100, 19.8, 0, 1.8, 100, { sodium: 590, aliases: ["هادوك مدخن", "فينان هادي"] }],

  // ═══════════════════════════════════════════
  // TUNISIAN SEAFOOD SPECIALTIES (16 items)
  // ═══════════════════════════════════════════
  ["Grilled Daurade", "Grilled Sea Bream", "Daurade Grillée", "grilledMeats", "tunisian", 124, 22.5, 0, 3.8, 100, { sodium: 72, aliases: ["دوراد مشوي", "أوراتا مشوية"] }],
  ["Grilled Loup de Mer", "Grilled Sea Bass", "Loup de Mer Grillé", "grilledMeats", "tunisian", 128, 23.8, 0, 3.5, 100, { sodium: 78, aliases: ["لوب دي مير مشوي", "قارون مشوي"] }],
  ["Bouri Grilled", "Grilled Bouri (Mullet)", "Bouri Grillé", "grilledMeats", "tunisian", 148, 19.5, 0, 7.3, 100, { sodium: 72, aliases: ["بوري مشوي", "مولي مشوي"] }],
  ["Sardine Grillée", "Grilled Sardine", "Sardine Grillée", "grilledMeats", "tunisian", 178, 24.6, 0, 7.8, 100, { sodium: 88, aliases: ["سردين مشوي تونسي", "صاردين مشوي"] }],
  ["Calamar Frit", "Fried Calamari Tunisian Style", "Calamar Frit à la Tunisienne", "grilledMeats", "tunisian", 190, 16, 11, 10, 100, { sodium: 310, aliases: ["كالامار مقلي تونسي", "حبار مقلي"] }],
  ["Crevettes Grillées", "Grilled Prawns", "Crevettes Grillées", "grilledMeats", "tunisian", 104, 24.5, 0.3, 0.5, 100, { sodium: 135, aliases: ["جمبري مشوي تونسي", "كريفات مشوية"] }],
  ["Poisson Grillé Mixte", "Mixed Grilled Fish", "Poisson Grillé Mixte", "grilledMeats", "tunisian", 140, 22, 0, 5.2, 100, { sodium: 80, aliases: ["سمك مشوي مشكل", "بويون مشوي"] }],
  ["Moules Marinières", "Mussels Marinière Style", "Moules Marinières", "seafood", "tunisian", 115, 14.8, 5.5, 3.2, 100, { sodium: 380, aliases: ["مussels بالصلصة", "مول مارينيير"] }],
  ["Poulpe Grillé", "Grilled Octopus", "Poulpe Grillé", "grilledMeats", "tunisian", 115, 20, 3.2, 2, 100, { sodium: 72, aliases: ["أخطبوط مشوي", "بولب مشوي"] }],
  ["Calamar Farci", "Stuffed Calamari", "Calamar Farci", "grilledMeats", "tunisian", 165, 15, 8, 8.5, 100, { sodium: 350, aliases: ["حبار محشي", "كالامار محشي"] }],
  ["Brochette de Poisson", "Fish Skewer", "Brochette de Poisson", "grilledMeats", "tunisian", 135, 21.5, 1.5, 4.8, 100, { sodium: 120, aliases: ["سيخ سمك مشوي", "بروشيت سمك"] }],
  ["Tajine de Poisson", "Fish Tajine", "Tajine de Poisson", "seafood", "tunisian", 125, 18, 5, 4.5, 100, { sodium: 280, aliases: ["طاجين سمك تونسي", "طاجين بالسمك"] }],
  ["Couscous au Poisson", "Fish Couscous", "Couscous au Poisson", "seafood", "tunisian", 150, 14, 18, 5, 100, { sodium: 320, aliases: ["كسكس بالسمك تونسي", "كسكس سمك"] }],
  ["Rôti de Daurade", "Roasted Sea Bream", "Rôti de Daurade", "seafood", "tunisian", 132, 23, 0, 4.2, 100, { sodium: 75, aliases: ["دوراد محمر", "أوراتا محمرة"] }],
  ["Bouillabaisse Tunisienne", "Tunisian Fish Stew", "Bouillabaisse Tunisienne", "seafood", "tunisian", 95, 12, 6, 3.5, 100, { sodium: 420, aliases: ["بويابيز تونسية", "شوربة سمك"] }],
  ["Chraime Fish", "Chraime (Fish in Spicy Tomato Sauce)", "Chraime (Poisson à la Sauce Tomate Épicée)", "seafood", "tunisian", 130, 16.5, 7, 4.5, 100, { sodium: 350, aliases: ["شرايمة سمك", "سمك بالصلصة الحارة"] }],

  // ═══════════════════════════════════════════
  // ADDITIONAL FISH VARIETIES (12 items)
  // ═══════════════════════════════════════════
  ["Carp Raw", "Carp Raw", "Carpe Cru", "seafood", "tunisian", 112, 17.3, 0, 4.3, 100, { sodium: 45, aliases: ["شبوط نيء", "كارب"] }],
  ["Sturgeon Raw", "Sturgeon Raw", "Esturgeon Cru", "seafood", "tunisian", 105, 16.5, 0, 3.8, 100, { sodium: 55, aliases: ["ستيرجون نيء", "حوت الحبارى"] }],
  ["Wahoo Raw", "Wahoo Raw", "Wahoo Cru", "seafood", "tunisian", 138, 21.2, 0, 5.3, 100, { sodium: 60, aliases: ["واهو نيء", "أونا"] }],
  ["Pompano Raw", "Pompano Raw", "Pompano Cru", "seafood", "tunisian", 138, 18.5, 0, 6.4, 100, { sodium: 55, aliases: ["بومبانو نيء", "بلامبي"] }],
  ["Bonito Raw", "Bonito Raw", "Bonite Cru", "seafood", "tunisian", 147, 22.8, 0, 5.5, 100, { sodium: 55, aliases: ["بونيتو نيء", "بونيت"] }],
  ["Skate Raw", "Skate Raw", "Raie Cru", "seafood", "tunisian", 88, 16.4, 0, 2.4, 100, { sodium: 120, aliases: ["سكيت نيء", "راي"] }],
  ["Amberjack Raw", "Amberjack Raw", "Seriola Cru", "seafood", "tunisian", 124, 19.8, 0, 4.5, 100, { sodium: 55, aliases: ["أمبرجاك نيء", "سيريولا"] }],
  ["Tilefish Raw", "Tilefish Raw", "Tile Cru", "seafood", "tunisian", 100, 17.5, 0, 3.2, 100, { sodium: 55, aliases: ["تايل فيش نيء", "تايل"] }],
  ["Cobia Raw", "Cobia Raw", "Cobia Cru", "seafood", "tunisian", 105, 18, 0, 3.6, 100, { sodium: 50, aliases: ["كوبيا نيء", "ليمون"] }],
  ["Arctic Char Raw", "Arctic Char Raw", "Omble Chevalier Cru", "seafood", "tunisian", 164, 19.8, 0, 8.6, 100, { sodium: 44, aliases: ["شار أركتيكي نيء", "أومبل"] }],
  ["Red Snapper Whole Raw", "Whole Red Snapper Raw", "Vivaneau Entier Cru", "seafood", "tunisian", 100, 20.5, 0, 1.3, 100, { sodium: 64, aliases: ["سنابر كامل نيء", "عنب البحر كامل"] }],
  ["Mullet Raw", "Mullet Raw", "Mulet Cru", "seafood", "tunisian", 117, 19.2, 0, 3.8, 100, { sodium: 68, aliases: ["مولي نيء", "بوري"] }],
];
