// Warm hanging bulbs over the dining area, so the interior isn't so dark.
// Each bulb is a real light (pointLight) plus a small glowing sphere you can see;
// the glow comes from the Bloom effect in App, since the bulb's color is brighter than 1.

const CEILING_Y = 7.2 // height of the ceiling light strip in cafewtf_interior.glb
const BULB_Y = 3.5 // how low the bulbs hang (the tables are at y -5.45)

// a 3 x 3 grid across the room; the first row is over your table and the one next to it
const XS = [-20, -6, 8]
const ZS = [-20, -5, 10]

const LIGHT_COLOR = '#ffb46b'
const LIGHT_INTENSITY = 120 // brighter = more light per bulb
const LIGHT_DISTANCE = 26 // how far each bulb's light reaches

export default function WarmLights() {
    return (
        <>
            {/* soft warm fill everywhere, so corners aren't pitch black.
                (not a hemisphereLight: that one made the whole screen go black in the menu zoom) */}
            <ambientLight color="#ffcf99" intensity={0.6}/>

            {XS.flatMap((x) => ZS.map((z) => (
                <group key={`${x},${z}`} position={[x, BULB_Y, z]}>
                    <pointLight color={LIGHT_COLOR} intensity={LIGHT_INTENSITY} distance={LIGHT_DISTANCE} decay={2}/>
                    {/* bulb */}
                    <mesh>
                        <sphereGeometry args={[0.3, 16, 16]}/>
                        <meshBasicMaterial color={[4, 2.6, 1.2]} toneMapped={false}/>
                    </mesh>
                    {/* cord up to the ceiling */}
                    <mesh position={[0, (CEILING_Y - BULB_Y) / 2 + 0.3, 0]}>
                        <cylinderGeometry args={[0.03, 0.03, CEILING_Y - BULB_Y, 6]}/>
                        <meshBasicMaterial color="#1a1410"/>
                    </mesh>
                </group>
            )))}
        </>
    )
}
