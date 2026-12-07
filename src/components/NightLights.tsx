// Lights for the outside view, so the cafe looks open at night instead of an empty dark shell.
// - warm bulbs hanging on both floors (they glow through the lattice walls and windows)
// - string lights over the upstairs balcony
// - little lanterns under the roof struts (the diagonal wood beams on the back and sides)
// - the black wall sconces on the pillars, lit up
// - streetlights along the road
// Like WarmLights, each glowing bit is a small mesh brighter than 1, and the Bloom effect in App makes it glow.
// None of these cast shadows, which keeps them cheaper. Every real light still costs a bit on every pixel,
// so if dragging the camera outside gets laggy, set REAL_SMALL_LIGHTS to false: the sconces and lanterns
// then still glow, they just stop lighting up the walls around them.
//
// Measured from scene.glb: ground floor y 1.8 to 14.9, upstairs room y 16.9 to 29.8 (x < 2.4, behind the balcony door),
// balcony x 2.4 to 21, sidewalk x 29 to 35, road x 36 to 50. The front of the cafe faces +x.

import * as THREE from 'three'
import {useMemo} from 'react'

const WARM = '#ffb46b'
const BULB_GLOW: [number, number, number] = [4, 2.6, 1.2] // above 1 so Bloom picks it up
const CORD_COLOR = '#1a1410'

const REAL_SMALL_LIGHTS = true

// ---------- hanging bulbs inside ----------

type Bulb = { x: number, z: number, y: number, ceiling: number }

const GROUND_FLOOR_BULBS: Bulb[] = [-14, 6].flatMap((x) => [-13, 12].map((z) => ({x, z, y: 11.5, ceiling: 14.9})))
const UPSTAIRS_BULBS: Bulb[] = [-13, 12].map((z) => ({x: -12, z, y: 26.5, ceiling: 29.8}))

const BULB_INTENSITY = 450 // brighter = more light per bulb
const BULB_DISTANCE = 32 // how far each bulb's light reaches

function HangingBulb({x, y, z, ceiling}: Bulb) {
    const cord = ceiling - y
    return (
        <group position={[x, y, z]}>
            <pointLight color={WARM} intensity={BULB_INTENSITY} distance={BULB_DISTANCE} decay={2}/>
            <mesh>
                <sphereGeometry args={[0.45, 16, 16]}/>
                <meshBasicMaterial color={BULB_GLOW} toneMapped={false}/>
            </mesh>
            <mesh position={[0, cord / 2, 0]}>
                <cylinderGeometry args={[0.05, 0.05, cord, 6]}/>
                <meshBasicMaterial color={CORD_COLOR}/>
            </mesh>
        </group>
    )
}

// ---------- string lights over the balcony ----------

// each strand runs from the upstairs wall out to the front railing, sagging in the middle
const STRANDS: [THREE.Vector3Tuple, THREE.Vector3Tuple][] = [
    [[2.6, 27, -18], [21, 21.5, -18]],
    [[2.6, 27, 0], [21, 21.5, 0]],
    [[2.6, 27, 18], [21, 21.5, 18]],
]
const STRAND_SAG = 1.8
const BULBS_PER_STRAND = 9

function Strand({from, to}: { from: THREE.Vector3Tuple, to: THREE.Vector3Tuple }) {
    const {curve, bulbs} = useMemo(() => {
        const a = new THREE.Vector3(...from)
        const b = new THREE.Vector3(...to)
        const mid = a.clone().lerp(b, 0.5)
        mid.y -= STRAND_SAG
        const curve = new THREE.QuadraticBezierCurve3(a, mid, b)
        const bulbs = Array.from({length: BULBS_PER_STRAND}, (_, i) => curve.getPoint((i + 0.5) / BULBS_PER_STRAND))
        return {curve, bulbs}
    }, [from, to])

    return (
        <group>
            <mesh>
                <tubeGeometry args={[curve, 24, 0.04, 4, false]}/>
                <meshBasicMaterial color={CORD_COLOR}/>
            </mesh>
            {bulbs.map((p, i) => (
                <mesh key={i} position={[p.x, p.y - 0.25, p.z]}>
                    <sphereGeometry args={[0.22, 10, 10]}/>
                    <meshBasicMaterial color={BULB_GLOW} toneMapped={false}/>
                </mesh>
            ))}
        </group>
    )
}

// ---------- lanterns under the roof struts ----------

