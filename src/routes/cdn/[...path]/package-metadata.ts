import type {PackageMetadata} from "./url-parser.ts"

export function includesFlag(metadata: PackageMetadata, key: string) {
    return metadata.flags.some(flag => flag.key === key)
}

export function getFlagValue(metadata: PackageMetadata, key: string) {
    const flag = metadata.flags.find(flag => flag.key === key)
    return flag ? flag.value : null
}