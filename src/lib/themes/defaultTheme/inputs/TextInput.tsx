"use client"

type Props = {
    label: string,
    value?: string,
    type?: "text" | "password",
    placeholder?: string,
    onChange?: (value: string) => void
}

export default function TextInput({label, type = "text", value = "", onChange, placeholder}: Props) {
    return (
        <div className="flex flex-col gap-1 group">
            <label className="text-xs font-medium text-primary-text">{label}</label>
            <input
                type={type}
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange?.(e.target.value)}
                className="text-sm text-primary-text px-3 py-1 border rounded-xl border-primary-outline focus:outline-none focus:ring-accent-light focus:ring-1 focus:border-accent"
            />
        </div>
    )
}