// The struts come in pairs. Each lantern hangs from a small bar between the two struts of a pair.
// hang = where that bar is, along = which way the bar runs ('x' or 'z', across the pair)
type Lantern = { hang: THREE.Vector3Tuple, along: 'x' | 'z' }

const LANTERNS: Lantern[] = [
    {hang: [-26.3, 25.9, -19.1], along: 'z'}, // back
    {hang: [-26.3, 25.9, 16.9], along: 'z'},
    {hang: [-20.5, 25.5, -24.8], along: 'x'}, // side
    {hang: [-2, 25.5, -24.8], along: 'x'},
    {hang: [-20.5, 26.1, 22.9], along: 'x'}, // other side
    {hang: [-2, 26.1, 22.9], along: 'x'},
]
const STRUT_GAP = 2.5 // distance between the two struts of a pair
const LANTERN_DROP = 1.1 // how far below the bar the lantern hangs
const LANTERN_INTENSITY = 45
const LANTERN_DISTANCE = 12

function StrutLantern({hang, along}: Lantern) {
    return (
        <group position={hang}>
            {/* bar between the struts */}
            <mesh rotation={along === 'x' ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.06, 0.06, STRUT_GAP, 6]}/>
                <meshBasicMaterial color={CORD_COLOR}/>
            </mesh>
            {/* cord */}
            <mesh position={[0, -LANTERN_DROP / 2, 0]}>
                <cylinderGeometry args={[0.03, 0.03, LANTERN_DROP, 4]}/>
                <meshBasicMaterial color={CORD_COLOR}/>
            </mesh>
            {/* cap and bulb */}
            <mesh position={[0, -LANTERN_DROP, 0]}>
                <coneGeometry args={[0.35, 0.3, 8]}/>
                <meshBasicMaterial color={CORD_COLOR}/>
            </mesh>
            <mesh position={[0, -LANTERN_DROP - 0.35, 0]}>
                <sphereGeometry args={[0.28, 12, 12]}/>
                <meshBasicMaterial color={BULB_GLOW} toneMapped={false}/>
            </mesh>
            {REAL_SMALL_LIGHTS && (
                <pointLight position={[0, -LANTERN_DROP - 0.35, 0]} color={WARM}
                            intensity={LANTERN_INTENSITY} distance={LANTERN_DISTANCE} decay={2}/>
            )}
        </group>
    )
}

// ---------- wall sconces ----------

// The black bars on the pillars (part of the Steelu mesh). Each one is 0.5 x 2.2 x 0.5;
// these are their centers, and `out` is which way the wall faces (+x is the front of the cafe).
type Sconce = { at: THREE.Vector3Tuple, out: '+x' | '-x' | '+z' | '-z' }

const GROUND_Y = 8.2
const UPSTAIRS_Y = 23.45
const SCONCES: Sconce[] = [
    // ground floor
    ...[-23.75, -9.75, 7.25, 21.55].map((z): Sconce => ({at: [-26.75, GROUND_Y, z], out: '-x'})), // back
    ...[-23.75, -9.75, 7.25, 21.55].map((z): Sconce => ({at: [21.75, GROUND_Y, z], out: '+x'})), // front
    ...[-24.85, -11.05, 5.95, 20.15].map((x): Sconce => ({at: [x, GROUND_Y, -25.35], out: '-z'})), // side
    ...[-24.85, -9.55, 5.95, 20.15].map((x): Sconce => ({at: [x, GROUND_Y, 23.15], out: '+z'})), // other side
    // upstairs
    ...[-23.65, 21.35].map((z): Sconce => ({at: [-26.75, UPSTAIRS_Y, z], out: '-x'})),
    ...[-23.65, -9.65, 7.35, 21.35].map((z): Sconce => ({at: [4.25, UPSTAIRS_Y, z], out: '+x'})), // facing the balcony
    ...[-24.95, 2.55].map((x): Sconce => ({at: [x, UPSTAIRS_Y, -25.35], out: '-z'})),
    ...[-24.95, 2.55].map((x): Sconce => ({at: [x, UPSTAIRS_Y, 23.15], out: '+z'})),
]
const SCONCE_INTENSITY = 35
const SCONCE_DISTANCE = 10
const SCONCE_GLOW: [number, number, number] = [3.2, 2.1, 1]

