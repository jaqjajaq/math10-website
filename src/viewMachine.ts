import type {CourseId} from './components/MenuCard.tsx'

// The camera's "zoom" state machine (only used inside the restaurant).
//
//   seat --OPEN_MENU--> menu --ORDER--> meal
//   seat <----BACK----- menu <--BACK--- meal
//
//   seat / menu / meal --BILL_OUT--> bill --BACK--> seat
//
// Events that don't apply to the current state are ignored,
// e.g. ORDER while seated does nothing because the menu isn't open yet.

export type ViewState =
    | { name: 'seat' } // default: sitting at the table, free look
    | { name: 'menu' } // zoomed onto the menu card, its HTML is clickable
    | { name: 'meal'; course: CourseId } // zoomed onto the served meal
    | { name: 'bill' } // zoomed onto the receipt with the conclusion

export type ViewEvent =
    | { type: 'OPEN_MENU' }
    | { type: 'ORDER'; course: CourseId }
    | { type: 'BILL_OUT' }
    | { type: 'BACK' }

export const INITIAL_VIEW: ViewState = {name: 'seat'}

export function viewReducer(state: ViewState, event: ViewEvent): ViewState {
    switch (state.name) {
        case 'seat':
            if (event.type === 'OPEN_MENU') return {name: 'menu'}
            if (event.type === 'BILL_OUT') return {name: 'bill'}
            return state

        case 'menu':
            if (event.type === 'ORDER') return {name: 'meal', course: event.course}
            if (event.type === 'BILL_OUT') return {name: 'bill'}
            if (event.type === 'BACK') return {name: 'seat'}
            return state

        case 'meal':
            if (event.type === 'BILL_OUT') return {name: 'bill'}
            if (event.type === 'BACK') return {name: 'menu'}
            return state

        case 'bill':
            if (event.type === 'BACK') return {name: 'seat'}
            return state
    }
}
