export function Text({children}: {children: string}) {
    return (
        <p className="text-sm text-primary-text">
            {children}
        </p>
    )
}