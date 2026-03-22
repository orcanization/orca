import type {ComponentChildren} from "preact"

export function SidebarSectionTitle({children}: { children: ComponentChildren }) {
    return (
        <p className="text-xs text-primary-text-muted tracking-wide mb-3">{children}</p>
    )
}
