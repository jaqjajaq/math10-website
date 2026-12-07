import { useEffect, useState } from "react";
import CloseButton from "./CloseButton.tsx";

interface ReferencesProps {
    onClose: () => void;
}

interface Reference {
    citation: string;
    usedFor: string; // what the source backs up on the site
    link?: string; // optional, shown as a link if added
}

// APA 7 list, alphabetical. The in-text citations in meals.ts and Receipt.tsx point here, so keep them matching.
// (Same author and year = add a, b: the PSA 2024 and 2026 sources are cited as 2024a/2024b and 2026a/2026b.)
// TODO(team): double-check the ones marked "check" (their pages couldn't be read automatically, or the date is unclear).
const references: Reference[] = [
    {
        citation: "Angeles-Agdeppa, I., Sun, Y., Denney, L., Tanda, K. V., Octavio, R. A. D., Carriquiry, A., & Capanzana, M. V. (2019). Food sources, energy and nutrient intakes of adults: 2013 Philippines National Nutrition Survey. Nutrition Journal.",
        usedFor: "What Filipino adults eat, and how much of it is rice",
        link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6785859/",
    },
    {
        citation: "Congressional Policy and Budget Research Department. (2026). Philippine rice supply, 2018 to 2024.", // check: title taken from the link
        usedFor: "Philippine rice supply",
        link: "https://cpbrd.congress.gov.ph/ff2026-02-philippine-rice-supply-2018-to-2024/",
    },
    {
        citation: "Department of Agriculture. (2026). Bantay Presyo.",
        usedFor: "Price of regular-milled rice (₱46.29/kg, November 2026)",
        link: "http://www.bantaypresyo.da.gov.ph/",
    },
    {
        citation: "Department of Health. (2021). Administrative Order No. 2021-0039: National policy on the elimination of industrially-produced trans-fatty acids for the prevention and control of non-communicable diseases.",
        usedFor: "Limit of 0 g trans fat per meal",
        link: "https://leap.unep.org/en/countries/ph/national-legislation/administrative-order-no-2021-0039-national-policy-elimination",
    },
    {
        citation: "Department of Science and Technology. (2014, August 5). FNRI's Pinggang Pinoy to guide Filipinos on how much to eat per meal.",
        usedFor: "Pinggang Pinoy food guide",
        link: "https://www.dost.gov.ph/knowledge-resources/news/34-2014-news/567-fnri-s-pinggang-pinoy-to-guide-filipinos-on-how-much-to-eat-per-meal",
    },
    {
        citation: "Department of Science and Technology–Food and Nutrition Research Institute. (2018). Philippine Dietary Reference Intakes 2015: Summary tables.",
        usedFor: "Daily calorie recommendations and the nutrient split per meal",
        link: "https://starbucks.ph/docs/PDRI-2018.pdf",
    },
    {
        citation: "Department of Social Welfare and Development. (2025). DSWD's Walang Gutom Program identifies beneficiaries based on PSA's Family Income and Expenditure Survey, updated CBMS database.", // check: the page gives no year, and its date may be 2026
        usedFor: "Walang Gutom Program and its ₱3,000 monthly food credits",
        link: "https://www.dswd.gov.ph/dswds-walang-gutom-program-identifies-beneficiaries-based-on-psas-family-income-and-expenditure-survey-updated-cbms-database/",
    },
    {
        citation: "Ferranco, R. B., & Weng, M. L. (2026, April 8). Carinderias hike prices, mull smaller servings as costs rise. The Philippine Star.",
        usedFor: "Carinderia meal prices in Metro Manila",
        link: "https://www.philstar.com/business/2026/04/08/2519335/carinderias-hike-prices-mull-smaller-servings-costs-rise",
    },
    {
        citation: "Food and Drug Administration. (2023). FDA Circular No. 2023-009: Adoption of the 2015 Philippine Dietary Reference Intakes (PDRI) as the new dietary standard.",
        usedFor: "The 2015 PDRI as the national dietary standard",
        link: "https://www.fda.gov.ph/fda-circular-no-2023-009-adoption-of-2015-philippine-dietary-reference-intakes-pdri-percent-recommended-energy-intakes-recommended-nutrient-intakes-rei-rni-as-the-new-dietary-standard-of-all-pr/",
    },
    {
        citation: "National Nutrition Council. (n.d.). Press release.", // check: page title couldn't be read
        usedFor: "Malnutrition and obesity findings from the 2025 FNRI survey",
        link: "https://nnc.gov.ph/%F0%9D%97%A5%F0%9D%97%98%F0%9D%97%94%F0%9D%97%97-%F0%9D%97%A3%F0%9D%97%A5%F0%9D%97%98%F0%9D%97%A6%F0%9D%97%A6-%F0%9D%97%A5%F0%9D%97%98%F0%9D%97%9F%F0%9D%97%98%F0%9D%97%94%F0%9D%97%A6%F0%9D%97%98/",
    },
    {
        citation: "Orense, C. L., et al. (2021). Updating of the Philippine Food Exchange Lists for meal planning.", // check: co-authors
        usedFor: "Nutrition of a serving of rice (Philippine Food Exchange Lists)",
        link: "https://www.researchgate.net/publication/356345062_Updating_of_the_Philippine_Food_Exchange_Lists_for_Meal_Planning",
    },
    {
        citation: "Panganiban, C. V. (2026, November 9). Caraga poverty rate drops to 7.8% in 2025. INQUIRER.net.",
        usedFor: "Poverty rates in 2025 (Caraga and national)",
        link: "https://newsinfo.inquirer.net/2338574/caraga-poverty-rate-drops-to-7-8-in-2025",
    },
    {
        citation: "Philippine Statistics Authority. (2024a). Occupational wage survey.",
        usedFor: "Average monthly income (₱21,544)",
    },
    {
        citation: "Philippine Statistics Authority. (2024b). 2023 full year official poverty statistics [Press release].",
        usedFor: "Mean income per person by decile, 2023 (Table 2)",
        link: "https://psa.gov.ph/system/files/phdsd/Press%20Release_2023%20Full%20Year%20Poverty%20Statistics.pdf",
    },
    {
        citation: "Philippine Statistics Authority. (2026a). Consumer price index and inflation rate.",
        usedFor: "Food and overall inflation rates",
        link: "https://psa.gov.ph/price-indices/cpi-ir",
    },
    {
        citation: "Philippine Statistics Authority. (2026b). Family Income and Expenditure Survey (FIES).",
        usedFor: "Monthly food budget for a family of five (₱10,161)",
        link: "https://psa.gov.ph/statistics/income-expenditure/fies",
    },
    {
        citation: "Republic Act No. 11037. (2018). Masustansyang Pagkain para sa Batang Pilipino Act.",
        usedFor: "National Feeding Program",
        link: "https://www.lawphil.net/statutes/repacts/ra2018/ra_11037_2018.html",
    },
    {
        citation: "TaxCalculator.com.ph. (n.d.). Salary tax calculator.",
        usedFor: "Take-home pay after SSS, PhilHealth and Pag-IBIG, and the income tax threshold",
        link: "https://taxcalculator.com.ph/calculators/salary-tax",
    },
];

