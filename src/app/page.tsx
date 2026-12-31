"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { FilterBar } from "@/components/filters/FilterBar";
import { formatPriceKorean } from "@/components/map/PriceBadge";
import { ComplexDetailPanel } from "@/components/panel/ComplexDetailPanel";
import { FilterState } from "@/types/filter";

const VWORLD_TILE_URL =
  "https://api.vworld.kr/req/wmts/1.0.0/{key}/Base/{z}/{y}/{x}.png";

interface MockComplex {
  id: string;
  name: string;
  lng: number;
  lat: number;
  price: number;
  area: number;
  transactions: Array<{
    deal_ymd: string;
    deal_day: number;
    deal_amount: number;
    area_m2: number;
    floor: number;
    dealing_gbn: string;
    is_canceled: boolean;
  }>;
}

const MOCK_COMPLEXES: MockComplex[] = [
  {
    id: "complex-1",
    name: "래미안퍼스티지",
    lng: 127.0246,
    lat: 37.4979,
    price: 285000,
    area: 84.96,
    transactions: [
      { deal_ymd: "202410", deal_day: 15, deal_amount: 285000, area_m2: 84.96, floor: 15, dealing_gbn: "중개거래", is_canceled: false },
      { deal_ymd: "202409", deal_day: 3, deal_amount: 278000, area_m2: 84.96, floor: 12, dealing_gbn: "중개거래", is_canceled: false },
      { deal_ymd: "202408", deal_day: 20, deal_amount: 282000, area_m2: 84.96, floor: 18, dealing_gbn: "중개거래", is_canceled: true },
    ],
  },
  {
    id: "complex-2",
    name: "자이힐스테이트",
    lng: 127.0312,
    lat: 37.5012,
    price: 245000,
    area: 59.95,
    transactions: [
      { deal_ymd: "202410", deal_day: 8, deal_amount: 245000, area_m2: 59.95, floor: 8, dealing_gbn: "중개거래", is_canceled: false },
      { deal_ymd: "202409", deal_day: 2, deal_amount: 240000, area_m2: 59.95, floor: 5, dealing_gbn: "직거래", is_canceled: false },
    ],
  },
  {
    id: "complex-3",
    name: "힐스테이트센트럴",
    lng: 127.0189,
    lat: 37.4934,
    price: 315000,
    area: 115.42,
    transactions: [
      { deal_ymd: "202410", deal_day: 25, deal_amount: 315000, area_m2: 115.42, floor: 22, dealing_gbn: "중개거래", is_canceled: false },
    ],
  },
];

export default function Home() {
  const mapRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedComplex, setSelectedComplex] = useState<MockComplex | null>(null);
  const [filter, setFilter] = useState<FilterState>({
    dealTypes: ["매매", "전세", "월세"],
    housingTypes: ["아파트", "오피스텔", "연립·다세대"],
    areaTypes: ["소형", "59", "84", "대형"],
    period: "3개월",
    includeDirect: false,
  });

  const addMarkers = useCallback(() => {
    if (!mapRef.current) return;

    const maplibre = require("maplibre-gl");

    const filtered = MOCK_COMPLEXES.filter((c) => {
      const matchesArea = filter.areaTypes.some((t) => {
        if (t === "소형") return c.area < 60;
        if (t === "59") return c.area >= 55 && c.area < 65;
        if (t === "84") return c.area >= 75 && c.area < 95;
        if (t === "대형") return c.area >= 100;
        return true;
      });
      return matchesArea;
    });

    filtered.forEach((complex) => {
      const el = document.createElement("div");
      el.className = "relative cursor-pointer";
      el.innerHTML = `
        <div class="flex items-center justify-center">
          <div class="w-8 h-8 bg-blue-600 rounded-full shadow-lg border-2 border-white flex items-center justify-center">
            <span class="text-white text-[10px] font-bold">🏢</span>
          </div>
          <div class="absolute -top-2 -right-2 px-1.5 py-0.5 text-[10px] text-white font-bold bg-red-600 rounded-full border border-white/30 shadow-md">
            ${formatPriceKorean(complex.price).replace("억원", "억").replace("만원", "")}
          </div>
        </div>
        <div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-white px-2 py-1 rounded text-xs text-gray-800 shadow-md border border-gray-200 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          ${complex.name}
        </div>
      `;

      el.addEventListener("click", () => {
        setSelectedComplex(complex);
      });

      const marker = new maplibre.Marker({ element: el, anchor: "bottom" })
        .setLngLat([complex.lng, complex.lat])
        .addTo(mapRef.current);
    });
  }, [filter.areaTypes]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const maplibre = require("maplibre-gl");
    const map = new maplibre.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          vworld: {
            type: "raster",
            tiles: [VWORLD_TILE_URL.replace("{key}", process.env.NEXT_PUBLIC_VWORLD_KEY || "DEMO_KEY")],
            tileSize: 256,
          },
        },
        layers: [
          {
            id: "vworld-base",
            type: "raster",
            source: "vworld",
            minzoom: 5,
            maxzoom: 18,
          },
        ],
      },
      center: [127.0, 37.0],
      zoom: 7,
    });

    map.on("load", () => {
      setIsLoaded(true);
      mapRef.current = map;
      addMarkers();
    });

    map.on("moveend", () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        const markers = document.querySelectorAll(".mapboxgl-marker");
        markers.forEach((m) => m.remove());
        addMarkers();
      }
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [addMarkers]);

  return (
    <div className="h-screen w-full flex flex-col">
      <FilterBar
        initialFilter={filter as Partial<FilterState>}
        onFilterChange={(nextFilter) => {
          setFilter(nextFilter);
        }}
      />

      <div className="flex-1 relative">
        <div ref={containerRef} className="h-full w-full" />
        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        )}
      </div>

      <ComplexDetailPanel
        complexName={selectedComplex?.name || ""}
        transactions={selectedComplex?.transactions || []}
        isOpen={!!selectedComplex}
        onClose={() => setSelectedComplex(null)}
      />
    </div>
  );
}