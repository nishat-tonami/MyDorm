export default function StudentFormInput({
    label,
    name,
    value,
    onChange,
    error,
    type = 'text',
    placeholder = '',
}) {
    return (
        <div>
            <label
                htmlFor={name}
                className="mb-1.5 block text-sm font-semibold text-[#333]"
            >
                {label}
            </label>

            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors focus:border-primary ${
                    error
                        ? 'border-red-400 focus:ring-2 focus:ring-red-100'
                        : 'border-primary/30'
                }`}
                aria-invalid={Boolean(error)}
                aria-describedby={
                    error ? `${name}-error` : undefined
                }
            />

            {error && (
                <p
                    id={`${name}-error`}
                    className="mt-1 text-sm text-red-600"
                >
                    {error}
                </p>
            )}
        </div>
    )
}
