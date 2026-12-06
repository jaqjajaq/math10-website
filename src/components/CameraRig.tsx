import {useEffect, useRef} from 'react'
import {useFrame, useThree} from '@react-three/fiber'
import type {OrbitControls as OrbitControlsImpl} from 'three-stdlib'
import * as THREE from 'three'

import type {ViewState} from '../viewMachine.ts'
import {poseFor, OUTSIDE_POS, OUTSIDE_TARGET, CENTERED, type ScreenOffset} from '../cameraPoses.ts'

const DURATION = 1 // seconds per zoom

interface Zoom {
    fromPos: THREE.Vector3
    fromQuat: THREE.Quaternion
    toPos: THREE.Vector3
    toQuat: THREE.Quaternion
    fromScreen: ScreenOffset
    toScreen: ScreenOffset
    t: number
    toSeat: boolean
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Shifts the picture so the point the camera aims at shows up at `screen` (see cameraPoses.ts),
 * without turning the camera. The 3D view uses the camera's view offset; the HTML on the table
 * (menu card, receipt) gets the same shift through the "view-shifted" CSS class in index.css,
 * because drei's <Html> doesn't know about view offsets.
 */
function applyScreenOffset(camera: THREE.PerspectiveCamera, screen: ScreenOffset) {
    if (screen.x === 0 && screen.y === 0) {
        camera.clearViewOffset()
    } else {
        // sizes in "screen heights" (setViewOffset also sets camera.aspect to width / height, so keep it the same).
        // Only the ratios matter, so this keeps working when the window is resized.
        const a = camera.aspect
        camera.setViewOffset(a, 1, -screen.x * a, screen.y, a, 1)
    }
    const root = document.documentElement.style
    root.setProperty('--view-shift-x', String(screen.x))
    root.setProperty('--view-shift-y', String(screen.y))
}

/**
 * Animates the camera whenever the view state changes.
 * OrbitControls (free look) is turned off while zooming and while zoomed in,
 * and turned back on once the camera is back at the seat.
 */
export default function CameraRig({view, inside, showChart}: {
    view: ViewState
    /** false = outside the restaurant: no zooms, normal orbit camera */
    inside: boolean
    /** meal view showing the 2D chart: always looked at from above, even for standing graphs */
    showChart: boolean
}) {
    const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
    const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
    const zoom = useRef<Zoom | null>(null)
    const screen = useRef<ScreenOffset>(CENTERED)
    const lastView = useRef(view)
    const lastShowChart = useRef(showChart)

    // leaving the restaurant: drop any zoom, put the camera back outside and turn free look back on
    useEffect(() => {
        if (inside || !controls) return
        zoom.current = null
        screen.current = CENTERED
        applyScreenOffset(camera, CENTERED)
        camera.position.copy(OUTSIDE_POS)
        controls.target.copy(OUTSIDE_TARGET)
        controls.enabled = true
        controls.update()
    }, [inside, camera, controls])

    useEffect(() => {
        // only zoom when the view actually changes, or the 3D/Chart toggle changes during a meal
        // (the starting seat view is set up by the camera lock in App)
        const viewChanged = view !== lastView.current
        const chartChanged = showChart !== lastShowChart.current && view.name === 'meal'
        lastView.current = view
        lastShowChart.current = showChart
        if (!(viewChanged || chartChanged) || !controls || !inside) return

        const pose = poseFor(view, camera, showChart)
        controls.enabled = false
        zoom.current = {
            fromPos: camera.position.clone(),
            fromQuat: camera.quaternion.clone(),
            toPos: pose.position.clone(),
            toQuat: pose.quaternion.clone(),
            fromScreen: screen.current,
            toScreen: pose.screen,
            t: 0,
            toSeat: view.name === 'seat',
        }
    }, [view, inside, showChart, camera, controls])

    useFrame((_, dt) => {
        const z = zoom.current
        if (!z) return

        z.t = Math.min(1, z.t + dt / DURATION)
        const k = easeInOut(z.t)
        camera.position.lerpVectors(z.fromPos, z.toPos, k)
        camera.quaternion.slerpQuaternions(z.fromQuat, z.toQuat, k)
        screen.current = {
            x: THREE.MathUtils.lerp(z.fromScreen.x, z.toScreen.x, k),
            y: THREE.MathUtils.lerp(z.fromScreen.y, z.toScreen.y, k),
        }
        applyScreenOffset(camera, screen.current)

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
