import {useEffect, useMemo} from 'react'
import {useFrame, type ThreeEvent} from '@react-three/fiber'
import * as THREE from 'three'

// The two outside doors of scene.glb, measured from the door frames (the Wood_Darker mesh).
// Both face +x. Each gets a see-through white panel over its opening, which is both
// the highlight and the only thing you can click to go inside.
const DOORS: { name: string; center: [number, number, number]; width: number; height: number }[] = [
    {name: 'front door', center: [20.05, 6.55, -1.1], width: 9, height: 9.5}, // under the sign
    {name: 'balcony door', center: [2.55, 21.55, -1.1], width: 9, height: 9.5}, // upstairs
]

const IDLE_MIN = 0.01 // faint pulse while nothing is hovered, so people notice the doors
const IDLE_MAX = 0.05
const PULSE_SPEED = 2.5
const HOVER_OPACITY = 0.22
// (these look brighter on screen than the numbers suggest, because of how colors are converted for display)

export default function DoorHighlight({hovered, onClick, onPointerOver, onPointerOut}: {
    hovered: boolean
    onClick: (event: ThreeEvent<MouseEvent>) => void
    onPointerOver: (event: ThreeEvent<PointerEvent>) => void
    onPointerOut: () => void
}) {
    const material = useMemo(() => new THREE.MeshBasicMaterial({
        color: 'white',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
    }), [])

    useEffect(() => () => material.dispose(), [material])

    useFrame((state, dt) => {
        const wave = (Math.sin(state.clock.elapsedTime * PULSE_SPEED) + 1) / 2 // 0..1
        const target = hovered ? HOVER_OPACITY : IDLE_MIN + (IDLE_MAX - IDLE_MIN) * wave
        material.opacity = THREE.MathUtils.damp(material.opacity, target, 8, dt)
    })

    return (
        <>
            {DOORS.map((door) => (
                <mesh
                    key={door.name}
                    position={door.center}
                    rotation={[0, Math.PI / 2, 0]} // the panel faces +x, like the doors
                    material={material}
                    onClick={onClick}
                    onPointerOver={onPointerOver}
                    onPointerOut={onPointerOut}
                >
                    <planeGeometry args={[door.width, door.height]}/>
                </mesh>
            ))}
        </>
    )
}
