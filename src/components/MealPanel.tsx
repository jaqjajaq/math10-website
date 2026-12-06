import {useEffect, useState} from 'react'

import type {CourseId} from './MenuCard.tsx'
import {MEALS} from '../meals.ts'

/** The scrollable text zone on the right side of the meal view. */
export default function MealPanel({course, showChart, onShowChart}: {
    course: CourseId
    showChart: boolean
    onShowChart: (show: boolean) => void
}) {
    const meal = MEALS[course]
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
                <p className="italic text-lg text-[#3a1d12]/80 mt-1">{meal.question}</p>
            </header>

            {/* only this part scrolls */}
            <div className="flex-1 min-h-0 overflow-y-auto px-8 py-6 flex flex-col gap-8">
                {meal.sections.map((section) => (
                    <section key={section.heading} className="flex flex-col gap-3">
                        <h3 className="text-2xl font-bold">{section.heading}</h3>
                        {section.body.map((block, i) =>
                            typeof block === 'string' ? (
                                <p key={i} className="leading-relaxed">{block}</p>
                            ) : (
                                <ul key={i} className="list-disc pl-6 flex flex-col gap-1 leading-relaxed">
                                    {block.map((item) => <li key={item}>{item}</li>)}
                                </ul>
                            )
                        )}
                        {section.sources && (
                            <p className="text-sm text-[#3a1d12]/60">
                                {section.sources.length > 1 ? 'Sources' : 'Source'}: {section.sources.join('; ')}
                            </p>
                        )}
                    </section>
                ))}
            </div>
        </aside>
    )
}
