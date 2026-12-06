import type { Course } from '../courses'
import { nextCourse } from '../courses'
import CloseButton from './CloseButton.tsx'
import MenuButton from './MenuButton.tsx'

interface CoursePanelProps {
    course: Course
    dishIndex: number
    onPrev: () => void
    onNext: () => void
    onOrder: (course: Course) => void
    onBack: () => void
}

/** The info card for the dish currently on the table. */
export default function CoursePanel({ course, dishIndex, onPrev, onNext, onOrder, onBack }: CoursePanelProps) {
    const dish = course.dishes[dishIndex]
    const isLastDish = dishIndex === course.dishes.length - 1
    const upNext = nextCourse(course.id)

    return (
        <div
            key={dish.id} // re-mount on every dish so the fade-in plays again
            className="fixed bottom-8 right-8 z-[999] w-[min(28rem,calc(100vw-4rem))] max-h-[calc(100vh-12rem)]
                text-white bg-rose-800/60 backdrop-blur-3xl rounded-lg p-6 flex flex-col gap-3 animate-fade-in"
        >
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs uppercase tracking-widest text-white/70">
                        
                    </p>
                    <p className="italic text-white/80">{course.question}</p>
                </div>
                <CloseButton onClick={onBack} />
            </div>

            <h2 className="text-2xl font-serif font-bold leading-tight">{dish.title}</h2>

            {/* only the text scrolls, so the buttons below stay visible */}
            <div className="min-h-0 overflow-auto flex flex-col gap-3 pr-1">
                {dish.body.map((block, i) =>
                    typeof block === 'string' ? (
                        <p key={i}>{block}</p>
                    ) : (
                        <ul key={i} className="list-disc pl-5 flex flex-col gap-1">
                            {block.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    )
                )}

                {dish.sources && (
                    <p className="text-sm text-white/70">
                        {dish.sources.length > 1 ? 'Sources' : 'Source'}: {dish.sources.join('; ')}
                    </p>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <MenuButton onClick={onBack}>Back to menu</MenuButton>
                <div className="flex gap-2">
                    {dishIndex > 0 && <MenuButton onClick={onPrev}>Previous</MenuButton>}
                    {!isLastDish && <MenuButton onClick={onNext}>Next dish →</MenuButton>}
                    {isLastDish && upNext && (
                        <MenuButton onClick={() => onOrder(upNext)}>Next: {upNext.label} →</MenuButton>
                    )}
                </div>
            </div>

            <p className="text-xs text-white/50">Drag to look around · ← → to switch dishes · Esc for the menu</p>
        </div>
    )
}
