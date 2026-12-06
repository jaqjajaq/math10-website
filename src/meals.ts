// The menu: categories, and the meals in each one.
// Each meal's name is the question it answers. It comes with a dish on the table
// (a 3D graph, its 2D chart, or an empty plate) and the research shown in the text zone.
// Edit the text here. The layout lives in components/MenuCard.tsx and components/MealPanel.tsx.

/** a paragraph, or a bullet list when it's an array of strings */
export type Block = string | string[]

export type CategoryId = 'appetizers' | 'mains' | 'dessert'

export const CATEGORIES: { id: CategoryId; label: string }[] = [
    {id: 'appetizers', label: 'Appetizers'},
    {id: 'mains', label: 'Main Course'},
    {id: 'dessert', label: 'Dessert'},
]

export interface Meal {
    id: string
    category: CategoryId
    /** the question this meal answers, shown on the menu and as the text zone's title */
    name: string
    body: Block[]
    sources?: string[]
    /** graph model in /public. Leave it out to serve an empty plate. */
    model?: string
    /** flat 2D version of the graph, shown when "Chart" is picked instead of "3D" */
    image?: string
    /**
     * 'flat' (default) = lies on the table like a placemat, camera looks straight down
     * 'standing'       = stands up on the table (FoodAllocGraph), camera looks from the side
     */
    layout?: 'flat' | 'standing'
    scale?: number
    /**
     * Serve the pizza (pie chart) on a round plate, with its labels written on the table around it.
     * The model's own square board and labels are hidden.
     */
    plate?: PlateLabels
    /** a line chart drawn in sauce on a round plate, instead of a 3D model (see components/SauceChart.tsx) */
    sauce?: SauceChartData
    /** labels written on top of a bar chart model (the BBQ skewers) */
    bars?: BarLabels
}

/**
 * Labels for a bar chart model, in the model's own units as seen from the top-down meal camera
 * (x: + is right, y: + is up, 0, 0 is the model's middle).
 */
export interface BarLabels {
    title: string
    subtitle?: string
    /** y of the model's top edge; the title goes above it */
    top: number
    /** x where the bars start (the value 0) */
    start: number
    /** x where the skewers start on the left; the names go just left of this */
    stickLeft: number
    /** from top to bottom: each bar's name, its value, the y it sits at, and the x where it ends */
    bars: { name: string; value: string; y: number; end: number }[]
    /** the x axis under the bars: tick values, how far apart 1 unit of value is, and where it sits */
    axis: { label: string; ticks: number[]; perUnit: number; y: number }
}

// positions measured from FoodAllocGraph_BBQ.glb (each skewer's yellow marker is where its bar ends)
const BBQ_ALLOCATION_LABELS: BarLabels = {
    title: 'Food Budget vs. Three Healthy Meals',
    subtitle: 'per person, per day',
    top: 1.16,
    start: -0.78,
    stickLeft: -1.11,
    bars: [
        {name: 'PSA food allocation', value: '₱67.74', y: 0.375, end: -0.44},
        {name: 'Healthy home-cooked meals', value: '₱186.90', y: 0, end: 0.18},
        {name: 'Healthy carinderia meals', value: '₱360.00', y: -0.375, end: 1.1},
    ],
    // ₱0 is at `start` and ₱360 at the carinderia marker (1.1), so each peso is (1.1 + 0.78) / 360
    axis: {label: 'Price (₱)', ticks: [0, 100, 200, 300], perUnit: 1.88 / 360, y: -0.6},
}

/** a line chart drawn in sauce on a plate */
export interface SauceChartData {
    title: string
    /** labels along the bottom, one per point */
    xLabels: string[]
    /** the value at the top of the chart (the bottom is 0) */
    yMax: number
    /** a faint grid line (and a label on the left) every this many units */
    yStep: number
    unit: string
    series: { name: string; color: string; values: number[] }[]
    /** write each point's value next to it (nice when there's only one line) */
    pointLabels?: boolean
}

// values read off the team's charts (public/graphs); double-check against the PSA data
const YOY_INFLATION_SAUCE: SauceChartData = {
    title: 'Average Year-on-Year Inflation Rate',
    xLabels: ['2021', '2022', '2023', '2024', '2025', '2026'],
    yMax: 8,
    yStep: 2,
    unit: '%',
    series: [{name: 'Inflation', color: '#c2281d', values: [3.9, 5.8, 6.0, 3.2, 1.7, 5.8]}],
    pointLabels: true,
}

