import {Suspense, useLayoutEffect, useMemo, useRef, useState} from 'react'
import {useFrame} from '@react-three/fiber'
import {useGLTF, useTexture} from '@react-three/drei'
import * as THREE from 'three'

import type {CourseId} from './MenuCard.tsx'
import {MEALS} from '../meals.ts'
import {MEAL_SPOT, FLAT_ON_TABLE} from '../cameraPoses.ts'

const SLIDE_FROM = 7 // starts this far to the left (+x) of its spot, off screen
const SLIDE_DELAY = 0.9 // seconds to wait before sliding in, so the camera zoom (CameraRig, 1s) is nearly done
const SPEED = 4 // higher = snappier slide
const EXIT_TIME = 0.8 // seconds a leaving meal stays around while it slides out
const GRAPH_HALF_HEIGHT = 0.07 // the flat graphs are ~0.14 thick, lift them so they sit on the table
const NUDGE_RIGHT = 1 // moves the meal a bit to the right on screen (-x), toward the middle of the free space
const CHART_FRAME = {width: 3.5, depth: 2.4} // the 2D chart is scaled to fit this, same size as the 3D graphs

interface Slot {
    key: number
    course: CourseId
    leaving: boolean
}

/**
 * The meal on the table. When `course` changes, the old meal slides back out to the left
 * while the new one slides in from the left.
 */
export default function MealStage({course, showChart}: {
    course: CourseId | null
    /** true = show the meal's 2D chart image instead of the 3D graph (if it has one) */
    showChart: boolean
}) {
    const [slots, setSlots] = useState<Slot[]>([])
    const [current, setCurrent] = useState<CourseId | null>(null)
    const nextKey = useRef(0)

    // course changed: send the old meal away and bring the new one in
    if (course !== current) {
        setCurrent(course)
        setSlots((prev) => {
            const leaving = prev.map((s) => ({...s, leaving: true}))
            return course ? [...leaving, {key: nextKey.current++, course, leaving: false}] : leaving
        })
    }

    function remove(key: number) {
        setSlots((prev) => prev.filter((s) => s.key !== key))
    }

    return (
        <>
            {slots.map((s) => (
                <Suspense key={s.key} fallback={null}>
                    <SlidingMeal course={s.course} leaving={s.leaving} showChart={showChart} onGone={() => remove(s.key)}/>
                </Suspense>
            ))}
        </>
    )
}

function SlidingMeal({course, leaving, showChart, onGone}: {
    course: CourseId
    leaving: boolean
    showChart: boolean
    onGone: () => void
}) {
    const group = useRef<THREE.Group>(null)
    const servedAt = useRef<number | null>(null)
    const leftAt = useRef<number | null>(null)
    const gone = useRef(false)
    const {model, image} = MEALS[course]
    const restX = MEAL_SPOT.x - NUDGE_RIGHT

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
            {showChart && image ? <Chart url={image}/> : model ? <Graph url={model}/> : <Plate/>}
        </group>
    )
}

/** a graph model lying flat on the table */
function Graph({url}: { url: string }) {
    const {scene} = useGLTF(url)
    // clone, so the same graph can slide out while another copy slides in
    const object = useMemo(() => {
        const clone = scene.clone(true)
        clone.traverse((o) => {
            if (o instanceof THREE.Mesh) {
                o.castShadow = true
                o.receiveShadow = true
            }
        })
        return clone
    }, [scene])

    return <primitive object={object} position={[0, GRAPH_HALF_HEIGHT, 0]}/>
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

/** placeholder for courses without a graph yet */
function Plate() {
    return (
        <group>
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

Object.values(MEALS).forEach((meal) => {
    if (meal.model) useGLTF.preload(meal.model)
    if (meal.image) useTexture.preload(meal.image)
})
