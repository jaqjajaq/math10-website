import * as THREE from 'three'
import type {ViewState} from './viewMachine.ts'
import {CARD_POSITION, CARD_ROTATION, CARD_SIZE} from './menuCardPlacement.ts'

// Where the camera sits for each state of the view machine.

export interface CameraPose {
    position: THREE.Vector3
    quaternion: THREE.Quaternion
}

// Seat Position and view, change values here if u want
export const SEAT_POS = new THREE.Vector3(-20, -3, -26)

const MENU_CENTER = new THREE.Vector3(...CARD_POSITION)
const MENU_ROTATION = new THREE.Quaternion().setFromEuler(new THREE.Euler(...CARD_ROTATION))
const MENU_NORMAL = new THREE.Vector3(0, 0, 1).applyQuaternion(MENU_ROTATION) // points out of the card's face

/** a pose at `position` looking at `target` */
function lookPose(position: THREE.Vector3, target: THREE.Vector3): CameraPose {
    const m = new THREE.Matrix4().lookAt(position, target, new THREE.Vector3(0, 1, 0))
    return {position: position.clone(), quaternion: new THREE.Quaternion().setFromRotationMatrix(m)}
}

const SEAT_POSE = lookPose(SEAT_POS, MENU_CENTER)

// The meal is served on the empty table to the left of the menu
// (the table next to yours spans x -16.95 to -11.71, z -23.16 to -17.95).
export const TABLE_TOP_Y = -5.45
export const MEAL_SPOT = new THREE.Vector3(-15, TABLE_TOP_Y, -20.55)
/** room the meal needs on screen, in world units (the graphs are about 3.5 x 2.4) */
const MEAL_FRAME = {width: 3.5, depth: 2.4}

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

const MENU_UP = new THREE.Vector3(0, 1, 0).applyQuaternion(MENU_ROTATION) // points to the top of the card

/** straight on to the card's face, close enough that the whole card fits the screen */
function menuPose(camera: THREE.PerspectiveCamera): CameraPose {
    const margin = 1.25 // space around the card (the top bar covers some of the screen)
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const fitHeight = (CARD_SIZE.height / 2) * margin / tanHalfFov
    const fitWidth = (CARD_SIZE.width / 2) * margin / (tanHalfFov * camera.aspect) // matters on tall phone screens
    const distance = Math.max(fitHeight, fitWidth)

    // nudge the camera toward the top of the card, so the card sits a bit lower, clear of the top bar
    const visibleHeight = 2 * distance * tanHalfFov
    const nudge = visibleHeight * 0.06

    return {
        position: MENU_CENTER.clone().addScaledVector(MENU_NORMAL, distance).addScaledVector(MENU_UP, nudge),
        // the camera uses the card's own rotation, so the card shows up flat and upright
        quaternion: MENU_ROTATION.clone(),
    }
}

/**
 * Top-down over the meal, framed so the meal sits in the left half of the screen
 * and the right half is free for the text zone (MealPanel).
 */
function mealPose(camera: THREE.PerspectiveCamera): CameraPose {
    const margin = 1.2
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    // the meal gets half the screen width, and the full height
    const fitWidth = MEAL_FRAME.width * margin / (tanHalfFov * camera.aspect)
    const fitDepth = (MEAL_FRAME.depth / 2) * margin / tanHalfFov
    const height = Math.max(fitWidth, fitDepth)

    const visibleWidth = 2 * height * tanHalfFov * camera.aspect
    const visibleDepth = 2 * height * tanHalfFov
    // Looking down with the far side of the table at the top of the screen,
    // screen-left is +x. Move the camera a quarter screen to the right (-x) so the meal lands on the left,
    // and a little toward the top (+z) so the meal clears the top bar.
    const position = MEAL_SPOT.clone().add(new THREE.Vector3(-visibleWidth / 4, height, visibleDepth * 0.04))
    const target = position.clone().setY(TABLE_TOP_Y)

    const m = new THREE.Matrix4().lookAt(position, target, new THREE.Vector3(0, 0, 1)) // +z = top of the screen
    return {position, quaternion: new THREE.Quaternion().setFromRotationMatrix(m)}
}

/** top-down over the receipt, centered on screen */
function billPose(camera: THREE.PerspectiveCamera): CameraPose {
    const margin = 1.2
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const fitWidth = (RECEIPT_SIZE.width / 2) * margin / (tanHalfFov * camera.aspect)
    const fitDepth = (RECEIPT_SIZE.depth / 2) * margin / tanHalfFov
    const height = Math.max(fitWidth, fitDepth)

    const visibleDepth = 2 * height * tanHalfFov
    // a little toward the top (+z) so the receipt clears the top bar
    const position = MEAL_SPOT.clone().add(new THREE.Vector3(0, height, visibleDepth * 0.05))
    const target = position.clone().setY(TABLE_TOP_Y)

    const m = new THREE.Matrix4().lookAt(position, target, new THREE.Vector3(0, 0, 1)) // +z = top of the screen
    return {position, quaternion: new THREE.Quaternion().setFromRotationMatrix(m)}
}

export function poseFor(view: ViewState, camera: THREE.PerspectiveCamera): CameraPose {
    switch (view.name) {
        case 'seat':
            return SEAT_POSE
        case 'menu':
            return menuPose(camera)
        case 'meal':
            return mealPose(camera)
        case 'bill':
            return billPose(camera)
    }
}