const FOOD_ITEMS_INFLATION_SAUCE: SauceChartData = {
    title: 'Food Items Inflation, 2026',
    xLabels: ['Aug', 'Sep', 'Oct'],
    yMax: 25,
    yStep: 5,
    unit: '%',
    series: [
        {name: 'Rice', color: '#3f74d1', values: [19.4, 20.3, 20.7]},
        {name: 'Corn', color: '#d13b2f', values: [17.3, 17.3, 19.3]},
        {name: 'Fruits and nuts', color: '#2f9a48', values: [5.8, 8.7, 10.8]},
        {name: 'Flour products', color: '#e6ad12', values: [4.3, 4.5, 4.7]},
        {name: 'Other food products', color: '#ef7b17', values: [3.0, 3.4, 3.9]},
    ],
}

/** labels written on the table around a pizza's plate */
export interface PlateLabels {
    title: string
    /** angle = where the label sits around the plate, in degrees: 0 = right, 90 = top, 180 = left, 270 = bottom */
    items: { name: string; value: string; angle: number }[]
    /** slice sizes in %, going clockwise from 12 o'clock (like the charts), used to draw the cut lines */
    slices: number[]
}

const MEAL_COST_LABELS: PlateLabels = {
    title: 'Cost of a Sample Healthy Meal by Ingredient',
    items: [
        {name: 'Tilapia', value: '₱20.67 · 33.2%', angle: 19},
        {name: 'Olive Oil', value: '₱13.75 · 22.1%', angle: 152},
        {name: 'Kangkong', value: '₱11.00 · 17.7%', angle: 194},
        {name: 'Banana', value: '₱9.94 · 16.0%', angle: 244},
        {name: 'Rice (2 cups)', value: '₱6.94 · 11.1%', angle: -31},
    ],
    slices: [33.2, 11.1, 16.0, 17.7, 22.1], // tilapia, rice, banana, kangkong, olive oil
}

const FOOD_INTAKE_LABELS: PlateLabels = {
    title: 'Filipino Daily Food Intake',
    items: [
        {name: 'Rice', value: '34.6%', angle: 19},
        {name: 'Vegetables', value: '14.8%', angle: -44},
        {name: 'Fish', value: '11.1%', angle: 239},
        {name: 'Others', value: '39.5%', angle: 163},
    ],
    slices: [34.6, 14.8, 11.1, 39.5], // rice, vegetables, fish, others
}

