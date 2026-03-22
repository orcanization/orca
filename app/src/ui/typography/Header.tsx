export function Text({children}: {children: string}) {
    return (
        <p className="text-lg text-primary-text">
            {children}
        </p>
    )
}