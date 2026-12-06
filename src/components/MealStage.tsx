import {Suspense, useLayoutEffect, useMemo, useRef, useState} from 'react'
import {useFrame} from '@react-three/fiber'
import {Html, useGLTF, useTexture} from '@react-three/drei'
import * as THREE from 'three'

import {MEALS, getMeal, type Meal, type MealId, type PlateLabels, type BarLabels} from '../meals.ts'
import {MEAL_SPOT, FLAT_ON_TABLE} from '../cameraPoses.ts'
import RoundPlate from './RoundPlate.tsx'
import SauceChart from './SauceChart.tsx'

const SLIDE_FROM = 7 // starts this far to the left (+x) of its spot, off screen
const SLIDE_DELAY = 0.9 // seconds to wait before sliding in, so the camera zoom (CameraRig, 1s) is nearly done
const SPEED = 4 // higher = snappier slide
const EXIT_TIME = 0.8 // seconds a leaving meal stays around while it slides out
// (where the meal shows up on screen is MEAL_SCREEN in cameraPoses.ts)
const CHART_FRAME = {width: 3.5, depth: 2.4} // the 2D chart is scaled to fit this, same size as the 3D graphs

interface Slot {
    key: number
    meal: Meal
    leaving: boolean
}

/** meals with the same dish (same graph, or both plates) keep it on the table instead of swapping it */
const dishOf = (meal: Meal) => (meal.sauce ? `sauce:${meal.sauce.title}` : meal.model ?? 'plate')

/**
 * The meal on the table. When the meal changes to one with a different dish, the old dish slides back out
 * to the left while the new one slides in from the left.
 */
export default function MealStage({mealId, showChart}: {
    mealId: MealId | null
    /** true = show the meal's 2D chart image instead of the 3D graph (if it has one) */
    showChart: boolean
}) {
    const [slots, setSlots] = useState<Slot[]>([])
    const [current, setCurrent] = useState<MealId | null>(null)
    const nextKey = useRef(0)

    // meal changed: swap the dish, or keep it if the new meal uses the same one
    if (mealId !== current) {
        setCurrent(mealId)
        const meal = mealId ? getMeal(mealId) : null
        setSlots((prev) => {
            const staying = prev.find((s) => !s.leaving)
            if (meal && staying && dishOf(staying.meal) === dishOf(meal)) {
                return prev.map((s) => (s === staying ? {...s, meal} : s))
            }
            const leaving = prev.map((s) => ({...s, leaving: true}))
            return meal ? [...leaving, {key: nextKey.current++, meal, leaving: false}] : leaving
        })
    }

    function remove(key: number) {
        setSlots((prev) => prev.filter((s) => s.key !== key))
    }

    return (
        <>
            {slots.map((s) => (
                <Suspense key={s.key} fallback={null}>
                    <SlidingMeal meal={s.meal} leaving={s.leaving} showChart={showChart} onGone={() => remove(s.key)}/>
                </Suspense>
            ))}
        </>
    )
}

function SlidingMeal({meal, leaving, showChart, onGone}: {
    meal: Meal
    leaving: boolean
    showChart: boolean
    onGone: () => void
}) {
    const group = useRef<THREE.Group>(null)
    const servedAt = useRef<number | null>(null)
    const leftAt = useRef<number | null>(null)
    const gone = useRef(false)
    const {model, image, scale = 1} = meal
    const restX = MEAL_SPOT.x

    // start off screen to the left
    useLayoutEffect(() => {
        group.current?.position.set(restX + SLIDE_FROM, MEAL_SPOT.y, MEAL_SPOT.z)
    }, [restX])

    useFrame((state, dt) => {
        const g = group.current
        if (!g) return

        servedAt.current ??= state.clock.elapsedTime
        if (!leaving && state.clock.elapsedTime - servedAt.current < SLIDE_DELAY) return

        const targetX = leaving ? restX + SLIDE_FROM : restX
        g.position.x = THREE.MathUtils.damp(g.position.x, targetX, SPEED, dt)

        if (leaving) {
            leftAt.current ??= state.clock.elapsedTime
            if (!gone.current && state.clock.elapsedTime - leftAt.current > EXIT_TIME) {
                gone.current = true
                onGone()
            }
        }
    })

    return (
        <group ref={group}>
            {showChart && image
                ? <Chart url={image}/>
                : meal.sauce
                    ? <SauceChart chart={meal.sauce}/>
                    : model
                        ? <Graph url={model} scale={scale} plate={meal.plate} bars={meal.bars}/>
                        : <Plate/>}
        </group>
    )
}

