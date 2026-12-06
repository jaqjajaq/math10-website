// Where the menu card sits in cafewtf_interior.glb (measured from the "menupart" mesh).
// The card is 2 x 3 world units, tilted 15° toward the seat.
// (kept out of MenuCard.tsx so hot reload still works when you edit the menu)

export const CARD_POSITION: [number, number, number] = [-19.70, -4.89, -20.43]
export const CARD_ROTATION: [number, number, number] = [1.309, Math.PI, 0] // tipped back 75°, turned to face the seat

// MenuCard uses distanceFactor 1 = 400 css px per world unit, so the card is 800 x 1200 px
const PX_PER_UNIT = 400
export const CARD_WIDTH = 800
export const CARD_HEIGHT = 1200

/** size of the card in world units */
export const CARD_SIZE = {width: CARD_WIDTH / PX_PER_UNIT, height: CARD_HEIGHT / PX_PER_UNIT}
