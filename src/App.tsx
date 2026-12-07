import {Suspense, useEffect, useLayoutEffect, useMemo, useReducer, useState} from 'react'
import {Canvas, type ThreeEvent, useThree, createPortal} from '@react-three/fiber'
import {OrbitControls, useGLTF, Stars} from '@react-three/drei'
import {EffectComposer, Bloom, ToneMapping} from '@react-three/postprocessing'
import type {OrbitControls as OrbitControlsImpl} from 'three-stdlib'

import * as THREE from 'three'

import Surroundings from './components/Surroundings.tsx'
import Menu from './components/Menu'
import LoadingScreen from "./components/LoadingScreen.tsx"
import MenuCard from "./components/MenuCard.tsx"
import CameraRig from "./components/CameraRig.tsx"
import MealStage from "./components/MealStage.tsx"
import MealPanel from "./components/MealPanel.tsx"
import Receipt from "./components/Receipt.tsx"
import WarmLights from "./components/WarmLights.tsx"
import DoorHighlight from "./components/DoorHighlight.tsx"
import NightLights from "./components/NightLights.tsx"
import {viewReducer, INITIAL_VIEW, type ViewState, type ViewEvent} from "./viewMachine.ts"
import {SEAT_POS, OUTSIDE_POS, OUTSIDE_TARGET} from "./cameraPoses.ts"

const MODEL_URL = '/scene.glb'
// Seat Position and view: moved to cameraPoses.ts, change values there if u want

