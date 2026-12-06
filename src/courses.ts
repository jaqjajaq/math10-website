// All the text and graph models for the courses live here,
// so researchers can edit the content without touching any 3D code.

export type CourseId = 'appetizers' | 'mains' | 'dessert' | 'billout'

/** a paragraph, or a bullet list when it's an array of strings */
export type Block = string | string[]

export interface Dish {
    id: string
    /** shown as the heading of the info panel */
    title: string
    body: Block[]
    sources?: string[]
    /**
     * path of the graph model in /public.
     * Leave it out for text-only dishes: the last graph served in the course stays on the table.
     */
    model?: string
    /**
     * 'flat'     = graph lies on the table like a placemat (camera leans over it)
     * 'standing' = graph is a 3D object standing on the table
     */
    layout?: 'flat' | 'standing'
    scale?: number
}

export interface Course {
    id: CourseId
    /** name of the course, e.g. "Appetizer" */
    label: string
    /** the question this course answers */
    question: string
    dishes: Dish[]
}

export const COURSES: Course[] = [
    {
        id: 'appetizers',
        label: 'Appetizer',
        question: 'How much does a healthy meal cost?',
        dishes: [
            {
                id: 'healthy-meal',
                title: 'What is a healthy meal?',
                model: '/FoodCostGraph.glb',
                layout: 'flat',
                body: [
                    "A healthy meal combines a variety of nutrient-rich foods that maintain and build the body. The Department of Science and Technology's Food and Nutrition Research Institute (DOST-FNRI) recommends 2,530 kcal a day for males and 1,930 kcal a day for females. That averages to 2,230 kcal a day, or about 743 kcal per meal.",
                    'Based on the national dietary guidelines, each meal should be made up of:',
                    [
                        '55–75% carbohydrates (409–557 kcal, or 102–139 g)',
                        '10–15% protein (74–111 kcal, or 19–28 g)',
                        '15–30% total fat (111–223 kcal, or 12–25 g)',
                        'Less than 10% added sugar (under 74 kcal, or 19 g)',
                        '0 g trans fat',
                    ],
                ],
                sources: ['DOST-FNRI (2018)', 'Department of Health (2021)'],
            },
            {
                id: 'meal-cost',
                title: 'How much does a healthy meal cost?',
                model: '/FoodCostGraph.glb',
                layout: 'flat',
                body: [
                    'Here is a realistic, home-cooked meal that meets those targets:',
                    [
                        'Rice, 2 cups cooked: ₱6.94 (400 kcal, 92 g carbohydrates, 8 g protein). Regular-milled rice averaged ₱46.29/kg as of November 2026.',
                        'Tilapia, 1 medium: ₱20.67 at ₱172.29/kg (123 kcal, 24 g protein, 3 g fat)',
                        'Kangkong, 1 cup cooked: ₱11.00 (16 kcal, 3 g carbohydrates)',
                        'Banana, 1 medium: ₱9.94 (80 kcal, 20 g carbohydrates, 12 g natural sugar)',
                        'Extra virgin olive oil, 2.5 tsp for frying and sautéing: ₱13.75, from a ₱275 250 mL bottle (113 kcal, 12.5 g fat)',
                    ],
                    'Altogether, that is a 740 kcal meal with 115 g carbohydrates (62.9%), 33 g protein (18.0%), 15.5 g fat (19.1%), 12 g natural sugar (6.6% of calories) and 0 g trans fat, for about ₱62.30.',
                    'For students and workers who have no time to cook, carinderia servings in Metro Manila have risen to ₱40 for vegetable dishes and ₱70 for meat dishes, with rice at ₱12–15 per cup. A balanced carinderia meal comes to about ₱120.',
                ],
                sources: [
                    'Department of Agriculture, Bantay Presyo (2026)',
                    'Orense et al. (2021)',
                    'Ferranco & Weng (2026)',
                ],
            },
            {
                id: 'daily-budget',
                title: "What does the average Filipino's budget look like?",
                body: [
                    "According to the Philippine Statistics Authority's latest occupational wage survey (2024), the average Filipino earns ₱21,544 a month. After PhilHealth, Pag-IBIG and Social Security System (SSS) contributions, that drops to about ₱19,730. Income tax is not included, since the BIR only taxes salaries above ₱20,833.",
                    'As of November 2026, a family of five needs to set aside at least ₱10,161 a month for food. That is ₱2,032 per person each month, or only about ₱22.58 per meal.',
                ],
                sources: ['Philippine Statistics Authority (2024)', 'Philippine Statistics Authority (2026)'],
            },
            {
                id: 'afford',
                title: 'Can they afford it?',
                model: '/FoodAllocGraph.glb',
                layout: 'standing',
                scale: 0.75,
                body: [
                    'No. The food budget allows about ₱22.58 per meal, but a healthy home-cooked meal costs about ₱62.30, nearly three times as much. A carinderia meal, at around ₱120, costs more than five times the budget.',
                    'Over a full day, three healthy meals cost about ₱187 at home or ₱360 from a carinderia, against a daily food budget of about ₱68.',
                ],
                sources: ['Philippine Statistics Authority (2026)'],
            },
        ],
    },
    {
        id: 'mains',
        label: 'Main Course',
        question: 'What do Filipinos actually eat?',
        dishes: [
            {
                id: 'food-intake',
                title: 'What does the average Filipino eat in a day?',
                model: '/FoodIntakeGraph.glb',
                layout: 'flat',
                body: [
                    "According to a 2023 study, rice makes up 34.6% of the average Filipino's daily food intake and provides 58% of their total daily energy. Vegetables (14.8%) and fish (11.1%) each make up less than 15%.",
                ],
                sources: ['GovPH (n.d.)'],
            },
            {
                id: 'diet-health',
                title: 'How healthy is the average Filipino diet?',
                body: [
                    "Not very. Getting 58% of daily energy from rice is too heavy a carbohydrate load, while vegetables and fish don't get the attention their health benefits deserve.",
                    "This imbalance has led to both malnutrition, which causes stunting among children, and obesity, as found in the National Nutrition Council's 2025 FNRI survey.",
                ],
                sources: ['GovPH (n.d.)'],
            },
            {
                id: 'inflation',
                title: 'How have prices changed over time?',
                model: '/InflationGraph.glb',
                layout: 'flat',
                body: [
                    'Inflation for alcoholic beverages (6.6%) and restaurants (7.7%) is trending upward.',
                    'Overall food inflation is slowly trending down, especially for fish, vegetables, tubers, plantains, cooking bananas and pulses.',
                ],
                sources: ['Philippine Statistics Authority (2026)'],
            },
            {
                id: 'food-inflation',
                title: 'Which foods are rising the fastest?',
                model: '/FoodInflationGraph.glb',
                layout: 'flat',
                body: [
                    'Even with food inflation slowing overall, some items are still rising much faster year on year:',
                    [
                        'Rice: 20.7%',
                        'Corn: 19.3%',
                        'Flour products (bread, bakery products, pasta, etc.): 4.7%',
                        'Fruits and nuts: 10.8%',
                        'Ready-made food and other food products: 3.9%',
                    ],
                ],
                sources: ['Philippine Statistics Authority (2026)'],
            },
        ],
    },
    {
        id: 'dessert',
        label: 'Dessert',
        question: 'What can be done?',
        dishes: [
            {
                id: 'affordable-food',
                title: 'Which healthy foods are affordable?',
                body: [
                    'Rice paired with tilapia, eggs, monggo and local vegetables like kangkong and kalabasa makes for healthier home-cooked meals. These are a budget-friendly alternative to ready-made carinderia meals, which can cost around ₱120. Families can also choose vegetables and proteins based on what is in season and on market prices, keeping meals nutritious without overspending.',
                    'Some affordable, nutritious meal ideas:',
                    [
                        'Monggo with malunggay',
                        'Sautéed kangkong with rice',
                        'Boiled eggs with vegetables',
                        'Grilled tilapia',
                        'Kalabasa or sweet potato dishes',
                    ],
                    'Bananas and papayas are budget-friendly fruits, and tofu is a cheaper alternative to meat. These common ingredients can be mixed and matched into simple, balanced meals without relying on expensive or imported products.',
                ],
            },
            {
                id: 'government-now',
                title: 'What is the government doing?',
                body: [
                    'The government promotes healthy eating through Pinggang Pinoy, a visual guide to proper food portions developed by DOST-FNRI with the Department of Health (DOH), the World Health Organization and the National Nutrition Council.',
                    'It also runs the National Feeding Program under Republic Act No. 11037, which provides fortified meals and milk to undernourished children in schools and daycare centers, and encourages vegetable gardening through Gulayan sa Paaralan.',
                ],
                sources: ['DOST-FNRI (2014)', 'Republic Act No. 11037 (2018)'],
            },
            {
                id: 'government-next',
                title: 'What could the government do next?',
                body: [
                    [
                        'Make healthy food more affordable through financial assistance or discounts on basic nutritious ingredients like rice, vegetables, eggs and fish, especially for low-income families.',
                        'Expand the Walang Gutom Program, which gives eligible families ₱3,000 a month in food credits for nutritious food.',
                        'Strengthen partnerships with local farmers to keep fresh produce affordable.',
                    ],
                ],
                sources: ['DSWD (2025)'],
            },
        ],
    },
    {
        id: 'billout',
        label: 'Bill Out',
        question: 'So, can the Filipino budget afford healthy food?',
        dishes: [
            // TODO(team): this recap was written from the numbers above. Edit it into your final answer.
            {
                id: 'the-bill',
                title: 'The bill',
                model: '/FoodAllocGraph.glb',
                layout: 'standing',
                scale: 0.75,
                body: [
                    'For one meal:',
                    [
                        'Healthy home-cooked meal: ₱62.30',
                        'Carinderia meal: about ₱120',
                        'Food budget per person: ₱22.58',
                    ],
                    "On the food budget alone, the average Filipino can't afford a healthy meal. Staples like rice keep getting more expensive, so cooking simple meals from affordable ingredients and stronger government support are the most realistic ways to close the gap.",
                ],
            },
        ],
    },
]

export function getCourse(id: CourseId): Course {
    return COURSES.find((c) => c.id === id)!
}

export function nextCourse(id: CourseId): Course | undefined {
    const i = COURSES.findIndex((c) => c.id === id)
    return COURSES[i + 1]
}

export type ServedDish = Dish & { model: string }

/** the graph on the table for a dish: its own, or the last one served earlier in the course */
export function servedDish(course: Course, dishIndex: number): ServedDish | null {
    for (let i = dishIndex; i >= 0; i--) {
        const d = course.dishes[i]
        if (d.model) return d as ServedDish
    }
    return null
}
