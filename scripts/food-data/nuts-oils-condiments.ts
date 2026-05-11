import { FoodTuple } from "./helpers";

// NUTS, SEEDS, OILS, CONDIMENTS, SAUCES & SPREADS (~215 items)
export const nutsOilsCondiments: FoodTuple[] = [
  // ============================================================
  // NUTS & SEEDS (~80 items)
  // ============================================================
  ["Almonds (Raw)", "Raw Almonds", "Amandes Crues", "nuts", "tunisian", 579, 21, 22, 50, 28, { fiber: 12.5, sugar: 4.4, aliases: ["لوز", "لوز خام", "almond"] }],
  ["Almonds (Roasted)", "Roasted Almonds", "Amandes Grillées", "nuts", "tunisian", 595, 21, 21, 52, 28, { fiber: 12.2, sugar: 4.3, aliases: ["لوز محمص", "amandes grillées"] }],
  ["Almonds (Salted)", "Salted Almonds", "Amandes Salées", "nuts", "tunisian", 607, 21, 19, 53, 28, { fiber: 11.8, sugar: 4.2, sodium: 520, aliases: ["لوز مملح", "amandes salées"] }],
  ["Almonds (Blanched)", "Blanched Almonds", "Amandes Monnées", "nuts", "tunisian", 579, 21, 22, 50, 28, { fiber: 12.5, sugar: 4.4, aliases: ["لوز مقشر", "لوز منزوع الجلد"] }],
  ["Almonds (Sliced)", "Sliced Almonds", "Amandes Émincées", "nuts", "tunisian", 582, 21, 21, 50, 28, { fiber: 12, sugar: 4.2, aliases: ["لوز مقطع", "لوز شرائح"] }],
  ["Almonds (Slivered)", "Slivered Almonds", "Amandes en Bâtonnets", "nuts", "tunisian", 579, 21, 22, 50, 28, { fiber: 12.5, sugar: 4.4, aliases: ["لوز رفيع", "شرائح لوز"] }],
  ["Almond Flour", "Almond Flour", "Farine d'Amande", "nuts", "tunisian", 566, 21, 20, 49, 30, { fiber: 11, sugar: 4, aliases: ["طحين اللوز", "almond meal"] }],
  ["Almond Butter", "Almond Butter", "Beurre d'Amande", "nuts", "tunisian", 598, 21, 19, 54, 32, { fiber: 10, sugar: 4, aliases: ["زبدة اللوز", "beurre d'amande"] }],
  ["Almond Milk (Unsweetened)", "Almond Milk Unsweetened", "Lait d'Amande Non Sucré", "nuts", "tunisian", 17, 0.4, 0.6, 1.5, 240, { fiber: 0.4, sugar: 0.1, aliases: ["حليب اللوز غير محلى", "lait d'amande"] }],
  ["Almond Milk (Sweetened)", "Almond Milk Sweetened", "Lait d'Amande Sucré", "nuts", "tunisian", 39, 1, 7.5, 1.5, 240, { fiber: 0.4, sugar: 7, aliases: ["حليب اللوز محلى", "lait d'amande sucré"] }],
  ["Walnuts", "Walnuts", "Noix", "nuts", "tunisian", 654, 15, 14, 65, 30, { fiber: 6.7, sugar: 2.6, aliases: ["جوز", "عين الجمل", "noix de grenoble"] }],
  ["Walnuts (Roasted)", "Roasted Walnuts", "Noix Grillées", "nuts", "tunisian", 665, 15, 14, 66, 30, { fiber: 6.5, sugar: 2.8, aliases: ["جوز محمص", "noix grillées"] }],
  ["Cashews (Raw)", "Raw Cashews", "Noix de Cajou Crues", "nuts", "tunisian", 553, 18, 30, 44, 28, { fiber: 3.3, sugar: 5.9, aliases: ["كاجو خام", "فول كاجو", "noix de cajou"] }],
  ["Cashews (Roasted)", "Roasted Cashews", "Noix de Cajou Grillées", "nuts", "tunisian", 574, 17, 30, 46, 28, { fiber: 3.3, sugar: 5.9, aliases: ["كاجو محمص", "cajou grillé"] }],
  ["Cashews (Salted)", "Salted Cashews", "Noix de Cajou Salées", "nuts", "tunisian", 580, 17, 29, 47, 28, { fiber: 3.2, sugar: 5.8, sodium: 530, aliases: ["كاجو مملح", "cajou salé"] }],
  ["Pistachios (Raw)", "Raw Pistachios", "Pistaches Crues", "nuts", "tunisian", 560, 20, 28, 45, 28, { fiber: 10.6, sugar: 7.7, aliases: ["فستق خام", "فستق حلبي", "pistache"] }],
  ["Pistachios (Roasted)", "Roasted Pistachios", "Pistaches Grillées", "nuts", "tunisian", 572, 21, 28, 46, 28, { fiber: 10.3, sugar: 7.5, aliases: ["فستق محمص", "pistache grillée"] }],
  ["Pistachios (Salted)", "Salted Pistachios", "Pistaches Salées", "nuts", "tunisian", 575, 21, 27, 46, 28, { fiber: 10, sugar: 7.3, sodium: 540, aliases: ["فستق مملح", "pistache salée"] }],
  ["Pistachios Tunisia", "Tunisian Pistachios", "Pistaches Tunisiennes", "nuts", "tunisian", 562, 20, 28, 45, 28, { fiber: 10.4, sugar: 7.5, aliases: ["فستق تونسي", "pistache de Tunisie"] }],
  ["Hazelnuts", "Hazelnuts", "Noisettes", "nuts", "tunisian", 628, 15, 17, 61, 28, { fiber: 9.7, sugar: 4.3, aliases: ["بندق", "فندق", "noisette"] }],
  ["Hazelnuts (Roasted)", "Roasted Hazelnuts", "Noisettes Grillées", "nuts", "tunisian", 646, 15, 16, 63, 28, { fiber: 9.4, sugar: 4.1, aliases: ["بندق محمص", "noisette grillée"] }],
  ["Pecans", "Pecans", "Noix de Pécan", "nuts", "tunisian", 691, 9, 14, 72, 28, { fiber: 9.6, sugar: 4, aliases: ["جوز البقان", "بقان", "pécan"] }],
  ["Pecans (Roasted)", "Roasted Pecans", "Noix de Pécan Grillées", "nuts", "tunisian", 710, 9, 13, 74, 28, { fiber: 9.3, sugar: 3.9, aliases: ["بقان محمص", "pécan grillé"] }],
  ["Macadamia Nuts", "Macadamia Nuts", "Noix de Macadamia", "nuts", "tunisian", 718, 8, 14, 76, 28, { fiber: 8.6, sugar: 4.6, aliases: ["مكاديميا", "جوز مكاديميا", "macadamia"] }],
  ["Macadamia Nuts (Roasted)", "Roasted Macadamia Nuts", "Noix de Macadamia Grillées", "nuts", "tunisian", 730, 8, 13, 77, 28, { fiber: 8.4, sugar: 4.4, aliases: ["مكاديميا محمصة", "macadamia grillée"] }],
  ["Brazil Nuts", "Brazil Nuts", "Noix du Brésil", "nuts", "tunisian", 656, 14, 12, 66, 28, { fiber: 7.5, sugar: 2.3, aliases: ["جوز البرازيل", "جوز بارا", "noix du Brésil"] }],
  ["Brazil Nuts (Roasted)", "Roasted Brazil Nuts", "Noix du Brésil Grillées", "nuts", "tunisian", 670, 14, 11, 68, 28, { fiber: 7.3, sugar: 2.1, aliases: ["جوز البرازيل محمص", "noix du Brésil grillée"] }],
  ["Pine Nuts", "Pine Nuts", "Pignons de Pin", "nuts", "tunisian", 673, 14, 13, 69, 28, { fiber: 3.7, sugar: 3.6, aliases: ["حبة الصنوبر", "صنوبر", "pignon"] }],
  ["Pine Nuts (Roasted)", "Roasted Pine Nuts", "Pignons Grillés", "nuts", "tunisian", 686, 14, 12, 71, 28, { fiber: 3.5, sugar: 3.4, aliases: ["حبة الصنوبر محمصة", "pignon grillé"] }],
  ["Beechnuts", "Beechnuts", "Faines", "nuts", "tunisian", 576, 6, 33, 50, 28, { fiber: 5.7, sugar: 20, aliases: ["زرق البوق", "جوز الزان", "faine"] }],
  ["Peanuts (Raw)", "Raw Peanuts", "Cacahuètes Crues", "protein", "tunisian", 567, 26, 16, 49, 28, { fiber: 8.5, sugar: 4.7, aliases: ["فول سوداني خام", "فول سوداني", "cacahuète"] }],
  ["Peanuts (Roasted)", "Roasted Peanuts", "Cacahuètes Grillées", "protein", "tunisian", 585, 24, 16, 50, 28, { fiber: 8.4, sugar: 4.5, aliases: ["فول سوداني محمص", "cacahuète grillée"] }],
  ["Peanuts (Salted)", "Salted Peanuts", "Cacahuètes Salées", "protein", "tunisian", 590, 24, 15, 51, 28, { fiber: 8.2, sugar: 4.3, sodium: 560, aliases: ["فول سوداني مملح", "cacahuète salée"] }],
  ["Peanut Butter (Creamy)", "Creamy Peanut Butter", "Beurre de Cacahuète Crémeux", "protein", "tunisian", 588, 25, 20, 50, 32, { fiber: 6, sugar: 9, aliases: ["زبدة الفول السوداني كريمية", "beurre de cacahuète crémeux"] }],
  ["Peanut Butter (Crunchy)", "Crunchy Peanut Butter", "Beurre de Cacahuète Croquant", "protein", "tunisian", 585, 24, 21, 50, 32, { fiber: 7, sugar: 9, aliases: ["زبدة الفول السوداني بالمكسرات", "beurre de cacahuète croquant"] }],
  ["Peanut Oil", "Peanut Oil", "Huile d'Arachide", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت الفول السوداني", "huile d'arachide"] }],
  ["Almonds Tunisia", "Tunisian Almonds", "Amandes Tunisiennes", "nuts", "tunisian", 575, 21, 22, 50, 28, { fiber: 12.3, sugar: 4.5, aliases: ["لوز تونسي", "amande de Tunisie"] }],
  ["Sunflower Seeds (Raw)", "Raw Sunflower Seeds", "Graines de Tournesol Crues", "nuts", "tunisian", 584, 21, 20, 51, 28, { fiber: 8.6, sugar: 2.6, aliases: ["بذور دوار الشمس", "بذور عباد الشمس خام"] }],
  ["Sunflower Seeds (Roasted)", "Roasted Sunflower Seeds", "Graines de Tournesol Grillées", "nuts", "tunisian", 599, 20, 19, 53, 28, { fiber: 8.4, sugar: 2.5, aliases: ["بذور دوار الشمس محمصة", "tournesol grillé"] }],
  ["Sunflower Seeds (Salted)", "Salted Sunflower Seeds", "Graines de Tournesol Salées", "nuts", "tunisian", 605, 20, 19, 53, 28, { fiber: 8.2, sugar: 2.4, sodium: 680, aliases: ["بذور دوار الشمس مملحة", "tournesol salé"] }],
  ["Pumpkin Seeds (Raw)", "Raw Pumpkin Seeds", "Graines de Courge Crues", "nuts", "tunisian", 559, 30, 11, 49, 28, { fiber: 6, sugar: 1.4, aliases: ["بذور اليقطين", "بذور القرع خام"] }],
  ["Pumpkin Seeds (Roasted)", "Roasted Pumpkin Seeds", "Graines de Courge Grillées", "nuts", "tunisian", 574, 29, 11, 49, 28, { fiber: 6, sugar: 1.4, aliases: ["بذور اليقطين محمصة", "courge grillée"] }],
  ["Pumpkin Seeds (Salted)", "Salted Pumpkin Seeds", "Graines de Courge Salées", "nuts", "tunisian", 579, 29, 10, 50, 28, { fiber: 5.8, sugar: 1.3, sodium: 600, aliases: ["بذور اليقطين مملحة", "courge salée"] }],
  ["Chia Seeds", "Chia Seeds", "Graines de Chia", "nuts", "tunisian", 486, 17, 42, 31, 28, { fiber: 34, sugar: 0, aliases: ["بذور الشيا", "حبوب الشيا", "graine de chia"] }],
  ["Flaxseeds (Whole)", "Whole Flaxseeds", "Graines de Lin Entières", "nuts", "tunisian", 534, 18, 29, 42, 28, { fiber: 27, sugar: 1.6, aliases: ["بذور الكتان كاملة", "حبوب الكتان"] }],
  ["Flaxseed Meal", "Flaxseed Meal", "Farine de Lin", "nuts", "tunisian", 534, 18, 29, 42, 28, { fiber: 27, sugar: 1.6, aliases: ["مسحوق بذور الكتان", "طحين الكتان"] }],
  ["Sesame Seeds", "Sesame Seeds", "Graines de Sésame", "nuts", "tunisian", 573, 18, 23, 50, 28, { fiber: 11.8, sugar: 0.3, aliases: ["بذور السمسم", "حبوب السمسم", "graine de sésame"] }],
  ["Sesame Seeds (Roasted)", "Roasted Sesame Seeds", "Graines de Sésame Grillées", "nuts", "tunisian", 582, 18, 22, 51, 28, { fiber: 11.5, sugar: 0.3, aliases: ["سمسم محمص", "sésame grillé"] }],
  ["Hemp Seeds", "Hemp Seeds", "Graines de Chanvre", "nuts", "tunisian", 553, 31, 9, 49, 30, { fiber: 4, sugar: 1.5, aliases: ["بذور القنب", "حبوب القنب", "chanvre"] }],
  ["Poppy Seeds", "Poppy Seeds", "Graines de Pavot", "nuts", "tunisian", 525, 18, 28, 42, 28, { fiber: 19.5, sugar: 2.8, aliases: ["بذور الخشخاش", "حبوب الخشخاش", "graine de pavot"] }],
  ["Safflower Seeds", "Safflower Seeds", "Graines de Carthame", "nuts", "tunisian", 510, 16, 34, 39, 28, { fiber: 6, sugar: 2.5, aliases: ["بذور العصفر", "حبوب العصفر", "carthame"] }],
  ["Chestnuts (Raw)", "Raw Chestnuts", "Châtaignes Crues", "nuts", "tunisian", 131, 2, 28, 1.4, 28, { fiber: 8.1, sugar: 11, aliases: ["قسطل خام", "كستناء", "châtaigne"] }],
  ["Chestnuts (Roasted)", "Roasted Chestnuts", "Châtaignes Grillées", "nuts", "tunisian", 245, 3.2, 53, 2.2, 28, { fiber: 8, sugar: 10.5, aliases: ["قسطل محمص", "كستناء محمصة", "châtaigne grillée"] }],
  ["Acorns (Raw)", "Raw Acorns", "Glandes Crues", "nuts", "tunisian", 387, 6.2, 41, 24, 28, { fiber: 6.3, sugar: 0.6, aliases: ["بلوط خام", "جوز البلوط", "gland"] }],
  ["Trail Mix", "Trail Mix", "Mélange de Noix et Fruits", "nuts", "tunisian", 462, 14, 39, 30, 40, { fiber: 5.5, sugar: 20, aliases: ["خليط المكسرات", "مكسرات وفواكه مجففة"] }],
  ["Mixed Nuts (Roasted)", "Roasted Mixed Nuts", "Fruits à Coque Grillés", "nuts", "tunisian", 607, 17, 20, 54, 28, { fiber: 8, sugar: 5, aliases: ["مكسرات مشكلة محمصة", "مكسرات محمصة"] }],
  ["Mixed Nuts (Unsalted)", "Unsalted Mixed Nuts", "Fruits à Coque Non Salés", "nuts", "tunisian", 596, 17, 21, 52, 28, { fiber: 8.2, sugar: 5.2, aliases: ["مكسرات مشكلة غير مملحة", "مكسرات بدون ملح"] }],
  ["Granola Bar", "Granola Bar", "Barre de Granola", "nuts", "tunisian", 425, 10, 65, 15, 40, { fiber: 5, sugar: 22, aliases: ["بار جرانولا", "قطعة جرانولا"] }],
  ["Energy Bar", "Energy Bar", "Barre Énergétique", "nuts", "tunisian", 370, 12, 55, 12, 60, { fiber: 4, sugar: 18, aliases: ["بار طاقة", "قطعة طاقة", "barre énergétique"] }],
  ["Cashew Butter", "Cashew Butter", "Beurre de Cajou", "nuts", "tunisian", 593, 18, 28, 52, 32, { fiber: 2, sugar: 5, aliases: ["زبدة الكاجو", "beurre de cajou"] }],
  ["Hazelnut Butter", "Hazelnut Butter", "Beurre de Noisette", "nuts", "tunisian", 628, 15, 17, 61, 32, { fiber: 8, sugar: 4, aliases: ["زبدة البندق", "beurre de noisette"] }],
  ["Pistachio Butter", "Pistachio Butter", "Beurre de Pistache", "nuts", "tunisian", 571, 20, 24, 47, 32, { fiber: 8, sugar: 5, aliases: ["زبدة الفستق", "beurre de pistache"] }],
  ["Walnut Pieces", "Walnut Pieces", "Morceaux de Noix", "nuts", "tunisian", 654, 15, 14, 65, 28, { fiber: 6.7, sugar: 2.6, aliases: ["قطع جوز", "جوز مطحون"] }],
  ["Pistachio Kernels", "Pistachio Kernels", "Amandes de Pistache", "nuts", "tunisian", 560, 20, 28, 45, 28, { fiber: 10.6, sugar: 7.7, aliases: ["فستق منزوع القشرة", "فستق مقشر"] }],
  ["Mixed Nuts with Dried Fruit", "Mixed Nuts with Dried Fruit", "Fruits à Coque aux Fruits Secs", "nuts", "tunisian", 485, 13, 42, 32, 40, { fiber: 6, sugar: 25, aliases: ["مكسرات مشكلة بالفواكه المجففة", "مكسرات وتمر"] }],
  ["Nigella Seeds", "Nigella Seeds", "Graines de Nigelle", "nuts", "tunisian", 345, 20, 33, 15, 5, { fiber: 10.5, sugar: 2, aliases: ["حبة البركة", "كالونجي", "nigelle"] }],
  ["Watermelon Seeds (Dried)", "Dried Watermelon Seeds", "Graines de Pastèque Séchées", "nuts", "tunisian", 557, 28, 15, 47, 28, { fiber: 3.5, sugar: 0.4, aliases: ["بذور البطيخ", "بذور الدلاع"] }],
  ["Hemp Hearts", "Hemp Hearts", "Cœurs de Chanvre", "nuts", "tunisian", 563, 33, 8, 49, 30, { fiber: 4, sugar: 1.5, aliases: ["بذور القنب", "قلوب القنب", "cœurs de chanvre"] }],
  ["Mixed Seeds", "Mixed Seeds", "Graines Mélangées", "nuts", "tunisian", 490, 20, 25, 38, 28, { fiber: 15, sugar: 2, aliases: ["بذور مشكلة", "خليط بذور"] }],
  ["Dried Coconut", "Dried Coconut", "Coco Séché", "nuts", "tunisian", 660, 6.9, 23, 64, 28, { fiber: 16, sugar: 7.4, aliases: ["جوز الهند المجفف", "كوكو مجفف"] }],
  ["Desiccated Coconut", "Desiccated Coconut", "Coco Râpé", "nuts", "tunisian", 660, 6.9, 23, 64, 15, { fiber: 16, sugar: 7.4, aliases: ["جوز الهند المبشور", "كوكو مبشور"] }],
  ["Walnut Halves", "Walnut Halves", "Demi-Noix", "nuts", "tunisian", 654, 15, 14, 65, 28, { fiber: 6.7, sugar: 2.6, aliases: ["أنصاف جوز", "جوز كامل"] }],
  ["Almond Slivers (Toasted)", "Toasted Almond Slivers", "Émincés d'Amande Grillés", "nuts", "tunisian", 595, 21, 21, 52, 15, { fiber: 12, sugar: 4.2, aliases: ["شرائح لوز محمصة", "لوز رفيع محمص"] }],
  ["Cashew Halves (Raw)", "Raw Cashew Halves", "Demi-Cajous Crus", "nuts", "tunisian", 553, 18, 30, 44, 28, { fiber: 3.3, sugar: 5.9, aliases: ["أنصاف كاجو خام", "كاجو أنصاف"] }],

  // ============================================================
  // OILS & FATS (~25 items)
  // ============================================================
  ["Olive Oil (Extra Virgin)", "Extra Virgin Olive Oil", "Huile d'Olive Extra Vierge", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت زيتون بكر ممتاز", "زيت الزيتون", "huile d'olive extra vierge"] }],
  ["Olive Oil (Virgin)", "Virgin Olive Oil", "Huile d'Olive Vierge", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت زيتون بكر", "huile d'olive vierge"] }],
  ["Olive Oil (Regular)", "Regular Olive Oil", "Huile d'Olive Classique", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت زيتون عادي", "زيت زيتون", "huile d'olive"] }],
  ["Olive Oil (Light)", "Light Olive Oil", "Huile d'Olive Légère", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت زيتون خفيف", "huile d'olive légère"] }],
  ["Coconut Oil", "Coconut Oil", "Huile de Coco", "oils", "tunisian", 862, 0, 0, 100, 14, { aliases: ["زيت جوز الهند", "huile de coco"] }],
  ["Vegetable Oil", "Vegetable Oil", "Huile Végétale", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت نباتي", "huile végétale"] }],
  ["Sunflower Oil", "Sunflower Oil", "Huile de Tournesol", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت دوار الشمس", "زيت عباد الشمس", "huile de tournesol"] }],
  ["Canola Oil", "Canola Oil", "Huile de Canola", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت الكانولا", "زيت اللفت", "huile de canola"] }],
  ["Avocado Oil", "Avocado Oil", "Huile d'Avocat", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت الأفوكادو", "huile d'avocat"] }],
  ["Sesame Oil", "Sesame Oil", "Huile de Sésame", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت السمسم", "huile de sésame"] }],
  ["Toasted Sesame Oil", "Toasted Sesame Oil", "Huile de Sésame Grillée", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت سمسم محمص", "زيت سمسم صيني", "huile de sésame grillée"] }],
  ["Corn Oil", "Corn Oil", "Huile de Maïs", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت الذرة", "huile de maïs"] }],
  ["Soybean Oil", "Soybean Oil", "Huile de Soja", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت الصويا", "زيت فول الصويا", "huile de soja"] }],
  ["Palm Oil", "Palm Oil", "Huile de Palme", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت النخيل", "huile de palme"] }],
  ["Grapeseed Oil", "Grapeseed Oil", "Huile de Pépins de Raisin", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت بذور العنب", "زيت عنب", "huile de pépins de raisin"] }],
  ["Walnut Oil", "Walnut Oil", "Huile de Noix", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت الجوز", "huile de noix"] }],
  ["Flaxseed Oil", "Flaxseed Oil", "Huile de Lin", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت بذور الكتان", "زيت الكتان", "huile de lin"] }],
  ["Hazelnut Oil", "Hazelnut Oil", "Huile de Noisette", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت البندق", "huile de noisette"] }],
  ["Ghee", "Ghee", "Ghee", "oils", "tunisian", 900, 0, 0, 100, 14, { aliases: ["سمن حيواني", "زبدة مصفاة", "clarified butter"] }],
  ["Lard", "Lard", "Saindoux", "oils", "tunisian", 902, 0, 0, 100, 14, { aliases: ["شحم", "دهن خنزير", "saindoux"] }],
  ["Margarine", "Margarine", "Margarine", "oils", "tunisian", 717, 0.2, 0.5, 81, 14, { sodium: 630, aliases: ["مارغارين", "دهن نباتي", "margarine"] }],
  ["Shortening", "Shortening", "Shortening", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["دهن نباتي صلب", "شورتينينغ", "shortening végétal"] }],
  ["Chili Oil", "Chili Oil", "Huile Pimentée", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت حار", "زيت الفلفل الحار", "huile pimentée"] }],
  ["Truffle Oil", "Truffle Oil", "Huile de Truffe", "oils", "tunisian", 884, 0, 0, 100, 14, { aliases: ["زيت الكمأة", "huile de truffe"] }],

  // ============================================================
  // CONDIMENTS - SAUCES (~40 items)
  // ============================================================
  ["Ketchup", "Ketchup", "Ketchup", "condiments", "tunisian", 112, 1.7, 26, 0.1, 15, { fiber: 0.3, sugar: 22, sodium: 907, aliases: ["كاتشب", "صلصة الطماطم", "sauce tomate"] }],
  ["Mayonnaise", "Mayonnaise", "Mayonnaise", "sauces", "tunisian", 680, 1, 0.6, 75, 15, { sodium: 635, aliases: ["مايونيز", "مايونيز عادي", "mayo"] }],
  ["Mayonnaise (Light)", "Light Mayonnaise", "Mayonnaise Légère", "sauces", "tunisian", 239, 1.7, 9, 22, 15, { sodium: 690, sugar: 5, aliases: ["مايونيز خفيف", "مايونيز قليل الدسم"] }],
  ["Yellow Mustard", "Yellow Mustard", "Moutarde Jaune", "condiments", "tunisian", 66, 4.4, 5.3, 3.3, 5, { fiber: 3.3, sugar: 0.5, sodium: 1138, aliases: ["خردل أصفر", "مستردة صفراء", "moutarde"] }],
  ["Dijon Mustard", "Dijon Mustard", "Moutarde de Dijon", "condiments", "tunisian", 74, 5, 5, 4.5, 5, { fiber: 3, sugar: 1, sodium: 1200, aliases: ["خردل ديجون", "مستردة ديجون", "moutarde de Dijon"] }],
  ["Whole Grain Mustard", "Whole Grain Mustard", "Moutarde à l'Ancienne", "condiments", "tunisian", 68, 4.5, 5, 4, 5, { fiber: 3.5, sugar: 0.8, sodium: 1100, aliases: ["خردل حبوب كاملة", "مستردة حبوب", "moutarde à l'ancienne"] }],
  ["Honey Mustard", "Honey Mustard", "Moutarde au Miel", "condiments", "tunisian", 165, 1.5, 25, 6, 15, { fiber: 0.5, sugar: 18, sodium: 650, aliases: ["خردل بالعسل", "مستردة بالعسل", "moutarde au miel"] }],
  ["Soy Sauce", "Soy Sauce", "Sauce Soja", "condiments", "tunisian", 53, 8.1, 4.9, 0.1, 15, { sugar: 1.5, sodium: 5621, aliases: ["صوص الصويا", "صلصة الصويا", "sauce soja"] }],
  ["BBQ Sauce", "BBQ Sauce", "Sauce BBQ", "sauces", "tunisian", 172, 1.5, 38, 1, 30, { fiber: 0.6, sugar: 29, sodium: 775, aliases: ["صوص الشوي", "صلصة المشويات", "sauce barbecue"] }],
  ["Hot Sauce (Tabasco)", "Tabasco Sauce", "Sauce Tabasco", "sauces", "tunisian", 2, 0.1, 0.6, 0.1, 5, { sugar: 0.2, sodium: 187, aliases: ["صوص تاباسكو", "صلصة تاباسكو", "tabasco"] }],
  ["Hot Sauce (Sriracha)", "Sriracha Sauce", "Sauce Sriracha", "sauces", "tunisian", 101, 1.3, 24, 0.6, 5, { fiber: 1.3, sugar: 16, sodium: 1426, aliases: ["صوص سيراتشا", "صلصة سيراتشا", "sriracha"] }],
  ["Harissa (Fresh)", "Fresh Harissa", "Harissa Fraîche", "sauces", "tunisian", 129, 2.3, 15, 7, 15, { fiber: 2.5, sugar: 5, sodium: 680, aliases: ["هريسة طازجة", "هريسة", "harissa"] }],
  ["Worcestershire Sauce", "Worcestershire Sauce", "Sauce Worcestershire", "sauces", "tunisian", 18, 0.1, 3.3, 0, 5, { sugar: 2, sodium: 672, aliases: ["صوص وورسستر", "صلصة وورسستر", "worcestershire"] }],
  ["Fish Sauce", "Fish Sauce", "Sauce de Poisson", "sauces", "tunisian", 35, 6.3, 3.6, 0, 15, { sugar: 3.6, sodium: 5671, aliases: ["صوص السمك", "نمك ماك", "nuoc mam"] }],
  ["Oyster Sauce", "Oyster Sauce", "Sauce aux Huîtres", "sauces", "tunisian", 51, 2, 11, 0.1, 15, { sugar: 7, sodium: 2926, aliases: ["صوص المحار", "صلصة المحار", "sauce huîtres"] }],
  ["Hoisin Sauce", "Hoisin Sauce", "Sauce Hoisin", "sauces", "tunisian", 174, 2, 38, 1.5, 15, { fiber: 1, sugar: 27, sodium: 1090, aliases: ["صوص هويشن", "صلصة هويشن", "sauce hoisin"] }],
  ["Teriyaki Sauce", "Teriyaki Sauce", "Sauce Teriyaki", "sauces", "tunisian", 89, 3, 16, 0.1, 15, { fiber: 0.1, sugar: 14, sodium: 2841, aliases: ["صوص ترياكي", "صلصة ترياكي", "sauce teriyaki"] }],
  ["Sweet Chili Sauce", "Sweet Chili Sauce", "Sauce Pimentée Douce", "sauces", "tunisian", 140, 0.7, 32, 0.5, 15, { fiber: 0.4, sugar: 25, sodium: 1100, aliases: ["صوص الفلفل الحلو", "صلصة تشيلي حلوة"] }],
  ["Ranch Dressing", "Ranch Dressing", "Sauce Ranch", "sauces", "tunisian", 446, 2.2, 6, 45, 30, { sugar: 3.5, sodium: 780, aliases: ["صوص الرانش", "صلصة الرانش", "sauce ranch"] }],
  ["Caesar Dressing", "Caesar Dressing", "Sauce César", "sauces", "tunisian", 431, 3, 3.5, 44, 30, { sugar: 1.5, sodium: 850, aliases: ["صوص سيزر", "صلصة قيصر", "sauce césar"] }],
  ["Italian Dressing", "Italian Dressing", "Vinaigrette Italienne", "sauces", "tunisian", 159, 0.2, 9, 14, 30, { sugar: 6, sodium: 1050, aliases: ["صوص إيطالي", "صلصة إيطالية", "vinaigrette italienne"] }],
  ["French Dressing", "French Dressing", "Sauce Française", "sauces", "tunisian", 390, 0.8, 29, 30, 30, { sugar: 22, sodium: 680, aliases: ["صوص فرنسي", "صلصة فرنسية", "sauce française"] }],
  ["Blue Cheese Dressing", "Blue Cheese Dressing", "Sauce au Roquefort", "sauces", "tunisian", 446, 2.5, 4, 45, 30, { sugar: 3, sodium: 720, aliases: ["صوص جبن أزرق", "صلصة الروكفور", "sauce roquefort"] }],
  ["Thousand Island", "Thousand Island Dressing", "Sauce Thousand Island", "sauces", "tunisian", 379, 1.4, 20, 34, 30, { sugar: 14, sodium: 560, aliases: ["صوص الألف جزيرة", "صلصة الألف جزيرة", "sauce mille îles"] }],
  ["Vinaigrette (Classic)", "Classic Vinaigrette", "Vinaigrette Classique", "sauces", "tunisian", 196, 0, 2.5, 20, 15, { sugar: 1.5, sodium: 290, aliases: ["فيناغريت", "صلصة الخل والزيت", "vinaigrette"] }],
  ["Tartar Sauce", "Tartar Sauce", "Sauce Tartare", "sauces", "tunisian", 263, 1, 4, 27, 30, { sugar: 2, sodium: 620, aliases: ["صوص طرطار", "صلصة طرطارة", "sauce tartare"] }],

  // ============================================================
  // CONDIMENTS - PASTES (~8 items)
  // ============================================================
  ["Tomato Paste", "Tomato Paste", "Concentré de Tomates", "condiments", "tunisian", 82, 4.3, 19, 0.5, 30, { fiber: 4.1, sugar: 10.3, sodium: 168, aliases: ["معجون طماطم", "صلصة طماطم مركزة", "concentré de tomates"] }],
  ["Harissa Paste", "Harissa Paste", "Pâte de Harissa", "condiments", "tunisian", 155, 2.5, 14, 10, 15, { fiber: 2.5, sugar: 4, sodium: 890, aliases: ["معجون هريسة", "عجينة هريسة", "pâte de harissa"] }],
  ["Curry Paste (Red)", "Red Curry Paste", "Pâte de Curry Rouge", "condiments", "tunisian", 92, 3, 10, 5, 15, { fiber: 2, sugar: 3, sodium: 760, aliases: ["معجون كاري أحمر", "عجينة كاري أحمر", "pâte curry rouge"] }],
  ["Curry Paste (Green)", "Green Curry Paste", "Pâte de Curry Vert", "condiments", "tunisian", 85, 3.5, 9, 4, 15, { fiber: 2.2, sugar: 2.5, sodium: 720, aliases: ["معجون كاري أخضر", "عجينة كاري أخضر", "pâte curry vert"] }],
  ["Curry Paste (Yellow)", "Yellow Curry Paste", "Pâte de Curry Jaune", "condiments", "tunisian", 98, 2.8, 11, 5, 15, { fiber: 1.8, sugar: 3, sodium: 780, aliases: ["معجون كاري أصفر", "عجينة كاري أصفر", "pâte curry jaune"] }],
  ["Miso Paste", "Miso Paste", "Pâte de Miso", "condiments", "tunisian", 199, 12, 26, 6, 15, { fiber: 5.4, sugar: 11, sodium: 3728, aliases: ["معجون ميسو", "عجينة ميسو", "pâte miso"] }],
  ["Tamarind Paste", "Tamarind Paste", "Pâte de Tamarin", "condiments", "tunisian", 239, 2.8, 62, 0.6, 15, { fiber: 5.1, sugar: 42, aliases: ["معجون تمر هندي", "عجينة تمر هندي", "pâte tamarin"] }],
  ["Pesto", "Pesto", "Pesto", "condiments", "tunisian", 268, 6, 4, 26, 15, { fiber: 1.5, sugar: 1, sodium: 540, aliases: ["بيستو", "صوص البيستو", "pesto alla genovese"] }],

  // ============================================================
  // CONDIMENTS - VINEGAR (~7 items)
  // ============================================================
  ["Balsamic Vinegar", "Balsamic Vinegar", "Vinaigre Balsamique", "condiments", "tunisian", 88, 0.5, 17, 0, 15, { sugar: 15, sodium: 23, aliases: ["خل بلسمي", "خل بلسميك", "vinaigre balsamique"] }],
  ["White Wine Vinegar", "White Wine Vinegar", "Vinaigre de Vin Blanc", "condiments", "tunisian", 18, 0, 0.2, 0, 15, { sugar: 0.1, aliases: ["خل النبيذ الأبيض", "خل عنب أبيض"] }],
  ["Red Wine Vinegar", "Red Wine Vinegar", "Vinaigre de Vin Rouge", "condiments", "tunisian", 19, 0, 0.4, 0, 15, { sugar: 0.2, aliases: ["خل النبيذ الأحمر", "خل عنب أحمر"] }],
  ["Apple Cider Vinegar", "Apple Cider Vinegar", "Vinaigre de Cidre", "condiments", "tunisian", 22, 0, 0.9, 0, 15, { sugar: 0.4, aliases: ["خل التفاح", "خل سيدر التفاح"] }],
  ["Rice Vinegar", "Rice Vinegar", "Vinaigre de Riz", "condiments", "tunisian", 18, 0.1, 0.5, 0, 15, { sugar: 0.3, aliases: ["خل الأرز", "خل أرز ياباني"] }],
  ["Malt Vinegar", "Malt Vinegar", "Vinaigre de Malt", "condiments", "tunisian", 22, 0, 0.2, 0, 15, { aliases: ["خل الشعير", "خل مالت", "vinaigre de malt"] }],
  ["Distilled White Vinegar", "Distilled White Vinegar", "Vinaigre Blanc Distillé", "condiments", "tunisian", 18, 0, 0, 0, 15, { aliases: ["خل أبيض مقطر", "خل مقطر", "vinaigre blanc"] }],

  // ============================================================
  // CONDIMENTS - SWEETENERS (~6 items)
  // ============================================================
  ["Honey", "Honey", "Miel", "condiments", "tunisian", 304, 0.3, 82, 0, 21, { fiber: 0.2, sugar: 82, aliases: ["عسل", "miel pur"] }],
  ["Maple Syrup", "Maple Syrup", "Sirop d'Érable", "condiments", "tunisian", 260, 0, 67, 0.1, 20, { fiber: 0, sugar: 60, aliases: ["شراب القيقب", "سيروب القيقب", "sirop d'érable"] }],
  ["Agave Nectar", "Agave Nectar", "Nectar d'Agave", "condiments", "tunisian", 310, 0, 68, 0.5, 20, { sugar: 68, aliases: ["نكتار الأغاف", "شراب الأغاف", "nectar d'agave"] }],
  ["Molasses", "Molasses", "Mélasse", "condiments", "tunisian", 290, 0, 75, 0.1, 20, { fiber: 0, sugar: 55, aliases: ["دبس السكر", "عسل القصب", "mélasse"] }],
  ["Golden Syrup", "Golden Syrup", "Sirop Doré", "condiments", "tunisian", 283, 0, 78, 0, 20, { sugar: 78, aliases: ["شراب ذهبي", "سيروب ذهبي", "sirop doré"] }],
  ["Corn Syrup", "Corn Syrup", "Sirop de Maïs", "condiments", "tunisian", 266, 0, 72, 0, 20, { sugar: 72, aliases: ["شراب الذرة", "سيروب الذرة", "sirop de maïs"] }],

  // ============================================================
  // CONDIMENTS - PICKLES & OLIVES (~10 items)
  // ============================================================
  ["Dill Pickles", "Dill Pickles", "Cornichons à l'Aneth", "condiments", "tunisian", 12, 0.3, 2.4, 0.1, 35, { fiber: 1, sugar: 1.1, sodium: 1208, aliases: ["مخلل خيار", "خيار مخلل", "cornichons"] }],
  ["Sweet Pickles", "Sweet Pickles", "Cornichons Sucrés", "condiments", "tunisian", 91, 0.5, 21, 0.2, 35, { fiber: 0.7, sugar: 19, sodium: 455, aliases: ["مخلل حلو", "خيار مخلل حلو", "cornichons sucrés"] }],
  ["Pickled Jalapeños", "Pickled Jalapeños", "Piments Jalapeños Marinés", "condiments", "tunisian", 22, 0.9, 4, 0.2, 15, { fiber: 1.8, sugar: 2.5, sodium: 956, aliases: ["فلفل هالابينو مخلل", "هالابينو مخلل", "jalapeños marinés"] }],
  ["Green Olives", "Green Olives", "Olives Vertes", "condiments", "tunisian", 145, 1.5, 3.8, 15, 15, { fiber: 3.3, sugar: 0.5, sodium: 1556, aliases: ["زيتون أخضر", "زيتون أخضر مخلل"] }],
  ["Black Olives", "Black Olives", "Olives Noires", "condiments", "tunisian", 115, 0.8, 6, 11, 15, { fiber: 3.2, sugar: 0, sodium: 735, aliases: ["زيتون أسود", "زيتون أسود مخلل"] }],
  ["Kalamata Olives", "Kalamata Olives", "Olives Kalamata", "condiments", "tunisian", 131, 1.2, 5.5, 13, 15, { fiber: 3.3, sugar: 0.4, sodium: 1400, aliases: ["زيتون كالاماتا", "زيتون يوناني", "olives kalamata"] }],
  ["Capers", "Capers", "Câpres", "condiments", "tunisian", 33, 2.4, 4.7, 0.9, 15, { fiber: 3.2, sugar: 0.3, sodium: 2964, aliases: ["كبر", "قبر", "câpres"] }],

  // ============================================================
  // CONDIMENTS - SALT & SUGAR (~6 items)
  // ============================================================
  ["Salt (Table)", "Table Salt", "Sel de Table", "condiments", "tunisian", 0, 0, 0, 0, 5, { sodium: 38758, aliases: ["ملح", "ملح الطعام", "sel"] }],
  ["Black Salt (Kala Namak)", "Black Salt", "Sel Noir", "condiments", "tunisian", 0, 0, 0, 0, 5, { sodium: 36300, aliases: ["ملح أسود", "كالا ناماك", "sel noir"] }],
  ["Rock Salt", "Rock Salt", "Sel Gemme", "condiments", "tunisian", 0, 0, 0, 0, 5, { sodium: 38758, aliases: ["ملح صخري", "ملح خشن", "sel gemme"] }],
  ["Sugar (White)", "White Sugar", "Sucre Blanc", "condiments", "tunisian", 387, 0, 100, 0, 4, { aliases: ["سكر أبيض", "سكر", "sucre blanc"] }],
  ["Sugar (Brown)", "Brown Sugar", "Cassonade", "condiments", "tunisian", 380, 0.4, 98, 0.2, 4, { fiber: 0, sugar: 97, aliases: ["سكر بني", "سكر خام", "cassonade"] }],
  ["Sugar (Powdered)", "Powdered Sugar", "Sucre Glace", "condiments", "tunisian", 389, 0, 100, 0, 4, { aliases: ["سكر ناعم", "سكر بودرة", "sucre glace"] }],

  // ============================================================
  // CONDIMENTS - SPICES (Ground) (~20 items)
  // ============================================================
  ["Cumin (Ground)", "Ground Cumin", "Cumin en Poudre", "condiments", "tunisian", 375, 18, 44, 22, 2, { fiber: 11, sugar: 2.3, aliases: ["كمون مطحون", "كمون", "cumin"] }],
  ["Coriander (Ground)", "Ground Coriander", "Coriandre en Poudre", "condiments", "tunisian", 298, 12, 55, 18, 2, { fiber: 42, sugar: 0.9, aliases: ["كزبرة مطحونة", "كزبرة يابسة", "coriandre"] }],
  ["Paprika (Ground)", "Ground Paprika", "Paprika en Poudre", "condiments", "tunisian", 282, 14, 54, 13, 2, { fiber: 35, sugar: 9.5, aliases: ["بابريكا مطحونة", "فلفل أحمر حلو", "paprika"] }],
  ["Turmeric (Ground)", "Ground Turmeric", "Curcuma en Poudre", "condiments", "tunisian", 312, 10, 67, 3.3, 2, { fiber: 21, sugar: 3.2, aliases: ["كركم مطحون", "عقدة صفراء", "curcuma"] }],
  ["Cinnamon (Ground)", "Ground Cinnamon", "Cannelle en Poudre", "condiments", "tunisian", 247, 4, 81, 1.2, 2, { fiber: 53, sugar: 2.2, aliases: ["قرفة مطحونة", "قرفة", "cannelle"] }],
  ["Ginger (Ground)", "Ground Ginger", "Gingembre en Poudre", "condiments", "tunisian", 335, 9, 72, 0.7, 2, { fiber: 14, sugar: 1.8, aliases: ["زنجبيل مطحون", "زنجبيل", "gingembre"] }],
  ["Black Pepper (Ground)", "Ground Black Pepper", "Poivre Noir en Poudre", "condiments", "tunisian", 251, 10, 64, 0.2, 2, { fiber: 26, sugar: 0.6, aliases: ["فلفل أسود مطحون", "فلفل أسود", "poivre noir"] }],
  ["White Pepper (Ground)", "Ground White Pepper", "Poivre Blanc en Poudre", "condiments", "tunisian", 296, 10, 69, 0.3, 2, { fiber: 23, sugar: 0.7, aliases: ["فلفل أبيض مطحون", "فلفل أبيض", "poivre blanc"] }],
  ["Cayenne Pepper (Ground)", "Ground Cayenne Pepper", "Piment de Cayenne en Poudre", "condiments", "tunisian", 318, 12, 57, 14, 2, { fiber: 47, sugar: 10, aliases: ["فلفل حريف مطحون", "كايان", "cayenne"] }],
  ["Chili Powder", "Chili Powder", "Piment en Poudre", "condiments", "tunisian", 282, 12, 50, 14, 2, { fiber: 35, sugar: 10, aliases: ["مسحوق الفلفل الحار", "فلفل أحمر حار", "piment en poudre"] }],
  ["Curry Powder", "Curry Powder", "Poudre de Curry", "condiments", "tunisian", 325, 13, 55, 14, 2, { fiber: 33, sugar: 6, aliases: ["مسحوق الكاري", "كاري", "poudre de curry"] }],
  ["Garam Masala", "Garam Masala", "Garam Masala", "condiments", "tunisian", 345, 12, 50, 16, 2, { fiber: 30, sugar: 7, aliases: ["غارام ماسالا", "غمام مسالا", "garam masala"] }],
  ["Ras el Hanout", "Ras el Hanout", "Ras el Hanout", "condiments", "tunisian", 330, 11, 48, 15, 2, { fiber: 28, sugar: 5, aliases: ["رأس الحانوت", "راس الحانوت", "ras el hanout"] }],
  ["Baharat", "Baharat", "Baharat", "condiments", "tunisian", 310, 11, 46, 14, 2, { fiber: 27, sugar: 5, aliases: ["بهارات", "خلطة بهارات", "baharat"] }],
  ["Za'atar", "Za'atar", "Za'atar", "condiments", "tunisian", 265, 10, 40, 12, 2, { fiber: 18, sugar: 3, aliases: ["زعتر", "زعتر بري", "zahtar"] }],
  ["Sumac", "Sumac", "Sumac", "condiments", "tunisian", 274, 5, 55, 0.7, 2, { fiber: 2, sugar: 6, aliases: ["سماق", "سماق مطحون", "sumac"] }],
  ["Cardamom (Ground)", "Ground Cardamom", "Cardamome en Poudre", "condiments", "tunisian", 311, 11, 68, 6.7, 2, { fiber: 28, sugar: 0.5, aliases: ["هيل مطحون", "حبهان", "cardamome"] }],
  ["Nutmeg (Ground)", "Ground Nutmeg", "Muscade en Poudre", "condiments", "tunisian", 525, 6, 49, 36, 2, { fiber: 21, sugar: 28, aliases: ["جوزة الطيب مطحونة", "جوز الطيب", "muscade"] }],
  ["Cloves (Ground)", "Ground Cloves", "Clous de Girofle en Poudre", "condiments", "tunisian", 274, 6, 66, 13, 2, { fiber: 34, sugar: 2, aliases: ["قرنفل مطحون", "مسمار مطحون", "clou de girofle"] }],
  ["Allspice (Ground)", "Ground Allspice", "Piment de la Jamaïque en Poudre", "condiments", "tunisian", 263, 6, 65, 8.7, 2, { fiber: 22, sugar: 6, aliases: ["بهار مطحون", "بهار أحمر", "piment jamaïque"] }],

  // ============================================================
  // SPREADS - NUT BUTTERS (~10 items)
  // ============================================================
  ["Peanut Butter (Natural)", "Natural Peanut Butter", "Beurre de Cacahuète Naturel", "spreads", "tunisian", 588, 25, 20, 50, 32, { fiber: 8, sugar: 4, aliases: ["زبدة الفول السوداني طبيعية", "زبدة فول سوداني بدون سكر"] }],
  ["Almond Butter (Spread)", "Almond Butter Spread", "Beurre d'Amande Tartinable", "spreads", "tunisian", 598, 21, 19, 54, 32, { fiber: 10, sugar: 4, aliases: ["زبدة اللوز", "زبدة لوز للفطار", "beurre d'amande"] }],
  ["Cashew Butter (Spread)", "Cashew Butter Spread", "Beurre de Cajou Tartinable", "spreads", "tunisian", 593, 18, 28, 52, 32, { fiber: 2, sugar: 5, aliases: ["زبدة الكاجو", "زبدة كاجو للفطار", "beurre de cajou"] }],
  ["Hazelnut Butter (Spread)", "Hazelnut Butter Spread", "Beurre de Noisette Tartinable", "spreads", "tunisian", 628, 15, 17, 61, 32, { fiber: 8, sugar: 4, aliases: ["زبدة البندق", "زبدة بندق للفطار", "beurre de noisette"] }],
  ["Nutella", "Nutella", "Nutella", "spreads", "tunisian", 539, 6, 58, 31, 15, { fiber: 3.4, sugar: 57, aliases: ["نوتيلا", "شوكولاتة بالبندق", "pâte à tartiner noisette"] }],
  ["Pistachio Butter (Spread)", "Pistachio Butter Spread", "Beurre de Pistache Tartinable", "spreads", "tunisian", 571, 20, 24, 47, 32, { fiber: 8, sugar: 5, aliases: ["زبدة الفستق", "زبدة فستق للفطار", "beurre de pistache"] }],
  ["Sunflower Seed Butter", "Sunflower Seed Butter", "Beurre de Tournesol", "spreads", "tunisian", 587, 19, 22, 51, 32, { fiber: 4, sugar: 3, aliases: ["زبدة بذور دوار الشمس", "زبدة عباد الشمس", "beurre de tournesol"] }],
  ["Soy Butter", "Soy Butter", "Beurre de Soja", "spreads", "tunisian", 562, 21, 25, 42, 32, { fiber: 5, sugar: 3, aliases: ["زبدة الصويا", "زبدة فول الصويا", "beurre de soja"] }],
  ["Coconut Butter", "Coconut Butter", "Beurre de Coco", "spreads", "tunisian", 684, 4, 18, 64, 32, { fiber: 10, sugar: 6, aliases: ["زبدة جوز الهند", "معجون جوز الهند", "beurre de coco"] }],
  ["Pumpkin Seed Butter", "Pumpkin Seed Butter", "Beurre de Graines de Courge", "spreads", "tunisian", 559, 30, 11, 49, 32, { fiber: 6, sugar: 1.4, aliases: ["زبدة بذور اليقطين", "زبدة بذور القرع", "beurre de courge"] }],

  // ============================================================
  // SPREADS - JAMS & PRESERVES (~12 items)
  // ============================================================
  ["Strawberry Jam", "Strawberry Jam", "Confiture de Fraises", "jams", "tunisian", 250, 0.4, 62, 0.1, 15, { fiber: 0.4, sugar: 49, aliases: ["مربى الفراولة", "مربى فراولة", "confiture de fraises"] }],
  ["Apricot Jam", "Apricot Jam", "Confiture d'Abricots", "jams", "tunisian", 247, 0.4, 62, 0.1, 15, { fiber: 0.5, sugar: 48, aliases: ["مربى المشمش", "مربى مشمش تونسي", "confiture d'abricots"] }],
  ["Fig Jam", "Fig Jam", "Confiture de Figues", "jams", "tunisian", 249, 0.6, 64, 0.2, 15, { fiber: 1, sugar: 48, aliases: ["مربى التين", "مربى تين تونسي", "confiture de figues"] }],
  ["Orange Marmalade", "Orange Marmalade", "Marmelade d'Oranges", "jams", "tunisian", 250, 0.3, 62, 0.1, 15, { fiber: 0.5, sugar: 50, aliases: ["مربى البرتقال", "مربى قشر البرتقال", "marmelade d'oranges"] }],
  ["Raspberry Jam", "Raspberry Jam", "Confiture de Framboises", "jams", "tunisian", 248, 0.5, 62, 0.2, 15, { fiber: 0.5, sugar: 49, aliases: ["مربى التوت الأحمر", "مربى framboise", "confiture de framboises"] }],
  ["Blueberry Jam", "Blueberry Jam", "Confiture de Myrtilles", "jams", "tunisian", 245, 0.4, 62, 0.1, 15, { fiber: 0.4, sugar: 48, aliases: ["مربى التوت الأزرق", "مربى myrtille", "confiture de myrtilles"] }],
  ["Cherry Jam", "Cherry Jam", "Confiture de Cerises", "jams", "tunisian", 249, 0.3, 63, 0.1, 15, { fiber: 0.3, sugar: 50, aliases: ["مربى الكرز", "مربى cerise", "confiture de cerises"] }],
  ["Peach Jam", "Peach Jam", "Confiture de Pêches", "jams", "tunisian", 246, 0.3, 63, 0.1, 15, { fiber: 0.4, sugar: 49, aliases: ["مربى الخوخ", "مربى دراق", "confiture de pêches"] }],
  ["Plum Jam", "Plum Jam", "Confiture de Prunes", "jams", "tunisian", 248, 0.4, 63, 0.1, 15, { fiber: 0.4, sugar: 49, aliases: ["مربى البرقوق", "مربى prune", "confiture de prunes"] }],
  ["Quince Jam", "Quince Jam", "Confiture de Coings", "jams", "tunisian", 238, 0.4, 60, 0.1, 15, { fiber: 0.6, sugar: 46, aliases: ["مربى السفرجل", "مربى cofing", "confiture de coings"] }],
  ["Tomato Jam", "Tomato Jam", "Confiture de Tomates", "jams", "tunisian", 162, 1.3, 36, 0.2, 15, { fiber: 1.5, sugar: 30, aliases: ["مربى الطماطم", "مربى بندورة", "confiture de tomates"] }],

  // ============================================================
  // SPREADS - TUNISIAN & SPECIALTY (~13 items)
  // ============================================================
  ["Chocolate Spread", "Chocolate Spread", "Pâte à Tartiner au Chocolat", "spreads", "tunisian", 541, 6, 57, 32, 15, { fiber: 3, sugar: 56, aliases: ["نشر الشوكولاتة", "شوكولاتة للفطار", "pâte chocolat"] }],
  ["Cream Cheese (Spread)", "Cream Cheese Spread", "Fromage à Tartiner", "spreads", "tunisian", 342, 6, 4, 34, 30, { fiber: 0, sugar: 3, sodium: 300, aliases: ["جبن كريمي", "جبن فيلادلفيا", "fromage à tartiner"] }],
  ["Olive Paste (Tapenade)", "Olive Paste", "Tapenade", "spreads", "tunisian", 187, 2, 3, 18, 15, { fiber: 2.5, sodium: 920, aliases: ["معجون الزيتون", "تاپيناد", "tapenade d'olives"] }],
  ["Olive Paste (Numidia)", "Numidia Olive Paste", "Pâte d'Olivres Numidia", "spreads", "tunisian", 192, 2.2, 3, 19, 100, { fiber: 2.8, sodium: 940, aliases: ["معجون الزيتون نوميديا", "زيتون نوميديا", "pâte d'olives tunisienne"] }],
  ["Date Paste", "Date Paste", "Pâte de Dattes", "spreads", "tunisian", 277, 1.8, 75, 0.2, 20, { fiber: 7, sugar: 63, aliases: ["معجون التمر", "عجينة التمر", "pâte de dattes"] }],
  ["Date Syrup", "Date Syrup", "Sirop de Dattes", "spreads", "tunisian", 277, 1.5, 70, 0.1, 15, { fiber: 0.5, sugar: 65, aliases: ["دبس التمر", "شراب التمر", "sirop de dattes"] }],
  ["Carob Syrup", "Carob Syrup", "Sirop de Caroube", "spreads", "tunisian", 222, 2.9, 49, 0.6, 15, { fiber: 5, sugar: 35, aliases: ["دبس الخرنوب", "شراب الخرنوب", "sirop de caroube"] }],
  ["SICAM Harissa (Jar)", "SICAM Harissa Jar", "Harissa SICAM en Pot", "spreads", "tunisian", 155, 2.5, 14, 10, 100, { fiber: 2.5, sugar: 4, sodium: 890, aliases: ["هريسة سيكام", "هريسة تونسية", "harissa tunisienne"] }],
  ["SICAM Harissa (Tube)", "SICAM Harissa Tube", "Harissa SICAM en Tube", "spreads", "tunisian", 160, 2.5, 15, 10, 50, { fiber: 2.5, sugar: 4.2, sodium: 900, aliases: ["هريسة سيكام أنبوبي", "هريسة أنبوب", "harissa tube"] }],
  ["SICAM Harissa (Mild)", "SICAM Harissa Mild", "Harissa SICAM Douce", "spreads", "tunisian", 140, 2.2, 13, 9, 100, { fiber: 2.3, sugar: 4.5, sodium: 750, aliases: ["هريسة سيكام خفيفة", "هريسة حلوة", "harissa douce"] }],
  ["Hazelnut Cocoa Spread", "Hazelnut Cocoa Spread", "Pâte de Noisette et Cacao", "spreads", "tunisian", 546, 6, 56, 32, 15, { fiber: 3.8, sugar: 54, aliases: ["نشر الكاكاو بالبندق", "شوكولاتة بندق", "pâte noisette cacao"] }],
  ["Pistachio Cream Spread", "Pistachio Cream Spread", "Crème de Pistache Tartinable", "spreads", "tunisian", 540, 7, 52, 34, 15, { fiber: 2.5, sugar: 45, aliases: ["كريمة الفستق", "نشر الفستق", "crème de pistache"] }],
  ["Tahini (Spread)", "Tahini Spread", "Tahini", "spreads", "tunisian", 595, 17, 21, 54, 15, { fiber: 9.3, sugar: 0.6, aliases: ["طحينة", "طحينة للفطار", "tahini"] }],
];
