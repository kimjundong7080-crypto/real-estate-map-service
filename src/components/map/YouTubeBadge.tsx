"use client";

interface YouTubeBadgeProps {
  lng: number;
  lat: number;
  videoId: string;
  title: string;
  channel: string;
  viewCount?: number;
  onClick?: () => void;
}

export default function YouTubeBadge({
  lng,
  lat,
  videoId,
  title,
  channel,
  viewCount,
  onClick,
}: YouTubeBadgeProps) {
  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

  return (
    <div
      className="relative cursor-pointer"
      onClick={() => {
        onClick?.();
        window.open(videoUrl, "_blank");
      }}
      style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
    >
      <div className="flex items-center justify-center">
        <div className="w-8 h-8 bg-red-600 rounded-full shadow-lg border-2 border-white flex items-center justify-center">
          <span className="text-white text-[10px] font-bold">▶︎</span>
        </div>
        <div className="absolute -bottom-2 -right-2 bg-white text-xs text-gray-800 rounded px-2 py-1 shadow-md border border-gray-200">
          {viewCount ? `${viewCount} 조회` : ""}
        </div>
      </div>
      <iframe
        width={120}
        height={68}
        style={{ borderRadius: 4 }}
        src={`https://www.youtube.com/embed/${videoId}?autoplay=0`}
        title={`${title} by ${channel}`}
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
      <div className="mt-1 text-xs text-gray-300 line-clamp-1">
        {title.substring(0, 20)}
      </div>
    </div>
  );
}