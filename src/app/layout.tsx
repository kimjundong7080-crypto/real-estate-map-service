import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "부동산 실거래가 지도 서비스",
  description: "무료 지도·공공데이터 기반 부동산 실거래가 시각화",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}