/** a graph model, lying flat on the table or standing on it */
function Graph({url, scale, plate, bars}: {
    url: string
    scale: number
    /** pizzas: hide the square board and the model's labels, serve it on a round plate with labels around it */
    plate?: PlateLabels
    /** bar charts (BBQ): labels written on top of the model */
    bars?: BarLabels
}) {
    const {scene} = useGLTF(url)
    // clone, so the same graph can slide out while another copy slides in
    const {object, bottom, plateRadius, pizzaRadius} = useMemo(() => {
        const clone = scene.clone(true)
        // how far the model reaches below its middle, so it can be lifted to sit on the table
        const bottom = -new THREE.Box3().setFromObject(clone).min.y
        const meshes: THREE.Mesh[] = []
        clone.traverse((o) => {
            if (o instanceof THREE.Mesh) {
                o.castShadow = true
                o.receiveShadow = true
                meshes.push(o)
            }
        })
        if (!plate) return {object: clone, bottom, plateRadius: 0, pizzaRadius: 0}

        // the square board is the biggest flat piece of the model
        const area = (m: THREE.Mesh) => {
            m.geometry.computeBoundingBox()
            const size = m.geometry.boundingBox!.getSize(new THREE.Vector3())
            return size.x * size.y
        }
        const board = meshes.reduce((a, b) => (area(b) > area(a) ? b : a))
        board.visible = false

        // how far each piece reaches from the middle
        const reach = (m: THREE.Mesh) => {
            const pos = m.geometry.attributes.position
            let r = 0
            for (let i = 0; i < pos.count; i++) r = Math.max(r, Math.hypot(pos.getX(i), pos.getY(i)))
            return r
        }
        // the labels + title are the piece that reaches furthest (they're redone around the plate instead)
        const rest = meshes.filter((m) => m !== board)
        const labels = rest.reduce((a, b) => (reach(b) > reach(a) ? b : a))
        labels.visible = false

        // the plate is just a bit bigger than the pizza
        const pizza = Math.max(...rest.filter((m) => m !== labels).map(reach))
        return {object: clone, bottom, plateRadius: pizza + 0.15, pizzaRadius: pizza}
    }, [scene, plate])

    // lift it so its bottom touches the table (the models are centered on their middle)
    return (
        <group position={[0, bottom * scale, 0]} scale={scale}>
            <primitive object={object}/>
            {plate && <RoundPlate radius={plateRadius}/>}
            {plate && <SliceCuts slices={plate.slices} radius={pizzaRadius}/>}
            {plate && <LabelsAroundPlate labels={plate} plateRadius={plateRadius}/>}
            {bars && <BarChartLabels labels={bars}/>}
        </group>
    )
}

