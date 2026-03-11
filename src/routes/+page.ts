import type {PageLoad} from "./$types"

export const prerender = false

const getComponentPromise = (path: string): Promise<any> => {
    // @ts-ignore
    return import(/* @vite-ignore */ path)
}

export const load = (async ({fetch}) => {
    return {}
}) satisfies PageLoad