// In menu order. Previous / Next in the meal view goes through this list.
export const MEALS: Meal[] = [
    {
        id: 'healthy-meal',
        category: 'appetizers',
        name: 'What is a healthy meal?',
        model: '/FoodCostGraph.glb',
        plate: MEAL_COST_LABELS,
        image: '/graphs/healthy-meal-cost.png',
        body: [
            'A healthy meal combines a variety of nutrient-packed foods that maintain and build the body. To know what one looks like in numbers, we started with how much energy a person needs in a day.',
            "The Department of Science and Technology's Food and Nutrition Research Institute (DOST-FNRI) recommends 2,530 kcal a day for males and 1,930 kcal a day for females. Averaging the two gives 2,230 kcal a day, which, spread over three meals, comes to about 743 kcal per meal.",
            "Calories alone don't make a meal healthy, though. Based on the national dietary guidelines, those 743 kcal should be divided between the nutrients like this:",
            [
                "Carbohydrates: 55–75% of the meal's calories (409–557 kcal, or 102–139 g)",
                'Protein: 10–15% (74–111 kcal, or 19–28 g)',
                'Total fat: 15–30% (111–223 kcal, or 12–25 g)',
                'Added sugar: less than 10% (under 74 kcal, or 19 g)',
                'Trans fat: 0% (0 g)',
            ],
            "We used these targets to build the sample meal in the next dish, so that it isn't just cheap, but actually healthy.",
        ],
        sources: ['DOST-FNRI (2018)', 'Department of Health (2021)'],
    },
    {
        id: 'meal-cost',
        category: 'appetizers',
        name: 'How much does a healthy meal cost?',
        model: '/FoodCostGraph.glb',
        plate: MEAL_COST_LABELS,
        image: '/graphs/healthy-meal-cost.png',
        body: [
            'We came up with a sample home-cooked meal that meets those targets, in order to see what the price of a typical healthy meal would be.',
            "Let's start with rice, the staple carbohydrate on every Filipino's plate. As of November 2026, local regular-milled rice averages ₱46.29 per kilo, according to the Department of Agriculture's Bantay Presyo retail price monitoring. According to the Philippine Food Exchange Lists, half a cup of cooked rice has 100 calories, 23 g of carbohydrates and 2 g of protein. A realistic serving within the 743-calorie goal is 2 cups, which provides 400 calories, 92 g of carbohydrates, 8 g of protein and 0 g of fat, for around ₱6.94 when cooked at home.",
            'Next is protein, where the suggested intake is 19–28 g (74–111 calories) per meal. One affordable, everyday Filipino staple is tilapia. A medium-sized tilapia, priced at ₱172.29 per kilo, costs about ₱20.67 and provides 123 calories, 24 g of protein, 3 g of fat and 0 g of carbohydrates.',
            'Vegetables and fruit round out the remaining carbohydrates, fiber and micronutrients. One cup of cooked kangkong (₱11.00, 16 calories, 3 g of carbohydrates) and one medium banana (₱9.94, 80 calories, 20 g of carbohydrates and 12 g of natural sugars) bring the plate into balance.',
            'Finally, Filipinos frequently fry their dishes, so to be realistic, the meal includes 2.5 teaspoons of extra virgin olive oil for pan-searing and sautéing (₱13.75, from a ₱275, 250 mL bottle; 113 calories and 12.5 g of total fat). This meets the 12–25 g healthy fat requirement while keeping trans fat at 0 g.',
            'Adding all of these raw ingredients together gives a healthy, realistic, home-cooked 740-calorie meal with:',
            [
                '115 g of carbohydrates (62.9% of calories)',
                '33 g of protein (18.0%)',
                '15.5 g of total fat (19.1%)',
                '12 g of natural sugars (6.6%)',
                '0 g of trans fat',
            ],
            'All of that costs roughly ₱62.30. The tilapia is the most expensive part, about a third of the cost, while the rice, which fills most of the plate, is the cheapest.',
            "For students and workers who don't have time to cook and buy ready-to-eat meals instead, the price is much higher. According to Ferranco & Weng (2026), standard carinderia servings in Metro Manila have risen to ₱40 for vegetable dishes and ₱70 for meat dishes, with rice at ₱12–15 per cup. In total, a balanced, healthy meal from a carinderia would be pushing ₱120, almost double the home-cooked version.",
        ],
        sources: ['Department of Agriculture, Bantay Presyo (2026)', 'Orense et al. (2021)', 'Ferranco & Weng (2026)'],
    },
    {
        id: 'budget',
        category: 'appetizers',
        name: "What does the average Filipino's budget look like?",
        model: '/FoodAllocGraph_BBQ.glb',
        bars: BBQ_ALLOCATION_LABELS,
        image: '/graphs/psa-allocation-vs-cost.png',
        body: [
            'What a healthy meal costs only matters next to what people actually have to spend, so we looked at income first.',
            "In the Philippine Statistics Authority's latest occupational wage survey (2024), the average Filipino's monthly income is ₱21,544, before tax and other deductions. After mandatory contributions to PhilHealth, Pag-IBIG and the Social Security System (SSS), it falls to an estimated ₱19,730. We didn't subtract income tax, since the BIR only taxes salaries above ₱20,833.",
            "Not all of that can go to food. As of November 2026, the PSA says a family of five needs to allocate at least ₱10,161 a month for food. Broken down, that's ₱2,032 per person each month, or around ₱22.58 per meal, with three meals a day for 30 days.",
            "That ₱22.58 is the number to keep in mind: it's what the average Filipino has to work with every time they sit down to eat.",
        ],
        sources: ['Philippine Statistics Authority (2024)', 'Philippine Statistics Authority (2026)'],
    },
    {
        id: 'afford',
        category: 'appetizers',
        name: 'Can they afford it?',
        model: '/FoodAllocGraph_BBQ.glb',
        bars: BBQ_ALLOCATION_LABELS,
        image: '/graphs/psa-allocation-vs-cost.png',
        body: [
            "No. Put side by side, the numbers aren't close.",
            'The food budget allows about ₱22.58 per meal, but the healthy home-cooked meal from earlier costs ₱62.30, nearly three times as much. Buying a healthy meal from a carinderia, at around ₱120, costs more than five times the budget.',
            "Over a full day, the gap grows. Three healthy home-cooked meals cost about ₱187, and three from a carinderia about ₱360, against a daily food budget of only about ₱68. That's what the skewers on the table show.",
            "Over a month, it's even clearer. Eating healthy home-cooked meals every day costs about ₱5,607 per person, almost three times the ₱2,032 set aside for each person's food. For a family of five, that's about ₱28,035 a month, more than the average Filipino's entire take-home pay of ₱19,730.",
        ],
        sources: ['Philippine Statistics Authority (2024)', 'Philippine Statistics Authority (2026)'],
    },
    {
        id: 'food-intake',
        category: 'mains',
        name: 'What does the average Filipino eat in a day?',
        model: '/FoodIntakeGraph.glb',
        plate: FOOD_INTAKE_LABELS,
        image: '/graphs/filipino-daily-food-intake.png',
        body: [
            "To see what Filipinos actually eat, we looked at a 2023 study on the average Filipino's daily food intake.",
            "Rice accounts for 34.6% of an average Filipino's daily food intake, and it contributes 58% of their total daily energy intake. The food groups that matter most for a healthy diet make up far less: vegetables are only 14.8% of daily intake, and fish only 11.1%. Both are under 15%.",
            'Even combined, vegetables and fish (25.9%) make up less of the average plate than rice alone. The remaining 39.5% is everything else.',
        ],
        sources: ['GovPH (n.d.)'],
    },
    {
        id: 'diet',
        category: 'mains',
        name: 'How healthy is the average Filipino diet?',
        model: '/FoodIntakeGraph.glb',
        plate: FOOD_INTAKE_LABELS,
        image: '/graphs/filipino-daily-food-intake.png',
        body: [
            'Based on the study, the average Filipino diet is not that healthy.',
            "Rice taking up 58% of a Filipino's total daily energy intake is too big of a carbohydrate load. On its own, rice already passes the 55% minimum recommended for all carbohydrates combined, which leaves little room for other sources like fruits and vegetables.",
            "Meanwhile, other food groups such as vegetables and fish don't get as much attention as they need, given their health benefits. They're where much of a meal's protein, fiber, vitamins and minerals come from, which rice can't provide on its own.",
            "This imbalance has real effects. According to the National Nutrition Council's 2025 FNRI survey, it has resulted in both malnutrition, which causes stunting among children, and obesity.",
        ],
        sources: ['GovPH (n.d.)'],
    },
    {
        id: 'inflation',
        category: 'mains',
        name: 'How have prices changed over time?',
        sauce: YOY_INFLATION_SAUCE, // (3D model was /InflationGraph.glb)
        image: '/graphs/yoy-inflation.png',
        body: [
            "Prices haven't stood still either. The chart on the table shows the average year-on-year inflation rate in the Philippines from 2021 to 2026. It peaked at around 6% in 2022 and 2023, eased to its lowest point of 1.7% in 2025, then climbed back up to about 5.8% in 2026.",
            'Looking at food and drinks specifically:',
            [
                'Alcoholic beverages have an upward trend in inflation, now at 6.6%.',
                'Restaurants have an upward trend too, now at 7.7%. This matters for anyone relying on carinderias and other ready-to-eat meals, which were already the most expensive option.',
                'Food overall has a slow downward trend in inflation, especially fish, vegetables, tubers, plantains, cooking bananas and pulses.',
            ],
            "That last point is good news, but it doesn't apply to everything on the plate, as the next dish shows.",
        ],
        sources: ['Philippine Statistics Authority (2026)'],
    },
    {
        id: 'food-inflation',
        category: 'mains',
        name: 'Which foods are rising the fastest?',
        sauce: FOOD_ITEMS_INFLATION_SAUCE, // (3D model was /FoodInflationGraph.glb)
        image: '/graphs/food-items-inflation.png',
        body: [
            'Even with food inflation slowing overall, some food items are still rising much faster year on year:',
            [
                'Rice: 20.7%',
                'Corn: 19.3%',
                'Flour products (bread, bakery products, pasta, etc.): 4.7%',
                'Fruits and nuts: 10.8%',
                'Ready-made food and other food products: 3.9%',
            ],
            "Rice rising the fastest is the worst case for Filipino households. It's 34.6% of what the average Filipino eats and 58% of their daily energy, so a 20.7% jump in its price reaches almost every meal.",
            'Fruits and nuts rising 10.8% also makes the healthy parts of a meal more expensive, like the banana in our sample plate, which pushes healthy eating even further out of reach.',
        ],
        sources: ['Philippine Statistics Authority (2026)'],
    },
    {
        id: 'affordable-food',
        category: 'dessert',
        name: 'Which healthy foods are affordable?',
        body: [
            "Eating healthy on a tight budget isn't hopeless. Affordable options for healthier home-cooked meals include rice paired with tilapia, eggs, monggo, and locally available vegetables such as kangkong and kalabasa.",
            'These ingredients are a more budget-friendly alternative to buying ready-made carinderia meals, which can cost around ₱120. Families can also choose vegetables and protein sources based on seasonal availability and market prices, to keep their meals nutritious without spending too much.',
            'For affordable and nutritious meals, families can try:',
            [
                'Monggo with malunggay',
                'Sautéed kangkong with rice',
                'Boiled eggs with vegetables',
                'Grilled tilapia',
                'Kalabasa or sweet potato dishes',
            ],
            'Other budget-friendly choices include bananas and papayas for fruit, while tofu can serve as a more affordable alternative to meat. These are common ingredients that can be mixed and matched to create simple, balanced meals without relying on expensive or imported products.',
            "Even so, the sample meal in the appetizers, made from these same kinds of ingredients, still costs ₱62.30, well above the ₱22.58 budget. Smart shopping helps, but it can't close the gap on its own.",
        ],
    },
    {
        id: 'government-now',
        category: 'dessert',
        name: 'What is the government doing?',
        body: [
            'The Philippine government promotes healthy eating through programs such as Pinggang Pinoy, developed by the DOST-FNRI in collaboration with the Department of Health (DOH), the World Health Organization and the National Nutrition Council. It gives Filipinos a visual guide for choosing appropriate food portions on their plate.',
            'The government also implements the National Feeding Program under Republic Act No. 11037, which provides fortified meals and milk to undernourished children in schools and daycare centers. Alongside it, the Gulayan sa Paaralan program encourages vegetable gardening in schools.',
            "These programs teach people what a healthy plate looks like and feed those most at risk, especially children. What they don't do directly is lower the cost of a healthy meal for the average household, which is the gap this website is about.",
        ],
        sources: ['DOST-FNRI (2014)', 'Republic Act No. 11037 (2018)'],
    },
    {
        id: 'government-next',
        category: 'dessert',
        name: 'What could the government do next?',
        body: [
            'The government could make healthy food more affordable by:',
            [
                'Giving financial assistance or discounts on basic nutritious ingredients such as rice, vegetables, eggs and fish, especially for low-income families.',
                'Expanding the Walang Gutom Program, which provides eligible families with ₱3,000 in monthly food credits for nutritious food.',
                'Strengthening partnerships with local farmers to keep fresh produce affordable.',
            ],
            "For scale: ₱3,000 a month in food credits would raise a family of five's ₱10,161 food budget to ₱13,161, about ₱29.25 per person per meal. That's a real improvement, but still less than half the cost of the ₱62.30 healthy meal, which is why support like this works best together with lower prices on the ingredients themselves.",
        ],
        sources: ['DSWD (2025)'],
    },
]

export type MealId = string

export function getMeal(id: MealId): Meal {
    return MEALS.find((m) => m.id === id)!
}

/** the meal `step` places away in menu order, wrapping around at the ends */
export function stepMeal(id: MealId, step: number): MealId {
    const i = MEALS.findIndex((m) => m.id === id)
    return MEALS[(i + step + MEALS.length) % MEALS.length].id
}

export function categoryLabel(id: CategoryId): string {
    return CATEGORIES.find((c) => c.id === id)!.label
}