/** title, bar names and values, written on top of a bar chart model (HTML, like the menu) */
function BarChartLabels({labels}: { labels: BarLabels }) {
    const size = LABEL_AREA * LABEL_PX_PER_UNIT
    // model units (x right, y up, middle = 0, 0) -> px in the label area
    const px = (x: number, y: number) => ({left: size / 2 + x * LABEL_PX_PER_UNIT, top: size / 2 - y * LABEL_PX_PER_UNIT})

    return (
        // at the height of the tops of the meat, so the labels line up with the skewers
        <group position={[0, 0.11, 0]} quaternion={FLAT_ON_TABLE}>
            <Html transform distanceFactor={1} zIndexRange={[100, 0]} pointerEvents="none" wrapperClass="view-shifted">
                <div
                    style={{width: size, height: size}}
                    className="relative select-none font-sans text-[#fff3df] [text-shadow:0_3px_10px_rgba(0,0,0,0.75)]"
                >
                    {/* title above the tray */}
                    <div
                        className="absolute -translate-x-1/2 -translate-y-full whitespace-nowrap text-center"
                        style={px(0, labels.top + 0.12)}
                    >
                        <p className="text-[64px] font-bold leading-tight">{labels.title}</p>
                        {labels.subtitle && <p className="text-[44px] opacity-85">{labels.subtitle}</p>}
                    </div>

                    {labels.bars.map((bar) => (
                        <div key={bar.name}>
                            {/* name, left of the skewer (in a chip, since it sits over the tray) */}
                            <p
                                className="absolute -translate-x-full -translate-y-1/2 max-w-[460px] rounded-2xl bg-black/55 px-5 py-1 text-right text-[36px] font-semibold leading-tight [text-shadow:none]"
                                style={px(labels.stickLeft - 0.06, bar.y)}
                            >
                                {bar.name}
                            </p>
                            {/* value, right of the end of the bar */}
                            <p
                                className="absolute -translate-y-1/2 whitespace-nowrap rounded-full bg-black/60 px-5 py-1 text-[40px] font-bold text-[#ffe27a] [text-shadow:none]"
                                style={px(bar.end + 0.1, bar.y)}
                            >
                                {bar.value}
                            </p>
                        </div>
                    ))}

                    {/* x axis: tick marks and values under the bottom skewer, then its label */}
                    {labels.axis.ticks.map((v) => (
                        <div
                            key={v}
                            className="absolute -translate-x-1/2 flex flex-col items-center text-[38px]"
                            style={px(labels.start + v * labels.axis.perUnit, labels.axis.y)}
                        >
                            <span className="h-4 w-1 bg-[#fff3df]/80"/>
                            <span>₱{v}</span>
                        </div>
                    ))}
                    <p
                        className="absolute -translate-x-1/2 whitespace-nowrap rounded-full bg-black/55 px-5 py-1 text-[36px] [text-shadow:none]"
                        style={px(labels.start + (labels.axis.ticks[0] + labels.axis.ticks[labels.axis.ticks.length - 1]) / 2 * labels.axis.perUnit, labels.axis.y - 0.22)}
                    >
                        {labels.axis.label}
                    </p>
                </div>
            </Html>
        </group>
    )
}

const CUT_COLOR = '#f6e7c8' // light, like cut lines through the cheese
const CUT_WIDTH = 0.025
const CUT_HEIGHT = 0.06 // just above the pizza's toppings (the pizza's middle is y = 0)

/**
 * Thin lines between the pizza's slices, from the middle out to the crust.
 * Slices go clockwise from 12 o'clock, like the charts they come from.
 */
function SliceCuts({slices, radius}: { slices: number[]; radius: number }) {
    // the angle of each cut, in degrees counter-clockwise from 3 o'clock (90 = 12 o'clock)
    const cuts: number[] = []
    let angle = 90
    for (const percent of slices) {
        cuts.push(angle)
        angle -= percent * 3.6
    }

    return (
        <>
            {cuts.map((deg) => {
                const a = THREE.MathUtils.degToRad(deg)
                // seen from the meal camera, screen-right is -x and screen-up is +z
                const dir = new THREE.Vector3(-Math.cos(a), 0, Math.sin(a))
                return (
                    <mesh
                        key={deg}
                        position={dir.multiplyScalar(radius / 2).setY(CUT_HEIGHT)}
                        rotation={[0, Math.PI + a, 0]} // turns the line (along +x) to point at `dir`
                    >
                        <boxGeometry args={[radius, 0.01, CUT_WIDTH]}/>
                        <meshBasicMaterial color={CUT_COLOR}/>
                    </mesh>
                )
            })}
        </>
    )
}

const LABEL_PX_PER_UNIT = 400 // Html distanceFactor 1
const LABEL_AREA = 6 // world units across, room for the labels around the plate
const LABEL_GAP = 0.25 // space between the plate's rim and the labels

