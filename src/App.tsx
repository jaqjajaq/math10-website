import { Suspense, useLayoutEffect, useMemo, useState } from 'react'
import { Canvas, type ThreeEvent, useThree } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

import * as THREE from 'three'

import Surroundings from './components/Surroundings.tsx'
import Menu from './components/Menu'
import LoadingScreen from "./components/LoadingScreen.tsx"

const MODEL_URL = '/scene.glb'
// Seat Position and view, change values here if u want
const SEAT_POS = new THREE.Vector3(-18.5,-3,-26);
const SEAT_VIEW = new THREE.Vector3(-19.0,-15,0);
function Model() {
    const [modelUrl, setModelUrl] = useState(MODEL_URL);
    const { nodes,  scene } = useGLTF(modelUrl);
    console.log(modelUrl, Object.keys(nodes))
    const [hovered, setHovered]= useState(false);
    if (typeof document !== 'undefined') {
      document.body.style.cursor = hovered ? 'pointer' : 'auto';
    }
    const isInside = modelUrl !== MODEL_URL;
    const camera = useThree((s) => s.camera);
    const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
    
    const signCenter = useMemo(() => {
        scene.updateMatrixWorld(true)
        const sign = scene.getObjectByName('Neon_Light') // ← your sign's name in Blender
        return sign
            ? new THREE.Box3().setFromObject(sign).getCenter(new THREE.Vector3())
            : null
    }, [scene])
    
    
    useLayoutEffect(() => {
        scene.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
                obj.castShadow = true
                obj.receiveShadow = true
            }
        })
        const emit = scene.getObjectByName('Emit_Lights_Interior') as THREE.Mesh | undefined;
        if (emit) {
          const m = emit.material as THREE.MeshStandardMaterial;
          m.emissiveIntensity = 3;
        }
    }, [scene])
    
    // Lock Camera
    useLayoutEffect(() => {
      if (!controls || !isInside) return;
      const direction = SEAT_VIEW.clone().sub(SEAT_POS).normalize();
      camera.position.copy(SEAT_POS);
      controls.target.copy(SEAT_POS).add(direction.multiplyScalar(0.1));
      
      controls.minDistance = 0.01;
      controls.maxDistance = 0.01;
      controls.enableZoom = false;
      controls.rotateSpeed = -0.3;
      controls.minPolarAngle = Math.PI * 0.25;
      controls.maxPolarAngle = Math.PI * 0.75;
      controls.update()
    }, [isInside, camera, controls])
    // Functions for events
    function handleDoorClicked(event: ThreeEvent<MouseEvent>) {
      event.stopPropagation();
      setModelUrl('/cafewtf_interior.glb')
    }

    function handlePointerOver(event: ThreeEvent<PointerEvent>) {
        event.stopPropagation();
        setHovered(true);
    }
    function handlePointerOut() {
      setHovered(false);
    }
    // Interior Lights function 
    function InteriorLights({ scene }: { scene: THREE.Object3D}) {
      const center = useMemo(() => {
        scene.updateMatrixWorld(true);
        const emit = scene.getObjectByName('Emit_Lights_Interior');
        if (!emit) return null;
        const box = new THREE.Box3().setFromObject(emit);
        return box.getCenter(new THREE.Vector3());
      }, [scene])
      if (!center) return null;
      return <>
          <ambientLight intensity={0.3} color="#ffe8c8" />
          <pointLight 
            position={[center.x, center.y - 2, center.z]}
            color="ffcc88"
            intensity={300}
            distance={0}
            decay={2}
            castShadow
            shadow-bias={-0.0005}
          />
      </>   
    }
    return <>
        <primitive object={scene} />
        {signCenter && (
            <pointLight
                position={[signCenter.x, signCenter.y, signCenter.z + 3]} // nudge toward the street
                color="#ffcc66"
                intensity={200}
                distance={30}
                decay={2}
            />
        )}
        <InteriorLights scene={scene}/> 
        {nodes.Wood_Light && (
          <primitive 
              object={nodes.Wood_Light}
              onClick={handleDoorClicked}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
          />
        )}
        {nodes.Wood_Darker && (
          <primitive
              object={nodes.Wood_Darker}
              onClick={handleDoorClicked}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
          />
        )}
    </>

}

export default function App() {
    //const [started, setStarted] = useState(false)

    return (
        <div style={{ width: '100vw', height: '100vh' }}>
            <Canvas shadows camera={{ position: [100, 100, 100], fov: 60 }}>
                <Suspense fallback={null}>
                    { /* <Gltf src={MODEL_URL} castShadow receiveShadow /> */ }
                    <Model />
                </Suspense>

                <Surroundings />

                <OrbitControls
                    makeDefault
                    enablePan={false}
                    minDistance={70}
                    maxDistance={150}
                    maxPolarAngle={Math.PI / 2}
                    target={[0, 10, 0]}
                />

                <EffectComposer>
                    <Bloom mipmapBlur luminanceThreshold={1} intensity={0.2} />
                    <ToneMapping />
                </EffectComposer>
            </Canvas>

            <LoadingScreen />
            <Menu />

            { /*
            {!started && <StartScreen onStart={() => setStarted(true)} />}
            {started && <LoadingScreen />}
            */ }
        </div>
    )
}

useGLTF.preload(MODEL_URL)
