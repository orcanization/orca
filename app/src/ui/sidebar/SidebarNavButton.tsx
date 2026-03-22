import type {ComponentChildren} from "preact"

type SidebarNavButtonProps = {
    active: boolean;
    onClick: () => void;
    children: ComponentChildren;
};

export function SidebarNavButton({active, onClick, children}: SidebarNavButtonProps) {
    return (
        <button type="button" onClick={onClick}
                className={
                    "flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-primary-text transition-colors " +
                    (active ? "bg-primary-muted" : "hover:bg-zinc-800")
                }
        >
            {children}
        </button>
    )
}
