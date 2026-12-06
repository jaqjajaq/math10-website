import {useRef, useState} from 'react'
import {useFrame} from '@react-three/fiber'
import {Html} from '@react-three/drei'
import * as THREE from 'three'

import {MEAL_SPOT, RECEIPT_SIZE, FLAT_ON_TABLE} from '../cameraPoses.ts'

// ---- What's printed on the receipt (edit here) ----

const HEALTHY_HOME_MEAL = 62.30 // one healthy home-cooked meal
const BUDGET_PER_MEAL = 22.58 // PSA food budget per person, per meal

// TODO(team): make this your final answer
const CONCLUSION = [
    "No. On the food budget alone, the average Filipino can't afford a healthy meal. A healthy home-cooked meal costs about ₱62.30, nearly three times the ₱22.58 set aside per meal, and a carinderia meal costs more than five times as much.",
    'With staples like rice still rising (20.7% inflation), the gap keeps growing. Cooking simple meals from affordable ingredients helps, but closing the gap will also take stronger government support.',
]

const SOURCES = 'Philippine Statistics Authority (2026); Department of Agriculture (2026); Ferranco & Weng (2026)'

// ---- Layout ----

const PX_PER_UNIT = 400 // distanceFactor 1
const WIDTH = RECEIPT_SIZE.width * PX_PER_UNIT // 960 px
const HEIGHT = RECEIPT_SIZE.depth * PX_PER_UNIT // 1960 px

const SLIDE_FROM = 9 // starts this far to the left (+x), off screen
const SLIDE_DELAY = 0.9 // wait for the camera zoom first (CameraRig takes 1s)
const SPEED = 4
const EXIT_TIME = 0.8

const peso = (n: number) => `₱${n.toFixed(2)}`
const TODAY = new Date().toLocaleDateString('en-PH', {year: 'numeric', month: 'short', day: 'numeric'})

/** zig-zag torn edges at the top and bottom of the receipt */
function tornEdges(teeth = 24, depth = 2.5): string {
    const top: string[] = []
    const bottom: string[] = []
    for (let i = 0; i <= teeth * 2; i++) {
        const x = (i / (teeth * 2)) * 100
        const y = i % 2 === 0 ? 0 : depth
        top.push(`${x}% ${y}%`)
        bottom.push(`${100 - x}% ${100 - y}%`)
    }
    return `polygon(${[...top, ...bottom].join(', ')})`
}
const TORN = tornEdges()

/**
 * The receipt for "Bill out". Slides in from the left when `show` turns on,
 * and back out when it turns off.
 */
export default function Receipt({show}: { show: boolean }) {
    // stay mounted while sliding out, then unmount
    const [present, setPresent] = useState(false)
    if (show && !present) setPresent(true)

    return present ? <SlidingReceipt show={show} onGone={() => setPresent(false)}/> : null
}

function SlidingReceipt({show, onGone}: { show: boolean; onGone: () => void }) {
    const group = useRef<THREE.Group>(null)
    const phaseStart = useRef<number | null>(null)
    const lastShow = useRef(show)
    const gone = useRef(false)
    const restX = MEAL_SPOT.x

    useFrame((state, dt) => {
        const g = group.current
        if (!g) return
        const now = state.clock.elapsedTime

        // restart the timer whenever show flips
        if (phaseStart.current === null || lastShow.current !== show) {
            phaseStart.current = now
            lastShow.current = show
        }
        const elapsed = now - phaseStart.current
        if (show && elapsed < SLIDE_DELAY) return

        const targetX = show ? restX : restX + SLIDE_FROM
        g.position.x = THREE.MathUtils.damp(g.position.x, targetX, SPEED, dt)

        if (!show && !gone.current && elapsed > EXIT_TIME) {
            gone.current = true
            onGone()
        }
    })

    return (
        <group ref={group} position={[restX + SLIDE_FROM, MEAL_SPOT.y + 0.01, MEAL_SPOT.z]}>
            <group quaternion={FLAT_ON_TABLE}>
                <Html transform distanceFactor={1} zIndexRange={[100, 0]} pointerEvents="none" wrapperClass="view-shifted">
                    <ReceiptPaper/>
                </Html>
            </group>
        </group>
    )
}

function Row({label, value, bold}: { label: string; value: string; bold?: boolean }) {
    return (
        <div className={`flex justify-between gap-6 ${bold ? 'font-bold' : ''}`}>
            <span className="whitespace-pre">{label}</span>
            <span className="shrink-0">{value}</span>
        </div>
    )
}

const Divider = () => <div className="my-5 border-t-4 border-dashed border-[#2b2b2b]/50"/>

function ReceiptPaper() {
    return (
        <div
            style={{width: WIDTH, height: HEIGHT, clipPath: TORN}}
            className="select-none bg-[#fbfaf6] text-[#2b2b2b] font-mono text-[38px] leading-snug px-16 py-20 flex flex-col"
        >
            <header className="text-center">
                <p className="text-[96px] font-bold leading-none">CAFE WTF</p>
                <p className="italic mt-2">Where's the Food?</p>
                <p className="mt-6 tracking-[0.3em]">OFFICIAL RECEIPT</p>
            </header>

            <Divider/>
            <Row label="TABLE 01" value={TODAY}/>
            <Divider/>

            <Row label="1  Healthy home-cooked meal" value={peso(HEALTHY_HOME_MEAL)}/>
            <Row label="   Paid: food budget (PSA)" value={`-${peso(BUDGET_PER_MEAL)}`}/>
            <div className="mt-4 text-[52px]">
                <Row label="BALANCE DUE" value={peso(HEALTHY_HOME_MEAL - BUDGET_PER_MEAL)} bold/>
            </div>

            <Divider/>

            <p className="text-center font-bold tracking-[0.2em]">CONCLUSION</p>
            <p className="text-center mt-2">Can the Filipino budget afford healthy food?</p>
            <div className="mt-5 flex flex-col gap-4 text-[34px]">
                {CONCLUSION.map((p) => <p key={p}>{p}</p>)}
            </div>

            <div className="flex-1"/>
            <Divider/>
            <p className="text-center font-bold tracking-[0.2em]">THANK YOU, COME AGAIN!</p>
            <p className="text-center mt-4 text-[26px] text-[#2b2b2b]/60">Sources: {SOURCES}</p>
        </div>
    )
}
