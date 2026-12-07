import {Html} from '@react-three/drei'

import {CARD_POSITION, CARD_ROTATION, CARD_WIDTH, CARD_HEIGHT} from '../menuCardPlacement.ts'
import {CATEGORIES, MEALS, type MealId} from '../meals.ts'

// The menu's text comes from meals.ts (categories, and the meals in each)

export default function MenuCard({onSelect, interactive, highlighted}: {
    onSelect: (id: MealId) => void
    /** false = clicks pass through to the 3D card underneath (used to zoom in) */
    interactive: boolean
    /** soft glow, e.g. while the mouse is over the card from the seat */
    highlighted: boolean
}) {
    return (
        <Html
            transform
            distanceFactor={1}
            position={CARD_POSITION}
            rotation={CARD_ROTATION}
            zIndexRange={[100, 0]} // stay under the top bar, popups and loading screen
            wrapperClass="view-shifted" // follows the camera's lens shift (CameraRig)
            pointerEvents={interactive ? 'auto' : 'none'}
        >
            <div
                style={{width: CARD_WIDTH, height: CARD_HEIGHT}}
                className={`select-none bg-[#f5ecd7] text-[#3a1d12] font-serif p-6
                    transition-[box-shadow,filter] duration-300 ease-out
                    ${highlighted ? 'shadow-[0_0_90px_25px_rgba(255,210,140,0.45)] brightness-110' : 'shadow-none'}`}
            >
                {/* double border, like a printed menu */}
                <div className="h-full border-[6px] border-[#7a2e1f] p-3">
                    <div className="h-full border-2 border-[#7a2e1f] px-8 py-10 flex flex-col">

                        <header className="text-center">
                            <p className="text-2xl tracking-[0.4em] uppercase text-[#7a2e1f]">Cafe</p>
                            <h1 className="text-[5rem] leading-none font-bold">WTF</h1>
                            <p className="text-2xl italic mt-1">Where's the Food?</p>
                            {/* a short welcome under the name */}
                            <p className="text-[21px] leading-snug mt-4 mx-6 text-[#3a1d12]/80">
                                Here at Cafe Where's the Food, we serve information about food in the Philippines.
                                Specifically, we answer one question: can the Filipino budget afford healthy food?
                            </p>
                        </header>

                        <div className="flex-1 flex flex-col justify-evenly mt-4">
                            {CATEGORIES.map((category) => (
                                <section key={category.id}>
                                    {/* category heading between two lines */}
                                    <div className="flex items-center gap-4 mb-1">
                                        <span className="flex-1 border-t-2 border-[#7a2e1f]/60"/>
                                        <h2 className="text-2xl uppercase tracking-[0.35em] text-[#7a2e1f]">{category.label}</h2>
                                        <span className="flex-1 border-t-2 border-[#7a2e1f]/60"/>
                                    </div>
                                    <ul>
                                        {MEALS.filter((meal) => meal.category === category.id).map((meal) => (
                                            <li key={meal.id}>
                                                <button
                                                    type="button"
                                                    onClick={() => onSelect(meal.id)}
                                                    className="w-full text-left cursor-pointer rounded-lg px-3 py-1.5 text-[28px] leading-tight font-semibold transition-colors hover:bg-[#7a2e1f]/10"
                                                >
                                                    {meal.name}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            ))}
                        </div>

                    </div>
                </div>
            </div>
        </Html>
    )
}
