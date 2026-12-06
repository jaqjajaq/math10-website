import { Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

import type { ServedDish } from '../courses'
import { dishPlacement } from '../table'

const DROP_HEIGHT = 1.5 // dish starts this high above the table and drops in
const EXIT_OFFSET = new THREE.Vector3(0, 1.2, 1.5) // where a cleared dish floats off to
const EXIT_TIME = 0.6 // seconds before a cleared dish is removed
const SPEED = 7 // higher = snappier animation

interface Slot {
    key: number
    dish: ServedDish
    leaving: boolean
}

/**
 * Shows the current dish on the table.
 * When the graph changes, the old one is cleared away while the new one drops in.
 */
export default function DishStage({ dish }: { dish: ServedDish | null }) {
    const [slots, setSlots] = useState<Slot[]>([])
    const [shownModel, setShownModel] = useState<string | null>(null)
    const nextKey = useRef(0)

    // when the graph changes: mark old dishes as leaving and add the new one
    // (two dishes with the same graph count as the same dish, so it stays put)
    const model = dish?.model ?? null
    if (model !== shownModel) {
        setShownModel(model)
        setSlots((prev) => {
            const cleared = prev.map((s) => (s.leaving ? s : { ...s, leaving: true }))
            return dish ? [...cleared, { key: nextKey.current++, dish, leaving: false }] : cleared
        })
    }

    function remove(key: number) {
        setSlots((prev) => prev.filter((s) => s.key !== key))
    }

    return (
        <>
            {slots.map((s) => (
                <Suspense key={s.key} fallback={null}>
                    <ServedGraph dish={s.dish} leaving={s.leaving} onGone={() => remove(s.key)} />
                </Suspense>
            ))}
        </>
    )
}

function ServedGraph({ dish, leaving, onGone }: { dish: ServedDish; leaving: boolean; onGone: () => void }) {
    const { scene } = useGLTF(dish.model)
    // clone so the same graph can be on the table twice (one leaving, one arriving)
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

    const { position, scale } = useMemo(() => dishPlacement(dish), [dish])
    const exitPosition = useMemo(() => position.clone().add(EXIT_OFFSET), [position])

    const group = useRef<THREE.Group>(null)
    const leftAt = useRef<number | null>(null)
    const gone = useRef(false)

    // start above the table, slightly smaller
    useLayoutEffect(() => {
        group.current?.position.set(position.x, position.y + DROP_HEIGHT, position.z)
        group.current?.scale.setScalar(scale * 0.8)
    }, [position, scale])

    useFrame((state, dt) => {
        const g = group.current
        if (!g) return

        const target = leaving ? exitPosition : position
        const targetScale = leaving ? scale * 0.4 : scale
        g.position.x = THREE.MathUtils.damp(g.position.x, target.x, SPEED, dt)
        g.position.y = THREE.MathUtils.damp(g.position.y, target.y, SPEED, dt)
        g.position.z = THREE.MathUtils.damp(g.position.z, target.z, SPEED, dt)
        g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, targetScale, SPEED, dt))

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
            <primitive object={object} />
        </group>
    )
}
