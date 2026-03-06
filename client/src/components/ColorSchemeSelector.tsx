import { colorSchemes } from "../assets/assets";

const ColorSchemeSelector = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (color: string) => void;
}) => {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-zinc-200">
        Color Scheme
      </label>
      <div className="grid grid-cols-6 gap-3">
        {colorSchemes.map((scheme) => (
          <button
            key={scheme.id}
            type="button"
            onClick={() => onChange(scheme.id)}
            className={`relative h-10 w-10 rounded-lg transition-all border border-white/10 
              ${value === scheme.id ? "ring-2 ring-pink-500" : "hover:ring-1 hover:ring-white/30"}`}
            title={scheme.name}
          >
            <div className="flex h-10 rounded-lg overflow-hidden">
              {scheme.colors.map((color, i) => (
                <div
                  key={i}
                  className="flex-1"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            {/* Optional: add a checkmark when selected */}
            {/* {value === scheme.id && (
              <span className="absolute inset-0 flex items-center justify-center text-white font-bold">
                ✓
              </span>
            )} */}
          </button>
        ))}
      </div>
      <p className="text-xss text-zinc-400">
        Selected: {colorSchemes.find((s) => s.id === value)?.name || "None"}
      </p>
    </div>
  );
};

export default ColorSchemeSelector;
