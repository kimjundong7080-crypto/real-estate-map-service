import useSWR from "swr";

export interface UseYouTubeSearchResult {
  videos: any[];
  error: Error | null;
  isLoading: boolean;
  triggerSearch: (query: string) => void;
}

export function useYouTubeSearch(
  query: string,
  options?: { maxResults?: number; regionCode?: string }
): UseYouTubeSearchResult {
  const { maxResults = 5, regionCode = "KR" } = options || {};

  const { data, error, isMutating, mutate } = useSWR(
    query ? `/api/youtube-search?q=${encodeURIComponent(query)}&maxResults=${maxResults}&regionCode=${regionCode}` : null,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000, // 1분 중복 처리
      shouldRetryOnError: false,
    }
  );

  const videos = data?.videos || [];
  const hasError = !!error && !isMutating;

  const triggerSearch = (query: string) => {
    mutate(query ? `/api/youtube-search?q=${encodeURIComponent(query)}` : null);
  };

  return {
    videos,
    error: hasError ? new Error("YouTube API 호출 실패") : null,
    isLoading: !videos && !error && isMutating,
    triggerSearch,
  };
}