function Model({
                   modelUrl,
                   setModelUrl,
                   view,
                   dispatch,
               }: {
    modelUrl: string
    setModelUrl: (url: string) => void
    view: ViewState
    dispatch: (event: ViewEvent) => void
}) {
    const isInside = modelUrl !== MODEL_URL;
    const {nodes, scene} = useGLTF(modelUrl);
    console.log(modelUrl, Object.keys(nodes))
    const [hovered, setHovered] = useState(false);
    if (typeof document !== 'undefined') {
        // only show the hand while seated (when zoomed in, the menu's buttons show their own)
        document.body.style.cursor = hovered && view.name === 'seat' ? 'pointer' : 'auto';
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
        const menu = nodes.menupart; // (not scene.getObjectByName: the click handler below moves it out of `scene`)
        if (!menu) return;
        const box = new THREE.Box3().setFromObject(menu);
        const center = box.getCenter(new THREE.Vector3());
        const direction = center.clone().sub(camera.position).normalize();
        controls.target.copy(camera.position).addScaledVector(direction, 0.01);
        controls.update()
    }, [isInside, camera, controls])

    // Hide the 3D menu text, the HTML menu card (MenuCard) replaces it
    useLayoutEffect(() => {
        for (const name of ['TheMenu', 'Appetizers', 'Mains', 'Dessert', 'BillOut']) {
            if (nodes[name]) nodes[name].visible = false;
        }
    }, [nodes])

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


    // Interior Lights function
    function InteriorLights({scene}: { scene: THREE.Object3D }) {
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
                    entries.push({target: obj, center});
                }
            });

            return entries;
        }, [scene]);

        if (!isInside) return null;

        return (
            <>
                <ambientLight intensity={1} color="#ffe8c8"/>
                {lightEntries.map(({target, center}) =>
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
        <primitive object={scene}/>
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
        {/* the doors: a see-through panel over each one, the only thing that takes you inside.
            (The wood meshes used to be clickable, but Wood_Light is all the wood on the building,
            and making them separate <primitive>s made the doors vanish after coming back out.) */}
        {!isInside && (
            <DoorHighlight
                hovered={hovered}
                onClick={handleDoorClicked}
                onPointerOver={handlePointerOver}
                onPointerOut={handlePointerOut}
            />
        )}
        {/* clicking anywhere on the menu card while seated zooms onto it */}
        {nodes.menupart && (
            <primitive
                object={nodes.menupart}
                onClick={(event: ThreeEvent<MouseEvent>) => {
                    if (view.name !== 'seat') return;
                    event.stopPropagation();
                    dispatch({type: 'OPEN_MENU'});
                }}
                onPointerOver={handlePointerOver}
                onPointerOut={handlePointerOut}
            />
        )}
        {isInside && (
            <MenuCard
                interactive={view.name === 'menu'} // the menu's buttons only work once zoomed in
                highlighted={hovered && view.name === 'seat'}
                onSelect={(meal) => dispatch({type: 'ORDER', meal})}
            />
        )}

    </>

}

export default function App() {
    //const [started, setStarted] = useState(false)
    const [modelUrl, setModelUrl] = useState(MODEL_URL);
    const isInside = modelUrl !== MODEL_URL;
    const [view, dispatch] = useReducer(viewReducer, INITIAL_VIEW); // seat / menu / meal, see viewMachine.ts
    const [showChart, setShowChart] = useState(false); // meal view: 2D chart image instead of the 3D graph

    // back out to the street: outside model, camera reset in CameraRig
    function leaveCafe() {
        setModelUrl(MODEL_URL);
        dispatch({type: 'EXIT'});
    }

    function billOut() {
        dispatch({type: 'BILL_OUT'}); // zooms to the receipt, see viewMachine.ts
    }

    // Esc = go back one step (meal -> menu -> seat)
    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') dispatch({type: 'BACK'});
            // (ignored by the state machine unless a meal is open)
            if (e.key === 'ArrowRight') dispatch({type: 'NEXT_MEAL'});
            if (e.key === 'ArrowLeft') dispatch({type: 'PREV_MEAL'});
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    return (
        <div style={{width: '100vw', height: '100vh'}}>
            <Canvas shadows gl={{antialias: false}} camera={{position: OUTSIDE_POS.toArray(), fov: 60}}>
                <Suspense fallback={null}>
                    { /* <Gltf src={MODEL_URL} castShadow receiveShadow /> */}
                    <Model modelUrl={modelUrl} setModelUrl={setModelUrl} view={view} dispatch={dispatch}/>
                </Suspense>
                <CameraRig view={view} inside={isInside} showChart={showChart}/>
                {isInside && <MealStage mealId={view.name === 'meal' ? view.meal : null} showChart={showChart}/>}
                {isInside && <Receipt show={view.name === 'bill'}/>}
                {isInside && <WarmLights/>}
                {isInside && (
                    <>
                        <color attach="background" args={['#05070d']}/>
                        <Stars radius={100} depth={50} count={2000} factor={4} fade/>
                    </>
                )}
                {!isInside && <Surroundings/>}
                {!isInside && <NightLights/>}

                <OrbitControls
                    makeDefault
                    enablePan={false}
                    enableZoom={!isInside}
                    rotateSpeed={isInside ? -0.3 : 1}
                    minDistance={isInside ? 0.05 : 70}
                    maxDistance={isInside ? 1 : 150}
                    minPolarAngle={isInside ? Math.PI * 0.25 : 0}
                    maxPolarAngle={isInside ? Math.PI * 0.75 : Math.PI / 2}
                    target={isInside ? [-20, -3.11, -26] : OUTSIDE_TARGET.toArray()}

                    dampingFactor={isInside ? 0.25 : 0.05}
                />

                <EffectComposer multisampling={0}>
                    <Bloom mipmapBlur luminanceThreshold={1} intensity={0.2}/>
                    <ToneMapping/>
                </EffectComposer>
            </Canvas>

            <LoadingScreen/>
            <Menu/>
            {isInside && view.name === 'meal' && (
                <MealPanel
                    mealId={view.meal}
                    showChart={showChart}
                    onShowChart={setShowChart}
                    onPrev={() => dispatch({type: 'PREV_MEAL'})}
                    onNext={() => dispatch({type: 'NEXT_MEAL'})}
                />
            )}
            {isInside && (
                <div className="fixed bottom-8 left-8 z-[999] flex gap-2">
                    {view.name !== 'seat' && (
                        <button
                            type="button"
                            onClick={() => dispatch({type: 'BACK'})}
                            className="cursor-pointer rounded-lg px-5 py-3 text-white bg-rose-800/60 backdrop-blur-3xl border border-rose-500 hover:bg-rose-500/50 transition-all"
                        >
                            ← {view.name === 'menu' ? 'Close menu' : view.name === 'meal' ? 'Back to menu' : 'Back to your seat'}
                            {' '}<span className="text-white/60 text-sm">(Esc)</span>
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={leaveCafe}
                        className="cursor-pointer rounded-lg px-5 py-3 text-white/80 bg-black/40 backdrop-blur-3xl border border-white/20 hover:bg-black/60 hover:text-white transition-all"
                    >
                        Leave cafe
                    </button>
                </div>
            )}
            {isInside && view.name !== 'bill' && (
                <button
                    type="button"
                    onClick={billOut}
                    className="fixed bottom-8 right-8 z-[999] cursor-pointer rounded-lg px-6 py-3 font-semibold text-white bg-[#CC338B] hover:brightness-110 active:brightness-125 transition-all shadow-lg"
                >
                    Bill out (Conclusion)
                </button>
            )}

        </div>
    )
}

useGLTF.preload(MODEL_URL)
useGLTF.preload('/cafewtf_interior.glb') // loaded up front, so going inside doesn't blank the screen
