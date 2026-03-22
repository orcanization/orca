import type {ComponentChildren} from "preact"

export function Text({children}: {children: ComponentChildren}) {
    return (
        <p className="text-sm text-primary-text">
            {children}
        </p>
    )
}