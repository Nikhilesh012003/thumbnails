import {
  ChevronDownIcon,
  CpuIcon,
  ImageIcon,
  PenToolIcon,
  SparkleIcon,
  SquareIcon,
  CheckIcon,
} from "lucide-react";
import { thumbnailStyles, type ThumbnailStyle } from "../assets/assets";
import React, { useRef, useEffect } from "react";

const StyleSelector = ({
  value,
  onChange,
  isOpen,
  setIsOpen,
}: {
  value: ThumbnailStyle;
  onChange: (style: ThumbnailStyle) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setIsOpen]);

  const styleDescriptions: Record<ThumbnailStyle, string> = {
    "Bold & Graphic": "High contrast, bold typography, striking visuals",
    Minimalist: "Clean, simple, lots of white space",
    Photorealistic: "Photo-based, natural looking",
    Illustrated: "Hand-drawn, artistic, creative",
    "Tech/Futuristic": "Modern, sleek, tech-inspired",
  };

  const styleIcons: Record<ThumbnailStyle, React.ReactNode> = {
    "Bold & Graphic": <SparkleIcon className="h-5 w-5" />,
    Minimalist: <SquareIcon className="h-5 w-5" />,
    Photorealistic: <ImageIcon className="h-5 w-5" />,
    Illustrated: <PenToolIcon className="h-5 w-5" />,
    "Tech/Futuristic": <CpuIcon className="h-5 w-5" />,
  };

  return (
    <div ref={ref} className="relative space-y-3">
      <label className="block text-sm font-medium text-zinc-200">
        Thumbnail Style
      </label>

      {/* Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between rounded-md border px-4 py-3 text-left transition bg-white/8 border-white/10 text-zinc-200 hover:bg-white/12"
      >
        <div className="flex items-center gap-2 font-medium">
          {styleIcons[value]}
          <span>{value}</span>
        </div>
        <ChevronDownIcon
          className={`h-5 w-5 text-zinc-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 z-50 mt-1 w-full rounded-md border border-white/12 bg-black/40 backdrop-blur-3xl shadow-lg">
          {thumbnailStyles.map((style) => {
            const selected = value === style;
            return (
              <button
                type="button"
                onClick={() => {
                  onChange(style);
                  setIsOpen(false);
                }}
                key={style}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                  selected ? "bg-white/10" : "hover:bg-black/30"
                }`}
              >
                {styleIcons[style]}
                <div className="flex-1">
                  <p className="font-medium text-zinc-100">{style}</p>
                  <p className="text-xs text-zinc-400">
                    {styleDescriptions[style]}
                  </p>
                </div>
                {selected && <CheckIcon className="h-4 w-4 text-pink-500" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StyleSelector;
