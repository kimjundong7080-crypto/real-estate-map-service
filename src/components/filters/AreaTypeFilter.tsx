"use client";

import { useState } from "react";
import { AreaType } from "@/types/filter";

interface AreaTypeFilterProps {
  value: AreaType[];
  onChange: (value: AreaType[]) => void;
}

const AREA_TYPES: AreaType[] = ["소형", "59", "84", "대형"];

const AREA_LABELS: Record<AreaType, string> = {
  소형: "소형 (40㎡ 이하)",
  59: "전용 59㎡",
  84: "전용 84㎡",
  대형: "대형 (100㎡ 이상)",
};

export function AreaTypeFilter({ value, onChange }: AreaTypeFilterProps) {
  const [selected, setSelected] = useState<AreaType[]>(value);

  const toggle = (type: AreaType) => {
    const next = selected.includes(type)
      ? selected.filter((t) => t !== type)
      : [...selected, type];
    setSelected(next);
    onChange(next);
  };

  return (
    <div className="flex items-center gap-2 bg-white p-2 rounded-lg shadow-sm border border-gray-200">
      <span className="text-xs font-semibold text-gray-600 uppercase">면적구간</span>
      <div className="flex gap-1">
        {AREA_TYPES.map((type) => {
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
              {AREA_LABELS[type]}
            </button>
          );
        })}
      </div>
    </div>
  );
}