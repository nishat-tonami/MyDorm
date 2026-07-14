import { Search } from "lucide-react";

const SearchInput = ({
    value,
    onChange,
    placeholder = "Search..."
}) => {
    return (
        <div className="relative w-full md:w-80">
            <Search
                size={18}
                className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
            />

            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pr-4 pl-10 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
        </div>
    );
};

export default SearchInput;