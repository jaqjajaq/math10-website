import {useEffect, useRef} from 'react'
import {useFrame, useThree} from '@react-three/fiber'
import type {OrbitControls as OrbitControlsImpl} from 'three-stdlib'
import * as THREE from 'three'

import type {ViewState} from '../viewMachine.ts'
import {poseFor} from '../cameraPoses.ts'

const DURATION = 1 // seconds per zoom

interface Zoom {
    fromPos: THREE.Vector3
    fromQuat: THREE.Quaternion
    toPos: THREE.Vector3
    toQuat: THREE.Quaternion
    t: number
    toSeat: boolean
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Animates the camera whenever the view state changes.
 * OrbitControls (free look) is turned off while zooming and while zoomed in,
 * and turned back on once the camera is back at the seat.
 */
export default function CameraRig({view}: { view: ViewState }) {
    const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
    const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
    const zoom = useRef<Zoom | null>(null)
    const lastView = useRef(view)

    useEffect(() => {
        // only zoom when the view actually changes
        // (the starting seat view is set up by the camera lock in App)
        if (view === lastView.current || !controls) return
        lastView.current = view

        const pose = poseFor(view, camera)
        controls.enabled = false
        zoom.current = {
            fromPos: camera.position.clone(),
            fromQuat: camera.quaternion.clone(),
            toPos: pose.position.clone(),
            toQuat: pose.quaternion.clone(),
            t: 0,
            toSeat: view.name === 'seat',
        }
    }, [view, camera, controls])

    useFrame((_, dt) => {
        const z = zoom.current
        if (!z) return

        z.t = Math.min(1, z.t + dt / DURATION)
        const k = easeInOut(z.t)
        camera.position.lerpVectors(z.fromPos, z.toPos, k)
        camera.quaternion.slerpQuaternions(z.fromQuat, z.toQuat, k)

        if (z.t < 1) return
        zoom.current = null

        if (z.toSeat && controls) {
            // put the orbit target just in front of the camera so free look continues from here
            const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion)
            controls.target.copy(camera.position).addScaledVector(forward, 0.05)
            controls.enabled = true
            controls.update()
        }
    })

    return null
}
