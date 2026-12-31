"use client";

import { useState } from "react";
import { formatPriceKorean } from "@/components/map/PriceBadge";

interface Transaction {
  deal_ymd: string;
  deal_day: number;
  deal_amount: number;
  area_m2: number;
  floor: number;
  dealing_gbn: string;
  is_canceled: boolean;
}

interface ComplexDetailPanelProps {
  complexName: string;
  transactions: Transaction[];
  isOpen: boolean;
  onClose: () => void;
}

export function ComplexDetailPanel({ complexName, transactions, isOpen, onClose }: ComplexDetailPanelProps) {
  const [sortBy, setSortBy] = useState<"date" | "amount">("date");

  const sortedTransactions = [...transactions].sort((a, b) => {
    if (sortBy === "date") {
      return b.deal_ymd.localeCompare(a.deal_ymd) || b.deal_day - a.deal_day;
    }
    return b.deal_amount - a.deal_amount;
  });

  const avgPrice = transactions.length > 0
    ? transactions.reduce((sum, t) => sum + t.deal_amount, 0) / transactions.length
    : 0;

  const maxPrice = transactions.length > 0
    ? Math.max(...transactions.map((t) => t.deal_amount))
    : 0;

  const minPrice = transactions.length > 0
    ? Math.min(...transactions.map((t) => t.deal_amount))
    : 0;

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-0 bottom-0 w-80 bg-white shadow-2xl z-50 flex flex-col border-l border-gray-200 transform transition-transform duration-300">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
        <div>
          <h2 className="text-lg font-bold text-gray-800">{complexName}</h2>
          <p className="text-sm text-gray-600">단지 상세 정보</p>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-gray-600"
        >
          ✕
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">시세 요약</h3>
          <div className="grid grid-cols-3 gap-2">
            <div className="p-2 bg-gray-50 rounded border border-gray-100">
              <div className="text-xs text-gray-500">평균가</div>
              <div className="text-sm font-bold text-gray-800">{formatPriceKorean(Math.round(avgPrice))}</div>
            </div>
            <div className="p-2 bg-gray-50 rounded border border-gray-100">
              <div className="text-xs text-gray-500">최고가</div>
              <div className="text-sm font-bold text-gray-800">{formatPriceKorean(maxPrice)}</div>
            </div>
            <div className="p-2 bg-gray-50 rounded border border-gray-100">
              <div className="text-xs text-gray-500">최저가</div>
              <div className="text-sm font-bold text-gray-800">{formatPriceKorean(minPrice)}</div>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-semibold text-gray-700">정렬</h3>
            <button
              onClick={() => setSortBy("date")}
              className={`text-xs px-2 py-1 rounded border ${sortBy === "date" ? "bg-blue-100 text-blue-600 border-blue-200" : "text-gray-500 border-transparent hover:bg-gray-100"}`}
            >
              날짜순
            </button>
            <button
              onClick={() => setSortBy("amount")}
              className={`text-xs px-2 py-1 rounded border ${sortBy === "amount" ? "bg-blue-100 text-blue-600 border-blue-200" : "text-gray-500 border-transparent hover:bg-gray-100"}`}
            >
              금액순
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-gray-200">
                  <th className="px-2 py-2 text-gray-500 font-medium">계약일</th>
                  <th className="px-2 py-2 text-gray-500 font-medium">층</th>
                  <th className="px-2 py-2 text-gray-500 font-medium">면적</th>
                  <th className="px-2 py-2 text-gray-500 font-medium">금액</th>
                  <th className="px-2 py-2 text-gray-500 font-medium">유형</th>
                  <th className="px-2 py-2 text-gray-500 font-medium">상태</th>
                </tr>
              </thead>
              <tbody>
                {sortedTransactions.map((tx, idx) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-2 py-2 text-gray-700">
                      {tx.deal_ymd.slice(0, 4)}.{tx.deal_ymd.slice(4, 6)}.{String(tx.deal_day).padStart(2, "0")}
                    </td>
                    <td className="px-2 py-2 text-gray-700">{tx.floor}층</td>
                    <td className="px-2 py-2 text-gray-700">{tx.area_m2}㎡</td>
                    <td className="px-2 py-2 text-gray-700 font-medium">{formatPriceKorean(tx.deal_amount)}</td>
                    <td className="px-2 py-2 text-gray-700">{tx.dealing_gbn}</td>
                    <td className="px-2 py-2">
                      {tx.is_canceled ? (
                        <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded">해제</span>
                      ) : (
                        <span className="text-xs bg-green-100 text-green-600 px-1.5 py-0.5 rounded">정상</span>
                      )}
                    </td>
                  </tr>
                ))}
                {sortedTransactions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-2 py-4 text-center text-gray-500 text-sm">
                      거래 데이터가 없습니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="p-2 border-t border-gray-200 bg-gray-50 text-xs text-gray-500 text-center">
        데이터 출처: 국토교통부 실거래가 공개시스템
      </div>
    </div>
  );
}