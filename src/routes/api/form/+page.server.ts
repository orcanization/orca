import type { Actions } from './$types';

export const actions = {
    default: async (event) => {
        console.log('HELLOOOO')
        console.log(event.url.toString())
        console.log(event.request)
    },
} satisfies Actions;