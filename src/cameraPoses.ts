import * as THREE from 'three'
import type {ViewState} from './viewMachine.ts'
import {getMeal, type Meal} from './meals.ts'
import {CARD_POSITION, CARD_ROTATION, CARD_SIZE} from './menuCardPlacement.ts'

// Where the camera sits for each state of the view machine.
//
// The camera always aims straight at the thing in focus (menu, meal, receipt), so it's seen head-on.
// To make room for UI (the text zone, the top bar), the picture is then shifted on screen instead
// of turning the camera: `screen` says where the focused thing appears, as a fraction of the screen
// from its center (x: -0.15 = 15% of the screen width left of center, y: -0.05 = 5% of the height below).
// CameraRig applies this with camera.setViewOffset (a "lens shift").

export interface ScreenOffset {
    x: number
    y: number
}

export interface CameraPose {
    position: THREE.Vector3
    quaternion: THREE.Quaternion
    screen: ScreenOffset
}

export const CENTERED: ScreenOffset = {x: 0, y: 0}

// Outside: where the camera starts, orbiting around the building
export const OUTSIDE_POS = new THREE.Vector3(100, 100, 100)
export const OUTSIDE_TARGET = new THREE.Vector3(0, 10, 0)

// Seat Position and view, change values here if u want
export const SEAT_POS = new THREE.Vector3(-20, -3, -26)

const MENU_CENTER = new THREE.Vector3(...CARD_POSITION)
const MENU_ROTATION = new THREE.Quaternion().setFromEuler(new THREE.Euler(...CARD_ROTATION))
const MENU_NORMAL = new THREE.Vector3(0, 0, 1).applyQuaternion(MENU_ROTATION) // points out of the card's face

/** a pose at `position` looking at `target` */
function lookPose(
    position: THREE.Vector3,
    target: THREE.Vector3,
    screen: ScreenOffset = CENTERED,
    up = new THREE.Vector3(0, 1, 0),
): CameraPose {
    const m = new THREE.Matrix4().lookAt(position, target, up)
    return {position: position.clone(), quaternion: new THREE.Quaternion().setFromRotationMatrix(m), screen}
}

/** looking straight down at `target` from `height` above, with the far side of the table (+z) at the top of the screen */
function topDownPose(target: THREE.Vector3, height: number, screen: ScreenOffset): CameraPose {
    return lookPose(target.clone().setY(target.y + height), target, screen, new THREE.Vector3(0, 0, 1))
}

const SEAT_POSE = lookPose(SEAT_POS, MENU_CENTER)

// The meal is served on the empty table to the left of the menu
// (the table next to yours spans x -16.95 to -11.71, z -23.16 to -17.95).
export const TABLE_TOP_Y = -5.45
export const MEAL_SPOT = new THREE.Vector3(-15, TABLE_TOP_Y, -20.55)
/**
 * Where the meal shows up on screen: left of center, so the text zone on the right has room.
 * (This replaces the old NUDGE_RIGHT. Closer to 0 = further right.)
 */
export const MEAL_SCREEN: ScreenOffset = {x: -0.16, y: -0.03}
/** how much of the screen width the meal takes up */
const MEAL_SCREEN_WIDTH = 0.38
/** room the meal needs, in world units (the boards are 3.5 x 2.4, the round plates up to ~3.9 across) */
const MEAL_FRAME = {width: 3.9, depth: 3.9}
/** standing graphs (FoodAllocGraph) are about 2 wide and 2.9 tall before scaling */
export const STANDING_SIZE = {width: 2, height: 2.92}

// lays something flat on the table, readable from the top-down meal/bill cameras:
// its right -> diner's right (-x), its top -> far side of the table (+z), facing up (+y)
export const FLAT_ON_TABLE = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(
        new THREE.Vector3(-1, 0, 0),
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(0, 1, 0),
    ),
)

/** the receipt lies on the same table as the meal, centered on MEAL_SPOT. Size in world units. */
export const RECEIPT_SIZE = {width: 2.4, depth: 4.9}

/** straight on to the card's face, close enough that the whole card fits the screen */
function menuPose(camera: THREE.PerspectiveCamera): CameraPose {
    const margin = 1.25 // space around the card (the top bar covers some of the screen)
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const fitHeight = (CARD_SIZE.height / 2) * margin / tanHalfFov
    const fitWidth = (CARD_SIZE.width / 2) * margin / (tanHalfFov * camera.aspect) // matters on tall phone screens
    const distance = Math.max(fitHeight, fitWidth)

    return {
        position: MENU_CENTER.clone().addScaledVector(MENU_NORMAL, distance),
        // the camera uses the card's own rotation, so the card shows up flat and upright
        quaternion: MENU_ROTATION.clone(),
        screen: {x: 0, y: -0.06}, // a bit lower, clear of the top bar
    }
}

/** The meal view: the meal sits left of center (MEAL_SCREEN), the right side is free for the text zone (MealPanel). */
function mealPose(camera: THREE.PerspectiveCamera, meal: Meal, showChart: boolean): CameraPose {
    // the 2D chart always lies flat, so only a standing 3D graph needs the side view
    const standing = meal.layout === 'standing' && !(showChart && meal.image)
    return standing ? standingMealPose(camera, meal.scale ?? 1) : flatMealPose(camera)
}

/** looking at a standing graph head-on from the diner's side, a little from above */
function standingMealPose(camera: THREE.PerspectiveCamera, scale: number): CameraPose {
    const height = STANDING_SIZE.height * scale
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const distance = (height / 2) * 1.6 / tanHalfFov // leaves room around the graph

    const target = new THREE.Vector3(MEAL_SPOT.x, TABLE_TOP_Y + height / 2, MEAL_SPOT.z) // middle of the graph
    const elevation = THREE.MathUtils.degToRad(15) // look down slightly
    const position = target.clone().add(new THREE.Vector3(0, Math.sin(elevation), -Math.cos(elevation)).multiplyScalar(distance))
    return lookPose(position, target, MEAL_SCREEN)
}

/** straight down over a flat meal */
function flatMealPose(camera: THREE.PerspectiveCamera): CameraPose {
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    // the meal takes MEAL_SCREEN_WIDTH of the screen's width, and fits the height with some room
    const fitWidth = MEAL_FRAME.width / MEAL_SCREEN_WIDTH / (2 * tanHalfFov * camera.aspect)
    const fitDepth = (MEAL_FRAME.depth / 2) * 1.3 / tanHalfFov
    return topDownPose(MEAL_SPOT, Math.max(fitWidth, fitDepth), MEAL_SCREEN)
}

/** straight down over the receipt */
function billPose(camera: THREE.PerspectiveCamera): CameraPose {
    const margin = 1.2
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const fitWidth = (RECEIPT_SIZE.width / 2) * margin / (tanHalfFov * camera.aspect)
    const fitDepth = (RECEIPT_SIZE.depth / 2) * margin / tanHalfFov
    return topDownPose(MEAL_SPOT, Math.max(fitWidth, fitDepth), {x: 0, y: -0.05}) // a bit lower, clear of the top bar
}

export function poseFor(view: ViewState, camera: THREE.PerspectiveCamera, showChart: boolean): CameraPose {
    switch (view.name) {
        case 'seat':
            return SEAT_POSE
        case 'menu':
            return menuPose(camera)
        case 'meal':
            return mealPose(camera, getMeal(view.meal), showChart)
        case 'bill':
            return billPose(camera)
    }
}
