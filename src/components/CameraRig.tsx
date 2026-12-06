import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'

import type { CameraView } from '../table'

const DURATION = 1.1 // seconds
const LOOK_DISTANCE = 0.1 // orbit target sits just in front of the camera (first-person look)

interface Move {
    fromPos: THREE.Vector3
    toPos: THREE.Vector3
    fromLook: THREE.Vector3
    toLook: THREE.Vector3
    t: number
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Smoothly moves the camera to `view` whenever it changes.
 * After the move finishes, the user can look around with the mouse as usual.
 */
export default function CameraRig({ view }: { view: CameraView | null }) {
    const camera = useThree((s) => s.camera)
    const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
    const move = useRef<Move | null>(null)
    const firstView = useRef(true)
    const look = useRef(new THREE.Vector3())

    useEffect(() => {
        if (!view || !controls) return
        // the very first view is handled by the camera lock in App, so don't animate it
        if (firstView.current) {
            firstView.current = false
            return
        }
        const dir = controls.target.clone().sub(camera.position).normalize()
        move.current = {
            fromPos: camera.position.clone(),
            toPos: view.position.clone(),
            // a point in front of the camera, at roughly the same distance as the new look target
            fromLook: camera.position.clone().addScaledVector(dir, view.lookAt.distanceTo(view.position)),
            toLook: view.lookAt.clone(),
            t: 0,
        }
    }, [view, camera, controls])

    useFrame((_, dt) => {
        const m = move.current
        if (!m || !controls) return

        m.t = Math.min(1, m.t + dt / DURATION)
        const k = easeInOut(m.t)
        camera.position.lerpVectors(m.fromPos, m.toPos, k)
        look.current.lerpVectors(m.fromLook, m.toLook, k)

        const dir = look.current.clone().sub(camera.position).normalize()
        controls.target.copy(camera.position).addScaledVector(dir, LOOK_DISTANCE)
        controls.update()

        if (m.t >= 1) move.current = null
    })

    return null
}
