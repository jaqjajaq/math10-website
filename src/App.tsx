import { Suspense, useLayoutEffect, useMemo, useState } from 'react'
import { Canvas, type ThreeEvent, useThree, createPortal } from '@react-three/fiber'
import { OrbitControls, useGLTF, Stars } from '@react-three/drei'
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

import * as THREE from 'three'

import Surroundings from './components/Surroundings.tsx'
import Menu from './components/Menu'
import LoadingScreen from "./components/LoadingScreen.tsx"

const MODEL_URL = '/scene.glb'
// Seat Position and view, change values here if u want
const SEAT_POS = new THREE.Vector3(-20,-3,-26);
function Model({
  modelUrl,
  setModelUrl,
}: {
  modelUrl: string
  setModelUrl: (url: string) => void
}) {
    const isInside = modelUrl !== MODEL_URL;
    const { nodes,  scene } = useGLTF(modelUrl);
    console.log(modelUrl, Object.keys(nodes))
    const [hovered, setHovered]= useState(false);
    if (typeof document !== 'undefined') {
      document.body.style.cursor = hovered ? 'pointer' : 'auto';
    }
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
          m.emissive.set('#ffeedd');
          m.emissiveIntensity = 2.5;
        }
    }, [scene])
    
    // Lock Camera
    useLayoutEffect(() => {
      if (!controls || !isInside) return;
      camera.position.copy(SEAT_POS);
      const menu = scene.getObjectByName("menupart");
      if (!menu) return;
      const box = new THREE.Box3().setFromObject(menu);
      const center = box.getCenter(new THREE.Vector3());
      const direction = center.clone().sub(camera.position).normalize();
      controls.target.copy(camera.position).addScaledVector(direction, 0.01);
      controls.update()
    }, [isInside, camera, controls])
    // Event Functions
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
    
    function appetizer(event: ThreeEvent<PointerEvent>) {
        event.stopPropagation();
        // TODO: implement appetizer function
        console.log("appetizer be like");
    }

    function mains(event: ThreeEvent<PointerEvent>) {
        event.stopPropagation();
        // TOOD: implement mains function
        console.log("mains be like");
    }

    function dessert(event: ThreeEvent<PointerEvent>) {
        event.stopPropagation();
        // TODO: implement dessert function
        console.log("dessert be like");
    }

    function billOut(event: ThreeEvent<PointerEvent>) {
        event.stopPropagation();
        // TODO: implement billOut function;
        console.log("billOut be like");
    }

    // Interior Lights function
    function InteriorLights({ scene }: { scene: THREE.Object3D }) {
      const lightEntries = useMemo(() => {
        const entries: { target: THREE.Object3D; center: THREE.Vector3 }[] = [];
    
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.name.startsWith("Emit_Lights_Interior")) {
            const center = new THREE.Vector3();
            obj.geometry.computeBoundingBox();
            if (obj.geometry.boundingBox) {
              obj.geometry.boundingBox.getCenter(center);
            }
            center.y -= 0.2;
            entries.push({ target: obj, center });
          }
        });
    
        return entries;
      }, [scene]);
    
      if (!isInside) return null;
    
      return (
        <>
          <ambientLight intensity={1} color="#ffe8c8" />
          {lightEntries.map(({ target, center }) =>
            createPortal(
              <pointLight
                key={target.uuid}
                position={center}
                color="#ffcc88"
                intensity={20}
                distance={10}
                decay={2}
              />,
              target
            )
          )}
        </>
      );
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
        {nodes.Appetizers && (
          <primitive
              object={nodes.Appetizers}
              onClick={appetizer}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
          />
        )}
        {nodes.Mains && (
          <primitive
              object={nodes.Mains}
              onClick={mains}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
          />
        )}      
        {nodes.Dessert && (
          <primitive
              object={nodes.Dessert}
              onClick={dessert}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
           />
        )}
        {nodes.BillOut && (
          <primitive
              object={nodes.BillOut}
              onClick={billOut}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
          />
        )}

    </>

}

export default function App() {
    //const [started, setStarted] = useState(false)
    const [modelUrl, setModelUrl] = useState(MODEL_URL);
    const isInside = modelUrl !== MODEL_URL;
    return (
        <div style={{ width: '100vw', height: '100vh' }}>
            <Canvas shadows gl={{antialias:false}} camera={{ position: [100, 100, 100], fov: 60 }}>
                <Suspense fallback={null}>
                    { /* <Gltf src={MODEL_URL} castShadow receiveShadow /> */ }
                    <Model modelUrl={modelUrl} setModelUrl={setModelUrl}/>
                </Suspense>
                {isInside && (
                  <>
                  <color attach="background" args={['#05070d']} />
                  <Stars radius={100} depth={50} count={2000} factor={4} fade />
                  </>
                )}
                {!isInside && <Surroundings />}

                <OrbitControls
                   makeDefault
                   enablePan={false}
                   enableZoom={!isInside}
                   rotateSpeed={isInside ? -0.3 : 1}
                   minDistance={isInside ? 0.05 : 70}
                   maxDistance={isInside ? 1 : 150}
                   minPolarAngle={isInside ? Math.PI * 0.25 : 0}
                   maxPolarAngle={isInside ? Math.PI * 0.75 : Math.PI / 2}
                   target={isInside ? [-20, -3.11, -26] : [0,10,0]}
                />

                <EffectComposer multisampling={0}>
                    <Bloom mipmapBlur luminanceThreshold={1} intensity={0.2} />
                    <ToneMapping />
                </EffectComposer>
            </Canvas>

            <LoadingScreen />
            <Menu />

        </div>
    )
}

useGLTF.preload(MODEL_URL)
