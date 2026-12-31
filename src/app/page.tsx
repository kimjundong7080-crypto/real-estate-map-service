"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import "maplibre-gl/dist/maplibre.css";
import { FilterBar } from "@/components/filters/FilterBar";
import { formatPriceKorean } from "@/components/map/PriceBadge";
import { ComplexDetailPanel } from "@/components/panel/ComplexDetailPanel";
import { YouTubeBadge } from "@/components/map/YouTubeBadge";
import { useYouTubeSearch } from "@/lib/yt-hook";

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

interface FilterState {
  dealTypes: string[];
  housingTypes: string[];
  areaTypes: string[];
  period: string;
  includeDirect: boolean;
  youtubeQuery?: string;
}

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
    youtubeQuery: "",
  });

  // YouTube 검색 훅 사용
  const { videos, error, isLoading, triggerSearch } = useYouTubeSearch(
    filter.youtubeQuery || ""
  );

  // 필터가 변경될 때 YouTube 검색어 업데이트
  useEffect(() => {
    if (filter.youtubeQuery) {
      triggerSearch(filter.youtubeQuery);
    }
  }, [filter.youtubeQuery, triggerSearch]);

  // YouTube 검색 결과 상태
  const [youtubeVideos, setYouTubeVideos] = useState<any[]>([]);
  const [youtubeError, setYouTubeError] = useState<string | null>(null);
  const [youtubeIsLoading, setYouTubeIsLoading] = useState(false);

  // YouTube 검색어 변경 시 검색 (모의 구현)
  useEffect(() => {
    if (filter.youtubeQuery) {
      setYouTubeVideos([
        {
          id: "demo-1",
          title: "래미안 단지 소개 영상",
          channel: "부동산 채널",
          viewCount: 10000,
        },
        {
          id: "demo-2",
          title: "주변 생활 인프라 안내",
          channel: "라이프스타일 매거진",
          viewCount: 5000,
        },
      ]);
      setYouTubeError(null);
      setYouTubeIsLoading(false);
    } else {
      setYouTubeVideos([]);
      setYouTubeError(null);
    }
  }, [filter.youtubeQuery]);

  // 마커 추가 함수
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
        <div class="absolute -bottom-2 -left-1/2 -translate-x-1/2 bg-white px-2 py-1 rounded text-xs text-gray-800 shadow-md border border-gray-200 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          ${complex.name}
        </div>
        ${youtubeVideos.some((v) => v.id === complex.id) ? `
          <div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-white px-2 py-1 rounded text-xs text-gray-800 shadow-md border border-gray-200 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            YouTube 영상
          </div>
        ` : ""}
      `;

      el.addEventListener("click", () => {
        setSelectedComplex(complex);
      });

      const marker = new maplibre.Marker({ element: el, anchor: "bottom" })
        .setLngLat([complex.lng, complex.lat])
        .addTo(mapRef.current);
    });
  }, [filter.areaTypes, youtubeVideos.length]);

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
    );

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
  }, []);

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

      {/* YouTube 검색 결과 패널 (모의 구현) */}
      {youtubeVideos.length > 0 && !youtubeIsLoading && (
        <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-lg w-full max-w-2xl shadow-2xl">
            <h2 className="text-xl font-bold text-gray-800 mb-4">관련 유튜브 동영상</h2>
            <div className="space-y-4">
              {youtubeVideos.map((video) => (
                <div key={video.id} className="flex items-center gap-3">
                  <div className="w-12 h-9 rounded bg-gray-200 flex items-center justify-center text-xs text-gray-600">
                    ▶︎
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800">{video.title}</h3>
                    <p className="text-sm text-gray-600">{video.channel} • 조회수 {video.viewCount}</p>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => setYouTubeVideos([])}
              className="mt-4 text-blue-600 underline cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}