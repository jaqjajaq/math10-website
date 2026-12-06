import {useEffect, useState} from 'react'

import {MEALS, getMeal, type MealId} from '../meals.ts'

/** The text zone on the right side of the meal view. */
export default function MealPanel({mealId, showChart, onShowChart, onPrev, onNext}: {
    mealId: MealId
    showChart: boolean
    onShowChart: (show: boolean) => void
    onPrev: () => void
    onNext: () => void
}) {
    const meal = getMeal(mealId)
    const position = MEALS.findIndex((m) => m.id === mealId) + 1
    const [visible, setVisible] = useState(false)

    // flip to visible after the first paint so the slide-in transition has a start state
    useEffect(() => {
        const id = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)))
        return () => cancelAnimationFrame(id)
    }, [])

    return (
        <aside
            className={`fixed top-32 bottom-28 right-8 z-[999] w-[min(34rem,45vw)] flex flex-col
                bg-[#f5ecd7] text-[#3a1d12] font-serif rounded-lg border-4 border-[#7a2e1f] shadow-2xl
                transition-all duration-500 ease-out
                ${visible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12'}`}
        >
            <header className="px-8 pt-6 pb-4 border-b-2 border-[#7a2e1f]/40">
                <div className="flex items-start justify-between gap-4">
                    <h2 className="text-4xl font-bold leading-tight">{meal.name}</h2>
                    {/* switch between the 3D graph and the flat 2D chart, only if this meal has a chart */}
                    {meal.image && (
                        <div className="flex shrink-0 rounded-md border-2 border-[#7a2e1f] overflow-hidden font-sans text-sm">
                            {([['3D', false], ['Chart', true]] as const).map(([label, chart]) => (
                                <button
                                    key={label}
                                    type="button"
                                    onClick={() => onShowChart(chart)}
                                    className={`px-3 py-1 cursor-pointer transition-colors ${
                                        showChart === chart
                                            ? 'bg-[#7a2e1f] text-[#f5ecd7]'
                                            : 'text-[#7a2e1f] hover:bg-[#7a2e1f]/10'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </header>

            {/* only this part scrolls; key = start at the top again for every meal */}
            <div key={meal.id} className="flex-1 min-h-0 overflow-y-auto px-8 py-6 flex flex-col gap-3 animate-fade-in">
                {meal.body.map((block, i) =>
                    typeof block === 'string' ? (
                        <p key={i} className="leading-relaxed">{block}</p>
                    ) : (
                        <ul key={i} className="list-disc pl-6 flex flex-col gap-1 leading-relaxed">
                            {block.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                    )
                )}
                {meal.sources && (
                    <p className="text-sm text-[#3a1d12]/60 mt-2">
                        {meal.sources.length > 1 ? 'Sources' : 'Source'}: {meal.sources.join('; ')}
                    </p>
                )}
            </div>

            {/* go through the menu without going back to it (also the ← → keys) */}
            <footer className="flex items-center justify-between gap-2 px-6 py-3 border-t-2 border-[#7a2e1f]/40 font-sans text-sm">
                <button
                    type="button"
                    onClick={onPrev}
                    className="cursor-pointer rounded-md border-2 border-[#7a2e1f] px-3 py-1 text-[#7a2e1f] hover:bg-[#7a2e1f]/10 transition-colors"
                >
                    ← Previous
                </button>
                <span className="text-[#3a1d12]/60">{position} / {MEALS.length}</span>
                <button
                    type="button"
                    onClick={onNext}
                    className="cursor-pointer rounded-md border-2 border-[#7a2e1f] px-3 py-1 bg-[#7a2e1f] text-[#f5ecd7] hover:brightness-125 transition-all"
                >
                    Next →
                </button>
            </footer>
        </aside>
    )
}
