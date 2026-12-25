import { dishFromRow, type Dish } from './types'

/**
 * Vegetarian Indian and everyday foods.
 * name|unit|grams in one|kcal|protein|carbs|fat, the last four per 100 g.
 * The values are estimates for typical home cooking, not lab measurements. Recipes vary a lot.
 */
const ROWS = `
Roti (phulka)|piece|40|264|9|51|3
Chapati with ghee|piece|45|310|8.5|47|9.5
Paratha (plain)|piece|80|325|7|45|13
Aloo paratha|piece|130|245|5|34|10
Paneer paratha|piece|130|285|10|30|14
Gobi paratha|piece|130|220|5|29|9.5
Methi paratha|piece|90|300|7.5|40|12
Puri|piece|25|400|7|44|22
Bhatura|piece|80|340|8|46|14
Naan|piece|90|300|9|52|6
Butter naan|piece|100|345|9|50|12
Tandoori roti|piece|70|280|9|55|2.5
Missi roti|piece|60|300|11|45|9
Makki di roti|piece|80|280|6|44|9
Bajra roti|piece|60|290|8|50|6
Jowar roti|piece|60|260|7.5|52|2.5
Ragi roti|piece|70|235|5.5|44|4
Thepla|piece|45|320|8|44|12
Kulcha|piece|90|310|8.5|53|7
White bread|slice|28|265|9|49|3.2
Brown bread|slice|30|250|10|43|3.5
Pav|piece|40|290|8.5|52|5
Steamed rice|katori|150|130|2.7|28|0.3
Brown rice|katori|150|123|2.7|26|1
Jeera rice|katori|150|165|3|29|4
Vegetable pulao|katori|150|160|3.5|26|4.5
Matar pulao|katori|150|170|4|29|4
Vegetable biryani|plate|300|170|4|25|6
Curd rice|katori|180|130|3.5|20|4
Lemon rice|katori|150|180|3.2|28|6
Tamarind rice|katori|150|190|3.5|30|6.5
Tomato rice|katori|150|160|3|27|4.5
Khichdi|katori|180|120|4.5|19|3
Dal khichdi with ghee|katori|180|145|5|20|5
Vegetable fried rice|plate|250|170|3.5|27|5.5
Dalia (savoury)|katori|180|110|3.5|18|2.5
Dalia with milk|katori|200|120|4.5|18|3.5
Quinoa (cooked)|katori|150|120|4.4|21|1.9
Dal tadka|katori|150|100|5|12|3.5
Dal makhani|katori|150|185|6.5|16|10.5
Dal fry|katori|150|115|5.5|13|4.5
Moong dal|katori|150|80|5.5|11|1.5
Masoor dal|katori|150|95|6|13|2
Chana dal|katori|150|115|6|16|3
Toor dal (plain)|katori|150|90|5.5|13|1.5
Panchmel dal|katori|150|110|6|14|3.5
Sambar|katori|150|65|3|9|2
Rasam|katori|150|30|1|5|0.8
Rajma|katori|150|140|7|18|4.5
Chole|katori|150|165|7.5|20|6.5
Kala chana curry|katori|150|130|7|17|4
Lobia curry|katori|150|120|7|16|3
Kadhi|katori|150|85|3|8|4.5
Kadhi pakora|katori|180|130|4|11|8
Sprouts salad|katori|100|100|7|17|0.6
Boiled chickpeas|katori|120|164|9|27|2.6
Paneer (raw)|piece|25|290|18|4|22
Paneer butter masala|katori|150|220|8|9|17
Shahi paneer|katori|150|235|8.5|9|18
Kadai paneer|katori|150|200|9|8|15
Palak paneer|katori|150|150|8|6|10.5
Matar paneer|katori|150|165|7.5|10|11
Paneer bhurji|katori|120|240|13|7|18
Paneer tikka|piece|35|220|14|7|15
Malai kofta|katori|150|230|6|15|16
Soya chunk curry|katori|150|120|11|9|4.5
Soya chaap (tandoori)|piece|60|190|15|12|9
Tofu (raw)|piece|50|120|13|2.5|7
Aloo gobi|katori|130|105|2.5|12|5.5
Aloo matar|katori|150|115|3|15|5
Jeera aloo|katori|130|150|2.5|21|6.5
Aloo bhaji|katori|130|120|2|17|5
Dum aloo|katori|150|145|2.5|16|8
Bhindi masala|katori|120|120|2.5|10|8
Baingan bharta|katori|150|95|2|9|6
Mixed vegetable curry|katori|150|95|2.5|10|5
Lauki sabzi|katori|150|65|1.2|6|4
Tinda sabzi|katori|150|70|1.5|7|4
Turai sabzi|katori|150|65|1.5|6|4
Kaddu sabzi|katori|150|85|1.5|11|4
Cabbage matar|katori|120|90|3|9|5
Gajar matar|katori|130|100|3|12|4.5
Beans poriyal|katori|100|95|2.5|9|5.5
Methi aloo|katori|130|125|3|15|6
Sarson ka saag|katori|150|100|3.5|8|6
Palak sabzi|katori|150|75|3|5|5
Karela sabzi|katori|100|110|2|10|7
Arbi masala|katori|120|150|2|22|6
Mushroom masala|katori|150|95|3.5|8|6
Capsicum besan sabzi|katori|120|130|4.5|12|7
Vegetable korma|katori|150|140|3|12|9
Undhiyu|katori|150|160|4|16|9
Avial|katori|150|110|2.5|9|7.5
Stir-fried vegetables|katori|130|80|2.5|8|4.5
Idli|piece|40|135|4.5|28|0.5
Rava idli|piece|50|165|4.5|27|4.5
Plain dosa|piece|80|200|4.5|33|5.5
Masala dosa|piece|180|170|4|24|6.5
Rava dosa|piece|90|230|5|32|9
Neer dosa|piece|50|150|2.5|31|1.8
Uttapam|piece|120|180|5|30|4.5
Medu vada|piece|45|300|10|30|16
Appam|piece|60|160|3|32|2
Pesarattu|piece|100|170|8|24|4.5
Upma|katori|150|140|3.5|20|5
Pongal|katori|170|150|4.5|20|6
Puttu|piece|100|190|4|38|2
Coconut chutney|tbsp|20|200|3|8|18
Poha|plate|200|135|2.8|23|3.5
Besan chilla|piece|80|190|9|20|8
Moong dal chilla|piece|80|165|9|20|5.5
Oats porridge with milk|katori|200|105|4.5|14|3.5
Masala oats|katori|200|90|3|14|2.5
Muesli with milk|katori|200|140|5|21|4
Cornflakes with milk|katori|200|120|4|20|2.5
Vegetable sandwich|piece|120|200|6|28|7
Grilled cheese sandwich|piece|130|300|11|28|16
Vegetable uttapam (rava)|piece|120|170|4.5|27|5
Dhokla|piece|35|160|7|23|4.5
Handvo|piece|80|200|7|26|8
Sabudana khichdi|katori|150|195|3|32|6.5
Vermicelli upma|katori|150|150|3.5|24|4.5
Samosa|piece|80|310|5|32|18
Kachori|piece|60|390|7|39|23
Pakora|piece|25|315|7|28|19
Paneer pakora|piece|40|330|12|18|23
Vada pav|piece|150|260|6|35|11
Pav bhaji|plate|350|140|3|18|6.5
Bhel puri|plate|150|180|4.5|30|5
Sev puri|plate|150|220|4.5|28|10
Pani puri|piece|20|190|4|30|6.5
Dahi puri|plate|180|170|4.5|24|6
Aloo tikki|piece|70|200|3|26|9.5
Chole bhature|plate|350|230|6.5|29|10
Veg momos|piece|30|160|4.5|27|3.5
Paneer momos|piece|30|200|8|25|7.5
Spring roll|piece|60|250|5|30|12
Veg hakka noodles|plate|250|165|4|25|5.5
Veg manchurian|katori|150|160|3|17|9
Instant noodles (cooked)|bowl|250|140|3|20|5.5
Margherita pizza|slice|90|260|11|32|10
Veg pizza|slice|100|240|10|30|9
Veg burger|piece|170|240|6|32|10
French fries|serving|100|312|3.4|41|15
Popcorn (plain)|bowl|30|385|13|78|4.5
Roasted chana|handful|30|365|20|58|6
Roasted makhana|bowl|30|390|10|70|8
Namkeen mixture|handful|30|530|13|45|33
Potato chips|handful|25|540|6.5|52|34
Khakhra|piece|25|420|12|62|14
Murukku|piece|20|480|9|55|25
Marie biscuit|piece|6|440|7.5|76|12
Cream biscuit|piece|12|490|5|68|22
Rusk|piece|12|420|10|74|9
Milk (toned)|glass|250|60|3.2|4.8|3
Milk (full cream)|glass|250|87|3.3|4.9|6
Milk (skimmed)|glass|250|35|3.5|5|0.2
Soya milk (unsweetened)|glass|250|40|3.3|1.8|2
Curd (dahi)|katori|150|65|3.5|4.8|3.5
Greek yoghurt|katori|150|90|9|4|4
Buttermilk (chaas)|glass|250|25|1.5|2.5|1
Lassi (sweet)|glass|250|95|3|15|2.5
Lassi (salted)|glass|250|45|2.5|3.5|2.2
Raita|katori|150|70|3|6|3.5
Cheese slice|slice|20|310|18|6|24
Butter|tbsp|14|720|0.8|0.5|81
Ghee|tbsp|14|900|0|0|100
Masala chai with sugar|cup|150|73|2|10|2.7
Chai without sugar|cup|150|40|2|3.5|2
Coffee with milk and sugar|cup|150|75|2.2|10|2.8
Black coffee|cup|200|2|0.1|0|0
Green tea|cup|200|1|0|0.2|0
Filter coffee|cup|150|80|2.3|10|3
Nimbu pani (sweet)|glass|250|38|0.1|10|0
Coconut water|glass|250|20|0.7|3.7|0.2
Sugarcane juice|glass|250|70|0.2|17|0
Orange juice|glass|250|45|0.7|10|0.2
Mango shake|glass|250|100|3|17|2.8
Banana shake|glass|250|95|3.2|15|2.8
Soft drink|glass|250|42|0|10.6|0
Whey protein (powder)|serving|30|390|78|8|6
Banana|piece|100|89|1.1|23|0.3
Apple|piece|180|52|0.3|14|0.2
Mango|piece|200|60|0.8|15|0.4
Orange|piece|150|47|0.9|12|0.1
Papaya|katori|150|43|0.5|11|0.3
Watermelon|bowl|250|30|0.6|7.6|0.2
Muskmelon|bowl|250|34|0.8|8|0.2
Grapes|katori|120|69|0.7|18|0.2
Pomegranate|katori|120|83|1.7|19|1.2
Guava|piece|120|68|2.6|14|1
Pineapple|katori|130|50|0.5|13|0.1
Pear|piece|170|57|0.4|15|0.1
Chikoo|piece|100|83|0.4|20|1.1
Litchi|piece|12|66|0.8|17|0.4
Dates|piece|8|282|2.5|75|0.4
Green salad|katori|100|25|1.2|5|0.2
Cucumber|piece|200|15|0.7|3.6|0.1
Tomato|piece|100|18|0.9|3.9|0.2
Carrot|piece|70|41|0.9|10|0.2
Boiled potato|piece|100|87|1.9|20|0.1
Sweet potato (boiled)|piece|130|86|1.6|20|0.1
Boiled corn|piece|150|96|3.4|21|1.5
Almonds|piece|1.2|580|21|22|50
Cashews|piece|1.6|555|18|30|44
Walnuts|piece|4|654|15|14|65
Peanuts (roasted)|handful|30|570|25|18|49
Peanut butter|tbsp|16|590|25|20|50
Raisins|handful|20|300|3|79|0.5
Chia seeds|tbsp|12|486|17|42|31
Flax seeds|tbsp|10|534|18|29|42
Gulab jamun|piece|40|320|4.5|46|13
Rasgulla|piece|45|185|4|40|1.5
Jalebi|piece|30|380|2.5|65|12
Besan ladoo|piece|40|480|9|52|27
Motichoor ladoo|piece|40|420|6|58|19
Kaju katli|piece|15|460|10|55|23
Barfi|piece|30|400|8|50|19
Rice kheer|katori|150|130|3.5|20|4
Sooji halwa|katori|120|300|3.5|40|14
Gajar halwa|katori|120|220|3.5|28|11
Ice cream (vanilla)|katori|100|207|3.5|24|11
Kulfi|piece|70|230|5|24|13
Milk chocolate|piece|10|535|7.6|59|30
Sugar|tsp|5|400|0|100|0
Jaggery|tsp|7|383|0.4|98|0.1
Honey|tsp|7|304|0.3|82|0
Jam|tbsp|20|270|0.4|67|0.1
Mixed pickle|tsp|8|180|1.5|8|16
Green chutney|tbsp|15|60|2|8|2
Tamarind chutney|tbsp|20|180|1|44|0.3
Tomato ketchup|tbsp|17|112|1.3|26|0.2
Mayonnaise (eggless)|tbsp|15|600|1|8|63
Papad (roasted)|piece|13|370|25|55|3
Cooking oil|tbsp|14|884|0|0|100
Quinoa (dry)|katori|85|368|14|64|6
Rolled oats (dry)|katori|45|389|17|66|7
Boiled rajma|katori|130|127|8.7|23|0.5
Green peas (boiled)|katori|100|84|5.4|16|0.2
Capsicum|piece|100|20|0.9|4.6|0.2
Coriander leaves|tbsp|5|23|2.1|3.7|0.5
Mint leaves|tbsp|5|44|3.3|8|0.7
Lemon juice|tsp|5|22|0.4|6.9|0.2
Olive oil|tsp|5|884|0|0|100
Pumpkin seeds|tbsp|9|559|30|11|49
Cinnamon powder|tsp|2|247|4|57|1.2
Cumin powder|tsp|2|375|18|44|22
Dried oregano|tsp|1|265|9|45|4.3
Black pepper powder|tsp|2|251|10|46|3.3
Chilli flakes|tsp|2|318|12|30|17
`

export const BUILT_IN_DISHES: readonly Dish[] = ROWS.trim().split('\n').map(dishFromRow)
