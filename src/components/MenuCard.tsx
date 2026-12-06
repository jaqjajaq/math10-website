import {Html} from '@react-three/drei'

import {CARD_POSITION, CARD_ROTATION, CARD_WIDTH, CARD_HEIGHT} from '../menuCardPlacement.ts'

export type CourseId = 'appetizers' | 'mains' | 'dessert' // (bill out is its own button in App, not on the menu)

interface MenuItem {
    id: CourseId
    section: string
    name: string
    description: string
    price: string
}

// Edit the menu text here
const ITEMS: MenuItem[] = [
    {
        id: 'appetizers',
        section: 'Appetizer',
        name: 'Healthy Plate',
        description: 'What is a healthy meal, and how much does it cost?',
        price: '₱62.30',
    },
    {
        id: 'mains',
        section: 'Main Course',
        name: 'Filipino Plate',
        description: 'What do Filipinos actually eat?',
        price: '₱120.00',
    },
    {
        id: 'dessert',
        section: 'Dessert',
        name: 'Dessert',
        description: 'What can be done about it?',
        price: '₱22.58',
    },
]

export default function MenuCard({onSelect, interactive, highlighted}: {
    onSelect: (id: CourseId) => void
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
                            <p className="text-3xl tracking-[0.4em] uppercase text-[#7a2e1f]">Cafe</p>
                            <h1 className="text-[7rem] leading-none font-bold">WTF</h1>
                            <p className="text-3xl italic mt-2">Where's the Food?</p>
                            <div className="mx-auto mt-8 w-2/3 border-t-2 border-[#7a2e1f]"/>
                        </header>

                        <ul className="flex-1 flex flex-col justify-evenly">
                            {ITEMS.map((item) => (
                                <li key={item.id}>
                                    <button
                                        type="button"
                                        onClick={() => onSelect(item.id)}
                                        className="w-full text-left cursor-pointer rounded-lg px-4 py-3 transition-colors hover:bg-[#7a2e1f]/10"
                                    >
                                        <p className="text-3xl uppercase tracking-[0.3em] text-[#7a2e1f]">{item.section}</p>
                                        <div className="flex items-baseline">
                                            <span className="text-5xl font-bold">{item.name}</span>
                                            {/* dotted leader between name and price */}
                                            <span className="flex-1 mx-4 border-b-4 border-dotted border-[#3a1d12]/40"/>
                                            <span className="text-5xl font-bold">{item.price}</span>
                                        </div>
                                        <p className="text-4xl italic mt-2 text-[#3a1d12]/80">{item.description}</p>
                                    </button>
                                </li>
                            ))}
                        </ul>

                    </div>
                </div>
            </div>
        </Html>
    )
}
