import { Suspense, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Canvas, type ThreeEvent, useThree, useFrame, createPortal } from '@react-three/fiber'
import { OrbitControls, useGLTF, Stars } from '@react-three/drei'
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

import * as THREE from 'three'

import Surroundings from './components/Surroundings.tsx'
import Menu from './components/Menu'
import LoadingScreen from "./components/LoadingScreen.tsx"
import DishStage from './components/DishStage.tsx'
import CameraRig from './components/CameraRig.tsx'
import CoursePanel from './components/CoursePanel.tsx'
import { COURSES, getCourse, servedDish, type CourseId } from './courses'
import { SEAT_POS, SEAT_VIEW, MENU_PARTS, MENU_ASIDE_OFFSET, dishView } from './table'

const MODEL_URL = '/scene.glb'
const INTERIOR_URL = '/cafewtf_interior.glb'

function Model({
  modelUrl,
  setModelUrl,
  onOrder,
  menuAside,
}: {
  modelUrl: string
  setModelUrl: (url: string) => void
  onOrder: (course: CourseId) => void
  menuAside: boolean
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

    // Slide the menu aside while a dish is on the table, and back when returning to the menu
    const menuParts = useMemo(() => {
      return MENU_PARTS
        .map((name) => nodes[name])
        .filter((obj): obj is THREE.Object3D => !!obj)
        .map((obj) => {
          obj.userData.baseX ??= obj.position.x; // remember where it started
          return obj;
        });
    }, [nodes]);

    useFrame((_, dt) => {
      for (const obj of menuParts) {
        const targetX = obj.userData.baseX + (menuAside ? MENU_ASIDE_OFFSET : 0);
        obj.position.x = THREE.MathUtils.damp(obj.position.x, targetX, 6, dt);
      }
    });

    // Event Functions
    function handleDoorClicked(event: ThreeEvent<MouseEvent>) {
        event.stopPropagation();
        setModelUrl(INTERIOR_URL)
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
        onOrder('appetizers');
    }

    function mains(event: ThreeEvent<PointerEvent>) {
        event.stopPropagation();
        onOrder('mains');
    }

    function dessert(event: ThreeEvent<PointerEvent>) {
        event.stopPropagation();
        onOrder('dessert');
    }

    function billOut(event: ThreeEvent<PointerEvent>) {
        event.stopPropagation();
        onOrder('billout');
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

        {/* invisible boxes so clicking between the letters still counts */}
        {([
          [nodes.Appetizers, appetizer],
          [nodes.Mains, mains],
          [nodes.Dessert, dessert],
          [nodes.BillOut, billOut],
        ] as const).map(([target, onClick]) =>
          target instanceof THREE.Mesh && (
            <MenuHitbox
              key={target.uuid}
              target={target}
              onClick={onClick}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
            />
          )
        )}

    </>

}

// An invisible box around a menu item's text, attached to the text so it slides with the menu.
function MenuHitbox({
  target,
  onClick,
  onPointerOver,
  onPointerOut,
}: {
  target: THREE.Mesh
  onClick: (event: ThreeEvent<PointerEvent>) => void
  onPointerOver: (event: ThreeEvent<PointerEvent>) => void
  onPointerOut: () => void
}) {
  const box = useMemo(() => {
    target.geometry.computeBoundingBox();
    const b = target.geometry.boundingBox!;
    return {
      center: b.getCenter(new THREE.Vector3()),
      size: b.getSize(new THREE.Vector3()).addScalar(0.1),
    };
  }, [target]);

  return createPortal(
    <mesh
      position={box.center}
      visible={false}
      onClick={onClick}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    >
      <boxGeometry args={[box.size.x, box.size.y, box.size.z]} />
    </mesh>,
    target
  );
}

export default function App() {
    //const [started, setStarted] = useState(false)
    const [modelUrl, setModelUrl] = useState(MODEL_URL);
    const isInside = modelUrl !== MODEL_URL;

    // which course is on the table (null = looking at the menu)
    const [order, setOrder] = useState<{ course: CourseId; dish: number } | null>(null);
    const course = order ? getCourse(order.course) : null;
    // the graph on the table (text-only dishes keep the previous graph)
    const served = course && order ? servedDish(course, order.dish) : null;
    const cameraView = !isInside ? null : served ? dishView(served) : SEAT_VIEW;

    const orderCourse = (id: CourseId) => setOrder({ course: id, dish: 0 });
    const backToMenu = () => setOrder(null);
    const changeDish = (step: number) =>
      setOrder((o) => {
        if (!o) return o;
        const count = getCourse(o.course).dishes.length;
        return { ...o, dish: Math.min(count - 1, Math.max(0, o.dish + step)) };
      });

    // keyboard: Esc = back to menu, arrows = switch dishes
    useEffect(() => {
      function onKey(e: KeyboardEvent) {
        if (e.key === 'Escape') setOrder(null);
        if (e.key === 'ArrowRight') changeDish(1);
        if (e.key === 'ArrowLeft') changeDish(-1);
      }
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, []);

    const hint = !isInside
      ? 'Interact with certain objects, or click on the door to start!'
      : course
        ? `Now serving: ${course.label}`
        : 'Click a course on the menu to order!';

    return (
        <div style={{ width: '100vw', height: '100vh' }}>
            <Canvas shadows gl={{antialias:false}} camera={{ position: [100, 100, 100], fov: 60 }}>
                <Suspense fallback={null}>
                    { /* <Gltf src={MODEL_URL} castShadow receiveShadow /> */ }
                    <Model
                      modelUrl={modelUrl}
                      setModelUrl={setModelUrl}
                      onOrder={orderCourse}
                      menuAside={!!served}
                    />
                </Suspense>
                {isInside && <DishStage dish={served} />}
                <CameraRig view={cameraView} />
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
            <Menu hint={hint} />
            {course && order && (
              <CoursePanel
                course={course}
                dishIndex={order.dish}
                onPrev={() => changeDish(-1)}
                onNext={() => changeDish(1)}
                onOrder={(c) => orderCourse(c.id)}
                onBack={backToMenu}
              />
            )}

        </div>
    )
}

useGLTF.preload(MODEL_URL)
useGLTF.preload(INTERIOR_URL)
COURSES.forEach((c) => c.dishes.forEach((d) => d.model && useGLTF.preload(d.model)))