const DURATION = 300; // keep in sync with duration-300 below

export default function References({ onClose }: ReferencesProps) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const id = requestAnimationFrame(() =>
            requestAnimationFrame(() => setVisible(true))
        );
        return () => cancelAnimationFrame(id);
    }, []);

    function handleClose() {
        setVisible(false);
        setTimeout(onClose, DURATION);
    }

    return (
        <div
            className={`fixed inset-8 p-4 z-[999] text-white bg-rose-800/60 backdrop-blur-3xl rounded-lg flex flex-col
                transition-all duration-300 ease-out p-10
                ${visible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-4"}`}
        >
            <div className="flex flex-row items-center justify-between">
                <h2 className="text-2xl font-serif font-bold">References</h2>
                <CloseButton onClick={handleClose} />
            </div>

            <div className="flex-1 overflow-auto mt-2 scrollbar-none">
                <ul className="flex flex-col gap-3">
                    {references.map((r) => (
                        <li
                            key={r.citation}
                            className="rounded-lg bg-white/10 p-3 flex flex-col"
                        >
                            <span className="font-semibold">{r.citation}</span>
                            <span className="text-sm text-white/70">{r.usedFor}</span>
                            {r.link && (
                                <a
                                    href={r.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm underline text-white/80 hover:text-white break-all"
                                >
                                    {new URL(r.link).hostname.replace(/^www\./, "")} ↗
                                </a>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
