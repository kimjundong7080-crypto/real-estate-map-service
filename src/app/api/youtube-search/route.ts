import { NextResponse } from "next/server";

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || "";

const YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search";
const YOUTUBE_VIDEO_URL = "https://www.googleapis.com/youtube/v3/videos";

interface SearchResultItem {
  id: { videoId: string };
}

interface SearchResult {
  items: SearchResultItem[];
}

interface VideoSnippet {
  title: string;
  channelTitle: string;
  thumbnails: { default: { url: string } };
  publishedAt: string;
  description: string;
  statistics?: { viewCount: number };
}

interface VideoDetailsItem {
  id: string;
  snippet: VideoSnippet;
  contentDetails?: { duration: string };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  const maxResults = parseInt(searchParams.get("maxResults") || "5", 10);
  const regionCode = searchParams.get("regionCode") || "KR";

  if (!query) {
    return NextResponse.json({ videos: [] }, { status: 200 });
  }

  try {
    // 1. 검색 API 호출
    const searchResponse = await fetch(
      `${YOUTUBE_SEARCH_URL}?part=snippet&q=${encodeURIComponent(
        query
      )}&maxResults=${maxResults}&type=video&regionCode=${regionCode}&key=${YOUTUBE_API_KEY}`
    );

    if (!searchResponse.ok) {
      throw new Error(`YouTube Search API error: ${searchResponse.statusText}`);
    }

    const searchData: SearchResult = await searchResponse.json();
    const videoIds = searchData.items?.map((item: SearchResultItem) => item.id.videoId) || [];

    if (!videoIds.length) {
      return NextResponse.json({ videos: [] }, { status: 200 });
    }

    // 2. 동영상 상세 정보 동시 조회 (배치 요청)
    const videoResponse = await fetch(
      `${YOUTUBE_VIDEO_URL}?part=snippet,contentDetails,statistics&id=${videoIds.join(
        ","
      )}&key=${YOUTUBE_API_KEY}`
    );

    if (!videoResponse.ok) {
      throw new Error(`YouTube Video API error: ${videoResponse.statusText}`);
    }

    const videoData: { items: VideoDetailsItem[] } = await videoResponse.json();
    const videos = videoData.items?.map((item: VideoDetailsItem) => ({
      id: item.id,
      title: item.snippet.title,
      description: item.snippet.description,
      channelTitle: item.snippet.channelTitle,
      thumbnails: item.snippet.thumbnails.default,
      publishedAt: item.snippet.publishedAt,
      viewCount: item.snippet.statistics?.viewCount,
      duration: item.contentDetails?.duration,
    })) || [];

    return NextResponse.json({ videos });
  } catch (error) {
    console.error("YouTube API error:", error);
    return NextResponse.json(
      { error: "YouTube API 호출에 실패했습니다." },
      { status: 502 }
    );
  }
}