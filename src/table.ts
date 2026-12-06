import * as THREE from 'three'
import type { Dish } from './courses'

// Positions measured from cafewtf_interior.glb (world space).

// Seat Position and view, change values here if u want
export const SEAT_POS = new THREE.Vector3(-20, -3, -26)
/** center of the menu card, where the seated camera looks */
export const MENU_LOOK = new THREE.Vector3(-19.7, -4.93, -20.43)

/** top surface of the table in front of the seat */
export const TABLE_TOP_Y = -5.45
export const TABLE_CENTER = new THREE.Vector3(-19.83, TABLE_TOP_Y, -20.4)

/** names of the menu meshes in the interior model (they slide aside when a dish is served) */
export const MENU_PARTS = ['menupart', 'TheMenu', 'Appetizers', 'Mains', 'Dessert', 'BillOut']
/** how far the menu slides when pushed aside (+x is the diner's left) */
export const MENU_ASIDE_OFFSET = 3.6

// half-heights of the graph models, so they sit on the table instead of in it
const FLAT_HALF_HEIGHT = 0.065
const STANDING_HALF_HEIGHT = 1.46

export interface CameraView {
    position: THREE.Vector3
    lookAt: THREE.Vector3
}

export const SEAT_VIEW: CameraView = { position: SEAT_POS, lookAt: MENU_LOOK }

// Moves the camera sideways so the dish shows up left of the info panel
// (-x is the diner's right). Set to 0 to center the dish on screen.
const PANEL_SHIFT = -0.7

const FLAT_VIEW: CameraView = {
    // lean over the table so the placemat graphs are readable.
    // keep the downward angle under 45°, or OrbitControls' minPolarAngle clamps it
    position: new THREE.Vector3(TABLE_CENTER.x + PANEL_SHIFT, -2.75, -23.3),
    lookAt: new THREE.Vector3(TABLE_CENTER.x + PANEL_SHIFT, TABLE_TOP_Y, -20.4),
}

const STANDING_VIEW: CameraView = {
    position: new THREE.Vector3(TABLE_CENTER.x + PANEL_SHIFT * 0.8, -3.6, -23.4),
    lookAt: new THREE.Vector3(TABLE_CENTER.x + PANEL_SHIFT * 0.8, -4.4, -20.4),
}

export function dishView(dish: Dish): CameraView {
    return dish.layout === 'standing' ? STANDING_VIEW : FLAT_VIEW
}

export function dishPlacement(dish: Dish): { position: THREE.Vector3; scale: number } {
    const scale = dish.scale ?? 1
    const halfHeight = dish.layout === 'standing' ? STANDING_HALF_HEIGHT : FLAT_HALF_HEIGHT
    return {
        position: new THREE.Vector3(TABLE_CENTER.x, TABLE_TOP_Y + halfHeight * scale, TABLE_CENTER.z),
        scale,
    }
}
