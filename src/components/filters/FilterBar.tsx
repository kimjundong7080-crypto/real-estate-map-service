"use client";

import { useState } from "react";
import { FilterState, DealType, HousingType, AreaType, DEFAULT_FILTER } from "@/types/filter";
import { DealTypeFilter } from "./DealTypeFilter";
import { HousingTypeFilter } from "./HousingTypeFilter";
import { AreaTypeFilter } from "./AreaTypeFilter";

interface FilterBarProps {
  initialFilter?: Partial<FilterState>;
  onFilterChange: (filter: FilterState) => void;
}

export function FilterBar({ initialFilter, onFilterChange }: FilterBarProps) {
  const [filter, setFilter] = useState<FilterState>({
    ...DEFAULT_FILTER,
    ...initialFilter,
  });

  return (
    <div className="flex flex-wrap items-center gap-3 p-3 bg-white shadow-sm border-b border-gray-200 z-10">
      <DealTypeFilter
        value={filter.dealTypes}
        onChange={(v) => {
          const next: FilterState = { ...filter, dealTypes: v };
          setFilter(next);
          onFilterChange(next);
        }}
      />
      <HousingTypeFilter
        value={filter.housingTypes}
        onChange={(v) => {
          const next: FilterState = { ...filter, housingTypes: v };
          setFilter(next);
          onFilterChange(next);
        }}
      />
      <AreaTypeFilter
        value={filter.areaTypes}
        onChange={(v) => {
          const next: FilterState = { ...filter, areaTypes: v };
          setFilter(next);
          onFilterChange(next);
        }}
      />
      <div className="flex items-center gap-2 bg-white p-2 rounded-lg shadow-sm border border-gray-200">
        <span className="text-xs font-medium text-gray-600 uppercase">기간</span>
        <select
          value={filter.period}
          onChange={(e) => {
            const period = e.target.value as FilterState["period"];
            const next: FilterState = { ...filter, period };
            setFilter(next);
            onFilterChange(next);
          }}
          className="bg-transparent border-none focus:ring-0 px-2 py-1 text-sm"
        >
          <option value="1개월">최근 1개월</option>
          <option value="3개월">최근 3개월</option>
          <option value="6개월">최근 6개월</option>
          <option value="1년">최근 1년</option>
        </select>
      </div>
      <div className="flex items-center gap-2">
        <input
          id="include-direct"
          type="checkbox"
          checked={filter.includeDirect}
          onChange={(e) => {
            const includeDirect = e.target.checked;
            const next: FilterState = { ...filter, includeDirect };
            setFilter(next);
            onFilterChange(next);
          }}
          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        <label htmlFor="include-direct" className="text-xs text-gray-600">
          직거래 포함
        </label>
      </div>
    </div>
  );
}