// rotation that turns a plane (which faces +z) to face the given way
const FACING: Record<Sconce['out'], [number, THREE.Vector3Tuple]> = {
    '+x': [Math.PI / 2, [1, 0, 0]],
    '-x': [-Math.PI / 2, [-1, 0, 0]],
    '+z': [0, [0, 0, 1]],
    '-z': [Math.PI, [0, 0, -1]],
}

function WallSconce({at, out}: Sconce) {
    const [rotY, dir] = FACING[out]
    const face = (d: number): THREE.Vector3Tuple => [dir[0] * d, 0, dir[2] * d]
    return (
        <group position={at}>
            {/* glowing strip on the outside face of the bar */}
            <mesh position={face(0.27)} rotation={[0, rotY, 0]}>
                <planeGeometry args={[0.3, 1.8]}/>
                <meshBasicMaterial color={SCONCE_GLOW} toneMapped={false}/>
            </mesh>
            {REAL_SMALL_LIGHTS && (
                <pointLight position={face(1)} color={WARM}
                            intensity={SCONCE_INTENSITY} distance={SCONCE_DISTANCE} decay={2}/>
            )}
        </group>
    )
}

// ---------- streetlights ----------

type Streetlight = { x: number, z: number, facing: 1 | -1 } // facing: which way the arm reaches (+x or -x)

const STREETLIGHTS: Streetlight[] = [
    {x: 33.5, z: -34, facing: 1}, // cafe side of the road, on both sides of the building
    {x: 33.5, z: 34, facing: 1},
    {x: 52.5, z: 0, facing: -1}, // across the road, facing the cafe
]

const POLE_HEIGHT = 19
const ARM_LENGTH = 4.5
const LAMP_COLOR = '#ffd59a'
const LAMP_GLOW: [number, number, number] = [3.5, 2.8, 1.8]
const LAMP_INTENSITY = 900
const POLE_COLOR = '#22252b'

function StreetLamp({x, z, facing}: Streetlight) {
    const headX = facing * ARM_LENGTH
    // a spotLight aims at its target, so give each one its own target right under the lamp
    const target = useMemo(() => new THREE.Object3D(), [])
    return (
        <group position={[x, -0.2, z]}>
            {/* pole */}
            <mesh position={[0, POLE_HEIGHT / 2, 0]}>
                <cylinderGeometry args={[0.18, 0.28, POLE_HEIGHT, 10]}/>
                <meshStandardMaterial color={POLE_COLOR} metalness={0.6} roughness={0.5}/>
            </mesh>
            {/* arm */}
            <mesh position={[headX / 2, POLE_HEIGHT - 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.1, 0.1, ARM_LENGTH, 8]}/>
                <meshStandardMaterial color={POLE_COLOR} metalness={0.6} roughness={0.5}/>
            </mesh>
            {/* lamp housing, with the glowing part underneath */}
            <mesh position={[headX, POLE_HEIGHT - 0.25, 0]}>
                <boxGeometry args={[1.8, 0.35, 0.9]}/>
                <meshStandardMaterial color={POLE_COLOR} metalness={0.6} roughness={0.5}/>
            </mesh>
            <mesh position={[headX, POLE_HEIGHT - 0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <planeGeometry args={[1.5, 0.7]}/>
                <meshBasicMaterial color={LAMP_GLOW} toneMapped={false} side={THREE.DoubleSide}/>
            </mesh>

            <primitive object={target} position={[headX, 0, 0]}/>
            <spotLight
                position={[headX, POLE_HEIGHT - 0.6, 0]}
                target={target}
                color={LAMP_COLOR}
                intensity={LAMP_INTENSITY}
                angle={0.95}
                penumbra={0.7}
                decay={2}
                distance={60}
            />
        </group>
    )
}

export default function NightLights() {
    return (
        <>
            {[...GROUND_FLOOR_BULBS, ...UPSTAIRS_BULBS].map((b) => <HangingBulb key={`${b.x},${b.y},${b.z}`} {...b}/>)}

            {/* one light for the balcony, the string bulbs themselves are just for looks */}
            <pointLight position={[12, 23, 0]} color={WARM} intensity={110} distance={28} decay={2}/>
            {STRANDS.map(([from, to], i) => <Strand key={i} from={from} to={to}/>)}

            {LANTERNS.map((l) => <StrutLantern key={l.hang.join(',')} {...l}/>)}
            {SCONCES.map((sc) => <WallSconce key={sc.at.join(',')} {...sc}/>)}

            {STREETLIGHTS.map((s) => <StreetLamp key={`${s.x},${s.z}`} {...s}/>)}
        </>
    )
}
