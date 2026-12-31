"use client";

interface PriceBadgeProps {
  price: number;
  unit?: "만원" | "원";
  size?: "sm" | "md" | "lg";
}

export function PriceBadge({ price, unit = "만원", size = "md" }: PriceBadgeProps) {
  const displayPrice = unit === "원" ? (price / 10000).toFixed(0) : price.toString();
  const formattedPrice = displayPrice.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  const sizeClasses = {
    sm: "px-1.5 py-0.5 text-[10px]",
    md: "px-2 py-1 text-xs",
    lg: "px-2.5 py-1.5 text-sm",
  };

  const colorClasses = {
    sm: "bg-red-500",
    md: "bg-red-600",
    lg: "bg-red-700",
  };

  return (
    <div
      className={`absolute -top-2 -right-2 ${sizeClasses[size]} ${colorClasses[size]} text-white font-bold rounded-full shadow-md border border-white/30`}
    >
      {formattedPrice}
    </div>
  );
}

interface ComplexMarkerProps {
  lng: number;
  lat: number;
  price: number;
  complexName: string;
  onClick?: () => void;
}

export function ComplexMarker({ lng, lat, price, complexName, onClick }: ComplexMarkerProps) {
  return (
    <div
      className="relative cursor-pointer group"
      onClick={onClick}
      style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
    >
      <div className="flex items-center justify-center">
        <div className="w-8 h-8 bg-blue-600 rounded-full shadow-lg border-2 border-white flex items-center justify-center">
          <span className="text-white text-[10px] font-bold">🏢</span>
        </div>
        <PriceBadge price={price} size="sm" />
      </div>
      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white px-2 py-1 rounded text-xs text-gray-800 shadow-md border border-gray-200 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        {complexName}
      </div>
    </div>
  );
}

export function formatPriceKorean(amount: number): string {
  if (amount >= 10000) {
    return `${(amount / 10000).toFixed(1)}억원`;
  }
  return `${amount}만원`;
}