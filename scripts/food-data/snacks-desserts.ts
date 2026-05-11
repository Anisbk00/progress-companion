import { FoodTuple } from "./helpers";

// SNACKS, CONFECTIONERY & DESSERTS (~360 items)
export const snacksDesserts: FoodTuple[] = [

  // ═══════════════════════════════════════════════════════
  // SNACKS — Chips & Crisps (~35 items)
  // ═══════════════════════════════════════════════════════
  ["رقائق بطاطس كلاسيك", "Classic Potato Chips", "Chips de Pommes de Terre Classiques", "snacks", "tunisian", 536, 7, 49.7, 35.2, 30, { fiber: 4.4, sugar: 0.4, sodium: 550, aliases: ["بطاطس مقلية", "Chips classiques"] }],
  ["رقائق بطاطس خل وملح", "Salt & Vinegar Chips", "Chips Vinaigre et Sel", "snacks", "tunisian", 524, 6.5, 50, 32.5, 30, { fiber: 3.8, sugar: 0.5, sodium: 700, aliases: ["Chips vinaigre", "بطاطس بالخل والملح"] }],
  ["رقائق بطاطس كريمة بصل", "Sour Cream & Onion Chips", "Chips Crème et Oignon", "snacks", "tunisian", 530, 6.8, 48.5, 34, 30, { fiber: 3.5, sugar: 1.2, sodium: 580, aliases: ["Chips crème-oignon", "بطاطس كريمة وبصل"] }],
  ["رقائق بطاطس باربيكيو", "BBQ Chips", "Chips Barbecue", "snacks", "tunisian", 528, 6.5, 50.2, 33, 30, { fiber: 3.6, sugar: 2.5, sodium: 620, aliases: ["Chips BBQ", "بطاطس باربيكيو"] }],
  ["رقائق بطاطس جبنة وكريم", "Cheddar & Sour Cream Chips", "Chips Cheddar et Crème", "snacks", "tunisian", 540, 7.2, 47.8, 36, 30, { fiber: 3.4, sugar: 1.8, sodium: 590, aliases: ["بطاطس شيدر وكريم"] }],
  ["رقائق بطاطس هالابينو", "Jalapeño Chips", "Chips Jalapeño", "snacks", "tunisian", 525, 6.6, 49.5, 33.5, 30, { fiber: 3.7, sugar: 0.8, sodium: 610, aliases: ["بطاطس هالابينو", "Chips piment"] }],
  ["رقائق بطاطس مملحة", "Salted Potato Chips", "Chips Salées", "snacks", "tunisian", 536, 7, 49.7, 35.2, 30, { fiber: 4.4, sugar: 0.3, sodium: 640, aliases: ["بطاطس مملحة", "Chips au sel"] }],
  ["رقائق بطاطس بدون ملح", "Unsalted Potato Chips", "Chips Non Salées", "snacks", "tunisian", 536, 7, 49.7, 35.2, 30, { fiber: 4.4, sugar: 0.3, sodium: 10, aliases: ["بطاطس بدون ملح"] }],
  ["رقائق بطاطس كيتل كوكد", "Kettle Cooked Chips", "Chips Kettle Cooked", "snacks", "tunisian", 540, 7.2, 48, 36, 30, { fiber: 4.2, sugar: 0.4, sodium: 580, aliases: ["بطاطس كيتل كوكد", "Chips croustillantes"] }],
  ["رقائق بطاطس كرنكل كت", "Crinkle Cut Chips", "Chips Ondulées", "snacks", "tunisian", 535, 6.8, 49, 35, 30, { fiber: 4, sugar: 0.4, sodium: 570, aliases: ["بطاطس مجعدة", "Chips plissées"] }],
  ["برينغلز أصلية", "Pringles Original", "Pringles Original", "snacks", "tunisian", 540, 7, 50, 33, 30, { fiber: 3.2, sugar: 0.5, sodium: 650, aliases: ["برينغلز كلاسيك"] }],
  ["برينغلز كريمة بصل", "Pringles Sour Cream & Onion", "Pringles Crème et Oignon", "snacks", "tunisian", 535, 7.2, 48.5, 34, 30, { fiber: 3, sugar: 1.5, sodium: 620, aliases: ["برينغلز كريمة"] }],
  ["برينغلز باربيكيو", "Pringles BBQ", "Pringles Barbecue", "snacks", "tunisian", 530, 6.8, 49, 33.5, 30, { fiber: 3.1, sugar: 2.8, sodium: 630, aliases: ["برينغلز باربيكيو"] }],
  ["برينغلز شيدر", "Pringles Cheddar Cheese", "Pringles Cheddar", "snacks", "tunisian", 542, 7.5, 47, 35.5, 30, { fiber: 2.8, sugar: 1.6, sodium: 600, aliases: ["برينغلز بالجبنة"] }],
  ["برينغلز بيتزا", "Pringles Pizza", "Pringles Pizza", "snacks", "tunisian", 535, 7, 48, 34, 30, { fiber: 3, sugar: 2, sodium: 640, aliases: ["برينغلز بيتزا"] }],
  ["دوريتوس ناتشو تشيز", "Doritos Nacho Cheese", "Doritos Nacho Cheese", "snacks", "tunisian", 503, 6.5, 58, 24, 30, { fiber: 2.8, sugar: 1.5, sodium: 680, aliases: ["دوريتوس ناتشو", "Doritos cheddar"] }],
  ["دوريتوس كول رانش", "Doritos Cool Ranch", "Doritos Cool Ranch", "snacks", "tunisian", 500, 6.2, 57.5, 24.5, 30, { fiber: 2.5, sugar: 2, sodium: 660, aliases: ["دوريتوس رانش"] }],
  ["دوريتوس حلو حار", "Doritos Spicy Sweet Chili", "Doritos Piment Doux-Chili", "snacks", "tunisian", 498, 6, 58, 24, 30, { fiber: 2.6, sugar: 3.5, sodium: 630, aliases: ["دوريتوس حار حلو"] }],
  ["تشيتوس أصلية", "Cheetos Original", "Cheetos Original", "snacks", "tunisian", 536, 6.4, 50, 34, 30, { fiber: 0.5, sugar: 0.5, sodium: 720, aliases: ["تشيتوس كلاسيك"] }],
  ["تشيتوس هالابينو", "Cheetos Jalapeño", "Cheetos Jalapeño", "snacks", "tunisian", 530, 6.2, 49.5, 33.5, 30, { fiber: 0.5, sugar: 0.8, sodium: 700, aliases: ["تشيتوس بالهالابينو"] }],
  ["تشيتوس فلامن هوت", "Cheetos Flamin' Hot", "Cheetos Flamin' Hot", "snacks", "tunisian", 528, 6, 50, 33, 30, { fiber: 0.5, sugar: 0.6, sodium: 750, aliases: ["تشيتوس حارة جداً"] }],
  ["تشيتوس بفز", "Cheetos Puffs", "Cheetos Puffs", "snacks", "tunisian", 540, 5.5, 52, 35, 30, { fiber: 0.3, sugar: 0.3, sodium: 680, aliases: ["تشيتوس منفوخة"] }],
  ["توستيتوس أصلية", "Tostitos Original", "Tostitos Original", "snacks", "tunisian", 488, 6.5, 58, 22, 30, { fiber: 5, sugar: 0.5, sodium: 520, aliases: ["توستيتوس كلاسيك"] }],
  ["توستيتوس سكوبس", "Tostitos Scoops", "Tostitos Scoops", "snacks", "tunisian", 490, 6.5, 57.5, 22.5, 30, { fiber: 4.8, sugar: 0.6, sodium: 540, aliases: ["توستيتوس مقعرة"] }],
  ["توستيتوس ليمون", "Tostitos Lime", "Tostitos Citron Vert", "snacks", "tunisian", 487, 6.4, 57, 22, 30, { fiber: 5, sugar: 0.8, sodium: 530, aliases: ["توستيتوس بالليمون"] }],
  ["ليز كلاسيك", "Lay's Classic", "Lay's Classiques", "snacks", "tunisian", 536, 7, 49.7, 35.2, 30, { fiber: 4.4, sugar: 0.4, sodium: 580, aliases: ["ليز أصلية", "بطاطس ليز"] }],
  ["ليز باربيكيو", "Lay's BBQ", "Lay's Barbecue", "snacks", "tunisian", 530, 6.5, 50, 33, 30, { fiber: 4, sugar: 2.5, sodium: 620, aliases: ["ليز باربيكيو"] }],
  ["ليز كريمة بصل", "Lay's Sour Cream & Onion", "Lay's Crème et Oignon", "snacks", "tunisian", 528, 6.8, 48, 34, 30, { fiber: 3.5, sugar: 1.3, sodium: 600, aliases: ["ليز كريمة وبصل"] }],
  ["ليز مملحة", "Lay's Salted", "Lay's Salées", "snacks", "tunisian", 536, 7, 49.7, 35.2, 30, { fiber: 4.4, sugar: 0.3, sodium: 640, aliases: ["ليز بالملح"] }],
  ["ليز دجاج", "Lay's Chicken", "Lay's Poulet", "snacks", "tunisian", 525, 7.5, 48, 33, 30, { fiber: 3.8, sugar: 1, sodium: 610, aliases: ["ليز بالدجاج"] }],
  ["رقائق باردو كلاسيك", "Bardo Chips Classic", "Chips Bardo Classiques", "snacks", "tunisian", 530, 6.8, 49, 34, 30, { fiber: 4, sugar: 0.5, sodium: 550, aliases: ["باردو كلاسيك", "Chips Bardo"] }],
  ["رقائق باردو بابريكا", "Bardo Chips Paprika", "Chips Bardo Paprika", "snacks", "tunisian", 528, 6.5, 49, 33.5, 30, { fiber: 3.8, sugar: 0.8, sodium: 560, aliases: ["باردو بابريكا"] }],
  ["رقائق باردو باربيكيو", "Bardo Chips BBQ", "Chips Bardo Barbecue", "snacks", "tunisian", 525, 6.5, 48.5, 33, 30, { fiber: 3.6, sugar: 2.3, sodium: 580, aliases: ["باردو باربيكيو"] }],
  ["شيبس إكسبريس", "Chips Express", "Chips Express", "snacks", "tunisian", 532, 6.8, 49, 34, 30, { fiber: 3.8, sugar: 0.5, sodium: 570, aliases: ["شيبس إكسبريس كلاسيك"] }],

  // ═══════════════════════════════════════════════════════
  // SNACKS — Crackers & Savory Baked (~15 items)
  // ═══════════════════════════════════════════════════════
  ["بسكويت ملحي", "Saltine Crackers", "Biscottes Salées", "snacks", "tunisian", 421, 10.5, 71, 10.5, 30, { fiber: 2.8, sugar: 1.8, sodium: 830, aliases: ["سالتين كراكرز", "بسكويت سلتين"] }],
  ["بسكويت ريتز", "Ritz Crackers", "Biscuits Ritz", "snacks", "tunisian", 508, 8.5, 61.5, 25.5, 30, { fiber: 2.5, sugar: 5.5, sodium: 720, aliases: ["كراكرز ريتز"] }],
  ["بسكويت وييت ثنز", "Wheat Thins", "Wheat Thins", "snacks", "tunisian", 421, 9.5, 68.5, 13.5, 30, { fiber: 5.5, sugar: 4.5, sodium: 680, aliases: ["ويت ثنز"] }],
  ["بسكويت تريسكويت", "Triscuit Crackers", "Triscuits", "snacks", "tunisian", 406, 9.8, 66, 12.5, 30, { fiber: 6.5, sugar: 0.5, sodium: 620, aliases: ["تريسكويت", "بسكويت قمح"] }],
  ["بسكويت غراهام", "Graham Crackers", "Biscuits Graham", "snacks", "tunisian", 431, 8.5, 71.5, 13, 30, { fiber: 3.2, sugar: 18, sodium: 400, aliases: ["غراهام كراكرز"] }],
  ["بسكويت كريمة", "Cream Crackers", "Biscuits Cream", "snacks", "tunisian", 440, 9.5, 68, 13, 30, { fiber: 2.8, sugar: 3, sodium: 680, aliases: ["كريم كراكرز"] }],
  ["بسكويت بالجبنة", "Cheese Crackers", "Biscuits au Fromage", "snacks", "tunisian", 480, 10, 60, 22, 30, { fiber: 2.5, sugar: 4, sodium: 750, aliases: ["تشيز كراكرز"] }],
  ["كروتونات", "Croutons", "Croûtons", "snacks", "tunisian", 407, 10.5, 67, 10, 15, { fiber: 3.5, sugar: 2, sodium: 580, aliases: ["خبز مقرمش", "Croûtons de pain"] }],
  ["خبز أعواد", "Breadsticks", "Grissini", "snacks", "tunisian", 412, 12, 68, 10, 30, { fiber: 3.2, sugar: 2.5, sodium: 620, aliases: ["غريسيني", "أعواد خبز"] }],
  ["بروسكيتا", "Bruschetta Toasts", "Tartines Bruschetta", "snacks", "tunisian", 385, 10, 65, 9, 25, { fiber: 3.8, sugar: 2, sodium: 480, aliases: ["بروسكيتو", "خبز محمص بالطماطم"] }],

  // ═══════════════════════════════════════════════════════
  // SNACKS — Popcorn (~7 items)
  // ═══════════════════════════════════════════════════════
  ["فشار عادي", "Plain Popcorn", "Popcorn Nature", "snacks", "tunisian", 375, 12, 74, 4.5, 30, { fiber: 14.5, sugar: 0.5, sodium: 8, aliases: ["فشار", "Popcorn simple"] }],
  ["فشار بالزبدة", "Buttered Popcorn", "Popcorn au Beurre", "snacks", "tunisian", 480, 8.5, 60, 24, 30, { fiber: 10, sugar: 1, sodium: 520, aliases: ["فشار بالزبدة"] }],
  ["فشار كراميل", "Caramel Popcorn", "Popcorn Caramel", "snacks", "tunisian", 490, 5, 68, 22, 30, { fiber: 5, sugar: 35, sodium: 350, aliases: ["فشار بالكراميل"] }],
  ["فشار بالجبنة", "Cheese Popcorn", "Popcorn au Fromage", "snacks", "tunisian", 470, 9, 62, 20, 30, { fiber: 8, sugar: 2, sodium: 650, aliases: ["فشار بالجبنة"] }],
  ["فشار كيتل كورن", "Kettle Corn", "Kettle Corn", "snacks", "tunisian", 420, 7, 68, 15, 30, { fiber: 10, sugar: 15, sodium: 400, aliases: ["كيتل كورن"] }],
  ["فشار سينما", "Movie Theater Popcorn", "Popcorn de Cinéma", "snacks", "tunisian", 500, 8, 58, 27, 30, { fiber: 9, sugar: 1, sodium: 600, aliases: ["فشار السينما"] }],

  // ═══════════════════════════════════════════════════════
  // SNACKS — Pretzels & Rice Cakes (~10 items)
  // ═══════════════════════════════════════════════════════
  ["بريتزل عادي", "Pretzel", "Bretzel", "snacks", "tunisian", 380, 10, 80, 3.5, 30, { fiber: 3, sugar: 1, sodium: 730, aliases: ["بريتزل", "Bretzel classique"] }],
  ["بريتزل طري", "Soft Pretzel", "Bretzel Mou", "snacks", "tunisian", 350, 10.5, 70, 5, 80, { fiber: 2.5, sugar: 1.5, sodium: 690, aliases: ["بريتزل طري طازج"] }],
  ["قطع بريتزل", "Pretzel Bites", "Bretzels Bouchées", "snacks", "tunisian", 390, 10, 78, 4, 30, { fiber: 2.8, sugar: 1.2, sodium: 750, aliases: ["بريتزل مقطع"] }],
  ["بريتزل بالشوكولاتة", "Chocolate Covered Pretzel", "Bretzel au Chocolat", "snacks", "tunisian", 468, 7, 62, 22, 30, { fiber: 2.5, sugar: 25, sodium: 450, aliases: ["بريتزل مغطى بالشوكولاتة"] }],
  ["بريتزل بالزبادي", "Yogurt Covered Pretzel", "Bretzel au Yaourt", "snacks", "tunisian", 440, 8, 65, 17, 30, { fiber: 2, sugar: 22, sodium: 400, aliases: ["بريتزل بالزبادي"] }],
  ["كعكة أرز عادية", "Plain Rice Cake", "Galette de Riz Nature", "snacks", "tunisian", 387, 7.8, 81.5, 1.2, 10, { fiber: 1.8, sugar: 0.5, sodium: 300, aliases: ["كعكة الرز", "Rice cake"] }],
  ["كعكة أرز مملحة", "Salted Rice Cake", "Galette de Riz Salée", "snacks", "tunisian", 390, 7.8, 81, 1.5, 10, { fiber: 1.8, sugar: 0.5, sodium: 620, aliases: ["كعكة الرز المملحة"] }],
  ["كعكة أرز كراميل", "Caramel Rice Cake", "Galette de Riz Caramel", "snacks", "tunisian", 395, 6.5, 78, 3.5, 10, { fiber: 1.5, sugar: 8, sodium: 320, aliases: ["كعكة الرز بالكراميل"] }],
  ["كعكة أرز شوكولاتة", "Chocolate Rice Cake", "Galette de Riz Chocolat", "snacks", "tunisian", 405, 6, 76, 5.5, 10, { fiber: 1.5, sugar: 10, sodium: 330, aliases: ["كعكة الرز بالشوكولاتة"] }],

  // ═══════════════════════════════════════════════════════
  // SNACKS — Nuts Mixes & Bars (~15 items)
  // ═══════════════════════════════════════════════════════
  ["مكسرات مشكلة", "Mixed Nuts", "Fruits Secs Mélangés", "snacks", "tunisian", 518, 16, 23, 45, 40, { fiber: 6.5, sugar: 5, sodium: 150, aliases: ["مكسرات", "Noix mélangées"] }],
  ["مزيج مشي", "Trail Mix", "Mélange randonneur", "snacks", "tunisian", 462, 14, 42, 30, 40, { fiber: 5, sugar: 18, sodium: 80, aliases: ["ترايل ميكس", "مزيج المسافر"] }],
  ["مكسرات حفلة", "Party Mix", "Mélange apéritif", "snacks", "tunisian", 505, 13, 40, 35, 40, { fiber: 4.5, sugar: 8, sodium: 450, aliases: ["مكسرات للحفلات"] }],
  ["بار غرانولا", "Granola Bar", "Barre de Granola", "snacks", "tunisian", 418, 9, 62, 16, 40, { fiber: 5, sugar: 18, sodium: 200, aliases: ["غرانولا بار", "Barre céréalière"] }],
  ["بار بروتين شوكولاتة", "Chocolate Protein Bar", "Barre Protéinée Chocolat", "snacks", "tunisian", 356, 25, 40, 14, 60, { fiber: 6, sugar: 12, sodium: 250, aliases: ["بار بروتين", "Barre protéinée"] }],
  ["بار بروتين فانيلا", "Vanilla Protein Bar", "Barre Protéinée Vanille", "snacks", "tunisian", 350, 24, 42, 12, 60, { fiber: 5.5, sugar: 14, sodium: 240, aliases: ["بار بروتين فانيلا"] }],
  ["بار طاقة", "Energy Bar", "Barre Énergétique", "snacks", "tunisian", 392, 10, 55, 16, 45, { fiber: 4.5, sugar: 20, sodium: 180, aliases: ["بار الطاقة"] }],
  ["بار حبوب", "Cereal Bar", "Barre de Céréales", "snacks", "tunisian", 408, 8, 65, 14, 35, { fiber: 3.5, sugar: 22, sodium: 190, aliases: ["بار حبوب الإفطار"] }],
  ["بار موزلي", "Muesli Bar", "Barre de Müesli", "snacks", "tunisian", 415, 9, 60, 16, 40, { fiber: 4.5, sugar: 16, sodium: 160, aliases: ["بار ميوزلي"] }],
  ["بار ناتوري غرانولا", "Nature Valley Bar", "Barre Nature Valley", "snacks", "tunisian", 420, 8, 64, 15, 42, { fiber: 4, sugar: 14, sodium: 210, aliases: ["نيتشر فالي"] }],
  ["بار نيوتري غرين", "Nutri-Grain Bar", "Barre Nutri-Grain", "snacks", "tunisian", 385, 6, 68, 10, 50, { fiber: 2, sugar: 22, sodium: 230, aliases: ["نيوتري غرين"] }],

  // ═══════════════════════════════════════════════════════
  // SNACKS — Jerky & Other (~8 items)
  // ═══════════════════════════════════════════════════════
  ["لحم مجفف بقري", "Beef Jerky", "Viande Séchée de Bœuf", "snacks", "tunisian", 116, 33.2, 11, 1.2, 30, { fiber: 0, sugar: 3.5, sodium: 1660, aliases: ["بيف جيركي", "لحم بقري مجفف"] }],
  ["لحم مجفف ديك رومي", "Turkey Jerky", "Viande Séchée de Dinde", "snacks", "tunisian", 105, 30, 8, 0.8, 30, { fiber: 0, sugar: 4, sodium: 1400, aliases: ["تركاي جيركي", "لحم ديك رومي مجفف"] }],
  ["قشور لحم خنزير", "Pork Rinds", "Rillons de Porc", "snacks", "tunisian", 544, 23, 0, 53, 30, { fiber: 0, sugar: 0, sodium: 960, aliases: ["بورك رايندز", "قشور الخنزير"] }],

  // ═══════════════════════════════════════════════════════
  // CONFECTIONERY — Chocolate Bars (~40 items)
  // ═══════════════════════════════════════════════════════
  ["شوكولاتة مارس", "Mars Bar", "Barre Mars", "confectionery", "tunisian", 457, 7.5, 58, 22, 51, { fiber: 1.5, sugar: 48, aliases: ["مارس", "Mars"] }],
  ["شوكولاتة سنكرز", "Snickers", "Snickers", "confectionery", "tunisian", 471, 9.5, 55, 25, 52, { fiber: 2.5, sugar: 45, aliases: ["سنكرز", "Snickers bar"] }],
  ["شوكولاتة توويكس", "Twix", "Twix", "confectionery", "tunisian", 493, 5.5, 62, 25, 50, { fiber: 1, sugar: 42, aliases: ["توويكس", "Twix caramel"] }],
  ["شوكولاتة باونتي", "Bounty", "Bounty", "confectionery", "tunisian", 459, 6, 53, 25, 50, { fiber: 2.5, sugar: 45, aliases: ["باونتي جوز الهند"] }],
  ["شوكولاتة كيت كات", "KitKat", "KitKat", "confectionery", "tunisian", 518, 7.5, 64, 26, 42, { fiber: 1, sugar: 47, aliases: ["كيت كات", "Kit Kat"] }],
  ["شوكولاتة ميلكي واي", "Milky Way", "Milky Way", "confectionery", "tunisian", 449, 7, 63, 18, 52, { fiber: 1, sugar: 42, aliases: ["ميلكي واي", "Milky Way bar"] }],
  ["إم آند إمز عادية", "M&Ms Plain", "M&Ms Nature", "confectionery", "tunisian", 515, 6.5, 63, 25, 40, { fiber: 1.5, sugar: 52, aliases: ["إم آند إمز", "M&Ms"] }],
  ["إم آند إمز فول سوداني", "M&Ms Peanut", "M&Ms Cacahuète", "confectionery", "tunisian", 502, 9.5, 55, 26, 40, { fiber: 2.5, sugar: 45, aliases: ["إم آند إمز بالفول السوداني"] }],
  ["إم آند إمز زبدة فول سوداني", "M&Ms Peanut Butter", "M&Ms Beurre de Cacahuète", "confectionery", "tunisian", 498, 10, 53, 26, 40, { fiber: 2, sugar: 43, aliases: ["إم آند إمز بالزبدة"] }],
  ["أكواب زبدة فول سوداني", "Reese's Peanut Butter Cups", "Reese's Peanut Butter Cups", "confectionery", "tunisian", 515, 12, 51, 28, 44, { fiber: 2.5, sugar: 44, aliases: ["ريسس", "Reese's cups"] }],
  ["شوكولاتة بترفينجر", "Butterfinger", "Butterfinger", "confectionery", "tunisian", 490, 8, 60, 25, 48, { fiber: 1, sugar: 42, aliases: ["بترفينجر"] }],
  ["شوكولاتة 100 غراند", "100 Grand Bar", "Barre 100 Grand", "confectionery", "tunisian", 445, 7, 62, 19, 43, { fiber: 0.5, sugar: 42, aliases: ["مائة غراند"] }],
  ["شوكولاتة 3 موسكيتيرز", "3 Musketeers", "3 Mousquetaires", "confectionery", "tunisian", 407, 5.5, 65, 13, 51, { fiber: 1, sugar: 40, aliases: ["ثلاثة حراس"] }],
  ["شوكولاتة ألموند جوي", "Almond Joy", "Almond Joy", "confectionery", "tunisian", 477, 7.5, 51, 27, 46, { fiber: 3, sugar: 43, aliases: ["ألموند جوي"] }],
  ["شوكولاتة هيث بار", "Heath Bar", "Heath Bar", "confectionery", "tunisian", 530, 8, 55, 30, 40, { fiber: 1, sugar: 40, aliases: ["هيث بار"] }],
  ["شوكولاتة بيبي روث", "Baby Ruth", "Baby Ruth", "confectionery", "tunisian", 465, 7.5, 58, 22, 52, { fiber: 1.5, sugar: 40, aliases: ["بيبي روث"] }],
  ["شوكولاتة باي داي", "PayDay", "PayDay", "confectionery", "tunisian", 452, 16, 46, 24, 52, { fiber: 2, sugar: 28, aliases: ["باي داي"] }],
  ["شوكولاتة ووبرز", "Whoppers", "Whoppers", "confectionery", "tunisian", 468, 7, 65, 19, 40, { fiber: 0.5, sugar: 42, aliases: ["ووبرز", "Malted milk balls"] }],
  ["شوكولاتة رولو", "Rolo", "Rolo", "confectionery", "tunisian", 438, 7, 61, 18, 45, { fiber: 0.5, sugar: 42, aliases: ["رولو كراميل"] }],
  ["شوكولاتة توفيفاي", "Toffifay", "Toffifay", "confectionery", "tunisian", 455, 6.5, 52, 23, 40, { fiber: 1.5, sugar: 38, aliases: ["توفيفاي"] }],

  // ═══════════════════════════════════════════════════════
  // CONFECTIONERY — Premium Chocolate (~15 items)
  // ═══════════════════════════════════════════════════════
  ["فيررو روشيه", "Ferrero Rocher", "Ferrero Rocher", "confectionery", "tunisian", 569, 8.8, 44, 40, 40, { fiber: 2.5, sugar: 38, aliases: ["فيررو روشيه", "Ferrero"] }],
  ["ميلكا أوريو", "Milka Oreo", "Milka Oreo", "confectionery", "tunisian", 510, 8, 60, 26, 40, { fiber: 1.5, sugar: 48, aliases: ["ميلكا أوريو"] }],
  ["ميلكا كراميل", "Milka Caramel", "Milka Caramel", "confectionery", "tunisian", 520, 7.5, 56, 29, 40, { fiber: 1, sugar: 46, aliases: ["ميلكا كراميل"] }],
  ["ميلكا بندق", "Milka Hazelnut", "Milka Noisette", "confectionery", "tunisian", 535, 9, 50, 32, 40, { fiber: 2.5, sugar: 42, aliases: ["ميلكا بالمكسرات"] }],
  ["ليندت إكسلنس", "Lindt Excellence", "Lindt Excellence", "confectionery", "tunisian", 555, 8, 48, 38, 40, { fiber: 5, sugar: 30, aliases: ["ليندت إكسلنس"] }],
  ["ليندت ليندور", "Lindt Lindor", "Lindt Lindor", "confectionery", "tunisian", 558, 7.5, 46, 40, 40, { fiber: 2, sugar: 40, aliases: ["ليندور", "Lindor truffles"] }],
  ["توبليرون", "Toblerone", "Toblerone", "confectionery", "tunisian", 535, 7.5, 52, 32, 40, { fiber: 2, sugar: 44, aliases: ["توبليرون", "Toblerone milk"] }],
  ["كايندر بونو", "Kinder Bueno", "Kinder Bueno", "confectionery", "tunisian", 563, 8.5, 46, 38, 40, { fiber: 2.5, sugar: 40, aliases: ["كايندر بونو", "Kinder Bueno"] }],
  ["كايندر شوكولاتة", "Kinder Chocolate", "Kinder Chocolat", "confectionery", "tunisian", 540, 10, 52, 32, 50, { fiber: 1, sugar: 46, aliases: ["كايندر", "Kinder"] }],
  ["كايندر جوي", "Kinder Joy", "Kinder Joy", "confectionery", "tunisian", 520, 9, 54, 28, 20, { fiber: 1.5, sugar: 42, aliases: ["كايندر جوي"] }],
  ["غيليان", "Guylian Belgian Chocolate", "Chocolat Belge Guylian", "confectionery", "tunisian", 540, 7, 48, 34, 40, { fiber: 2.5, sugar: 40, aliases: ["غيليان", "Guylian seashells"] }],
  ["غوديفا", "Godiva Chocolate", "Chocolat Godiva", "confectionery", "tunisian", 550, 8, 46, 36, 40, { fiber: 3, sugar: 38, aliases: ["غوديفا"] }],
  ["باتشي", "Patchi Chocolate", "Chocolat Patchi", "confectionery", "tunisian", 525, 7.5, 52, 30, 15, { fiber: 2, sugar: 42, aliases: ["باتشي"] }],
  ["مينويا ويفر شوكولاتة", "Menoya Chocolate Wafer", "Gauffre Chocolat Menoya", "confectionery", "tunisian", 498, 8, 58, 24, 40, { fiber: 1.5, sugar: 38, aliases: ["مينويا", "Menoya"] }],
  ["فيتال شوكولاتة", "Vital Chocolate", "Chocolat Vital", "confectionery", "tunisian", 510, 7.5, 56, 26, 40, { fiber: 1.5, sugar: 42, aliases: ["فيتال", "Vital"] }],

  // ═══════════════════════════════════════════════════════
  // CONFECTIONERY — Gummy & Hard Candy (~25 items)
  // ═══════════════════════════════════════════════════════
  ["هاريبو ذهبي", "Haribo Goldbears", "Haribo Goldbears", "confectionery", "tunisian", 345, 7, 77, 0, 30, { fiber: 0, sugar: 46, aliases: ["هاريبو", "دبابة هاريبو"] }],
  ["هاريبو كولا", "Haribo Cola Bottles", "Haribo Bouteilles de Cola", "confectionery", "tunisian", 348, 6.5, 78, 0, 30, { fiber: 0, sugar: 48, aliases: ["هاريبو كولا", "زجاجات كولا"] }],
  ["هاريبو حامض", "Haribo Sour", "Haribo Acidulés", "confectionery", "tunisian", 340, 6, 76, 0, 30, { fiber: 0, sugar: 45, aliases: ["هاريبو حامض", "Haribo sour"] }],
  ["سور باتش كيدز", "Sour Patch Kids", "Sour Patch Kids", "confectionery", "tunisian", 335, 5, 78, 0.5, 30, { fiber: 0, sugar: 48, aliases: ["أطفال حامض", "Sour Patch"] }],
  ["سكيتلز", "Skittles", "Skittles", "confectionery", "tunisian", 407, 3.5, 90, 3.5, 40, { fiber: 0, sugar: 63, aliases: ["سكيتلز", "Skittles original"] }],
  ["ستاربورست", "Starburst", "Starburst", "confectionery", "tunisian", 395, 3, 88, 4, 35, { fiber: 0, sugar: 60, aliases: ["ستاربورست", "Starburst original"] }],
  ["جولي رانشر", "Jolly Rancher", "Jolly Rancher", "confectionery", "tunisian", 385, 0, 95, 0, 15, { fiber: 0, sugar: 70, aliases: ["جولي رانشر", "حلوى صلبة"] }],
  ["دببة جيلي", "Gummy Bears", "Oursons en Gélatine", "confectionery", "tunisian", 346, 7, 77, 0, 30, { fiber: 0, sugar: 46, aliases: ["جومي بيرز", "دبادب جيلي"] }],
  ["ديدان جيلي", "Gummy Worms", "Vers en Gélatine", "confectionery", "tunisian", 343, 6.5, 77, 0, 30, { fiber: 0, sugar: 46, aliases: ["جومي ورمز", "ديدان جيلي"] }],
  ["أسماك سويدية", "Swedish Fish", "Poissons Suédois", "confectionery", "tunisian", 340, 5, 80, 0, 30, { fiber: 0, sugar: 48, aliases: ["سويديش فيش"] }],
  ["مايك آند آيك", "Mike and Ike", "Mike and Ike", "confectionery", "tunisian", 350, 4, 80, 1, 40, { fiber: 0, sugar: 52, aliases: ["مايك آند آيك"] }],
  ["نيردز", "Nerds", "Nerds", "confectionery", "tunisian", 390, 3, 90, 1, 15, { fiber: 0, sugar: 65, aliases: ["نيردز", "حلوى نيردز"] }],
  ["سمارتيز", "Smarties", "Smarties", "confectionery", "tunisian", 385, 4, 85, 4, 30, { fiber: 0, sugar: 62, aliases: ["سمارتيز"] }],
  ["سويت تارتس", "Sweet Tarts", "Sweet Tarts", "confectionery", "tunisian", 375, 0, 93, 0, 15, { fiber: 0, sugar: 68, aliases: ["سويت تارتس"] }],
  ["مكسرات فم", "Jawbreakers", "Sucettes Durcies", "confectionery", "tunisian", 380, 0, 95, 0, 15, { fiber: 0, sugar: 72, aliases: ["جوابريكرز", "حلوى صلبة كروية"] }],
  ["حلوى مصاصة", "Lollipops", "Sucettes", "confectionery", "tunisian", 380, 0, 95, 0, 20, { fiber: 0, sugar: 70, aliases: ["لووليبوب", "مصاصة"] }],
  ["كراميل", "Caramel Candy", "Caramel", "confectionery", "tunisian", 382, 3, 78, 6, 20, { fiber: 0, sugar: 62, aliases: ["كراميل صلب"] }],
  ["توفي", "Toffee", "Toffee", "confectionery", "tunisian", 430, 2.5, 65, 19, 20, { fiber: 0, sugar: 55, aliases: ["توفي", "حلوى توفي"] }],
  ["فدج", "Fudge", "Fudge", "confectionery", "tunisian", 410, 4, 64, 16, 30, { fiber: 0.5, sugar: 52, aliases: ["فدج شوكولاتة"] }],
  ["مارشميلو", "Marshmallows", "Guimauves", "confectionery", "tunisian", 318, 1.8, 81, 0.2, 30, { fiber: 0, sugar: 58, aliases: ["مارشميلو", "غيموف"] }],

  // ═══════════════════════════════════════════════════════
  // CONFECTIONERY — Regional / Middle Eastern (~8 items)
  // ═══════════════════════════════════════════════════════
  ["راحة حلقوم", "Turkish Delight", "Loukoum Turc", "confectionery", "tunisian", 320, 1, 78, 0.5, 30, { fiber: 0, sugar: 55, aliases: ["لوقوم تركي", "Turkish Delight"] }],
  ["حلاوة طحينية", "Halva", "Halva", "confectionery", "tunisian", 469, 11, 50, 24, 40, { fiber: 3, sugar: 35, aliases: ["حلاوة", "Halva tahini"] }],
  ["لوقوم", "Loukoum", "Loukoum", "confectionery", "tunisian", 325, 0.5, 80, 0.2, 25, { fiber: 0, sugar: 56, aliases: ["حلقوم", "Loukoum"] }],

  // ═══════════════════════════════════════════════════════
  // ICE CREAM & GELATO (~18 items)
  // ═══════════════════════════════════════════════════════
  ["آيس كريم فانيلا", "Vanilla Ice Cream", "Glace Vanille", "ice cream", "tunisian", 207, 3.5, 24, 11, 100, { fiber: 0.7, sugar: 21, aliases: ["آيس كريم بالفانيلا", "Glace à la vanille"] }],
  ["آيس كريم شوكولاتة", "Chocolate Ice Cream", "Glace Chocolat", "ice cream", "tunisian", 216, 3.8, 26, 11.5, 100, { fiber: 1, sugar: 22, aliases: ["آيس كريم بالشوكولاتة"] }],
  ["آيس كريم فراولة", "Strawberry Ice Cream", "Glace Fraise", "ice cream", "tunisian", 192, 3.2, 26, 8.5, 100, { fiber: 0.5, sugar: 22, aliases: ["آيس كريم بالفراولة"] }],
  ["آيس كريم نعناع وشوكولاتة", "Mint Chocolate Chip Ice Cream", "Glace Menthe-Chocolat", "ice cream", "tunisian", 220, 3.5, 26, 12, 100, { fiber: 1, sugar: 22, aliases: ["آيس كريم نعناع"] }],
  ["آيس كريم عجينة الكوكيز", "Cookie Dough Ice Cream", "Glace Pâte à Biscuit", "ice cream", "tunisian", 240, 4, 28, 13, 100, { fiber: 0.5, sugar: 24, aliases: ["آيس كريم كوكيز داو"] }],
  ["آيس كريم بكان زبدة", "Butter Pecan Ice Cream", "Glace Noix de Pécan", "ice cream", "tunisian", 225, 3.5, 23, 13, 100, { fiber: 1, sugar: 20, aliases: ["آيس كريم زبدة بيكان"] }],
  ["آيس كريم كوكيز أند كريم", "Cookies & Cream Ice Cream", "Glace Cookies & Cream", "ice cream", "tunisian", 235, 4, 27, 12.5, 100, { fiber: 0.5, sugar: 23, aliases: ["آيس كريم كوكيز وكريم"] }],
  ["آيس كريم روكي رود", "Rocky Road Ice Cream", "Glace Rocky Road", "ice cream", "tunisian", 245, 4.5, 28, 13.5, 100, { fiber: 1.2, sugar: 24, aliases: ["روكي رود"] }],
  ["آيس كريم كراميل", "Caramel Swirl Ice Cream", "Glace Caramel", "ice cream", "tunisian", 228, 3.2, 27, 12, 100, { fiber: 0.3, sugar: 25, aliases: ["آيس كريم كراميل"] }],
  ["آيس كريم قهوة", "Coffee Ice Cream", "Glace Café", "ice cream", "tunisian", 210, 3.5, 25, 11, 100, { fiber: 0.5, sugar: 22, aliases: ["آيس كريم قهوة"] }],
  ["آيس كريم فستق", "Pistachio Ice Cream", "Glace Pistache", "ice cream", "tunisian", 218, 4, 24, 12, 100, { fiber: 1, sugar: 22, aliases: ["آيس كريم فستق"] }],
  ["سوربيت مانجو", "Mango Sorbet", "Sorbet Mangue", "ice cream", "tunisian", 118, 0.5, 30, 0.2, 100, { fiber: 1, sugar: 25, aliases: ["سوربيت المانجو"] }],
  ["سوربيت ليمون", "Lemon Sorbet", "Sorbet Citron", "ice cream", "tunisian", 108, 0.5, 28, 0.2, 100, { fiber: 0.5, sugar: 24, aliases: ["سوربيت الليمون"] }],
  ["جيلاتو شوكولاتة", "Chocolate Gelato", "Gelato Chocolat", "ice cream", "tunisian", 195, 3.5, 25, 9.5, 100, { fiber: 1.2, sugar: 20, aliases: ["جيلاتو بالشوكولاتة"] }],
  ["جيلاتو ستراتشياتيلا", "Stracciatella Gelato", "Gelato Stracciatella", "ice cream", "tunisian", 205, 3.8, 24, 10.5, 100, { fiber: 0.8, sugar: 21, aliases: ["ستراتشياتيلا"] }],
  ["آيس كريم تونسي", "Glace Tunisienne", "Glace Tunisienne", "ice cream", "tunisian", 200, 3.5, 25, 10, 100, { fiber: 0.5, sugar: 22, aliases: ["آيس كريم محلي"] }],

  // ═══════════════════════════════════════════════════════
  // CAKES & SPONGE CAKES (~15 items)
  // ═══════════════════════════════════════════════════════
  ["كيك شوكولاتة", "Chocolate Cake", "Gâteau au Chocolat", "desserts", "tunisian", 371, 5.2, 50, 16.5, 80, { fiber: 1.2, sugar: 30, aliases: ["كيك بالشوكولاتة", "Gâteau chocolat"] }],
  ["كيك فانيلا", "Vanilla Cake", "Gâteau Vanille", "desserts", "tunisian", 348, 5.5, 54, 13, 80, { fiber: 0.8, sugar: 32, aliases: ["كيك بالفانيلا"] }],
  ["كيك ريد فيلفيت", "Red Velvet Cake", "Gâteau Red Velvet", "desserts", "tunisian", 370, 4.5, 52, 16, 80, { fiber: 0.5, sugar: 35, aliases: ["ريد فيلفيت", "Gâteau velours rouge"] }],
  ["كيك جزر", "Carrot Cake", "Gâteau aux Carottes", "desserts", "tunisian", 355, 5, 52, 14.5, 80, { fiber: 1.5, sugar: 32, aliases: ["كيك بالجزر"] }],
  ["تشيز كيك", "Cheesecake", "Cheesecake", "desserts", "tunisian", 321, 5.5, 25.5, 22, 90, { fiber: 0.3, sugar: 18, aliases: ["تشيز كيك", "Gâteau au fromage"] }],
  ["تياميسو", "Tiramisu", "Tiramisu", "desserts", "tunisian", 283, 5.5, 24, 17, 100, { fiber: 0.3, sugar: 18, aliases: ["تياراميسو"] }],
  ["كيك الغابة السوداء", "Black Forest Cake", "Gâteau Forêt Noire", "desserts", "tunisian", 360, 5, 48, 17, 80, { fiber: 1, sugar: 32, aliases: ["فوريه نوار", "Gâteau forêt noire"] }],
  ["كيك فراولة", "Strawberry Shortcake", "Gâteau Fraises", "desserts", "tunisian", 310, 5, 42, 14, 80, { fiber: 0.8, sugar: 24, aliases: ["كيك بالفراولة"] }],
  ["كيك باوند", "Pound Cake", "Quatre-Quarts", "desserts", "tunisian", 370, 6, 48, 16, 70, { fiber: 0.5, sugar: 28, aliases: ["باوند كيك", "Gâteau quatre-quarts"] }],
  ["كيك أنجل فود", "Angel Food Cake", "Gâteau des Anges", "desserts", "tunisian", 257, 5.2, 58, 0.2, 60, { fiber: 0.5, sugar: 38, aliases: ["أنجل فود", "Gâteau des anges"] }],
  ["كيك فانفيتي", "Funfetti Cake", "Gâteau Funfetti", "desserts", "tunisian", 355, 5, 53, 14.5, 80, { fiber: 0.5, sugar: 34, aliases: ["فانفيتي"] }],

  // ═══════════════════════════════════════════════════════
  // COOKIES & BISCUITS (~15 items)
  // ═══════════════════════════════════════════════════════
  ["كوكيز شوكولاتة شيبس", "Chocolate Chip Cookie", "Biscuit Pépites de Chocolat", "baked", "tunisian", 488, 5.4, 64, 23.5, 30, { fiber: 1.5, sugar: 35, aliases: ["كوكيز بالشوكولاتة"] }],
  ["كوكيز شوفان وزبيب", "Oatmeal Raisin Cookie", "Biscuit Avoine-Raisins Secs", "baked", "tunisian", 452, 6.5, 62, 19, 30, { fiber: 2.5, sugar: 30, aliases: ["كوكيز شوفان", "Biscuit avoine"] }],
  ["كوكيز سكر", "Sugar Cookie", "Biscuit au Sucre", "baked", "tunisian", 488, 5, 69, 22, 25, { fiber: 0.5, sugar: 38, aliases: ["بسكويت سكر"] }],
  ["كوكيز زبدة فول سوداني", "Peanut Butter Cookie", "Biscuit Beurre de Cacahuète", "baked", "tunisian", 532, 12.5, 50, 30, 30, { fiber: 2.5, sugar: 28, aliases: ["كوكيز بالزبدة"] }],
  ["كوكيز سنكرودل", "Snickerdoodle", "Snickerdoodle", "baked", "tunisian", 490, 5, 68, 22, 25, { fiber: 0.5, sugar: 35, aliases: ["سنكرودل"] }],
  ["ماكارون", "Macaron", "Macaron", "pastries", "tunisian", 400, 8, 55, 18, 15, { fiber: 1, sugar: 40, aliases: ["ماكارون فرنسي", "Macaron français"] }],
  ["ماكارون جوز الهند", "Macaroon", "Macaron à la Noix de Coco", "baked", "tunisian", 460, 4, 52, 25, 25, { fiber: 3, sugar: 38, aliases: ["ماكارون جوز الهند", "Macaron coco"] }],
  ["أوريو", "Oreo Cookie", "Biscuit Oreo", "baked", "tunisian", 478, 5.5, 67, 21, 30, { fiber: 1.5, sugar: 38, aliases: ["أوريو", "Oreo original"] }],
  ["بسكويت زبدة", "Shortbread Cookie", "Shortbread", "baked", "tunisian", 510, 5.5, 63, 27, 20, { fiber: 1, sugar: 22, aliases: ["شورت بريد", "Biscuit au beurre"] }],
  ["بسكويت الحظ", "Fortune Cookie", "Biscuit de la Fortune", "baked", "tunisian", 420, 6, 75, 11, 8, { fiber: 0.5, sugar: 28, aliases: ["بسكويت الحظ الصيني"] }],
  ["بسكوتي", "Biscotti", "Biscotti", "baked", "tunisian", 395, 10, 70, 10, 30, { fiber: 2.5, sugar: 22, aliases: ["بيسكوتي", "Biscotti italiens"] }],

  // ═══════════════════════════════════════════════════════
  // BROWNIES & BLONDIES (~5 items)
  // ═══════════════════════════════════════════════════════
  ["براوني كلاسيك", "Classic Brownie", "Brownie Classique", "baked", "tunisian", 455, 6, 52, 25, 60, { fiber: 2.5, sugar: 35, aliases: ["براوني شوكولاتة"] }],
  ["براوني فادج", "Fudge Brownie", "Brownie Fondant", "baked", "tunisian", 470, 5.5, 50, 27, 60, { fiber: 2, sugar: 36, aliases: ["براوني فادج"] }],
  ["براوني زبدة فول سوداني", "Peanut Butter Brownie", "Brownie Beurre de Cacahuète", "baked", "tunisian", 465, 9, 48, 26, 60, { fiber: 2.5, sugar: 32, aliases: ["براوني بالزبدة"] }],
  ["بلاونديز", "Blondies", "Blondies", "baked", "tunisian", 440, 6, 55, 22, 60, { fiber: 1, sugar: 35, aliases: ["بلونديز", "براوني فانيلا"] }],

  // ═══════════════════════════════════════════════════════
  // DONUTS (~8 items)
  // ═══════════════════════════════════════════════════════
  ["دونات مغطاة بالسكر", "Glazed Donut", "Donut Glacé", "baked", "tunisian", 421, 5, 51, 22, 60, { fiber: 0.8, sugar: 25, aliases: ["دونات سكرية", "Donut glacé"] }],
  ["دونات شوكولاتة", "Chocolate Donut", "Donut Chocolat", "baked", "tunisian", 420, 5.5, 50, 22, 60, { fiber: 0.8, sugar: 24, aliases: ["دونات بالشوكولاتة"] }],
  ["دونات بالمربى", "Jelly-Filled Donut", "Donut à la Confiture", "baked", "tunisian", 410, 5.5, 52, 19, 60, { fiber: 0.8, sugar: 26, aliases: ["دونات بالمربى"] }],
  ["دونات بوسطن كريم", "Boston Cream Donut", "Donut Boston Cream", "baked", "tunisian", 430, 6, 48, 23, 65, { fiber: 0.5, sugar: 26, aliases: ["بوسطن كريم دونات"] }],
  ["دونات عتيقة", "Old Fashioned Donut", "Donut Ancien Style", "baked", "tunisian", 418, 4.5, 52, 22, 55, { fiber: 0.8, sugar: 24, aliases: ["دونات عتيقة", "Old Fashioned"] }],
  ["دونات كرولر", "Cruller Donut", "Donut Cruller", "baked", "tunisian", 395, 5, 48, 20, 55, { fiber: 0.5, sugar: 22, aliases: ["كرولر"] }],
  ["دونات بالسكر البودرة", "Powdered Donut", "Donut Sucre Glacé", "baked", "tunisian", 415, 5, 51, 21, 60, { fiber: 0.7, sugar: 28, aliases: ["دونات سكر بودرة"] }],
  ["دونات بالقيقب", "Maple Donut", "Donut Érable", "baked", "tunisian", 425, 5, 50, 22, 60, { fiber: 0.8, sugar: 26, aliases: ["دونات بالقيقب"] }],

  // ═══════════════════════════════════════════════════════
  // PASTRIES — Croissants & Viennoiserie (~15 items)
  // ═══════════════════════════════════════════════════════
  ["كرواسون زبدة", "Butter Croissant", "Croissant au Beurre", "pastries", "tunisian", 406, 8.2, 45.5, 21, 60, { fiber: 2.5, sugar: 11, aliases: ["كرواسان زبدة", "Croissant beurre"] }],
  ["كرواسون شوكولاتة", "Chocolate Croissant", "Croissant au Chocolat", "pastries", "tunisian", 420, 8, 43, 24, 70, { fiber: 2.5, sugar: 16, aliases: ["بان أو شوكولات", "Pain au chocolat"] }],
  ["كرواسون لوز", "Almond Croissant", "Croissant aux Amandes", "pastries", "tunisian", 430, 9, 40, 26, 70, { fiber: 3, sugar: 18, aliases: ["كرواسون باللوز"] }],
  ["دانيش فاكهة", "Fruit Danish", "Danois aux Fruits", "pastries", "tunisian", 395, 7, 50, 18, 80, { fiber: 1.5, sugar: 18, aliases: ["دانيش بالفواكه"] }],
  ["دانيش جبنة", "Cheese Danish", "Danois au Fromage", "pastries", "tunisian", 405, 8.5, 45, 20, 80, { fiber: 1, sugar: 14, aliases: ["دانيش بالجبنة"] }],
  ["رول القرفة", "Cinnamon Roll", "Brioche à la Cannelle", "pastries", "tunisian", 420, 7, 55, 18, 80, { fiber: 1.5, sugar: 28, aliases: ["سينامون رول", "Brioche cannelle"] }],
  ["إكليار", "Éclair", "Éclair", "pastries", "tunisian", 255, 7, 23, 15, 100, { fiber: 0.5, sugar: 16, aliases: ["إيكلير", "Éclair au chocolat"] }],
  ["بروفيترول", "Profiterole", "Profiterole", "pastries", "tunisian", 265, 7, 22, 16, 50, { fiber: 0.5, sugar: 14, aliases: ["بروفيتيرول", "Profiteroles"] }],
  ["ميل فيuille", "Mille-Feuille", "Mille-Feuille", "pastries", "tunisian", 310, 6, 28, 19, 80, { fiber: 0.5, sugar: 18, aliases: ["ميل فيuille", "Napoléon"] }],
  ["بالمييه", "Palmier", "Palmier", "pastries", "tunisian", 390, 6, 52, 18, 30, { fiber: 1, sugar: 22, aliases: ["بالميه", "Cœur de France"] }],

  // ═══════════════════════════════════════════════════════
  // TUNISIAN PASTRIES & DESSERTS (~55 items)
  // ═══════════════════════════════════════════════════════
  ["بقلاوة تونسية", "Baklava", "Baklava", "pastries", "tunisian", 425, 8, 42, 26, 40, { fiber: 2.5, sugar: 30, aliases: ["بقلاوة", "Baklawa"] }],
  ["بقلاوة باللوز", "Almond Baklava", "Baklava aux Amandes", "pastries", "tunisian", 440, 9, 40, 28, 40, { fiber: 3, sugar: 28, aliases: ["بقلاوة لوز"] }],
  ["بقلاوة بالفستق", "Pistachio Baklava", "Baklava aux Pistaches", "pastries", "tunisian", 435, 9, 41, 27, 40, { fiber: 3, sugar: 29, aliases: ["بقلاوة فستق"] }],
  ["مقروض", "Makroudh", "Makroudh", "pastries", "tunisian", 410, 7, 48, 22, 40, { fiber: 2, sugar: 30, aliases: ["مقروض بالتمر", "Makroudh aux dattes"] }],
  ["مقروض باللوز", "Almond Makroudh", "Makroudh aux Amandes", "pastries", "tunisian", 430, 9, 44, 24, 40, { fiber: 2.5, sugar: 28, aliases: ["مقروض لوز"] }],
  ["قعقور وركة", "Kaak Warka", "Kaak Warka", "pastries", "tunisian", 380, 6, 50, 17, 30, { fiber: 1.5, sugar: 28, aliases: ["قعقور", "Kaak"] }],
  ["بمبالوني", "Bambalouni", "Bambalouni", "pastries", "tunisian", 320, 5, 45, 14, 80, { fiber: 1, sugar: 12, aliases: ["بمبالوني مقلي", "Bambalouni frit"] }],
  ["زلابية", "Zlabia", "Zlabia", "pastries", "tunisian", 380, 3, 60, 14, 50, { fiber: 0.5, sugar: 42, aliases: ["زلابية تونسية", "Jalebi"] }],
  ["الشباكية", "Chebakia", "Chebakia", "pastries", "tunisian", 395, 5, 52, 18, 40, { fiber: 1, sugar: 35, aliases: ["شباكية", "Chebakia au miel"] }],
  ["كعب الغزال", "Kaab Ghzala", "Kaab Ghzala", "pastries", "tunisian", 410, 7, 44, 22, 30, { fiber: 1.5, sugar: 28, aliases: ["كعب الغزال باللوز"] }],
  ["معمول بالتمر", "Maamoul Dates", "Maamoul aux Dattes", "pastries", "tunisian", 395, 7, 46, 20, 30, { fiber: 2.5, sugar: 26, aliases: ["معمول تمر"] }],
  ["معمول بالفستق", "Maamoul Pistachios", "Maamoul aux Pistaches", "pastries", "tunisian", 420, 9, 42, 23, 30, { fiber: 3, sugar: 24, aliases: ["معمول فستق"] }],
  ["معمول بالجوز", "Maamoul Walnuts", "Maamoul aux Noix", "pastries", "tunisian", 415, 8.5, 43, 22, 30, { fiber: 2.8, sugar: 25, aliases: ["معمول جوز"] }],
  ["سمسة", "Samsa", "Samsa", "pastries", "tunisian", 420, 8, 40, 25, 35, { fiber: 2, sugar: 26, aliases: ["سمسة باللوز", "Samsa aux amandes"] }],
  ["غريوش", "Griwech", "Griwech", "pastries", "tunisian", 410, 5, 48, 22, 40, { fiber: 1.5, sugar: 32, aliases: ["غريوش تونسي"] }],
  ["ورد المحلا", "Ward Mhala", "Ward Mhala", "pastries", "tunisian", 385, 5, 52, 17, 35, { fiber: 1, sugar: 30, aliases: ["ورد المحلة", "Ward Mhala"] }],
  ["المحنشة", "Mhancha", "Mhancha", "pastries", "tunisian", 400, 7, 42, 23, 60, { fiber: 1.5, sugar: 22, aliases: ["محنشة باللوز"] }],
  ["المعجمة", "Mjamaa", "Mjamaa", "pastries", "tunisian", 390, 6.5, 48, 18, 50, { fiber: 1.5, sugar: 28, aliases: ["معجمة", "Mjamaa"] }],
  ["عجينة فريكاسي", "Fricassé Dough", "Pâte Fricassé", "pastries", "tunisian", 330, 7, 40, 15, 80, { fiber: 2, sugar: 4, aliases: ["فريكاسي", "Fricassé"] }],
  ["بوزة تونسية", "Bouza Tunisian Dessert", "Bouza Tunisienne", "desserts", "tunisian", 280, 5, 40, 12, 100, { fiber: 0.5, sugar: 30, aliases: ["بوزة", "Bouza"] }],
  ["عصيدة الزقوقو", "Assidat Zgougou", "Assidat Zgougou", "desserts", "tunisian", 310, 6, 42, 14, 100, { fiber: 5, sugar: 28, aliases: ["عصيدة", "Assida Zgougou"] }],
  ["حلوة تونسية", "Tunisian Halwa", "Halwa Tunisienne", "desserts", "tunisian", 380, 3, 52, 18, 40, { fiber: 0.5, sugar: 40, aliases: ["حلوة", "Halwa"] }],
  ["كفتاجي", "Kafteji", "Kafteji", "desserts", "tunisian", 180, 3, 18, 10, 150, { fiber: 3, sugar: 5, aliases: ["كفتجي", "Qaftaji"] }],
  ["الشريك", "Chrik", "Chrik", "desserts", "tunisian", 250, 3, 38, 10, 60, { fiber: 0.5, sugar: 30, aliases: ["شريك", "Chrik à la fleur d'oranger"] }],
  ["رز بالحليب", "Roz Bel Haleb", "Riz au Lait", "desserts", "tunisian", 130, 3.5, 22, 3.5, 150, { fiber: 0.3, sugar: 12, aliases: ["أرز بالحليب", "Riz au lait tunisien"] }],
  ["المهلبي", "Mhalbi", "Mhalbi", "desserts", "tunisian", 125, 3, 20, 3.5, 120, { fiber: 0.2, sugar: 14, aliases: ["محلبي", "Mahalabia"] }],
  ["بوزة آيس كريم", "Bouza Ice Cream", "Glace Bouza", "desserts", "tunisian", 180, 4, 28, 6, 80, { fiber: 0.3, sugar: 22, aliases: ["بوزة بالثلج"] }],
  ["الشمية", "Chamia", "Chamia", "desserts", "tunisian", 350, 8, 42, 17, 40, { fiber: 1.5, sugar: 28, aliases: ["شمية", "Chamia tunisienne"] }],

  // ═══════════════════════════════════════════════════════
  // PUDDINGS & CUSTARDS (~12 items)
  // ═══════════════════════════════════════════════════════
  ["بودينغ شوكولاتة", "Chocolate Pudding", "Pouding au Chocolat", "desserts", "tunisian", 120, 2.8, 20, 3.2, 100, { fiber: 0.5, sugar: 16, aliases: ["بودينغ شوكولاتة"] }],
  ["بودينغ فانيلا", "Vanilla Pudding", "Pouding à la Vanille", "desserts", "tunisian", 115, 3, 21, 2.5, 100, { fiber: 0, sugar: 18, aliases: ["بودينغ فانيلا"] }],
  ["أرز بالحليب بودينغ", "Rice Pudding", "Riz au Lait Pudding", "desserts", "tunisian", 132, 3.2, 22, 3.5, 120, { fiber: 0.3, sugar: 13, aliases: ["رز بالحليب"] }],
  ["بودينغ تابيوكا", "Tapioca Pudding", "Pouding au Tapioca", "desserts", "tunisian", 140, 3, 23, 4, 120, { fiber: 0.5, sugar: 15, aliases: ["تابيوكا", "بودينغ بيرل"] }],
  ["كريم بروليه", "Crème Brûlée", "Crème Brûlée", "desserts", "tunisian", 215, 3.5, 22, 14, 100, { fiber: 0, sugar: 18, aliases: ["كريم بروليه", "Crème brûlée"] }],
  ["بانا كوتا", "Panna Cotta", "Panna Cotta", "desserts", "tunisian", 220, 3.8, 20, 15, 100, { fiber: 0, sugar: 16, aliases: ["بانا كوتا", "Panna cotta"] }],
  ["كريم كراميل", "Crème Caramel", "Crème Caramel", "desserts", "tunisian", 170, 4, 24, 6, 100, { fiber: 0, sugar: 20, aliases: ["كريم كراميل", "Flan"] }],
  ["موس شوكولاتة", "Chocolate Mousse", "Mousse au Chocolat", "desserts", "tunisian", 265, 6, 22, 18, 80, { fiber: 1, sugar: 18, aliases: ["موس بالشوكولاتة"] }],
  ["موس فانيلا", "Vanilla Mousse", "Mousse à la Vanille", "desserts", "tunisian", 210, 5, 18, 14, 80, { fiber: 0, sugar: 15, aliases: ["موس فانيلا"] }],

  // ═══════════════════════════════════════════════════════
  // PIES (~7 items)
  // ═══════════════════════════════════════════════════════
  ["فطيرة تفاح", "Apple Pie", "Tarte aux Pommes", "desserts", "tunisian", 237, 1.9, 34, 11, 100, { fiber: 1.5, sugar: 18, aliases: ["تفاحية", "Tarte pommes"] }],
  ["فطيرة بكان", "Pecan Pie", "Tarte aux Noix de Pécan", "desserts", "tunisian", 408, 4.5, 50, 21, 100, { fiber: 2, sugar: 32, aliases: ["فطيرة بيكان"] }],
  ["فطيرة يقطين", "Pumpkin Pie", "Tarte à la Citrouille", "desserts", "tunisian", 243, 3.5, 32, 11, 100, { fiber: 1.5, sugar: 16, aliases: ["فطيرة اليقطين"] }],
  ["فطيرة ليمون ميرينغي", "Lemon Meringue Pie", "Tarte au Citron Meringuée", "desserts", "tunisian", 290, 4, 38, 14, 100, { fiber: 0.5, sugar: 22, aliases: ["ليمون ميرينغي"] }],
  ["فطيرة كرز", "Cherry Pie", "Tarte aux Cerises", "desserts", "tunisian", 258, 2, 36, 12, 100, { fiber: 1.5, sugar: 22, aliases: ["فطيرة الكرز"] }],
  ["فطيرة لايم كي", "Key Lime Pie", "Tarte Key Lime", "desserts", "tunisian", 320, 4.5, 35, 18, 100, { fiber: 0.3, sugar: 24, aliases: ["كي لايم باي"] }],

  // ═══════════════════════════════════════════════════════
  // OTHER DESSERTS — Waffles, Crepes, Pancakes, etc. (~20 items)
  // ═══════════════════════════════════════════════════════
  ["وافل عادي", "Plain Waffle", "Gaufre Nature", "baked", "tunisian", 291, 7.9, 33, 14, 75, { fiber: 1, sugar: 5, aliases: ["وافل", "Gaufre"] }],
  ["وافل شوكولاتة", "Chocolate Waffle", "Gaufre Chocolat", "baked", "tunisian", 320, 7.5, 42, 15, 75, { fiber: 1.5, sugar: 16, aliases: ["وافل بالشوكولاتة"] }],
  ["وافل توت", "Berry Waffle", "Gaufre aux Fruits Rouges", "baked", "tunisian", 305, 7, 38, 14, 75, { fiber: 1.5, sugar: 14, aliases: ["وافل بالتوت"] }],
  ["كريب عادي", "Plain Crepe", "Crêpe Nature", "baked", "tunisian", 209, 6.4, 21, 10, 60, { fiber: 0.8, sugar: 1, aliases: ["كريب", "Crêpe"] }],
  ["كريب نوتيلا", "Nutella Crepe", "Crêpe Nutella", "baked", "tunisian", 290, 7, 34, 15, 80, { fiber: 1.5, sugar: 18, aliases: ["كريب بالنوتيلا"] }],
  ["كريب سكر", "Sugar Crepe", "Crêpe au Sucre", "baked", "tunisian", 245, 6, 28, 12, 70, { fiber: 0.8, sugar: 10, aliases: ["كريب بالسكر"] }],
  ["بان كيك", "Pancake", "Pancake", "baked", "tunisian", 227, 6.4, 28, 10, 60, { fiber: 0.9, sugar: 4, aliases: ["بان كيك", "Pancakes"] }],
  ["توست فرنسي", "French Toast", "Pain Perdu", "baked", "tunisian", 229, 8.5, 24, 10, 80, { fiber: 0.5, sugar: 6, aliases: ["توست فرنسي", "Pain perdu"] }],
  ["تشورو", "Churro", "Churro", "pastries", "tunisian", 397, 4.5, 50, 20, 50, { fiber: 1.2, sugar: 18, aliases: ["تشوروس", "Churros"] }],
  ["كانولي", "Cannoli", "Cannoli", "pastries", "tunisian", 320, 8, 34, 17, 40, { fiber: 0.5, sugar: 16, aliases: ["كانولي", "Cannoli sicilien"] }],
  ["سمورز", "S'mores", "S'mores", "desserts", "tunisian", 380, 5.5, 42, 20, 60, { fiber: 1, sugar: 28, aliases: ["سمورز", "S'mores marshmallow"] }],
  ["جولاب جامون", "Gulab Jamun", "Gulab Jamun", "desserts", "tunisian", 340, 3, 52, 14, 40, { fiber: 0.3, sugar: 35, aliases: ["جولاب جامون", "Gulabjamun"] }],
  ["كولفي", "Kulfi", "Kulfi", "ice cream", "tunisian", 225, 4.5, 28, 11, 80, { fiber: 0.3, sugar: 22, aliases: ["كولفي هندي", "Kulfi indien"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL SNACKS — Chips & Crisps Varieties (~15 items)
  // ═══════════════════════════════════════════════════════
  ["رقائق بطاطس بالجبنة", "Cheese Chips", "Chips au Fromage", "snacks", "tunisian", 535, 7.2, 48, 35, 30, { fiber: 3.5, sugar: 1.5, sodium: 620, aliases: ["رقائق بالجبنة"] }],
  ["رقائق بطاطس كريمية", "Creamy Chips", "Chips Crémeuses", "snacks", "tunisian", 530, 6.5, 49, 34, 30, { fiber: 3.2, sugar: 1, sodium: 550, aliases: ["رقائق كريمية"] }],
  ["رقائق بطاطس سمك", "Fish Flavored Chips", "Chips Saveur Poisson", "snacks", "tunisian", 520, 7, 48, 32, 30, { fiber: 3.5, sugar: 0.8, sodium: 600, aliases: ["رقائق بالسمك"] }],
  ["رقائق ذرة", "Corn Chips", "Chips de Maïs", "snacks", "tunisian", 490, 6, 60, 24, 30, { fiber: 4, sugar: 0.5, sodium: 580, aliases: ["رقائق الذرة"] }],
  ["رقائق تابستي", "Tapesti Chips", "Chips Tapesti", "snacks", "tunisian", 525, 6.5, 50, 33, 30, { fiber: 3.5, sugar: 0.6, sodium: 560, aliases: ["تابستي", "Tapesti"] }],
  ["رقائق سميد", "Semolina Chips", "Chips de Semoule", "snacks", "tunisian", 490, 8, 58, 23, 30, { fiber: 3, sugar: 0.8, sodium: 520, aliases: ["رقائق سميد", "Chips semoule"] }],
  ["بسكويت مالح محلي", "Local Salted Biscuit", "Biscuit Salé Local", "snacks", "tunisian", 435, 9, 66, 14, 25, { fiber: 2.5, sugar: 3.5, sodium: 650, aliases: ["بسكويت مالح", "Biscuit tunisien"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL CONFECTIONERY — More Candies & Sweets (~15 items)
  // ═══════════════════════════════════════════════════════
  ["حلوى شوكولاتة فودو", "Fudge Chocolate", "Fudge au Chocolat", "confectionery", "tunisian", 415, 4, 63, 17, 25, { fiber: 0.8, sugar: 50, aliases: ["فودج شوكولاتة"] }],
  ["حلوى نوجا", "Nougat", "Nougat", "confectionery", "tunisian", 398, 6, 62, 14, 25, { fiber: 0.5, sugar: 48, aliases: ["نوجا", "Nougat de Montélimar"] }],
  ["حلوى مارسيبان", "Marzipan", "Pâte d'Amande", "confectionery", "tunisian", 468, 9, 46, 24, 25, { fiber: 3, sugar: 42, aliases: ["مارسيبان", "Pâte d'amande"] }],
  ["حلوى بسكويت مغطاة", "Chocolate Covered Biscuit", "Biscuit Enrobé de Chocolat", "confectionery", "tunisian", 490, 6.5, 60, 24, 30, { fiber: 1.5, sugar: 38, aliases: ["بسكويت بالشوكولاتة"] }],
  ["حلوى كراميل مالح", "Salted Caramel", "Caramel Salé", "confectionery", "tunisian", 395, 3.5, 60, 16, 20, { fiber: 0, sugar: 48, aliases: ["كراميل مالح", "Caramel beurre salé"] }],
  ["حلوى زبدة الفول السوداني", "Peanut Butter Candy", "Bonbon Beurre de Cacahuète", "confectionery", "tunisian", 500, 14, 44, 32, 30, { fiber: 2.5, sugar: 30, aliases: ["حلوى زبدة"] }],
  ["حلوى جوز الهند", "Coconut Candy", "Bonbon à la Noix de Coco", "confectionery", "tunisian", 420, 3.5, 48, 24, 20, { fiber: 3.5, sugar: 38, aliases: ["حلوى جوز الهند"] }],
  ["حلوى عسل", "Honey Candy", "Bonbon au Miel", "confectionery", "tunisian", 340, 0.5, 82, 0.2, 15, { fiber: 0, sugar: 72, aliases: ["حلوى العسل"] }],
  ["حلوى زنجبيل", "Ginger Candy", "Bonbon au Gingembre", "confectionery", "tunisian", 355, 0.5, 85, 0.3, 15, { fiber: 0, sugar: 68, aliases: ["حلوى الزنجبيل"] }],
  ["حلوى نعناع", "Peppermint Candy", "Bonbon à la Menthe", "confectionery", "tunisian", 375, 0, 94, 0, 10, { fiber: 0, sugar: 70, aliases: ["نعناع صلب"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL ICE CREAM — More Flavors (~10 items)
  // ═══════════════════════════════════════════════════════
  ["آيس كريم فراولة بنانيلا", "Strawberry Vanilla Ice Cream", "Glace Fraise-Vanille", "ice cream", "tunisian", 200, 3.5, 25, 10, 100, { fiber: 0.5, sugar: 22, aliases: ["آيس كريم فراولة وفانيلا"] }],
  ["آيس كريم لوز", "Almond Ice Cream", "Glace Amande", "ice cream", "tunisian", 230, 4, 24, 13, 100, { fiber: 1.5, sugar: 20, aliases: ["آيس كريم لوز"] }],
  ["آيس كريم فستق تونسي", "Tunisian Pistachio Ice Cream", "Glace Pistache Tunisienne", "ice cream", "tunisian", 225, 4.5, 23, 13, 100, { fiber: 1.2, sugar: 21, aliases: ["آيس كريم فستق تونسي"] }],
  ["آيس كريم مكسرات", "Nut Ice Cream", "Glace aux Noix", "ice cream", "tunisian", 240, 4.5, 22, 14, 100, { fiber: 1.5, sugar: 20, aliases: ["آيس كريم بالمكسرات"] }],
  ["سوربيت فراولة", "Strawberry Sorbet", "Sorbet Fraise", "ice cream", "tunisian", 105, 0.5, 27, 0.2, 100, { fiber: 1, sugar: 22, aliases: ["سوربيت الفراولة"] }],
  ["سوربيت برتقال", "Orange Sorbet", "Sorbet Orange", "ice cream", "tunisian", 100, 0.5, 25, 0.2, 100, { fiber: 0.5, sugar: 20, aliases: ["سوربيت البرتقال"] }],
  ["آيس كريم كراميل مالح", "Salted Caramel Ice Cream", "Glace Caramel Salé", "ice cream", "tunisian", 235, 3.5, 27, 13, 100, { fiber: 0.3, sugar: 24, aliases: ["آيس كريم كراميل مالح"] }],
  ["آيس كريم موكا", "Mocha Ice Cream", "Glace Moka", "ice cream", "tunisian", 220, 4, 26, 12, 100, { fiber: 0.8, sugar: 23, aliases: ["آيس كريم موكا"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL CAKES & BAKED (~12 items)
  // ═══════════════════════════════════════════════════════
  ["كيك زبادي", "Yogurt Cake", "Gâteau au Yaourt", "baked", "tunisian", 345, 6, 52, 13, 80, { fiber: 0.5, sugar: 28, aliases: ["كيك بالزبادي"] }],
  ["كيك ليمون", "Lemon Cake", "Gâteau au Citron", "baked", "tunisian", 355, 5.5, 53, 14, 80, { fiber: 0.5, sugar: 32, aliases: ["كيك بالليمون"] }],
  ["كيك تفاح", "Apple Cake", "Gâteau aux Pommes", "baked", "tunisian", 320, 4.5, 48, 14, 80, { fiber: 1.5, sugar: 28, aliases: ["كيك بالتفاح"] }],
  ["كيك موز", "Banana Cake", "Gâteau à la Banane", "baked", "tunisian", 340, 5, 50, 14, 80, { fiber: 1.5, sugar: 30, aliases: ["كيك بالموز"] }],
  ["كيك مكسرات", "Nut Cake", "Gâteau aux Noix", "baked", "tunisian", 400, 8, 40, 22, 80, { fiber: 3, sugar: 25, aliases: ["كيك بالمكسرات"] }],
  ["سفن كيك", "Cupcake", "Cupcake", "baked", "tunisian", 375, 4, 55, 16, 50, { fiber: 0.5, sugar: 38, aliases: ["كب كيك", "Cupcake vanille"] }],
  ["مافن بلو بيري", "Blueberry Muffin", "Muffin aux Myrtilles", "baked", "tunisian", 340, 5.5, 50, 13.5, 70, { fiber: 1, sugar: 24, aliases: ["مافن بلو بيري"] }],
  ["مافن شوكولاتة", "Chocolate Muffin", "Muffin au Chocolat", "baked", "tunisian", 365, 5, 52, 16, 70, { fiber: 1.5, sugar: 28, aliases: ["مافن شوكولاتة"] }],
  ["سكوند كيك", "Scone", "Scone", "baked", "tunisian", 350, 7, 48, 14, 60, { fiber: 2, sugar: 10, aliases: ["سكوند", "Scones"] }],
  ["بانيتوني", "Panettone", "Panettone", "baked", "tunisian", 365, 6.5, 52, 14, 60, { fiber: 1.5, sugar: 22, aliases: ["بانيتوني", "Panettone italien"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL TUNISIAN PASTRIES (~15 items)
  // ═══════════════════════════════════════════════════════
  ["بقلاوة بالمكسرات", "Mixed Nut Baklava", "Baklava aux Fruits Secs", "pastries", "tunisian", 438, 9, 41, 27, 40, { fiber: 2.8, sugar: 29, aliases: ["بقلاوة مشكلة"] }],
  ["بقلاوة بالجوز", "Walnut Baklava", "Baklava aux Noix", "pastries", "tunisian", 432, 8.5, 42, 26, 40, { fiber: 2.5, sugar: 30, aliases: ["بقلاوة جوز"] }],
  ["كعب الغزال بالمربى", "Kaab Ghzala Jam", "Kaab Ghzala à la Confiture", "pastries", "tunisian", 400, 6.5, 46, 21, 30, { fiber: 1, sugar: 30, aliases: ["كعب الغزال بالمربى"] }],
  ["طجينة", "Tajine Tunisian Pastry", "Tajine Pâtisserie", "pastries", "tunisian", 395, 8, 40, 22, 60, { fiber: 2, sugar: 22, aliases: ["طاجين حلو", "Tajine sucré"] }],
  ["بلالة تونسية", "Ballah Tunisian", "Ballah", "pastries", "tunisian", 365, 5.5, 48, 16, 40, { fiber: 1.5, sugar: 30, aliases: ["بلالة", "Ballah douce"] }],
  ["حلوى المولد النبوي", "Moulid Sweet", "Bonbon du Moulid", "desserts", "tunisian", 375, 5, 52, 16, 30, { fiber: 1, sugar: 35, aliases: ["حلوى المولد"] }],
  ["مقلول", "Mqalloul", "Mqalloul", "pastries", "tunisian", 405, 7, 45, 23, 35, { fiber: 2, sugar: 28, aliases: ["مقلول تونسي"] }],
  ["بنادير", "Benadier", "Benadier", "pastries", "tunisian", 410, 6.5, 48, 22, 35, { fiber: 1.5, sugar: 30, aliases: ["بنادير تونسي"] }],
  ["الجريش حلو", "Jreich Sweet", "Jreich Sucré", "desserts", "tunisian", 360, 6, 50, 15, 50, { fiber: 2, sugar: 32, aliases: ["جريش حلو"] }],
  ["بسبوسة تونسية", "Tunisian Basbousa", "Basbousa Tunisienne", "desserts", "tunisian", 350, 5, 52, 14, 60, { fiber: 0.5, sugar: 35, aliases: ["بسبوسة", "Basbousa"] }],
  ["قطايف", "Qatayef", "Qatayef", "pastries", "tunisian", 360, 6, 48, 16, 40, { fiber: 1, sugar: 28, aliases: ["قطايف", "Katayef"] }],
  ["كنافة", "Kunafa", "Kunafa", "pastries", "tunisian", 380, 7, 46, 18, 80, { fiber: 0.5, sugar: 30, aliases: ["كنافة", "Knafeh"] }],
  ["مجدرة حلوة", "Sweet Megadra", "Megadra Sucrée", "desserts", "tunisian", 340, 6, 55, 12, 80, { fiber: 3, sugar: 28, aliases: ["مجدرة"] }],
  ["تمر محشو", "Stuffed Dates", "Dattes Farces", "desserts", "tunisian", 290, 3.5, 48, 10, 30, { fiber: 4, sugar: 38, aliases: ["تمر باللوز", "تمر محشي"] }],
  ["طلاطين", "Ttalte", "Ttalte", "pastries", "tunisian", 395, 7, 45, 20, 40, { fiber: 2, sugar: 28, aliases: ["طلاطين", "Talatin"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL COOKIE & BISCUIT VARIETIES (~12 items)
  // ═══════════════════════════════════════════════════════
  ["كوكيز جوز الهند", "Coconut Cookie", "Biscuit à la Noix de Coco", "baked", "tunisian", 475, 5, 55, 26, 25, { fiber: 2.5, sugar: 28, aliases: ["كوكيز جوز الهند"] }],
  ["كوكيز زبدة", "Butter Cookie", "Biscuit au Beurre", "baked", "tunisian", 505, 5, 62, 27, 20, { fiber: 0.8, sugar: 24, aliases: ["كوكيز زبدة"] }],
  ["كوكيز فانيلا", "Vanilla Cookie", "Biscuit Vanille", "baked", "tunisian", 480, 5.5, 64, 23, 25, { fiber: 0.5, sugar: 30, aliases: ["كوكيز فانيلا"] }],
  ["كوكيز دبل شوكولاتة", "Double Chocolate Cookie", "Biscuit Double Chocolat", "baked", "tunisian", 495, 5, 62, 25, 30, { fiber: 2, sugar: 34, aliases: ["كوكيز دبل شوكولاتة"] }],
  ["كوكيز دقيق الشوفان", "Oatmeal Cookie", "Biscuit Avoine", "baked", "tunisian", 445, 7, 60, 19, 30, { fiber: 3, sugar: 26, aliases: ["كوكيز شوفان بدون زبيب"] }],
  ["بسكويت زبدة تونسي", "Tunisian Butter Biscuit", "Biscuit au Beurre Tunisien", "baked", "tunisian", 485, 6, 60, 25, 20, { fiber: 0.8, sugar: 22, aliases: ["بسكويت زبدة محلي"] }],
  ["بسكويت لوز", "Almond Biscuit", "Biscuit aux Amandes", "baked", "tunisian", 470, 9, 52, 25, 20, { fiber: 2.5, sugar: 22, aliases: ["بسكويت باللوز"] }],
  ["بسكويت فستق", "Pistachio Biscuit", "Biscuit aux Pistaches", "baked", "tunisian", 465, 10, 50, 24, 20, { fiber: 2.5, sugar: 20, aliases: ["بسكويت بالفستق"] }],
  ["أوريو بالفانيلا", "Golden Oreo", "Oreo Vanille", "baked", "tunisian", 470, 5.5, 68, 20, 30, { fiber: 1.2, sugar: 40, aliases: ["أوريو ذهبي"] }],
  ["أوريو بالشوكولاتة البيضاء", "White Chocolate Oreo", "Oreo Chocolat Blanc", "baked", "tunisian", 485, 5, 66, 22, 30, { fiber: 1, sugar: 42, aliases: ["أوريو شوكولاتة بيضاء"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL SNACKS — Energy & Trail (~5 items)
  // ═══════════════════════════════════════════════════════
  ["بار فواكه ومكسرات", "Fruit & Nut Bar", "Barre Fruits et Noix", "snacks", "tunisian", 410, 8, 50, 20, 40, { fiber: 4, sugar: 20, aliases: ["بار فواكه"] }],
  ["بار رياضي", "Sports Bar", "Barre Sportive", "snacks", "tunisian", 340, 20, 45, 10, 60, { fiber: 5, sugar: 15, aliases: ["بار رياضي", "Barre sport"] }],
  ["بار شوفان وعسل", "Oat & Honey Bar", "Barre Avoine et Miel", "snacks", "tunisian", 395, 9, 58, 15, 40, { fiber: 4, sugar: 18, aliases: ["بار شوفان وعسل"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL TUNISIAN & REGIONAL DESSERTS (~10 items)
  // ═══════════════════════════════════════════════════════
  ["لبن بالطحينة", "Labneh with Tahini", "Labné au Tahini", "desserts", "tunisian", 160, 6, 10, 11, 80, { fiber: 0.5, sugar: 5, aliases: ["لبن طحينة", "Labneh tahini"] }],
  ["مشمش مجفف باللوز", "Apricot with Almonds", "Abricot aux Amandes", "desserts", "tunisian", 280, 5, 45, 9, 40, { fiber: 4, sugar: 38, aliases: ["مشمش باللوز"] }],
  ["تين بالجوز", "Fig with Walnuts", "Figue aux Noix", "desserts", "tunisian", 260, 4, 42, 8, 40, { fiber: 4.5, sugar: 30, aliases: ["تين بالجوز"] }],
  ["تمر بالسمسم", "Dates with Sesame", "Dattes au Sésame", "desserts", "tunisian", 295, 4, 50, 8, 30, { fiber: 4, sugar: 42, aliases: ["تمر سمسم"] }],
  ["حلوة بذور عباد الشمس", "Sunflower Seed Candy", "Bonbon aux Graines de Tournesol", "desserts", "tunisian", 440, 10, 42, 25, 25, { fiber: 3, sugar: 30, aliases: ["حلوى بذور"] }],
  ["شامية بالمكسرات", "Chamia with Nuts", "Chamia aux Fruits Secs", "desserts", "tunisian", 370, 10, 40, 19, 40, { fiber: 2.5, sugar: 26, aliases: ["شمية مكسرات"] }],
  ["مجلول بالعسل", "Majlou with Honey", "Majlou au Miel", "desserts", "tunisian", 395, 7, 48, 19, 40, { fiber: 2, sugar: 32, aliases: ["مجلول", "Majlou"] }],
  ["رز بحليب القاحط", "M'hamsa Rice Pudding", "Riz au Lait M'hamsa", "desserts", "tunisian", 135, 3.2, 21, 4, 120, { fiber: 0.3, sugar: 12, aliases: ["رز محامص"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL PASTRIES — More Variety (~8 items)
  // ═══════════════════════════════════════════════════════
  ["تارت تفاح", "Apple Tart", "Tarte aux Pommes", "pastries", "tunisian", 250, 3, 32, 12, 80, { fiber: 1.5, sugar: 18, aliases: ["تارت التفاح"] }],
  ["تارت ليمون", "Lemon Tart", "Tarte au Citron", "pastries", "tunisian", 280, 4, 32, 14, 80, { fiber: 0.5, sugar: 20, aliases: ["تارت الليمون"] }],
  ["تارت شوكولاتة", "Chocolate Tart", "Tarte au Chocolat", "pastries", "tunisian", 350, 5, 38, 19, 80, { fiber: 1.5, sugar: 26, aliases: ["تارت الشوكولاتة"] }],
  ["تارت فراولة", "Strawberry Tart", "Tarte aux Fraises", "pastries", "tunisian", 245, 3.5, 32, 11, 80, { fiber: 1.2, sugar: 18, aliases: ["تارت الفراولة"] }],
  ["باف", "Puff Pastry", "Pâte Feuilletée", "pastries", "tunisian", 400, 7, 42, 22, 50, { fiber: 1.5, sugar: 2, aliases: ["عجينة بف", "Feuilleté"] }],
  ["بف بالمكسرات", "Nut Puff Pastry", "Feuilleté aux Noix", "pastries", "tunisian", 420, 8, 40, 24, 50, { fiber: 2.5, sugar: 12, aliases: ["بف باللوز", "Feuilleté noix"] }],
  ["بف باللوز والسكر", "Almond Sugar Puff", "Feuilleté Amandes-Sucre", "pastries", "tunisian", 410, 8, 42, 22, 50, { fiber: 2, sugar: 18, aliases: ["بف لوز"] }],
  ["سوفليه شوكولاتة", "Chocolate Soufflé", "Soufflé au Chocolat", "desserts", "tunisian", 265, 8, 22, 16, 100, { fiber: 1.5, sugar: 18, aliases: ["سوفليه شوكولاتة"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL CONFECTIONERY — Premium & Local (~8 items)
  // ═══════════════════════════════════════════════════════
  ["شوكولاتة داكنة 70%", "Dark Chocolate 70%", "Chocolat Noir 70%", "confectionery", "tunisian", 598, 7.8, 46, 43, 30, { fiber: 11, sugar: 24, aliases: ["شوكولاتة سوداء", "Chocolat noir"] }],
  ["شوكولاتة داكنة 85%", "Dark Chocolate 85%", "Chocolat Noir 85%", "confectionery", "tunisian", 617, 8.5, 38, 48, 30, { fiber: 12, sugar: 15, aliases: ["شوكولاتة سوداء 85"] }],
  ["شوكولاتة بيضاء", "White Chocolate", "Chocolat Blanc", "confectionery", "tunisian", 540, 5.5, 59, 32, 30, { fiber: 0, sugar: 55, aliases: ["شوكولاتة بيضاء"] }],
  ["شوكولاتة حليب", "Milk Chocolate", "Chocolat au Lait", "confectionery", "tunisian", 535, 7.6, 60, 30, 30, { fiber: 2, sugar: 52, aliases: ["شوكولاتة حليب", "Chocolat lait"] }],
  ["ترفل شوكولاتة", "Chocolate Truffle", "Truffe au Chocolat", "confectionery", "tunisian", 480, 5, 45, 30, 15, { fiber: 2, sugar: 38, aliases: ["ترفل", "Truffes chocolat"] }],
  ["شوكولاتة بالفستق", "Pistachio Chocolate", "Chocolat Pistache", "confectionery", "tunisian", 525, 8, 48, 32, 30, { fiber: 3, sugar: 38, aliases: ["شوكولاتة فستق"] }],
  ["فيتال شوكولاتة أبيض", "Vital White Chocolate", "Chocolat Blanc Vital", "confectionery", "tunisian", 545, 5, 60, 32, 30, { fiber: 0, sugar: 54, aliases: ["فيتال أبيض"] }],
  ["مينويا حليب", "Menoya Milk Chocolate", "Chocolat au Lait Menoya", "confectionery", "tunisian", 530, 7.5, 58, 29, 30, { fiber: 1.5, sugar: 50, aliases: ["مينويا حليب", "Menoya lait"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL MIDDLE EASTERN CONFECTIONERY (~5 items)
  // ═══════════════════════════════════════════════════════
  ["بسبوسة", "Basbousa", "Basbousa", "desserts", "tunisian", 355, 5, 52, 14, 60, { fiber: 0.5, sugar: 35, aliases: ["بسبوسة بالسميد", "Revani"] }],
  ["كنافة بالجبنة", "Kunafa with Cheese", "Kunafa au Fromage", "desserts", "tunisian", 380, 12, 40, 18, 80, { fiber: 0.5, sugar: 25, aliases: ["كنافة جبنة"] }],
  ["كنافة بالقشطة", "Kunafa with Cream", "Kunafa à la Crème", "desserts", "tunisian", 375, 7, 42, 18, 80, { fiber: 0.5, sugar: 28, aliases: ["كنافة قشطة"] }],
  ["قطر", "Attar Syrup", "Sirop d'Attar", "desserts", "tunisian", 265, 0, 66, 0, 30, { fiber: 0, sugar: 66, aliases: ["قطر", "Sirop oriental"] }],
  ["مشبك", "Mushabbak", "Mushabbak", "pastries", "tunisian", 370, 4, 55, 16, 40, { fiber: 0.5, sugar: 38, aliases: ["مشبك بالقطر"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL INTERNATIONAL DESSERTS (~10 items)
  // ═══════════════════════════════════════════════════════
  ["تيراميسو كلاسيك", "Classic Tiramisu", "Tiramisu Classique", "desserts", "tunisian", 285, 5.5, 25, 17, 100, { fiber: 0.3, sugar: 19, aliases: ["تياراميسو كلاسيك"] }],
  ["تشيز كيك نيويورك", "New York Cheesecake", "Cheesecake New York", "desserts", "tunisian", 340, 6, 28, 24, 100, { fiber: 0.3, sugar: 20, aliases: ["تشيز كيك نيويورك"] }],
  ["براونيز باللوز", "Almond Brownie", "Brownie aux Amandes", "baked", "tunisian", 460, 7, 50, 27, 60, { fiber: 3, sugar: 32, aliases: ["براوني لوز"] }],
  ["كريم شانتيلي", "Chantilly Cream", "Crème Chantilly", "desserts", "tunisian", 285, 2.5, 20, 23, 30, { fiber: 0, sugar: 20, aliases: ["كريم شانتيلي"] }],
  ["سوفيه فانيلا", "Vanilla Soufflé", "Soufflé à la Vanille", "desserts", "tunisian", 225, 7, 22, 12, 100, { fiber: 0, sugar: 16, aliases: ["سوفليه فانيلا"] }],
  ["فوندان شوكولاتة", "Chocolate Fondant", "Fondant au Chocolat", "desserts", "tunisian", 350, 6, 38, 19, 80, { fiber: 1.5, sugar: 28, aliases: ["فوندان", "Fondant chocolat"] }],
  ["جلاسيه شوكولاتة", "Chocolate Glaze", "Glaçage Chocolat", "desserts", "tunisian", 380, 4, 48, 20, 30, { fiber: 1, sugar: 42, aliases: ["جلاسيه", "Glaçage"] }],
  ["تارت التين", "Fig Tart", "Tarte aux Figues", "pastries", "tunisian", 260, 3.5, 34, 12, 80, { fiber: 2, sugar: 20, aliases: ["تارت تين"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL SNACKS — More Savory (~8 items)
  // ═══════════════════════════════════════════════════════
  ["بسكويت زيتون", "Olive Biscuits", "Biscuits aux Olives", "snacks", "tunisian", 420, 8, 55, 18, 25, { fiber: 2.5, sugar: 1.5, sodium: 550, aliases: ["بسكويت بالزيتون"] }],
  ["بسكويت طون", "Tuna Crackers", "Biscuits au Thon", "snacks", "tunisian", 430, 12, 50, 18, 25, { fiber: 2, sugar: 2, sodium: 680, aliases: ["بسكويت بالتونة"] }],
  ["ذرة مقرمشة", "Corn Snacks", "Snacks de Maïs", "snacks", "tunisian", 480, 5, 62, 22, 30, { fiber: 2, sugar: 1, sodium: 650, aliases: ["ذرة مقرمشة", "Corn puffs"] }],
  ["خبز محمص بالثوم", "Garlic Toast", "Pain à l'Ail Grillé", "snacks", "tunisian", 395, 10, 60, 12, 30, { fiber: 2.5, sugar: 2, sodium: 550, aliases: ["خبز ثوم محمص"] }],
  ["بسكويت جبنة تونسي", "Tunisian Cheese Biscuit", "Biscuit au Fromage Tunisien", "snacks", "tunisian", 445, 10, 58, 20, 25, { fiber: 2, sugar: 3.5, sodium: 720, aliases: ["بسكويت جبنة"] }],
  ["مكسرات مشوية مملحة", "Roasted Salted Nuts", "Fruits Secs Grillés Salés", "snacks", "tunisian", 575, 18, 22, 50, 40, { fiber: 6, sugar: 5, sodium: 400, aliases: ["مكسرات محمصة"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL PASTRIES & DONUTS (~5 items)
  // ═══════════════════════════════════════════════════════
  ["بريوش", "Brioche", "Brioche", "pastries", "tunisian", 340, 9, 42, 16, 60, { fiber: 1.5, sugar: 10, aliases: ["بريوش فرنسي", "Brioche tressée"] }],
  ["بريوش تونسي", "Tunisian Brioche", "Brioche Tunisienne", "pastries", "tunisian", 350, 8.5, 44, 16, 60, { fiber: 1.5, sugar: 12, aliases: ["بريوش بالفستق", "Brioche pistache"] }],
  ["دونات بالمكسرات", "Nut Donut", "Donut aux Noix", "baked", "tunisian", 435, 6, 48, 24, 60, { fiber: 1.2, sugar: 24, aliases: ["دونات مكسرات"] }],
  ["كرواسون باللوز والسكر", "Almond Sugar Croissant", "Croissant Amandes-Sucre", "pastries", "tunisian", 440, 9, 42, 27, 70, { fiber: 3, sugar: 22, aliases: ["كرواسون لوز"] }],
  ["باغيت محشو بالشوكولاتة", "Chocolate Filled Baguette", "Baguette Fourrée Chocolat", "pastries", "tunisian", 365, 7, 48, 16, 80, { fiber: 1.5, sugar: 15, aliases: ["باغيت شوكولاتة"] }],

  // ═══════════════════════════════════════════════════════
  // ADDITIONAL CONFECTIONERY — Gummy & Regional (~5 items)
  // ═══════════════════════════════════════════════════════
  ["حلوى القطن", "Cotton Candy", "Barbe à Papa", "confectionery", "tunisian", 385, 0, 97, 0, 15, { fiber: 0, sugar: 95, aliases: ["حلوى القطن", "Barbe à papa"] }],
  ["حلوى الكراميل الطرية", "Soft Caramel", "Caramel Mou", "confectionery", "tunisian", 370, 3, 65, 14, 20, { fiber: 0, sugar: 50, aliases: ["كراميل طرية"] }],
  ["حلوى بالسمسم تونسية", "Tunisian Sesame Candy", "Bonbon au Sésame Tunisien", "confectionery", "tunisian", 435, 12, 40, 26, 20, { fiber: 5, sugar: 28, aliases: ["سكرينة", "Sekrine"] }],
  ["حلوى بالفول السوداني", "Peanut Candy", "Bonbon aux Cacahuètes", "confectionery", "tunisian", 465, 16, 42, 26, 20, { fiber: 3, sugar: 28, aliases: ["حلوى فول سوداني"] }],
  ["كريمة الكراميل", "Dulce de Leche", "Dulce de Leche", "confectionery", "tunisian", 310, 5, 55, 8, 30, { fiber: 0, sugar: 52, aliases: ["دولسي دي ليتشي"] }],
];