/** the pizza's title and labels, written on the table around the plate (HTML, like the menu) */
function LabelsAroundPlate({labels, plateRadius}: { labels: PlateLabels; plateRadius: number }) {
    const size = LABEL_AREA * LABEL_PX_PER_UNIT
    const ring = (plateRadius + LABEL_GAP) * LABEL_PX_PER_UNIT // px from the middle

    return (
        // y = 0 is the plate's top; the table is below, so this sits just above the table
        <group position={[0, -0.05, 0]} quaternion={FLAT_ON_TABLE}>
            <Html transform distanceFactor={1} zIndexRange={[100, 0]} pointerEvents="none" wrapperClass="view-shifted">
                <div
                    style={{width: size, height: size}}
                    className="relative select-none font-sans text-[#fff3df] [text-shadow:0_3px_10px_rgba(0,0,0,0.75)]"
                >
                    <p
                        className="absolute left-1/2 -translate-x-1/2 -translate-y-full whitespace-nowrap text-[64px] font-bold"
                        style={{top: size / 2 - ring - 60}}
                    >
                        {labels.title}
                    </p>
                    {labels.items.map((item) => {
                        const a = THREE.MathUtils.degToRad(item.angle)
                        const x = size / 2 + Math.cos(a) * ring
                        const y = size / 2 - Math.sin(a) * ring // screen y goes down
                        // labels on the right start at their point, on the left end at it, at the top/bottom are centered
                        const cos = Math.cos(a)
                        const alignX = cos > 0.3 ? '0%' : cos < -0.3 ? '-100%' : '-50%'
                        const alignY = Math.sin(a) > 0.3 ? '-100%' : Math.sin(a) < -0.3 ? '0%' : '-50%'
                        const textAlign = cos > 0.3 ? 'left' : cos < -0.3 ? 'right' : 'center'
                        return (
                            <div
                                key={item.name}
                                className="absolute whitespace-nowrap leading-tight"
                                style={{left: x, top: y, transform: `translate(${alignX}, ${alignY})`, textAlign}}
                            >
                                <p className="text-[56px] font-bold">{item.name}</p>
                                <p className="text-[48px]">{item.value}</p>
                            </div>
                        )
                    })}
                </div>
            </Html>
        </group>
    )
}

/** the 2D chart image, printed on a sheet of paper lying on the table */
function Chart({url}: { url: string }) {
    const texture = useTexture(url)
    const {width, depth} = useMemo(() => {
        texture.colorSpace = THREE.SRGBColorSpace
        const image = texture.image as HTMLImageElement
        const aspect = image.width / image.height
        // as big as possible inside CHART_FRAME, keeping the image's shape
        const width = Math.min(CHART_FRAME.width, CHART_FRAME.depth * aspect)
        return {width, depth: width / aspect}
    }, [texture])

    return (
        <group position={[0, 0.01, 0]} quaternion={FLAT_ON_TABLE}>
            {/* the paper (the charts have transparent backgrounds) */}
            {/* unlit (basic) materials, so the room's warm lighting doesn't tint or darken the chart */}
            <mesh>
                <planeGeometry args={[width + 0.25, depth + 0.25]}/>
                <meshBasicMaterial color="#ffffff"/>
            </mesh>
            <mesh position={[0, 0, 0.002]}>
                <planeGeometry args={[width, depth]}/>
                <meshBasicMaterial map={texture} transparent/>
            </mesh>
        </group>
    )
}

/** an empty plate with a question mark, for meals without a graph (the Dessert questions) */
function Plate() {
    return (
        <group>
            {/* the question mark, lying on the plate (HTML, like the labels) */}
            <group position={[0, 0.12, 0]} quaternion={FLAT_ON_TABLE}>
                <Html transform distanceFactor={1} zIndexRange={[100, 0]} pointerEvents="none" wrapperClass="view-shifted">
                    <p className="select-none font-serif text-[380px] font-bold leading-none text-[#7a2e1f]">?</p>
                </Html>
            </group>
            <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[1.1, 0.85, 0.1, 48]}/>
                <meshStandardMaterial color="#f4f1ea"/>
            </mesh>
            <mesh position={[0, 0.101, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <circleGeometry args={[0.8, 48]}/>
                <meshStandardMaterial color="#ebe6da"/>
            </mesh>
        </group>
    )
}

MEALS.forEach((meal) => {
    if (meal.model) useGLTF.preload(meal.model)
    if (meal.image) useTexture.preload(meal.image)
})
