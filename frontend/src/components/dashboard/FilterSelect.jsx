import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";

const FilterSelect = ({
    value,
    onChange,
    options,
    placeholder,
    disabled = false
}) => {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () =>
            document.removeEventListener(
                "mousedown",
                handleClickOutside
            );
    }, []);

    const selectedOption = options.find(
        (option) => option.value === value
    );

    return (
        <div
            ref={ref}
            className="relative"
        >
            <button
                type="button"
                disabled={disabled}
                onClick={() => setOpen((prev) => !prev)}
                className={`
                    w-full h-12
                    rounded-xl
                    border
                    px-4
                    flex items-center justify-between
                    text-sm font-medium
                    transition

                    ${disabled
                        ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-white border-[#eadcdc] hover:border-primary focus:border-primary"
                    }
                `}
            >
                <span>
                    {selectedOption
                        ? selectedOption.label
                        : placeholder}
                </span>

                <ChevronDown
                    size={18}
                    className={`text-primary transition ${open ? "rotate-180" : ""
                        }`}
                />
            </button>

            {!disabled && open && (
                <div className="absolute left-0 right-0 mt-2 z-50 overflow-hidden rounded-xl border border-[#eadcdc] bg-white shadow-xl">
                    {options.length === 0 ? (
                        <div className="px-4 py-3 text-sm text-gray-400">
                            No options
                        </div>
                    ) : (
                        options.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => {
                                    onChange(option.value);
                                    setOpen(false);
                                }}
                                className={`
                                    w-full
                                    px-4 py-3
                                    flex items-center justify-between
                                    text-left
                                    text-sm
                                    transition

                                    ${value === option.value
                                        ? "bg-primary text-white"
                                        : "hover:bg-primary/5"
                                    }
                                `}
                            >
                                {option.label}

                                {value === option.value && (
                                    <Check size={16} />
                                )}
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default FilterSelect;