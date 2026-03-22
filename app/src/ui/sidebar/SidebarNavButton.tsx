import type {ComponentChildren} from "preact"

type SidebarNavButtonProps = {
    active: boolean;
    onClick: () => void;
    template?: boolean,
    children: ComponentChildren;
};

export function SidebarNavButton({active, onClick, template = false, children}: SidebarNavButtonProps) {
    return (
        <button type="button" onClick={onClick}
                className={
                    "group flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-primary-text transition-colors " +
                    (active ? "bg-primary-muted" : "hover:bg-zinc-800") + (template ? "border border-1 border-dashed border-primary-muted" : "")
                }
        >
            {children}
        </button>
    )
}
