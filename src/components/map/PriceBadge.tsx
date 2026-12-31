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

export { formatPriceKorean };