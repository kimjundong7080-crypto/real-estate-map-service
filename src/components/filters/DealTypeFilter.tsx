"use client";

import { useState } from "react";
import { DealType } from "@/types/filter";

interface DealTypeFilterProps {
  value: DealType[];
  onChange: (value: DealType[]) => void;
}

const DEAL_TYPES: DealType[] = ["매매", "전세", "월세"];

export function DealTypeFilter({ value, onChange }: DealTypeFilterProps) {
  const [selected, setSelected] = useState<DealType[]>(value);

  const toggle = (type: DealType) => {
    const next = selected.includes(type)
      ? selected.filter((t) => t !== type)
      : [...selected, type];
    setSelected(next);
    onChange(next);
  };

  return (
    <div className="flex items-center gap-2 bg-white p-2 rounded-lg shadow-sm border border-gray-200">
      <span className="text-xs font-semibold text-gray-600 uppercase">거래유형</span>
      <div className="flex gap-1">
        {DEAL_TYPES.map((type) => {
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