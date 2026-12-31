export type DealType = "매매" | "전세" | "월세";
export type HousingType = "아파트" | "오피스텔" | "연립·다세대";
export type AreaType = "소형" | "59" | "84" | "대형";
export type PeriodType = "1개월" | "3개월" | "6개월" | "1년";

export interface FilterState {
  dealTypes: DealType[];
  housingTypes: HousingType[];
  areaTypes: AreaType[];
  period: PeriodType;
  includeDirect: boolean;
}

export const DEFAULT_FILTER: FilterState = {
  dealTypes: ["매매", "전세", "월세"],
  housingTypes: ["아파트", "오피스텔", "연립·다세대"],
  areaTypes: ["소형", "59", "84", "대형"],
  period: "3개월",
  includeDirect: false,
};