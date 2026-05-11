import { FoodTuple } from "./helpers";

// DAIRY, EGGS, GRAINS, CEREALS & LEGUMES (~330 items)
export const dairyGrains: FoodTuple[] = [
  // ==========================================
  // DAIRY - MILK (~15 items)
  // ==========================================
  ["حليب كامل الدسم", "Whole Milk", "Lait Entier", "dairy", "tunisian", 61, 3.2, 4.8, 3.3, 250, { fiber: 0, sugar: 5.1, sodium: 43, aliases: ["لبن كامل", "حليب طازج", "حليب كامل"] }],
  ["حليب نصف الدسم", "Semi-Skimmed Milk", "Lait Demi-Écrémé", "dairy", "tunisian", 46, 3.3, 4.8, 1.6, 250, { fiber: 0, sugar: 5.1, sodium: 45, aliases: ["لبن نصف دسم", "حليب قليل الدسم", "حليب 2%"] }],
  ["حليب خالي الدسم", "Skimmed Milk", "Lait Écrémé", "dairy", "tunisian", 34, 3.4, 5, 0.1, 250, { fiber: 0, sugar: 5.1, sodium: 44, aliases: ["لبن منزوع الدسم", "حليب منزوع الدسم", "حليب صفر"] }],
  ["لبن رايب", "Buttermilk", "Lait Ribot", "dairy", "tunisian", 40, 3.3, 4.8, 1, 250, { fiber: 0, sugar: 4.8, sodium: 105, aliases: ["لبن مخمر", "حليب رايب", "بترميلك"] }],
  ["حليب مكثف محلى", "Sweetened Condensed Milk", "Lait Concentré Sucré", "dairy", "tunisian", 321, 7.9, 54.4, 8.7, 30, { fiber: 0, sugar: 54.4, sodium: 127, aliases: ["قشطة", "حليب نستله", "حليب مكثف محلى"] }],
  ["حليب مكثف بدون سكر", "Unsweetened Condensed Milk", "Lait Concentré Non Sucré", "dairy", "tunisian", 134, 6.8, 10.6, 8.6, 30, { fiber: 0, sugar: 10.6, sodium: 140, aliases: ["حليب مكثف", "قشطة بدون سكر", "حليب مركز"] }],
  ["حليب مبخر", "Evaporated Milk", "Lait Évaporé", "dairy", "tunisian", 134, 6.8, 10.6, 8.6, 30, { fiber: 0, sugar: 10.6, sodium: 140, aliases: ["حليب مبخر كامل", "حليب مركز", "حليب موم"] }],
  ["حليب الماعز", "Goat Milk", "Lait de Chèvre", "dairy", "tunisian", 69, 3.6, 4.4, 4.1, 250, { fiber: 0, sugar: 4.4, sodium: 50, aliases: ["لبن ماعز", "حليب عنزة", "حليب ماعز طازج"] }],
  ["حليب الإبل", "Camel Milk", "Lait de Chamelle", "dairy", "tunisian", 46, 3.1, 4.6, 1.8, 250, { fiber: 0, sugar: 4.6, sodium: 55, aliases: ["لبن إبل", "حليب بعير", "حليب ناقة"] }],
  ["لبن", "Lben", "Lben", "dairy", "tunisian", 30, 3.1, 3.5, 1.2, 250, { fiber: 0, sugar: 3.5, sodium: 35, aliases: ["لبن مخمّر", "حليب مخمر", "لبن"] }],
  ["حليب اللوز", "Almond Milk", "Lait d'Amande", "dairy", "tunisian", 15, 0.6, 1.2, 0.5, 250, { fiber: 0.3, sugar: 0.6, sodium: 85, aliases: ["حليب لوز", "لبن اللوز", "حليب أمندو"] }],
  ["حليب الصويا", "Soy Milk", "Lait de Soja", "dairy", "tunisian", 33, 2.8, 1.2, 1.8, 250, { fiber: 0.6, sugar: 0.5, sodium: 51, aliases: ["حليب فول الصويا", "لبن الصويا", "حليب فول"] }],
  ["حليب جوز الهند", "Coconut Milk", "Lait de Coco", "dairy", "tunisian", 230, 2.3, 5.5, 23.8, 100, { fiber: 2.2, sugar: 3.3, sodium: 15, aliases: ["حليب نارجيل", "لبن جوز الهند", "حليب كوكو"] }],
  ["حليب الشوفان", "Oat Milk", "Lait d'Avoine", "dairy", "tunisian", 48, 1, 7.5, 1.5, 250, { fiber: 0.8, sugar: 4, sodium: 56, aliases: ["حليب شوفان", "لبن الشوفان", "حليب أوت"] }],
  ["حليب الأرز", "Rice Milk", "Lait de Riz", "dairy", "tunisian", 47, 0.3, 9.5, 0.9, 250, { fiber: 0.3, sugar: 5.3, sodium: 60, aliases: ["حليب رز", "لبن الأرز", "حليب رايز"] }],

  // ==========================================
  // DAIRY - YOGURT (~18 items)
  // ==========================================
  ["زبادي طبيعي", "Natural Yogurt", "Yaourt Nature", "dairy", "tunisian", 61, 3.5, 4.7, 3.3, 125, { fiber: 0, sugar: 4.7, sodium: 46, aliases: ["لبن زبادي", "زبادي عادي", "ياور طبيعي"] }],
  ["زبادي يوناني", "Greek Yogurt", "Yaourt Grec", "dairy", "tunisian", 59, 10, 3.6, 0.4, 150, { fiber: 0, sugar: 3.6, sodium: 36, aliases: ["زبادي يوناني كامل", "ياور يوناني", "زبادي إغريقي"] }],
  ["زبادي سكير", "Skyr", "Skyr", "dairy", "tunisian", 65, 11, 4, 0.2, 150, { fiber: 0, sugar: 4, sodium: 45, aliases: ["سكير", "زبادي آيسلندي", "ياور آيسلندي"] }],
  ["زبادي بالفراولة", "Strawberry Yogurt", "Yaourt aux Fraises", "dairy", "tunisian", 90, 3.5, 15, 2, 125, { fiber: 0.2, sugar: 14.5, sodium: 50, aliases: ["زبادي فراولة", "ياور بالفراولة", "زبادي فريز"] }],
  ["زبادي بالخوخ", "Peach Yogurt", "Yaourt aux Pêches", "dairy", "tunisian", 88, 3.4, 14.5, 2, 125, { fiber: 0.2, sugar: 14, sodium: 48, aliases: ["زبادي خوخ", "ياور بالخوخ", "زبادي بيش"] }],
  ["زبادي بالمشمش", "Apricot Yogurt", "Yaourt aux Abricots", "dairy", "tunisian", 87, 3.4, 14.2, 2, 125, { fiber: 0.3, sugar: 13.8, sodium: 48, aliases: ["زبادي مشمش", "ياور بالمشمش", "زبادي أبريكوت"] }],
  ["زبادي بالفانيليا", "Vanilla Yogurt", "Yaourt à la Vanille", "dairy", "tunisian", 85, 3.5, 13.5, 2.1, 125, { fiber: 0, sugar: 13, sodium: 50, aliases: ["زبادي فانيلا", "ياور بالفانيليا", "زبادي فاني"] }],
  ["زبادي بالتوت الأزرق", "Blueberry Yogurt", "Yaourt aux Myrtilles", "dairy", "tunisian", 89, 3.4, 14.8, 2, 125, { fiber: 0.2, sugar: 14.2, sodium: 49, aliases: ["زبادي بلوبيري", "ياور بالتوت", "زبادي ميرتيل"] }],
  ["زبادي بالموز", "Banana Yogurt", "Yaourt à la Banane", "dairy", "tunisian", 92, 3.5, 15.5, 2, 125, { fiber: 0.3, sugar: 15, sodium: 50, aliases: ["زبادي موز", "ياور بالموز", "زبادي باني"] }],
  ["زبادي قليل الدسم", "Low-Fat Yogurt", "Yaourt Allégé", "dairy", "tunisian", 40, 4.2, 5.8, 0.5, 125, { fiber: 0, sugar: 5.5, sodium: 52, aliases: ["زبادي خفيف", "زبادي دايت", "ياور قليل الدسم"] }],
  ["زبادي بروبيوتيك", "Probiotic Yogurt", "Yaourt Probiotique", "dairy", "tunisian", 63, 3.5, 5, 3.2, 125, { fiber: 0, sugar: 4.8, sodium: 45, aliases: ["زبادي ناشط", "زبادي بكتيريا نافعة", "ياور بروبيوتيك"] }],
  ["لبن مشروب", "Drinking Yogurt", "Yaourt à Boire", "dairy", "tunisian", 55, 2.8, 8.5, 1.5, 200, { fiber: 0, sugar: 7.8, sodium: 38, aliases: ["زبادي مشروب", "ياور شراب", "لبن مشروب"] }],
  ["لبنة", "Labneh", "Labneh", "dairy", "tunisian", 120, 5, 4, 9, 60, { fiber: 0, sugar: 2.5, sodium: 200, aliases: ["لبنة يونانية", "لبن كريمي", "لابنة"] }],
  ["رويب", "Rayeb", "Rayeb", "dairy", "tunisian", 35, 3, 3.2, 1.5, 250, { fiber: 0, sugar: 3, sodium: 40, aliases: ["لبن رايب طبيعي", "رايب", "رياب"] }],
  ["زبادي كريمة", "Cream Yogurt", "Yaourt Crémeux", "dairy", "tunisian", 80, 3.2, 6, 5.5, 125, { fiber: 0, sugar: 5.5, sodium: 42, aliases: ["زبادي بالكريمة", "ياور كريمي", "زبادي دوبل كريم"] }],
  ["زبادي بالعسل", "Honey Yogurt", "Yaourt au Miel", "dairy", "tunisian", 95, 3.5, 14, 3, 125, { fiber: 0, sugar: 13, sodium: 46, aliases: ["زبادي عسل", "ياور بالعسل", "زبادي مييل"] }],
  ["زبادي بالشوكولاتة", "Chocolate Yogurt", "Yaourt au Chocolat", "dairy", "tunisian", 105, 3.2, 16, 3.2, 125, { fiber: 0.3, sugar: 14.5, sodium: 55, aliases: ["زبادي شوكولا", "ياور شوكولا", "زبادي شوكلات"] }],
  ["زبادي جوز الهند", "Coconut Yogurt", "Yaourt de Coco", "dairy", "tunisian", 100, 2.5, 10, 6, 125, { fiber: 0.5, sugar: 8, sodium: 25, aliases: ["زبادي نارجيل", "ياور جوز الهند", "زبادي كوكو"] }],

  // ==========================================
  // DAIRY - CHEESE (~52 items)
  // ==========================================
  ["جبن شيدر", "Cheddar Cheese", "Fromage Cheddar", "dairy", "tunisian", 403, 24.9, 1.3, 33.1, 30, { fiber: 0, sugar: 0.5, sodium: 621, aliases: ["شيدر", "جبنة شيدر", "تشييدار"] }],
  ["جبن موزاريلا", "Mozzarella Cheese", "Fromage Mozzarella", "dairy", "tunisian", 280, 22.2, 2.2, 17.1, 60, { fiber: 0, sugar: 1, sodium: 627, aliases: ["موزاريلا", "جبنة موتزاريلا", "موتزاريلا"] }],
  ["جبن بارميزان", "Parmesan Cheese", "Fromage Parmesan", "dairy", "tunisian", 431, 38.5, 3.2, 29.7, 15, { fiber: 0, sugar: 0.8, sodium: 1529, aliases: ["بارميزان", "جبنة بارميجيانو", "بارميجانو"] }],
  ["جبن جودا", "Gouda Cheese", "Fromage Gouda", "dairy", "tunisian", 356, 24.9, 2.2, 27.4, 30, { fiber: 0, sugar: 2.2, sodium: 819, aliases: ["جودا", "جبنة جودا", "غودا"] }],
  ["جبن بري", "Brie Cheese", "Fromage Brie", "dairy", "tunisian", 334, 20.8, 0.5, 27.7, 30, { fiber: 0, sugar: 0.5, sodium: 629, aliases: ["بري", "جبنة بري", "برييه"] }],
  ["جبن كاممبر", "Camembert Cheese", "Fromage Camembert", "dairy", "tunisian", 292, 19.8, 0.5, 23.7, 30, { fiber: 0, sugar: 0.5, sodium: 842, aliases: ["كاممبر", "جبنة كاممبر", "كامامبير"] }],
  ["جبن فيتا", "Feta Cheese", "Fromage Feta", "dairy", "tunisian", 264, 14.2, 4.1, 21.3, 30, { fiber: 0, sugar: 4.1, sodium: 1116, aliases: ["فيتا", "جبنة أبيضاء يونانية", "فيتاه"] }],
  ["جبن الماعز", "Goat Cheese", "Fromage de Chèvre", "dairy", "tunisian", 264, 18.5, 0.9, 21.4, 30, { fiber: 0, sugar: 0.9, sodium: 515, aliases: ["جبن عناصر", "شوفان", "جبنة الماعز"] }],
  ["جبن أزرق", "Blue Cheese", "Fromage Bleu", "dairy", "tunisian", 353, 21.4, 1, 28.7, 30, { fiber: 0, sugar: 0.5, sodium: 1395, aliases: ["جبن روكفور", "جبن أزرق فرنسي", "بلو تشيز"] }],
  ["جبن سويسري", "Swiss Cheese", "Fromage Suisse", "dairy", "tunisian", 380, 24.9, 1.5, 29.8, 30, { fiber: 0, sugar: 1.5, sodium: 192, aliases: ["إمنتال", "جبنة إمنتال", "سويس تشيز"] }],
  ["جبن بروفولون", "Provolone Cheese", "Fromage Provolone", "dairy", "tunisian", 351, 25.6, 2.5, 26.6, 30, { fiber: 0, sugar: 1, sodium: 878, aliases: ["بروفولون", "جبنة بروفولون", "بروفولوني"] }],
  ["جبن ماسكربون", "Mascarpone", "Mascarpone", "dairy", "tunisian", 429, 3.2, 4.5, 43.9, 30, { fiber: 0, sugar: 4.5, sodium: 54, aliases: ["ماسكربون", "جبنة كريمية إيطالية", "ماسكاربوني"] }],
  ["جبن ريكوتا", "Ricotta Cheese", "Fromage Ricotta", "dairy", "tunisian", 174, 11.3, 3, 13, 60, { fiber: 0, sugar: 0.3, sodium: 84, aliases: ["ريكوتا", "جبنة ريكوتا", "ريكوتا"] }],
  ["جبن الكوتاج", "Cottage Cheese", "Fromage Cottage", "dairy", "tunisian", 98, 11.1, 3.4, 4.3, 100, { fiber: 0, sugar: 2.7, sodium: 364, aliases: ["كوتاج", "جبنة الكوتاج", "جبنة قريش"] }],
  ["جبن الكريمة", "Cream Cheese", "Fromage à la Crème", "dairy", "tunisian", 342, 5.9, 4.1, 34.2, 30, { fiber: 0, sugar: 3.5, sodium: 321, aliases: ["كريمة جبن", "فيلادلفيا", "جبنة كريمية"] }],
  ["جبن الرومي", "Roumy Cheese", "Fromage Roumy", "dairy", "tunisian", 370, 22, 0.5, 31, 30, { fiber: 0, sugar: 0.5, sodium: 680, aliases: ["رومي", "جبنة رومي", "جبن ترابلسي"] }],
  ["جبن إيدام", "Edam Cheese", "Fromage Edam", "dairy", "tunisian", 357, 24.9, 1.4, 27.8, 30, { fiber: 0, sugar: 1.4, sodium: 965, aliases: ["إيدام", "جبنة إيدام", "إيدامر"] }],
  ["جبن غرويير", "Gruyère Cheese", "Fromage Gruyère", "dairy", "tunisian", 413, 29.8, 0.4, 32.3, 30, { fiber: 0, sugar: 0.4, sodium: 336, aliases: ["غرويير", "جبنة غرويير", "غرويار"] }],
  ["جبن هافارتي", "Havarti Cheese", "Fromage Havarti", "dairy", "tunisian", 362, 22.5, 1.4, 29.3, 30, { fiber: 0, sugar: 1.4, sodium: 540, aliases: ["هافارتي", "جبنة هافارتي", "هافارتي"] }],
  ["جبن مونتيري جاك", "Monterey Jack Cheese", "Fromage Monterey Jack", "dairy", "tunisian", 373, 24.5, 0.9, 30.5, 30, { fiber: 0, sugar: 0.5, sodium: 660, aliases: ["مونتيري جاك", "جبنة مونتيري", "مونتيري"] }],
  ["جبن كولبي", "Colby Cheese", "Fromage Colby", "dairy", "tunisian", 394, 23.8, 2.6, 32.1, 30, { fiber: 0, sugar: 0.8, sodium: 587, aliases: ["كولبي", "جبنة كولبي", "كولبي"] }],
  ["جبن أسياجو", "Asiago Cheese", "Fromage Asiago", "dairy", "tunisian", 381, 28.8, 0.5, 29.5, 30, { fiber: 0, sugar: 0.5, sodium: 800, aliases: ["أسياجو", "جبنة أسياجو", "اسياغو"] }],
  ["جبن مانشيجو", "Manchego Cheese", "Fromage Manchego", "dairy", "tunisian", 392, 22.2, 0.5, 33.5, 30, { fiber: 0, sugar: 0.3, sodium: 650, aliases: ["مانشيجو", "جبنة مانشيجو", "مانشيقو"] }],
  ["جبن حلبون", "Halloumi Cheese", "Fromage Halloumi", "dairy", "tunisian", 321, 21.4, 2.4, 25.1, 60, { fiber: 0, sugar: 1.5, sodium: 860, aliases: ["حلبون", "جبنة حلبون", "هالومي"] }],
  ["جبن بوكاكونسيني", "Bocconcini", "Bocconcini", "dairy", "tunisian", 283, 17.5, 1, 22.2, 30, { fiber: 0, sugar: 1, sodium: 420, aliases: ["بوكاكونسيني", "جبن كرات صغيرة", "بوكاكونتشي"] }],
  ["جبن على عود", "String Cheese", "Fromage en Bâtonnet", "dairy", "tunisian", 333, 25, 1.3, 25.3, 21, { fiber: 0, sugar: 0.3, sodium: 620, aliases: ["جبن سترينغ", "جبن أعواد", "جبن عود"] }],
  ["جبن بيبيل", "Babybel Cheese", "Fromage Babybel", "dairy", "tunisian", 283, 20, 1.5, 21.5, 20, { fiber: 0, sugar: 0.5, sodium: 500, aliases: ["بابيبل", "ميني جبن", "بيبي بيل"] }],
  ["جبن البقرة الضاحكة", "Laughing Cow Cheese", "La Vache Qui Rit", "dairy", "tunisian", 290, 18, 3.5, 22, 20, { fiber: 0, sugar: 2.5, sodium: 600, aliases: ["البقرة الضاحكة", "جبن فيلاشريت", "لا روش كي ري"] }],
  ["جبن كيري", "Kiri Cheese", "Fromage Kiri", "dairy", "tunisian", 275, 7, 5, 24, 20, { fiber: 0, sugar: 3.5, sodium: 380, aliases: ["كيري", "جبن كيري", "كيري لايت"] }],
  ["جبن بليلة", "Beleila Cheese", "Fromage Beleila", "dairy", "tunisian", 300, 18, 2, 25, 30, { fiber: 0, sugar: 1, sodium: 550, aliases: ["بليلة", "جبن بليلة تونسي", "بليلة"] }],
  ["جبن منتشر", "Spread Cheese", "Fromage à Tartiner", "dairy", "tunisian", 320, 8, 5, 28, 30, { fiber: 0, sugar: 3.5, sodium: 420, aliases: ["جبن كريمي منتشر", "جبن للفطور", "جبن طري"] }],
  ["جبن منقوع بالزيت", "Cheese in Oil", "Fromage à l'Huile", "dairy", "tunisian", 380, 20, 1, 33, 30, { fiber: 0, sugar: 0.5, sodium: 500, aliases: ["جبن بالزيت", "جبن محفوظ", "جبن مخلل بالزيت"] }],
  ["جبن طازج", "Fresh Cheese", "Fromage Frais", "dairy", "tunisian", 200, 14, 3, 14, 60, { fiber: 0, sugar: 2.5, sodium: 300, aliases: ["جبن أبيض طازج", "جبن طراوة", "جبن فرا"] }],
  ["جبن محلي", "Processed Cheese", "Fromage Fondu", "dairy", "tunisian", 310, 18, 6, 23, 20, { fiber: 0, sugar: 4, sodium: 900, aliases: ["جبن مطبوخ", "جبن ساندويش", "جبن ذائب"] }],
  ["جبن قريش", "Qareesh Cheese", "Fromage Qareesh", "dairy", "tunisian", 130, 15, 3.5, 6, 60, { fiber: 0, sugar: 2, sodium: 350, aliases: ["قريش", "جبن رائب", "جبن قريش"] }],
  ["جبن قشقوان", "Ghardimaou Cheese", "Fromage Ghardimaou", "dairy", "tunisian", 350, 22, 1, 28, 30, { fiber: 0, sugar: 0.5, sodium: 600, aliases: ["جبن غردماو", "جبن تونسي أحمر", "قشقوان"] }],
  ["جبن منستر", "Munster Cheese", "Fromage Munster", "dairy", "tunisian", 369, 22.2, 0.3, 30.1, 30, { fiber: 0, sugar: 0.3, sodium: 690, aliases: ["مونستر", "جبن مونستر", "منستر"] }],
  ["جبن روبول", "Reblochon Cheese", "Fromage Reblochon", "dairy", "tunisian", 324, 20.1, 0.5, 26.5, 30, { fiber: 0, sugar: 0.3, sodium: 450, aliases: ["ريبوشون", "جبن فرنسي", "ريبوشون"] }],
  ["جبن كانكالوت", "Cantal Cheese", "Fromage Cantal", "dairy", "tunisian", 364, 24.6, 0.5, 29.5, 30, { fiber: 0, sugar: 0.5, sodium: 560, aliases: ["كانتال", "جبن كانتال", "كانتال"] }],
  ["جبن ريبلوشون", "Reblochon Fermier", "Fromage Reblochon Fermier", "dairy", "tunisian", 328, 20, 0.5, 26.8, 30, { fiber: 0, sugar: 0.3, sodium: 460, aliases: ["ريبوشون فريمي", "ريبوشون فلاح", "ريبولون"] }],
  ["جبن كومتيه", "Comté Cheese", "Fromage Comté", "dairy", "tunisian", 400, 28, 0.4, 31.5, 30, { fiber: 0, sugar: 0.4, sodium: 380, aliases: ["كومتيه", "جبن كومتيه", "كونتي"] }],
  ["جبن بيكورينو", "Pecorino Cheese", "Fromage Pecorino", "dairy", "tunisian", 392, 29.4, 1, 32.1, 15, { fiber: 0, sugar: 0.8, sodium: 1200, aliases: ["بيكورينو", "جبن أغنام", "بيكورينو"] }],
  ["جبن كوازو", "Kashkaval Cheese", "Fromage Kashkaval", "dairy", "tunisian", 350, 24, 1, 28, 30, { fiber: 0, sugar: 0.5, sodium: 700, aliases: ["كشكافال", "جبن كشكافال", "كاشكافال"] }],
  ["جبن كاسيو كافالو", "Caciocavallo Cheese", "Fromage Caciocavallo", "dairy", "tunisian", 360, 24, 1, 29, 30, { fiber: 0, sugar: 0.5, sodium: 650, aliases: ["كاتشوكافالو", "جبن كاشيو", "كاتشيوتشافالو"] }],
  ["جبن نوفا", "Neva Cheese", "Fromage Neva", "dairy", "tunisian", 345, 22, 1.5, 27, 30, { fiber: 0, sugar: 0.5, sodium: 620, aliases: ["نيفا", "جبن نوفا تونسي", "نيڤا"] }],
  ["جبن سفنار", "Sfenar Cheese", "Fromage Sfenar", "dairy", "tunisian", 320, 20, 2, 25, 30, { fiber: 0, sugar: 1, sodium: 550, aliases: ["سفنار", "جبن سفنار تونسي", "سفنار"] }],
  ["جبن بالأعشاب", "Herb Cheese", "Fromage aux Herbes", "dairy", "tunisian", 310, 17, 2, 25, 30, { fiber: 0.2, sugar: 1, sodium: 520, aliases: ["جبن نعناع", "جبن بالتوابل", "جبن الأعشاب"] }],
  ["جبن بالزيتون", "Olive Cheese", "Fromage aux Olives", "dairy", "tunisian", 330, 18, 2, 27, 30, { fiber: 0.5, sugar: 1, sodium: 700, aliases: ["جبن زيتون", "جبن بالزيتون", "جبن زيتوني"] }],
  ["جبن موزاريلا طازجة", "Fresh Mozzarella", "Mozzarella Fraîche", "dairy", "tunisian", 250, 17, 2, 18, 60, { fiber: 0, sugar: 1, sodium: 400, aliases: ["موزاريلا طازجة", "جبن كرات", "موتزاريلا طازجة"] }],
  ["جبن دنلوب", "Danlop Cheese", "Fromage Danablu", "dairy", "tunisian", 353, 21.4, 1, 28.7, 30, { fiber: 0, sugar: 0.5, sodium: 1300, aliases: ["دانبلو", "جبن دنماركي أزرق", "دانابلو"] }],
  ["جبن ريكفورت", "Roquefort Cheese", "Fromage Roquefort", "dairy", "tunisian", 369, 21.5, 0.5, 30.6, 30, { fiber: 0, sugar: 0.3, sodium: 1410, aliases: ["روكفور", "جبن أزرق فرنسي فاخر", "روكفور"] }],

  // ==========================================
  // DAIRY - BUTTER (~6 items)
  // ==========================================
  ["زبدة مالحة", "Salted Butter", "Beurre Salé", "dairy", "tunisian", 717, 0.9, 0.1, 81.1, 14, { fiber: 0, sugar: 0.1, sodium: 643, aliases: ["زبدة", "بutter مالح", "زبدة الطاولة"] }],
  ["زبدة بدون ملح", "Unsalted Butter", "Beurre Doux", "dairy", "tunisian", 717, 0.9, 0.1, 81.1, 14, { fiber: 0, sugar: 0.1, sodium: 11, aliases: ["زبدة حلوة", "بutter عادي", "زبدة نقيّة"] }],
  ["سمن بلدي", "Ghee", "Ghee", "dairy", "tunisian", 900, 0, 0, 100, 14, { fiber: 0, sugar: 0, sodium: 0, aliases: ["سمن", "زبدة مصفاة", "clarified butter"] }],
  ["زبدة الفول السوداني", "Peanut Butter", "Beurre de Cacahuète", "condiments", "tunisian", 588, 25.1, 20, 50.4, 32, { fiber: 6, sugar: 9, sodium: 459, aliases: ["بندق", "زبدة فول سوداني", "بيتنوت بتر"] }],
  ["زبدة اللوز", "Almond Butter", "Beurre d'Amande", "condiments", "tunisian", 614, 21.2, 18.6, 53.4, 32, { fiber: 10.3, sugar: 4.6, sodium: 18, aliases: ["زبدة لوز", "بيتنوت ألموند", "زبدة أمند"] }],
  ["زبدة الكاكاو", "Cocoa Butter", "Beurre de Cacao", "condiments", "tunisian", 884, 0, 0, 100, 5, { fiber: 0, sugar: 0, sodium: 12, aliases: ["زبدة كاكاو", "كاكاو بتر", "زبدة شوكولا"] }],

  // ==========================================
  // DAIRY - CREAM (~6 items)
  // ==========================================
  ["قشطة حلوة", "Heavy Cream", "Crème Liquide Entière", "dairy", "tunisian", 340, 2.1, 2.8, 36, 15, { fiber: 0, sugar: 2.8, sodium: 41, aliases: ["قشطة طازجة", "كريمة ثقيلة", "قشطة كاملة"] }],
  ["قشطة خفيفة للخفق", "Whipping Cream", "Crème à Fouetter", "dairy", "tunisian", 300, 2.2, 3, 30, 15, { fiber: 0, sugar: 3, sodium: 40, aliases: ["قشطة للخفق", "كريمة مخفوقة", "قشطة خفيفة"] }],
  ["قشطة حامضة", "Sour Cream", "Crème Fraîche Aigre", "dairy", "tunisian", 195, 2.3, 4.6, 19.5, 30, { fiber: 0, sugar: 3.4, sodium: 86, aliases: ["سور كريم", "كريمة حامضة", "كريمة سور"] }],
  ["كريم فرايش", "Crème Fraîche", "Crème Fraîche", "dairy", "tunisian", 340, 2.5, 3, 36, 15, { fiber: 0, sugar: 2.8, sodium: 50, aliases: ["كريم فرش", "قشطة فرايش", "كريم فراتشي"] }],
  ["قشطة جاهزة", "Canned Cream", "Crème en Conserve", "dairy", "tunisian", 200, 2.5, 10, 15, 30, { fiber: 0, sugar: 8, sodium: 50, aliases: ["قشطة معلبة", "قشطة محلاة", "كريمة محلاة"] }],
  ["كريمة القهوة", "Coffee Creamer", "Crème pour Café", "dairy", "tunisian", 135, 1, 15, 8, 15, { fiber: 0, sugar: 12, sodium: 60, aliases: ["قشطة قهوة", "كريمر", "نستله كريمر"] }],

  // ==========================================
  // DAIRY - TUNISIAN BRANDS (~8 items)
  // ==========================================
  ["حليب دليس كامل", "Délice Whole Milk", "Lait Délice Entier", "dairy", "tunisian", 61, 3.2, 4.8, 3.3, 250, { fiber: 0, sugar: 5.1, sodium: 43, aliases: ["دليس", "حليب دليس", "ديليس"] }],
  ["زبادي دليس", "Délice Yogurt", "Yaourt Délice", "dairy", "tunisian", 70, 3.5, 10, 2.5, 125, { fiber: 0, sugar: 9, sodium: 50, aliases: ["دليس زبادي", "ياور دليس", "ديليس"] }],
  ["جبن دليس المثلثات", "Délice Triangle Cheese", "Fromage Délice Triangle", "dairy", "tunisian", 290, 18, 4, 23, 20, { fiber: 0, sugar: 3, sodium: 580, aliases: ["دليس مثلثات", "جبن دليس", "ديليس تريانغل"] }],
  ["حليب ستال", "STIAL Milk", "Lait STIAL", "dairy", "tunisian", 46, 3.3, 4.8, 1.6, 250, { fiber: 0, sugar: 5.1, sodium: 45, aliases: ["ستال", "حليب ستال", "إس تي إيه إل"] }],
  ["حليب فيتالايت", "Vitalait Milk", "Lait Vitalait", "dairy", "tunisian", 48, 3.2, 6, 1.5, 250, { fiber: 0, sugar: 5.5, sodium: 42, aliases: ["فيتالايت", "حليب فيتالايت", "فيتالاي"] }],
  ["لبن فيتالايت", "Vitalait Lben", "Lben Vitalait", "dairy", "tunisian", 32, 3.1, 3.5, 1.3, 250, { fiber: 0, sugar: 3.2, sodium: 35, aliases: ["فيتالايت لبن", "لبن فيتالايت", "ستال لبن"] }],
  ["جبن جبلة", "Jbala Cheese", "Fromage Jbala", "dairy", "tunisian", 350, 20, 1.5, 28, 30, { fiber: 0, sugar: 0.5, sodium: 600, aliases: ["جبلة", "جبن جبلة تونسي", "جبالة"] }],
  ["جبن زغلول", "Zaghloul Cheese", "Fromage Zaghloul", "dairy", "tunisian", 340, 19, 1.5, 27, 30, { fiber: 0, sugar: 0.5, sodium: 580, aliases: ["زغلول", "جبن زغلول تونسي", "زغول"] }],

  // ==========================================
  // EGGS (~15 items)
  // ==========================================
  ["بيضة كاملة نيئة", "Whole Egg (Raw)", "Œuf Entier (Cru)", "eggs", "tunisian", 143, 12.6, 0.7, 9.5, 50, { fiber: 0, sugar: 0.4, sodium: 142, aliases: ["بيضة", "بيض", "بيضة كاملة"] }],
  ["بيضة مسلوقة", "Boiled Egg", "Œuf Dur", "eggs", "tunisian", 155, 12.6, 1.1, 11.3, 50, { fiber: 0, sugar: 1.1, sodium: 124, aliases: ["بيضة مسلوقة", "بيض مسلوق", "بيضة مغلية"] }],
  ["بيض مقلي", "Fried Egg", "Œuf au Plat", "eggs", "tunisian", 196, 13.6, 0.8, 15, 50, { fiber: 0, sugar: 0.4, sodium: 207, aliases: ["بيضة مقلية", "بيض مقلي بالزيت", "أو بلات"] }],
  ["بيض مخفوق", "Scrambled Egg", "Œuf Brouillé", "eggs", "tunisian", 148, 9.6, 1.6, 10.9, 100, { fiber: 0, sugar: 1.6, sodium: 170, aliases: ["بيض مخفوق بالزبدة", "عجة", "بيض مشطوط"] }],
  ["بيض بوتشيد", "Poached Egg", "Œuf Poché", "eggs", "tunisian", 143, 12.5, 0.7, 9.5, 50, { fiber: 0, sugar: 0.4, sodium: 145, aliases: ["بيضة بوشيد", "بيض مسلوق بدون القشرة", "بيض مشوي بالماء"] }],
  ["بياض البيض", "Egg White", "Blanc d'Œuf", "eggs", "tunisian", 52, 11, 0.7, 0.2, 33, { fiber: 0, sugar: 0.4, sodium: 166, aliases: ["أبيض البيض", "بياض", "بياض البيضة"] }],
  ["صفار البيض", "Egg Yolk", "Jaune d'Œuf", "eggs", "tunisian", 322, 16.8, 0.6, 27.5, 17, { fiber: 0, sugar: 0.2, sodium: 48, aliases: ["صفار", "مح البيض", "صفار البيضة"] }],
  ["بيض السمان", "Quail Egg", "Œuf de Caille", "eggs", "tunisian", 158, 13, 0.4, 11, 10, { fiber: 0, sugar: 0.4, sodium: 141, aliases: ["بيضة سمان", "بيض السمان", "بيض طائر السمان"] }],
  ["بيض البط", "Duck Egg", "Œuf de Canard", "eggs", "tunisian", 185, 12.8, 0.8, 13.8, 70, { fiber: 0, sugar: 0.6, sodium: 141, aliases: ["بيضة بط", "بيض البط", "بيض بطة"] }],
  ["أومليت بالخضار", "Veggie Omelette", "Omelette aux Légumes", "eggs", "tunisian", 154, 11, 2.5, 11, 150, { fiber: 1.2, sugar: 1.5, sodium: 280, aliases: ["عجة بالخضار", "أومليت", "عجة"] }],
  ["بيض مدخن", "Smoked Egg", "Œuf Fumé", "eggs", "tunisian", 165, 13, 0.7, 12, 50, { fiber: 0, sugar: 0.4, sodium: 350, aliases: ["بيض مدخن", "بيضة مدخنة", "بيض مدخّن"] }],
  ["بيض مخلل", "Pickled Egg", "Œuf au Vinaigre", "eggs", "tunisian", 143, 12.5, 1, 10, 50, { fiber: 0, sugar: 0.5, sodium: 500, aliases: ["بيض بالخل", "بيضة مخللة", "بيض محفوظ"] }],
  ["بودينغ البيض", "Egg Pudding", "Pudding aux Œufs", "eggs", "tunisian", 110, 6, 12, 5, 100, { fiber: 0, sugar: 10, sodium: 90, aliases: ["كريم كراميل", "بودينغ", "مهلاية"] }],
  ["مايونيز", "Mayonnaise", "Mayonnaise", "condiments", "tunisian", 680, 1, 0.6, 75, 15, { fiber: 0, sugar: 0.6, sodium: 635, aliases: ["مايونيز", "صوص أبيض", "مايو"] }],
  ["سائل البيض", "Liquid Egg", "Œuf Liquide", "eggs", "tunisian", 140, 12, 0.8, 9.5, 100, { fiber: 0, sugar: 0.5, sodium: 140, aliases: ["بيض سائل", "بيض معبأ", "إيغ ليكيد"] }],

  // ==========================================
  // GRAINS & CEREALS - RICE (~12 items)
  // ==========================================
  ["أرز أبيض مطبوخ", "White Rice (Cooked)", "Riz Blanc Cuit", "grains", "tunisian", 130, 2.7, 28.2, 0.3, 158, { fiber: 0.4, sugar: 0, sodium: 1, aliases: ["رز أبيض", "أرز عادي", "أرز مطبوخ"] }],
  ["أرز أبيض نيء", "White Rice (Raw)", "Riz Blanc (Cru)", "grains", "tunisian", 360, 7, 79, 0.6, 185, { fiber: 1.4, sugar: 0.1, sodium: 2, aliases: ["رز نيء", "أرز خام", "أرز أبيض خام"] }],
  ["أرز بني", "Brown Rice", "Riz Complet", "grains", "tunisian", 123, 2.7, 25.6, 1, 158, { fiber: 1.6, sugar: 0.4, sodium: 5, aliases: ["رز بني", "أرز كامل", "أرز أسمر مطبوخ"] }],
  ["أرز بسمتي", "Basmati Rice", "Riz Basmati", "grains", "tunisian", 125, 3.5, 25, 0.3, 158, { fiber: 0.4, sugar: 0, sodium: 2, aliases: ["رز بسمتي", "أرز هندي", "بسمتي"] }],
  ["أرز ياسمين", "Jasmine Rice", "Riz Jasmin", "grains", "tunisian", 130, 2.7, 28.4, 0.3, 158, { fiber: 0.4, sugar: 0, sodium: 2, aliases: ["رز ياسمين", "أرز تايلندي", "ياسمين"] }],
  ["أرز بري", "Wild Rice", "Riz Sauvage", "grains", "tunisian", 101, 4, 21.3, 0.3, 158, { fiber: 1.8, sugar: 0.7, sodium: 3, aliases: ["رز بري", "أرز بري مطبوخ", "وايلد رايس"] }],
  ["أرز أربوريو", "Arborio Rice", "Riz Arborio", "grains", "tunisian", 130, 2.3, 28, 0.2, 158, { fiber: 0.5, sugar: 0.1, sodium: 1, aliases: ["رز ريزوتو", "أرز إيطالي", "أربوريو"] }],
  ["أرز لزج", "Sticky Rice", "Riz Gluant", "grains", "tunisian", 136, 2.5, 29.7, 0.2, 158, { fiber: 0.3, sugar: 0, sodium: 2, aliases: ["رز لزج", "أرز ياباني", "أرز غرونتي"] }],
  ["أرز مبخر", "Parboiled Rice", "Riz Précuit", "grains", "tunisian", 123, 3, 26, 0.3, 158, { fiber: 0.5, sugar: 0, sodium: 3, aliases: ["رز مبخر", "أرز معالج", "باربوايلد رايس"] }],
  ["أرز سوشي", "Sushi Rice", "Riz à Sushi", "grains", "tunisian", 131, 2.6, 28.8, 0.3, 158, { fiber: 0.4, sugar: 0, sodium: 2, aliases: ["رز ياباني للسوشي", "سوشي رايس", "رز سوشي"] }],
  ["أرز أحمر", "Red Rice", "Riz Rouge", "grains", "tunisian", 120, 2.7, 25, 0.8, 158, { fiber: 1.5, sugar: 0.3, sodium: 3, aliases: ["رز أحمر", "أرز أحمر مطبوخ", "ريد رايس"] }],
  ["أرز أسود", "Black Rice", "Riz Noir", "grains", "tunisian", 112, 2.9, 23.5, 0.8, 158, { fiber: 1.7, sugar: 0.4, sodium: 3, aliases: ["رز أسود", "أرز محروق", "أرز إمبراطوري"] }],

  // ==========================================
  // GRAINS & CEREALS - OATS (~6 items)
  // ==========================================
  ["شوفان مدحرج", "Rolled Oats", "Flocons d'Avoine", "grains", "tunisian", 389, 16.9, 66.3, 6.9, 40, { fiber: 10.6, sugar: 1, sodium: 2, aliases: ["شوفان", "أوفان", "شوفان تقليدي"] }],
  ["شوفان سريع", "Instant Oats", "Avoine Instantanée", "grains", "tunisian", 379, 13, 68, 6.4, 40, { fiber: 9.8, sugar: 1.5, sodium: 3, aliases: ["شوفان فوري", "شوفان سريع التحضير", "أوفان فوري"] }],
  ["شوفان مقطع", "Steel Cut Oats", "Avoine Concassée", "grains", "tunisian", 389, 16.9, 66.3, 6.9, 40, { fiber: 10.6, sugar: 1, sodium: 2, aliases: ["شوفان صحي", "شوفان إيرلندي", "ستيل كات أوتس"] }],
  ["نخالة الشوفان", "Oat Bran", "Son d'Avoine", "grains", "tunisian", 246, 17.3, 66.2, 7, 30, { fiber: 15.4, sugar: 1.3, sodium: 3, aliases: ["ردة الشوفان", "نخالة شوفان", "أوت بران"] }],
  ["دقيق الشوفان", "Oat Flour", "Farine d'Avoine", "grains", "tunisian", 389, 16.9, 66.3, 6.9, 30, { fiber: 10.6, sugar: 1, sodium: 2, aliases: ["طحين الشوفان", "دقيق أوفان", "أوت فلاور"] }],
  ["شوفان مطبوخ", "Cooked Oats", "Avoine Cuite", "grains", "tunisian", 71, 2.5, 12, 1.5, 175, { fiber: 1.7, sugar: 0.3, sodium: 5, aliases: ["شوفان مطهو", "بوريدج", "أوتميل"] }],

  // ==========================================
  // GRAINS & CEREALS - WHEAT & FLOUR (~14 items)
  // ==========================================
  ["دقيق القمح الكامل", "Whole Wheat Flour", "Farine de Blé Complet", "grains", "tunisian", 339, 13.2, 72, 2.5, 30, { fiber: 10.7, sugar: 0.4, sodium: 2, aliases: ["طحين أسمر", "دقيق أسمر", "طحين كامل"] }],
  ["دقيق متعدد الاستعمالات", "All-Purpose Flour", "Farine de Blé", "grains", "tunisian", 364, 10.3, 76.3, 1, 30, { fiber: 3.4, sugar: 0.3, sodium: 1, aliases: ["دقيق أبيض", "طحين أبيض", "دقيق عادي"] }],
  ["دقيق الخبز", "Bread Flour", "Farine à Pain", "grains", "tunisian", 361, 13.8, 72.8, 1.1, 30, { fiber: 2.7, sugar: 0.3, sodium: 2, aliases: ["طحين الخبز", "دقيق فورت", "بريد فلاور"] }],
  ["سميد", "Semolina", "Semoule", "grains", "tunisian", 333, 12.7, 72.8, 1.3, 60, { fiber: 3.9, sugar: 0.6, sodium: 1, aliases: ["سميد رقيق", "سميد ناعم", "سميد القمح"] }],
  ["سميد خشن", "Coarse Semolina", "Semoule Grossière", "grains", "tunisian", 333, 12.7, 72.8, 1.3, 60, { fiber: 3.9, sugar: 0.6, sodium: 1, aliases: ["سميد غليظ", "سميد البرغل", "كوسكوسي"] }],
  ["برغل", "Bulgur", "Boulgour", "grains", "tunisian", 83, 3.1, 18.6, 0.2, 100, { fiber: 4.5, sugar: 0.2, sodium: 5, aliases: ["برغل نيء مطبوخ", "بورغول", "بلغور"] }],
  ["برغل نيء", "Bulgur (Dry)", "Boulgour (Sec)", "grains", "tunisian", 342, 12.3, 76, 1.3, 60, { fiber: 18.3, sugar: 0.4, sodium: 12, aliases: ["برغل جاف", "بورغول جاف", "بلغور جاف"] }],
  ["كسكس", "Couscous", "Couscous", "grains", "tunisian", 376, 12.8, 72.8, 1.1, 60, { fiber: 5, sugar: 0.2, sodium: 5, aliases: ["كسكس عادي", "كسكس تونسي", "مطاط"] }],
  ["كسكس القمح الكامل", "Whole Wheat Couscous", "Couscous Complet", "grains", "tunisian", 356, 13.2, 70.5, 1.8, 60, { fiber: 8.4, sugar: 0.3, sodium: 5, aliases: ["كسكس أسمر", "كسكس كامل", "كسكس صحي"] }],
  ["مكرونة القمح الكامل", "Whole Wheat Couscous Grain", "Couscous Grain Complet", "grains", "tunisian", 356, 13, 70, 1.8, 60, { fiber: 8, sugar: 0.3, sodium: 5, aliases: ["مكرونة قمح كامل", "كوسكوس كامل", "حبة كاملة"] }],
  ["فتة", "Fatteh / Cracked Wheat", "Blé Concassé", "grains", "tunisian", 340, 12.5, 73, 1.2, 60, { fiber: 12.5, sugar: 0.4, sodium: 8, aliases: ["فريكة", "برغل ناعم", "فتة القمح"] }],
  ["نخالة القمح", "Wheat Bran", "Son de Blé", "grains", "tunisian", 216, 15.6, 64.5, 4.3, 15, { fiber: 42.8, sugar: 0.6, sodium: 2, aliases: ["ردة القمح", "نخالة", "ويت بران"] }],
  ["دقيق الذرة", "Corn Flour", "Farine de Maïs", "grains", "tunisian", 362, 8.1, 76.9, 3.6, 30, { fiber: 7.3, sugar: 0.6, sodium: 3, aliases: ["طحين ذرة", "دقيق مجروش", "كورن فلاور"] }],
  ["دقيق الأرز", "Rice Flour", "Farine de Riz", "grains", "tunisian", 366, 6, 80, 0.6, 30, { fiber: 2.4, sugar: 0, sodium: 1, aliases: ["طحين الأرز", "دقيق رز", "رايس فلاور"] }],

  // ==========================================
  // GRAINS & CEREALS - PASTA (~16 items)
  // ==========================================
  ["سباغيتي", "Spaghetti", "Spaghetti", "pasta", "tunisian", 157, 5.8, 30.6, 0.9, 140, { fiber: 1.8, sugar: 0.6, sodium: 1, aliases: ["سباغيتي عادي", "معكرونة سباغيتي", "سباغيتي"] }],
  ["سباغيتي القمح الكامل", "Whole Wheat Spaghetti", "Spaghetti Complet", "pasta", "tunisian", 145, 5.6, 27.8, 1.1, 140, { fiber: 4, sugar: 0.8, sodium: 3, aliases: ["سباغيتي أسمر", "سباغيتي صحي", "سباغيتي كامل"] }],
  ["بيني", "Penne", "Penne", "pasta", "tunisian", 157, 5.8, 30.6, 0.9, 140, { fiber: 1.8, sugar: 0.6, sodium: 1, aliases: ["بيني ريغاتي", "معكرونة بيني", "بيني"] }],
  ["فوسيلي", "Fusilli", "Fusilli", "pasta", "tunisian", 157, 5.8, 30.6, 0.9, 140, { fiber: 1.8, sugar: 0.6, sodium: 1, aliases: ["معكرونة حلزونية", "فوسيلي", "فوسيلي"] }],
  ["ماكروني", "Macaroni", "Macaroni", "pasta", "tunisian", 157, 5.8, 30.6, 0.9, 140, { fiber: 1.8, sugar: 0.6, sodium: 1, aliases: ["مكرونة", "معكرونة مكروني", "ماكاروني"] }],
  ["لينجويني", "Linguine", "Linguine", "pasta", "tunisian", 157, 5.8, 30.6, 0.9, 140, { fiber: 1.8, sugar: 0.6, sodium: 1, aliases: ["لينجويني", "معكرونة لينجويني", "لينجويني"] }],
  ["فيتوتشيني", "Fettuccine", "Fettuccine", "pasta", "tunisian", 157, 5.8, 30.6, 0.9, 140, { fiber: 1.8, sugar: 0.6, sodium: 1, aliases: ["فيتوتشيني", "معكرونة فيتوتشيني", "فيتوشيني"] }],
  ["ريجاتوني", "Rigatoni", "Rigatoni", "pasta", "tunisian", 157, 5.8, 30.6, 0.9, 140, { fiber: 1.8, sugar: 0.6, sodium: 1, aliases: ["ريجاتوني", "معكرونة أنابيب", "ريجاتوني"] }],
  ["فارفالي", "Farfalle", "Farfalle", "pasta", "tunisian", 157, 5.8, 30.6, 0.9, 140, { fiber: 1.8, sugar: 0.6, sodium: 1, aliases: ["فارفالي", "معكرونة فراشات", "فارفال"] }],
  ["أورزو", "Orzo", "Orzo", "pasta", "tunisian", 157, 5.8, 30.6, 0.9, 140, { fiber: 1.8, sugar: 0.6, sodium: 1, aliases: ["أورزو", "معكرونة أرز", "أورزو"] }],
  ["لازانيا", "Lasagna", "Lasagne", "pasta", "tunisian", 157, 5.8, 30.6, 0.9, 140, { fiber: 1.8, sugar: 0.6, sodium: 1, aliases: ["لازانية", "معكرونة لازانيا", "لاساني"] }],
  ["رافيولي", "Ravioli", "Ravioli", "pasta", "tunisian", 190, 7.5, 26.5, 5.5, 140, { fiber: 1.8, sugar: 1.2, sodium: 320, aliases: ["رافيولي بالجبن", "معكرونة محشوة", "رافيولي"] }],
  ["تورتيليني", "Tortellini", "Tortellini", "pasta", "tunisian", 195, 7.5, 25, 7, 140, { fiber: 1.5, sugar: 1, sodium: 350, aliases: ["تورتيليني باللحم", "معكرونة تورتيليني", "تورتليني"] }],
  ["نيوكي", "Gnocchi", "Gnocchi", "pasta", "tunisian", 133, 3, 28, 1.2, 140, { fiber: 1.5, sugar: 0.5, sodium: 300, aliases: ["نيوكي بطاطس", "غنوتشي", "نيوكي"] }],
  ["مكرونة نيئة", "Pasta (Dry)", "Pâtes Sèches", "pasta", "tunisian", 371, 13, 75, 1.5, 56, { fiber: 3.2, sugar: 2.7, sodium: 5, aliases: ["معكرونة جافة", "مكرونة خام", "باستا"] }],
  ["معكرونة بالسبانخ", "Spinach Pasta", "Pâtes aux Épinards", "pasta", "tunisian", 157, 6, 29, 0.9, 140, { fiber: 2, sugar: 0.5, sodium: 5, aliases: ["مكرونة سبانخ", "باستا سبانخ", "سباغيتي سبانخ"] }],

  // ==========================================
  // GRAINS & CEREALS - NOODLES (~8 items)
  // ==========================================
  ["نودلز بالبيض", "Egg Noodles", "Nouilles aux Œufs", "pasta", "tunisian", 138, 4.5, 25.2, 2.1, 140, { fiber: 1.2, sugar: 0.4, sodium: 5, aliases: ["نودلز", "معكرونة بالبيض", "إيد نودلز"] }],
  ["نودلز الأرز", "Rice Noodles", "Nouilles de Riz", "pasta", "tunisian", 109, 2, 24.9, 0.2, 140, { fiber: 0.8, sugar: 0.1, sodium: 20, aliases: ["نودلز صينية", "معكرونة أرز", "رايس نودلز"] }],
  ["نودلز سوبا", "Soba Noodles", "Nouilles Soba", "pasta", "tunisian", 99, 5.1, 21.4, 0.1, 140, { fiber: 0.5, sugar: 0.2, sodium: 200, aliases: ["نودلز يابانية", "سوبا", "سوبا نودلز"] }],
  ["نودلز أودون", "Udon Noodles", "Nouilles Udon", "pasta", "tunisian", 124, 4.4, 24.9, 0.6, 140, { fiber: 0.6, sugar: 0.5, sodium: 150, aliases: ["أودون", "نودلز سميكة", "أودون نودلز"] }],
  ["نودلز رامن", "Ramen Noodles", "Nouilles Ramen", "pasta", "tunisian", 140, 4.5, 24.5, 2.5, 140, { fiber: 0.8, sugar: 0.5, sodium: 400, aliases: ["رامن", "نودلز يابانية سريعة", "رامن نودلز"] }],
  ["نودلز زجاجية", "Glass Noodles", "Nouilles de Cristal", "pasta", "tunisian", 84, 0.2, 20.7, 0.1, 140, { fiber: 0.1, sugar: 0, sodium: 10, aliases: ["نودلز شفافة", "سيلوفان نودلز", "غلاس نودلز"] }],
  ["شعرية", "Vermicelli", "Vermicelle", "pasta", "tunisian", 158, 5.8, 30.6, 0.9, 140, { fiber: 1.8, sugar: 0.6, sodium: 1, aliases: ["شعرية عادية", "فيرميسيلي", "فيرميتشيلي"] }],
  ["شعرية بالأرز", "Rice Vermicelli", "Vermicelle de Riz", "pasta", "tunisian", 109, 2, 24.9, 0.2, 100, { fiber: 0.8, sugar: 0.1, sodium: 20, aliases: ["شعرية أرز", "نودلز رقيقة", "شعرية رز"] }],

  // ==========================================
  // GRAINS & CEREALS - BREAD (~22 items)
  // ==========================================
  ["خبز أبيض", "White Bread", "Pain Blanc", "breads", "tunisian", 265, 9, 49, 3.2, 30, { fiber: 2.7, sugar: 5, sodium: 491, aliases: ["خبز عادي", "خبز فرنسي", "خبز القمح"] }],
  ["خبز القمح الكامل", "Whole Wheat Bread", "Pain Complet", "breads", "tunisian", 247, 13, 41, 3.4, 30, { fiber: 6.8, sugar: 6, sodium: 400, aliases: ["خبز أسمر", "خبز صحي", "خبز كامل"] }],
  ["خبز خمير طبيعي", "Sourdough Bread", "Pain au Levain", "breads", "tunisian", 240, 8, 47, 1.5, 30, { fiber: 2.4, sugar: 1.5, sodium: 420, aliases: ["خبز خميرة", "صورداو", "خبز ليفان"] }],
  ["خبز الشعير", "Rye Bread", "Pain de Seigle", "breads", "tunisian", 259, 8.5, 48.3, 3.3, 30, { fiber: 5.8, sugar: 5.5, sodium: 530, aliases: ["خبز راي", "خبز الشيلم", "خبز الجاودار"] }],
  ["خبز بومبورنيك", "Pumpernickel Bread", "Pain de Seigle Complet", "breads", "tunisian", 250, 8.7, 46.5, 3.1, 30, { fiber: 7, sugar: 6, sodium: 460, aliases: ["خبز بومبورنيك", "خبز شعير ألماني", "بومبورنيكل"] }],
  ["خبز بيتا", "Pita Bread", "Pain Pita", "breads", "tunisian", 275, 9.1, 55, 1.2, 60, { fiber: 2.2, sugar: 1, sodium: 456, aliases: ["خبز عربي", "خبز فلات", "كماج"] }],
  ["خبز نان", "Naan Bread", "Pain Naan", "breads", "tunisian", 290, 9.8, 52, 5.5, 90, { fiber: 2.1, sugar: 2.5, sodium: 410, aliases: ["نان", "خبز هندي", "نان خبز"] }],
  ["خبز باغيت", "Baguette Bread", "Baguette", "breads", "tunisian", 270, 8.9, 53, 1.5, 60, { fiber: 2.7, sugar: 1.2, sodium: 460, aliases: ["باغيت", "خبز فرنسي طويل", "باغيت فرنسي"] }],
  ["خبز تشاباتا", "Ciabatta Bread", "Pain Ciabatta", "breads", "tunisian", 258, 8.4, 50, 2.6, 50, { fiber: 2.2, sugar: 1.5, sodium: 450, aliases: ["تشاباتا", "خبز تشاباتا", "تشاباتا إيطالي"] }],
  ["خبز باغل", "Bagel", "Bagel", "breads", "tunisian", 250, 10, 49, 1.5, 90, { fiber: 2.3, sugar: 5.5, sodium: 430, aliases: ["بيغل", "خبز حلقي", "بيل"] }],
  ["خبز بريوش", "Brioche Bread", "Brioche", "breads", "tunisian", 345, 9, 44, 15, 50, { fiber: 1.5, sugar: 10, sodium: 420, aliases: ["بريوش", "خبز بالزبدة", "بريوش فرنسي"] }],
  ["خبز فوكاسيا", "Focaccia Bread", "Focaccia", "breads", "tunisian", 271, 7.5, 40, 10.5, 80, { fiber: 1.8, sugar: 2, sodium: 550, aliases: ["فوكاسيا", "خبز إيطالي بالزيت", "فوكاتشا"] }],
  ["خبز تورتيلا دقيق", "Flour Tortilla", "Tortilla de Blé", "breads", "tunisian", 312, 8.2, 51.8, 8.4, 45, { fiber: 2.4, sugar: 1.2, sodium: 490, aliases: ["تورتيلا", "خبز مكسيكي", "تورتيلا دقيق"] }],
  ["خبز تورتيلا ذرة", "Corn Tortilla", "Tortilla de Maïs", "breads", "tunisian", 218, 5.7, 44.6, 2.8, 45, { fiber: 6.3, sugar: 1, sodium: 394, aliases: ["تورتيلا ذرة", "خبز ذرة", "تورتيلا مايز"] }],
  ["كسرة", "Kesra", "Kesra", "breads", "tunisian", 280, 8, 52, 3, 80, { fiber: 2.5, sugar: 2, sodium: 400, aliases: ["كسرة تونسية", "خبز كسرة", "كسرة"] }],
  ["ملوي", "Mlawi", "Mlawi", "breads", "tunisian", 310, 7.5, 50, 8, 100, { fiber: 1.8, sugar: 1, sodium: 380, aliases: ["ملوي تونسي", "خبز ملوي", "ملاوي"] }],
  ["تبونة", "Tabouna Bread", "Pain Tabouna", "breads", "tunisian", 270, 8.5, 48, 3.5, 100, { fiber: 2.8, sugar: 1.5, sodium: 420, aliases: ["تبونة", "خبز طابونة", "خبز تونسي تقليدي"] }],
  ["خبز الرقائق", "Flatbread", "Pain Plat", "breads", "tunisian", 275, 9, 50, 3, 60, { fiber: 2, sugar: 1, sodium: 450, aliases: ["خبز رقيق", "خبز صاج", "خبز بيتزا"] }],
  ["خبز بالزيتون", "Olive Bread", "Pain aux Olives", "breads", "tunisian", 280, 8.5, 44, 7, 60, { fiber: 2.8, sugar: 1.5, sodium: 500, aliases: ["خبز زيتون", "خبز تونسي بالزيتون", "خبز الزيتون"] }],
  ["خبز بالسمسم", "Sesame Bread", "Pain au Sésame", "breads", "tunisian", 275, 9, 48, 4, 60, { fiber: 2.5, sugar: 2, sodium: 470, aliases: ["خبز سمسم", "خبز برشلونة", "خبز السمسم"] }],
  ["كرواسون", "Croissant", "Croissant", "breads", "tunisian", 406, 8.2, 45.5, 21, 57, { fiber: 2.5, sugar: 11.5, sodium: 424, aliases: ["كرواسون بالزبدة", "كريسان", "كرواسون"] }],
  ["توست", "Toast Bread", "Pain de Mie", "breads", "tunisian", 265, 8, 49, 3.2, 28, { fiber: 2.7, sugar: 5, sodium: 480, aliases: ["خبز توست", "خبز الشرائح", "خبز توست"] }],

  // ==========================================
  // GRAINS & CEREALS - BREAKFAST CEREALS (~10 items)
  // ==========================================
  ["كورن فليكس", "Cornflakes", "Cornflakes", "cereals", "tunisian", 357, 7, 84, 0.4, 30, { fiber: 1, sugar: 7, sodium: 711, aliases: ["رقائق الذرة", "كورنفليكس", "كورن فليكس"] }],
  ["شيريوس", "Cheerios", "Cheerios", "cereals", "tunisian", 371, 12.5, 73.4, 6.7, 28, { fiber: 9.4, sugar: 4.4, sodium: 660, aliases: ["شيريوس", "حبوب الشوفان المدورة", "تشيريوس"] }],
  ["رقيق النخالة", "Bran Flakes", "Flocons de Son", "cereals", "tunisian", 306, 11.4, 73.5, 2, 30, { fiber: 15, sugar: 12, sodium: 510, aliases: ["بران فليكس", "حبوب النخالة", "بران"] }],
  ["موسلي", "Muesli", "Muesli", "cereals", "tunisian", 379, 10.7, 66.3, 8.3, 45, { fiber: 8.3, sugar: 20, sodium: 65, aliases: ["ميوزلي", "حبوب إفطار سويسرية", "ميوسلي"] }],
  ["جرانولا", "Granola", "Granola", "cereals", "tunisian", 471, 10.6, 64.4, 20.2, 45, { fiber: 8.3, sugar: 24, sodium: 115, aliases: ["جرانولا", "حبوب مقرمشة بالعسل", "غرانولا"] }],
  ["كورن بوبس", "Corn Pops", "Corn Pops", "cereals", "tunisian", 380, 3, 90, 0.5, 30, { fiber: 0.8, sugar: 12, sodium: 500, aliases: ["كورن بوبس", "فشار الذرة", "كورن بوب"] }],
  ["شوكولاتا بولز", "Cocoa Puffs", "Cocoa Puffs", "cereals", "tunisian", 396, 5.6, 83.3, 4.5, 30, { fiber: 1.8, sugar: 36, sodium: 480, aliases: ["شوكولا بولز", "حبوب الكاكاو", "كوكا بوفز"] }],
  ["فروت لوبس", "Froot Loops", "Froot Loops", "cereals", "tunisian", 376, 4.5, 88, 1.2, 30, { fiber: 1.8, sugar: 38, sodium: 520, aliases: ["فروت لوبس", "حبوب الفواكه", "فروت لوب"] }],
  ["شوفان بالعسل", "Honey Oats", "Flocons d'Avoine au Miel", "cereals", "tunisian", 380, 9, 70, 9, 40, { fiber: 7, sugar: 18, sodium: 200, aliases: ["أوفان بالعسل", "شوفان معسل", "هوني أوتس"] }],
  ["حبوب النخالة والعسل", "Honey Bran Cereal", "Céréales Son et Miel", "cereals", "tunisian", 310, 10, 66, 5, 30, { fiber: 12, sugar: 14, sodium: 350, aliases: ["نخالة بالعسل", "هوني بران", "حبوب صباحية"] }],

  // ==========================================
  // GRAINS & CEREALS - OTHER GRAINS (~18 items)
  // ==========================================
  ["كينوا", "Quinoa", "Quinoa", "grains", "tunisian", 120, 4.4, 21.3, 1.9, 100, { fiber: 2.8, sugar: 0.9, sodium: 7, aliases: ["الكينوا", "حبوب الكينوا", "كينوا"] }],
  ["شعير", "Barley", "Orge", "grains", "tunisian", 123, 2.3, 28.2, 0.4, 100, { fiber: 3.8, sugar: 0.8, sodium: 5, aliases: ["شعير مطبوخ", "حبوب الشعير", "الشعير"] }],
  ["دخن", "Millet", "Millet", "grains", "tunisian", 119, 3.5, 23.7, 1, 100, { fiber: 1.3, sugar: 0.2, sodium: 5, aliases: ["الدخن", "حبوب الدخن", "ميلت"] }],
  ["أمارانث", "Amaranth", "Amaranthe", "grains", "tunisian", 102, 3.8, 19, 1.6, 100, { fiber: 2.1, sugar: 0.2, sodium: 4, aliases: ["أمارانت", "حبوب الأمارانث", "أمارانت"] }],
  ["قمح أسود", "Buckwheat", "Sarrasin", "grains", "tunisian", 92, 3.4, 19.9, 0.6, 100, { fiber: 2.7, sugar: 0.9, sodium: 3, aliases: ["بوكويت", "قمح فرنسي", "حبوب ساراسين"] }],
  ["ذرة", "Sorghum", "Sorgho", "grains", "tunisian", 329, 10.4, 72, 3.3, 30, { fiber: 6.3, sugar: 0, sodium: 2, aliases: ["الدخنة", "سورغم", "السورغم"] }],
  ["دقيق الذرة المجروش", "Cornmeal", "Farine de Maïs", "grains", "tunisian", 362, 8.1, 76.9, 3.6, 30, { fiber: 7.3, sugar: 0.6, sodium: 3, aliases: ["طحين ذرة مجروش", "سميد ذرة", "كورنميل"] }],
  ["بولنتا", "Polenta", "Polenta", "grains", "tunisian", 78, 2, 16, 0.6, 100, { fiber: 1, sugar: 0.2, sodium: 240, aliases: ["بولنتا", "عصيدة الذرة", "بولينتا"] }],
  ["أرز بري نيء", "Wild Rice (Raw)", "Riz Sauvage (Sec)", "grains", "tunisian", 357, 14.7, 68.7, 1.1, 40, { fiber: 6.2, sugar: 1.3, sodium: 7, aliases: ["أرز بري خام", "وايلد رايس خام", "رز بري جاف"] }],
  ["فارو", "Farro", "Farro", "grains", "tunisian", 127, 5, 25, 0.8, 100, { fiber: 3.8, sugar: 0, sodium: 5, aliases: ["فارو", "قمح قديم", "حنطة"] }],
  ["تريتيكالي", "Triticale", "Triticale", "grains", "tunisian", 335, 13.1, 68.2, 1.8, 30, { fiber: 13.5, sugar: 0.8, sodium: 2, aliases: ["تريتيكالي", "قمح ريب", "تريتيكال"] }],
  ["كاموت", "Kamut", "Kamut", "grains", "tunisian", 337, 14, 68, 2.5, 30, { fiber: 11.1, sugar: 0.8, sodium: 2, aliases: ["كاموت", "قمح كاموت", "قمح مصري"] }],
  ["دقيق الذرة الأبيض", "White Cornmeal", "Farine de Maïs Blanche", "grains", "tunisian", 362, 8.1, 76.9, 3.6, 30, { fiber: 7.3, sugar: 0.6, sodium: 3, aliases: ["طحين ذرة أبيض", "دقيق ذرة أبيض", "وايت كورنميل"] }],
  ["تفت", "Teff", "Teff", "grains", "tunisian", 367, 13.3, 73.1, 2.4, 30, { fiber: 8, sugar: 0, sodium: 12, aliases: ["تيف", "حبوب الحبشة", "تاف"] }],
  ["تشيا", "Chia Seeds", "Graines de Chia", "grains", "tunisian", 486, 16.5, 42.1, 30.7, 15, { fiber: 34.4, sugar: 0, sodium: 16, aliases: ["بذور تشيا", "تشيا", "سيدز تشيا"] }],
  ["حبوب البرقوق", "Bran Flakes with Raisins", "Flocons de Son aux Raisins", "grains", "tunisian", 320, 10, 72, 3, 30, { fiber: 13, sugar: 16, sodium: 400, aliases: ["نخالة بالزبيب", "بران مع زبيب", "حبوب صباحية"] }],
  ["حنطة سوداء مطبوخة", "Cooked Buckwheat", "Sarrasin Cuit", "grains", "tunisian", 92, 3.4, 20, 0.6, 100, { fiber: 2.7, sugar: 0.9, sodium: 3, aliases: ["كاشا", "بوكويت مطبوخ", "حنطة مطبوخة"] }],
  ["دقيق الكينوا", "Quinoa Flour", "Farine de Quinoa", "grains", "tunisian", 368, 14.1, 64.2, 6.1, 30, { fiber: 7, sugar: 1.8, sodium: 12, aliases: ["طحين الكينوا", "دقيق كينوا", "كينوا فلاور"] }],

  // ==========================================
  // GRAINS & CEREALS - ADDITIONAL BAKED GOODS (~10 items)
  // ==========================================
  ["خبز الحبوب", "Multigrain Bread", "Pain aux Céréales", "breads", "tunisian", 255, 11, 43, 4, 30, { fiber: 5, sugar: 5.5, sodium: 400, aliases: ["خبز متعدد الحبوب", "خبز حبوب", "ملتي غرين"] }],
  ["خبز بالثوم", "Garlic Bread", "Pain à l'Ail", "breads", "tunisian", 329, 7.5, 40, 15, 60, { fiber: 2.2, sugar: 1.5, sodium: 550, aliases: ["خبز ثوم", "خبز بالثوم والزبدة", "جارليك بريد"] }],
  ["خبز ذرة تونسي", "Tunisian Corn Bread", "Pain de Maïs Tunisien", "breads", "tunisian", 260, 6, 52, 3, 80, { fiber: 3, sugar: 1.5, sodium: 380, aliases: ["خبز بالدقيق والسميد", "مطبق", "خبز تونسي"] }],
  ["عجينة بيتزا", "Pizza Dough", "Pâte à Pizza", "breads", "tunisian", 266, 8.5, 47, 3.5, 100, { fiber: 2, sugar: 1, sodium: 440, aliases: ["عجينة بيتزا", "عجينة البيتزا", "بيتزا دو"] }],
  ["خبز بالمكسرات", "Nut Bread", "Pain aux Noix", "breads", "tunisian", 290, 9, 44, 8, 60, { fiber: 3, sugar: 6, sodium: 420, aliases: ["خبز بالمكسرات والفواكه", "خبز فروت كيك", "خبز مكسرات"] }],
  ["كعك البرتقال", "Orange Cake", "Gâteau à l'Orange", "breads", "tunisian", 370, 5, 50, 15, 60, { fiber: 0.5, sugar: 30, sodium: 350, aliases: ["كيك البرتقال", "كعكة البرتقال", "جاتو"] }],
  ["بسكويت خفيف", "Light Biscuit", "Biscuit Léger", "breads", "tunisian", 420, 7, 70, 12, 20, { fiber: 2, sugar: 18, sodium: 300, aliases: ["بسكويت", "كوكيز", "بيسكويت"] }],
  ["شاباتي", "Chapati", "Chapati", "breads", "tunisian", 240, 8.5, 36, 5, 50, { fiber: 2.5, sugar: 0.5, sodium: 300, aliases: ["خبز هندي رقيق", "روتي", "تشاباتي"] }],
  ["خبز ذرة أبيض", "White Cornbread", "Pain de Maïs Blanc", "breads", "tunisian", 280, 6.5, 48, 5, 60, { fiber: 2.5, sugar: 3, sodium: 400, aliases: ["خبز الذرة", "كورن بريد", "خبز كورن"] }],
  ["خبز بالأعشاب", "Herb Bread", "Pain aux Herbes", "breads", "tunisian", 270, 8, 46, 4.5, 60, { fiber: 2.3, sugar: 1.5, sodium: 460, aliases: ["خبز بالأعشاب الإيطالية", "خبز فوكاتشا بالأعشاب", "خبز نباتي"] }],

  // ==========================================
  // GRAINS & CEREALS - PREPARED ITEMS (~8 items)
  // ==========================================
  ["أرز مسلوق بالحليب", "Rice Pudding", "Riz au Lait", "cereals", "tunisian", 130, 3, 20, 4, 150, { fiber: 0.2, sugar: 12, sodium: 50, aliases: ["رز بالحليب", "أرز بحليب", "ريز أو لاي"] }],
  ["شوفان بالفواكه", "Oatmeal with Fruits", "Porridge aux Fruits", "cereals", "tunisian", 85, 3, 14, 2, 200, { fiber: 2, sugar: 5, sodium: 15, aliases: ["أوفان بالفواكه", "شوفان بالفريز", "بوريدج بالفواكه"] }],
  ["بسكويت الشوفان", "Oat Cookies", "Biscuits aux Flocons d'Avoine", "cereals", "tunisian", 437, 6.5, 63, 18, 30, { fiber: 3.5, sugar: 25, sodium: 350, aliases: ["كوكيز الشوفان", "بسكويت أوفان", "شوفان سليكر"] }],
  ["مافن القمح الكامل", "Whole Wheat Muffin", "Muffin Complet", "cereals", "tunisian", 250, 7, 42, 6, 85, { fiber: 3.5, sugar: 15, sodium: 380, aliases: ["مافن صحي", "كعكة القمح", "موفين"] }],
  ["بان كيك", "Pancake", "Crêpe Épaisse", "cereals", "tunisian", 227, 6.4, 28, 10, 75, { fiber: 1, sugar: 5, sodium: 439, aliases: ["بان كيك", "كريبات سميكة", "بن كيك"] }],
  ["وافل", "Waffle", "Gaufre", "cereals", "tunisian", 291, 7.9, 33.1, 14.1, 75, { fiber: 1, sugar: 4.5, sodium: 511, aliases: ["وافل بلجيكي", "غوفرة", "وافل"] }],
  ["بقسماط", "Breadcrumbs", "Chapelure", "cereals", "tunisian", 395, 12, 70, 5, 15, { fiber: 2.5, sugar: 3, sodium: 550, aliases: ["فتات الخبز", "بقسماط مقرمش", "بريد كرومبز"] }],
  ["كريب", "Crêpe", "Crêpe", "cereals", "tunisian", 200, 6.4, 22, 8, 70, { fiber: 0.8, sugar: 3, sodium: 350, aliases: ["كريب فرنسي", "كريبة", "بان كيك رقيق"] }],

  // ==========================================
  // LEGUMES - CHICKPEAS (~5 items)
  // ==========================================
  ["حمص نيء", "Chickpeas (Dried)", "Pois Chiches (Secs)", "legumes", "tunisian", 364, 19.3, 60.7, 6, 60, { fiber: 17.4, sugar: 10.7, sodium: 7, aliases: ["حمص جاف", "حبوب حمص", "حمص ناشف"] }],
  ["حمص مطبوخ", "Chickpeas (Cooked)", "Pois Chiches Cuits", "legumes", "tunisian", 164, 8.9, 27.4, 2.6, 100, { fiber: 7.6, sugar: 4.8, sodium: 7, aliases: ["حمص مسلوق", "حمص مطهو", "حمص مطبوخ"] }],
  ["حمص معلب", "Canned Chickpeas", "Pois Chiches en Conserve", "legumes", "tunisian", 119, 6, 17, 2.6, 100, { fiber: 5, sugar: 3.5, sodium: 252, aliases: ["حمص معلب", "حمص جاهز", "حمص محفوظ"] }],
  ["حمصية", "Hummus", "Houmous", "legumes", "tunisian", 166, 7.9, 14.3, 9.6, 60, { fiber: 4, sugar: 0.9, sodium: 379, aliases: ["حمص بالطحينة", "حمصية تونسية", "حمص مهروس"] }],
  ["دقيق الحمص", "Chickpea Flour", "Farine de Pois Chiches", "legumes", "tunisian", 387, 22.4, 57.8, 5.9, 30, { fiber: 10.8, sugar: 10.7, sodium: 18, aliases: ["طحين الحمص", "بيسان", "كريمة الحمص"] }],

  // ==========================================
  // LEGUMES - LENTILS (~8 items)
  // ==========================================
  ["عدس أحمر نيء", "Red Lentils (Dried)", "Lentilles Rouges (Sèches)", "legumes", "tunisian", 358, 25.8, 63.4, 1.1, 60, { fiber: 10.7, sugar: 2.1, sodium: 6, aliases: ["عدس أحمر جاف", "عدس مصري", "عدس أحمر ناشف"] }],
  ["عدس أخضر نيء", "Green Lentils (Dried)", "Lentilles Vertes (Sèches)", "legumes", "tunisian", 352, 24.6, 63.4, 1.1, 60, { fiber: 10.7, sugar: 2.1, sodium: 6, aliases: ["عدس أخضر جاف", "عدس فرنسي", "عدس أخضر ناشف"] }],
  ["عدس بني نيء", "Brown Lentils (Dried)", "Lentilles Brunes (Sèches)", "legumes", "tunisian", 353, 24.6, 63.4, 1.1, 60, { fiber: 10.7, sugar: 2.1, sodium: 6, aliases: ["عدس بني جاف", "عدس عادي", "عدس بني ناشف"] }],
  ["عدس أسود نيء", "Black Lentils (Dried)", "Lentilles Noires (Sèches)", "legumes", "tunisian", 353, 24.6, 63.4, 1.1, 60, { fiber: 10.7, sugar: 2.1, sodium: 6, aliases: ["عدس أسود جاف", "عدس بيلوجا", "عدس أسود ناشف"] }],
  ["عدس بويي", "Puy Lentils (Dried)", "Lentilles du Puy", "legumes", "tunisian", 352, 24.6, 63.4, 1.1, 60, { fiber: 10.7, sugar: 2, sodium: 6, aliases: ["عدس بويي", "عدس فرنسي فاخر", "بويي لنتيل"] }],
  ["عدس أصفر نيء", "Yellow Lentils (Dried)", "Lentilles Jaunes (Sèches)", "legumes", "tunisian", 358, 25.8, 63.4, 1.1, 60, { fiber: 10.7, sugar: 2.1, sodium: 6, aliases: ["عدس أصفر جاف", "عدس أصفر ناشف", "يلو لنتيل"] }],
  ["عدس مطبوخ", "Lentils (Cooked)", "Lentilles Cuites", "legumes", "tunisian", 116, 9, 20.1, 0.4, 100, { fiber: 7.9, sugar: 1.8, sodium: 2, aliases: ["عدس مسلوق", "عدس مطهو", "عدس مطبوخ"] }],
  ["عدس مطبوخ بالحساء", "Lentil Soup", "Soupe de Lentilles", "legumes", "tunisian", 67, 4.5, 9, 1.5, 250, { fiber: 3, sugar: 1.2, sodium: 340, aliases: ["شوربة عدس", "عدسية", "حريرة"] }],

  // ==========================================
  // LEGUMES - BEANS (~22 items)
  // ==========================================
  ["فاصوليا سوداء نيئة", "Black Beans (Dried)", "Haricots Noirs (Secs)", "legumes", "tunisian", 341, 21.6, 62.6, 1.4, 60, { fiber: 15.5, sugar: 2.1, sodium: 5, aliases: ["فول أسود جاف", "فاصوليا سوداء", "بلاك بينز"] }],
  ["فاصوليا سوداء مطبوخة", "Black Beans (Cooked)", "Haricots Noirs Cuits", "legumes", "tunisian", 132, 8.9, 23.7, 0.5, 100, { fiber: 8.7, sugar: 0.3, sodium: 1, aliases: ["فاصوليا سوداء مسلوقة", "بلاك بينز مطبوخ", "فول أسود مطبوخ"] }],
  ["فاصوليا حمراء نيئة", "Red Kidney Beans (Dried)", "Haricots Rouges (Secs)", "legumes", "tunisian", 337, 22.5, 61.3, 1.1, 60, { fiber: 15.2, sugar: 2.1, sodium: 12, aliases: ["فاصوليا كلوي حمراء", "فاصوليا حمراء جافة", "ريد كيدني"] }],
  ["فاصوليا حمراء مطبوخة", "Red Kidney Beans (Cooked)", "Haricots Rouges Cuits", "legumes", "tunisian", 127, 8.7, 22.8, 0.5, 100, { fiber: 6.4, sugar: 0.3, sodium: 1, aliases: ["فاصوليا حمراء مسلوقة", "كيدني بينز مطبوخ", "فاصوليا حمراء"] }],
  ["فاصوليا بيضاء نيئة", "White Kidney Beans (Dried)", "Haricots Blancs (Secs)", "legumes", "tunisian", 333, 22.3, 60, 1.2, 60, { fiber: 15, sugar: 2.1, sodium: 10, aliases: ["فاصوليا كلوي بيضاء", "فاصوليا بيضاء جافة", "وايت كيدني"] }],
  ["فاصوليا بيضاء مطبوخة", "White Kidney Beans (Cooked)", "Haricots Blancs Cuits", "legumes", "tunisian", 124, 8.7, 22.3, 0.5, 100, { fiber: 6.3, sugar: 0.3, sodium: 1, aliases: ["فاصوليا بيضاء مسلوقة", "كانيبيني مطبوخ", "فاصوليا بيضاء"] }],
  ["فاصوليا بينتو نيئة", "Pinto Beans (Dried)", "Haricots Pinto (Secs)", "legumes", "tunisian", 347, 21.4, 62.6, 1.2, 60, { fiber: 15.5, sugar: 2.1, sodium: 5, aliases: ["فاصوليا بينتو جافة", "بينتو بينز", "فاصوليا ملونة"] }],
  ["فاصوليا بينتو مطبوخة", "Pinto Beans (Cooked)", "Haricots Pinto Cuits", "legumes", "tunisian", 143, 9, 26.2, 0.6, 100, { fiber: 9, sugar: 0.3, sodium: 1, aliases: ["فاصوليا بينتو مسلوقة", "بينتو مطبوخ", "فاصوليا بنطو"] }],
  ["فاصوليا نافي نيئة", "Navy Beans (Dried)", "Haricots Navy (Secs)", "legumes", "tunisian", 337, 22.3, 60.6, 1.5, 60, { fiber: 15.3, sugar: 3.2, sodium: 5, aliases: ["فاصوليا نافي جافة", "نيفي بينز", "فاصوليا بحرية"] }],
  ["فاصوليا نافي مطبوخة", "Navy Beans (Cooked)", "Haricots Navy Cuits", "legumes", "tunisian", 127, 8.6, 23.5, 0.5, 100, { fiber: 5.4, sugar: 0.3, sodium: 1, aliases: ["فاصوليا نافي مسلوقة", "نيفي مطبوخ", "فاصوليا بحرية مطبوخة"] }],
  ["فاصوليا كانيليني نيئة", "Cannellini Beans (Dried)", "Haricots Cannellini (Secs)", "legumes", "tunisian", 337, 22.3, 60, 1.2, 60, { fiber: 15, sugar: 2.1, sodium: 10, aliases: ["فاصوليا كانيليني جافة", "كانيبيني جاف", "فاصوليا بيضاء إيطالية"] }],
  ["فاصوليا كانيليني مطبوخة", "Cannellini Beans (Cooked)", "Haricots Cannellini Cuits", "legumes", "tunisian", 124, 8.7, 22.3, 0.5, 100, { fiber: 6.3, sugar: 0.3, sodium: 1, aliases: ["فاصوليا كانيليني مسلوقة", "كانيبيني مطبوخ", "فاصوليا كانيليني"] }],
  ["فاصوليا زبدة نيئة", "Butter Beans (Dried)", "Haricots de Lima (Secs)", "legumes", "tunisian", 338, 20.6, 63.4, 0.7, 60, { fiber: 13.2, sugar: 2.8, sodium: 3, aliases: ["فاصوليا ليما", "فاصوليا زبدة جافة", "بتر بينز"] }],
  ["فاصوليا زبدة مطبوخة", "Butter Beans (Cooked)", "Haricots de Lima Cuits", "legumes", "tunisian", 115, 7.8, 20.9, 0.3, 100, { fiber: 4.9, sugar: 1.1, sodium: 1, aliases: ["فاصوليا ليما مسلوقة", "ليما بينز مطبوخ", "فاصوليا زبدة مطبوخة"] }],
  ["فاصوليا بورلوتي نيئة", "Borlotti Beans (Dried)", "Haricots Borlotti (Secs)", "legumes", "tunisian", 337, 22, 61.3, 1.1, 60, { fiber: 15, sugar: 2, sodium: 8, aliases: ["فاصوليا بورلوتي جافة", "بورلوتي بينز", "فاصوليا كرازية"] }],
  ["فاصوليا بورلوتي مطبوخة", "Borlotti Beans (Cooked)", "Haricots Borlotti Cuits", "legumes", "tunisian", 127, 8.4, 22.3, 0.5, 100, { fiber: 5.7, sugar: 0.3, sodium: 1, aliases: ["فاصوليا بورلوتي مسلوقة", "بورلوتي مطبوخ", "فاصوليا بورلوتي"] }],
  ["فاصوليا أزوكي نيئة", "Adzuki Beans (Dried)", "Haricots Azuki (Secs)", "legumes", "tunisian", 329, 19.9, 62.9, 0.5, 60, { fiber: 12.8, sugar: 7.3, sodium: 5, aliases: ["فاصوليا أزوكي جافة", "أزوكي بينز", "فاصوليا حمراء يابانية"] }],
  ["فاصوليا مونغ نيئة", "Mung Beans (Dried)", "Haricots Mungo (Secs)", "legumes", "tunisian", 347, 24, 62.6, 1.2, 60, { fiber: 16.3, sugar: 6.6, sodium: 5, aliases: ["فاصوليا مونغ جافة", "فاصوليا صفراء صغيرة", "مونغ بينز"] }],
  ["فاصوليا مونغ مطبوخة", "Mung Beans (Cooked)", "Haricots Mungo Cuits", "legumes", "tunisian", 105, 7, 19.2, 0.4, 100, { fiber: 7.6, sugar: 2.1, sodium: 1, aliases: ["فاصوليا مونغ مسلوقة", "فول ماش مطبوخ", "مونغ بينز مطبوخ"] }],
  ["صويا نيئة", "Soybeans (Dried)", "Fèves de Soja (Sèches)", "legumes", "tunisian", 446, 36.5, 30.2, 19.9, 60, { fiber: 9.3, sugar: 7.3, sodium: 2, aliases: ["فول صويا جاف", "صويا", "سوي بينز"] }],
  ["صويا مطبوخة", "Soybeans (Cooked)", "Fèves de Soja Cuites", "legumes", "tunisian", 173, 16.6, 9.9, 9, 100, { fiber: 6, sugar: 3.4, sodium: 1, aliases: ["فول صويا مسلوق", "صويا مطبوخة", "سوي بينز مطبوخ"] }],
  ["توفو طري", "Soft Tofu", "Tofu Soyeux", "legumes", "tunisian", 55, 4.8, 1.9, 3.3, 100, { fiber: 0.3, sugar: 0.6, sodium: 7, aliases: ["توفو", "جبن الصويا", "توفو طري"] }],

  // ==========================================
  // LEGUMES - PEAS & OTHERS (~12 items)
  // ==========================================
  ["فول مقشر أصفر", "Split Yellow Peas", "Pois Cassés Jaunes", "legumes", "tunisian", 341, 24.6, 60, 1.4, 60, { fiber: 15, sugar: 2, sodium: 5, aliases: ["جلبانة صفراء", "فول مصري مقشر", "سبليت بيز"] }],
  ["فول مقشر أخضر", "Split Green Peas", "Pois Cassés Verts", "legumes", "tunisian", 341, 24.6, 60, 1.4, 60, { fiber: 15, sugar: 2.2, sodium: 5, aliases: ["جلبانة خضراء", "فول أخضر مقشر", "سبليت بياز"] }],
  ["لوبيا سوداء", "Black-eyed Peas", "Haricots aux Yeux Noirs", "legumes", "tunisian", 336, 23.1, 59.6, 1.5, 60, { fiber: 10.6, sugar: 4.4, sodium: 7, aliases: ["لوبيا عين الأسد", "فاصوليا سوداء العين", "بازلاء العين السوداء"] }],
  ["لوبيا بيضاء", "Pigeon Peas", "Pois d'Angole", "legumes", "tunisian", 343, 21.7, 62.8, 1.5, 60, { fiber: 15, sugar: 2.5, sodium: 4, aliases: ["لوبيا بيجون", "حمص الهنود", "بيجون بيز"] }],
  ["لوبين", "Lupini Beans", "Lupins", "legumes", "tunisian", 371, 36.2, 40.4, 9.7, 30, { fiber: 18.9, sugar: 3.2, sodium: 3, aliases: ["لوبين", "ترمس", "فول ترمس"] }],
  ["إيدامامي", "Edamame", "Edamame", "legumes", "tunisian", 121, 11.9, 8.9, 5.2, 100, { fiber: 5.2, sugar: 2.2, sodium: 6, aliases: ["صويا خضراء", "إيدامامي", "حبوب صويا خضراء"] }],
  ["فول مدمس", "Fava Beans (Cooked)", "Fèves Cuites", "legumes", "tunisian", 110, 7.6, 19.7, 0.4, 100, { fiber: 5.4, sugar: 1.5, sodium: 2, aliases: ["فول مدمس", "فول مسلوق", "فول مطبوخ"] }],
  ["فول نيء", "Fava Beans (Dried)", "Fèves (Sèches)", "legumes", "tunisian", 341, 26.1, 58.3, 1.5, 60, { fiber: 25, sugar: 3, sodium: 13, aliases: ["فول جاف", "فول مدمس نيء", "فول مالوفا"] }],
  ["بيسارة", "Bissara", "Bissara", "legumes", "tunisian", 95, 6, 14, 2, 150, { fiber: 4, sugar: 1, sodium: 350, aliases: ["بيسارة تونسية", "شوربة فول", "بيصارة"] }],
  ["فلافل", "Falafel", "Falafel", "legumes", "tunisian", 333, 13.3, 31.8, 17.8, 30, { fiber: 4, sugar: 2.5, sodium: 294, aliases: ["فلافل تونسي", "طعمية", "فلافيل"] }],

  // ==========================================
  // LEGUMES - ADDITIONAL LEGUMES (~13 items)
  // ==========================================
  ["فاصوليا خضراء", "Green Beans", "Haricots Verts", "legumes", "tunisian", 31, 1.8, 7, 0.1, 100, { fiber: 2.7, sugar: 3.3, sodium: 6, aliases: ["فاصوليا خضراء طازجة", "لوبيا خضراء", "جرين بينز"] }],
  ["فاصوليا بيضاء معلبة", "Canned White Beans", "Haricots Blancs en Conserve", "legumes", "tunisian", 94, 6.2, 16.6, 0.3, 100, { fiber: 4.8, sugar: 0.3, sodium: 325, aliases: ["فاصوليا بيضاء جاهزة", "فاصوليا معلبة", "كانيبيني محفوظ"] }],
  ["حمص مقلي", "Roasted Chickpeas", "Pois Chiches Grillés", "legumes", "tunisian", 468, 20, 58, 17, 30, { fiber: 12, sugar: 8, sodium: 450, aliases: ["حمص محمص", "قضامة", "حمص مقرمش"] }],
  ["فاصوليا حمراء معلبة", "Canned Red Beans", "Haricots Rouges en Conserve", "legumes", "tunisian", 91, 6, 16.3, 0.3, 100, { fiber: 5, sugar: 0.2, sodium: 320, aliases: ["فاصوليا حمراء جاهزة", "ريد بينز معلب", "فاصوليا محفوظة"] }],
  ["لوبيا مطبوخة", "Black-eyed Peas (Cooked)", "Haricots aux Yeux Noirs Cuits", "legumes", "tunisian", 130, 8.5, 23.5, 0.5, 100, { fiber: 6.7, sugar: 3.5, sodium: 2, aliases: ["لوبيا مسلوقة", "لوبيا عين الأسد مطبوخ", "بلاك آي بيز"] }],
  ["بازلاء مطبوخة", "Green Peas (Cooked)", "Petits Pois Cuits", "legumes", "tunisian", 81, 5.4, 14.5, 0.4, 100, { fiber: 5.1, sugar: 5.7, sodium: 5, aliases: ["بازلاء مسلوقة", "جلبيانة", "جلبانة مطبوخة"] }],
  ["فول سوداني نيء", "Peanuts (Raw)", "Cacahuètes (Crues)", "legumes", "tunisian", 567, 25.8, 16.1, 49.2, 28, { fiber: 8.5, sugar: 4.7, sodium: 18, aliases: ["فول سوداني", "كاكاو", "فستق"] }],
  ["فول سوداني محمص", "Peanuts (Roasted)", "Cacahuètes Grillées", "legumes", "tunisian", 585, 24.1, 19.8, 49.7, 28, { fiber: 8, sugar: 4.5, sodium: 400, aliases: ["فول سوداني محمص بالملح", "فول سوداني مشوي", "كاكاو محمص"] }],
  ["حمص بالنشا", "Chickpea Stew", "Ragoût de Pois Chiches", "legumes", "tunisian", 120, 7, 16, 3.5, 200, { fiber: 4.5, sugar: 2, sodium: 380, aliases: ["مرق حمص", "حمص بالطماطم", "حمصية"] }],
  ["عدس بالأرز", "Lentil Rice", "Lentilles au Riz", "legumes", "tunisian", 115, 5.5, 20, 1.5, 200, { fiber: 3.5, sugar: 1, sodium: 300, aliases: ["مجدرة", "عدس وأرز", "مدردرة"] }],
  ["فول بالزيتون", "Fava Beans with Olive Oil", "Fèves à l'Huile d'Olive", "legumes", "tunisian", 135, 7, 15, 6.5, 150, { fiber: 5, sugar: 1.5, sodium: 250, aliases: ["فول بالزيت", "سلطة فول", "فول بالزيتون"] }],
  ["حريرة بالعدس", "Harira", "Harira", "legumes", "tunisian", 75, 4.5, 10, 2, 250, { fiber: 3, sugar: 2, sodium: 400, aliases: ["حريرة تونسية", "شوربة رمضان", "حريرة مغربية"] }],
  ["فول مقلي", "Roasted Fava Beans", "Fèves Grillées", "legumes", "tunisian", 390, 26, 55, 5, 30, { fiber: 18, sugar: 2, sodium: 450, aliases: ["فول محمص", "فول سوداني تونسي", "فول مقرمش"] }],
  ["بزورية", "Bazoula", "Bazoula", "legumes", "tunisian", 88, 5, 14, 1.5, 200, { fiber: 3.5, sugar: 1, sodium: 320, aliases: ["بزورة تونسية", "شوربة فول أخضر", "بازولا"] }],
  ["عدس بالشعير", "Lentil Barley Soup", "Soupe Lentilles-Orge", "legumes", "tunisian", 82, 4.5, 13, 1, 250, { fiber: 3.5, sugar: 1, sodium: 350, aliases: ["عدس بالشيلم", "شوربة عدس وصحة", "عدس بشعير"] }],
];
