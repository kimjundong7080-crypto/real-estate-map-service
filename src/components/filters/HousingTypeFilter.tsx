"use client";

import { useState } from "react";
import { HousingType } from "@/types/filter";

interface HousingTypeFilterProps {
  value: HousingType[];
  onChange: (value: HousingType[]) => void;
}

const HOUSING_TYPES: HousingType[] = ["아파트", "오피스텔", "연립·다세대"];

export function HousingTypeFilter({ value, onChange }: HousingTypeFilterProps) {
  const [selected, setSelected] = useState<HousingType[]>(value);

  const toggle = (type: HousingType) => {
    const next = selected.includes(type)
      ? selected.filter((t) => t !== type)
      : [...selected, type];
    setSelected(next);
    onChange(next);
  };

  return (
    <div className="flex items-center gap-2 bg-white p-2 rounded-lg shadow-sm border border-gray-200">
      <span className="text-xs font-semibold text-gray-600 uppercase">주택유형</span>
      <div className="flex gap-1">
        {HOUSING_TYPES.map((type) => {
          const isActive = selected.includes(type);
          return (
            <button
              key={type}
              onClick={() => toggle(type)}
              className={`px-3 py-1 text-xs rounded-md transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {type}
            </button>
          );
        })}
      </div>
    </div>
  );
}