/**
 * A round ceramic plate. Its top is at y = 0, and it's 0.08 thick below that
 * (the rim sticks up a little above 0).
 */
export default function RoundPlate({radius}: { radius: number }) {
    const thickness = 0.08
    return (
        <group>
            <mesh position={[0, -thickness / 2, 0]} receiveShadow castShadow>
                <cylinderGeometry args={[radius, radius * 0.9, thickness, 64]}/>
                <meshStandardMaterial color="#f3efe7" roughness={0.35}/>
            </mesh>
            {/* raised rim */}
            <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[radius, 0.05, 12, 96]}/>
                <meshStandardMaterial color="#e9e3d8" roughness={0.35}/>
            </mesh>
        </group>
    )
}
