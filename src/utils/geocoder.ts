const VWORLD_API_BASE = "http://api.vworld.kr/req/geocode";

export interface GeocodeResult {
  x: number;
  y: number;
  address: string;
  matchedRoad?: string;
  jibun?: string;
}

export interface GeocodeError {
  code: string;
  message: string;
  attempt: number;
}

export interface GeocodeOptions {
  maxRetries?: number;
  baseDelayMs?: number;
  signal?: AbortSignal;
}

const DEFAULT_OPTIONS: Required<GeocodeOptions> = {
  maxRetries: 3,
  baseDelayMs: 1000,
  signal: undefined as unknown as AbortSignal,
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(error: any): boolean {
  if (error?.code === "ETIMEDOUT" || error?.code === "ECONNREFUSED") return true;
  if (error?.status >= 500) return true;
  if (error?.status === 429) return true;
  return false;
}

export async function geocodeAddress(
  address: string,
  apiKey: string,
  options: GeocodeOptions = {}
): Promise<GeocodeResult> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const params = new URLSearchParams({
    service: "geocode",
    request: "getCoord",
    version: "2.0",
    crs: "epsg:4326",
    address: address,
    format: "json",
    key: apiKey,
  });

  let lastError: GeocodeError | null = null;

  for (let attempt = 1; attempt <= opts.maxRetries; attempt++) {
    if (opts.signal?.aborted) {
      throw new Error("Geocoding aborted");
    }

    try {
      const response = await fetch(`${VWORLD_API_BASE}?${params.toString()}`, {
        signal: opts.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      const result = data?.response?.result?.point;
      if (!result || !result.x || !result.y) {
        throw new Error("No geocode result found");
      }

      return {
        x: parseFloat(result.x),
        y: parseFloat(result.y),
        address: address,
        matchedRoad: data?.response?.result?.matchedRoad,
        jibun: data?.response?.result?.jibun,
      };
    } catch (error: any) {
      lastError = {
        code: error?.code || "UNKNOWN",
        message: error?.message || String(error),
        attempt,
      };

      if (!isRetryableError(error) || attempt === opts.maxRetries) {
        break;
      }

      const delay = opts.baseDelayMs * Math.pow(2, attempt - 1);
      await sleep(delay);
    }
  }

  throw lastError;
}

export async function geocodeBatch(
  addresses: string[],
  apiKey: string,
  options: {
    concurrency?: number;
    maxRetries?: number;
    baseDelayMs?: number;
    onProgress?: (completed: number, total: number, failed: string[]) => void;
  } = {}
): Promise<{ results: GeocodeResult[]; failed: { address: string; error: GeocodeError }[] }> {
  const { concurrency = 5, maxRetries = 3, baseDelayMs = 1000, onProgress } = options;
  const results: GeocodeResult[] = [];
  const failed: { address: string; error: GeocodeError }[] = [];

  const queue = [...addresses];
  const running: Promise<void>[] = [];

  const processNext = async () => {
    while (queue.length > 0) {
      const address = queue.shift()!;
      try {
        const result = await geocodeAddress(address, apiKey, { maxRetries, baseDelayMs });
        results.push(result);
      } catch (error: any) {
        failed.push({ address, error: error });
      }

      if (onProgress) {
        onProgress(results.length + failed.length, addresses.length, failed.map((f) => f.address));
      }
    }
  };

  for (let i = 0; i < Math.min(concurrency, addresses.length); i++) {
    running.push(processNext());
  }

  await Promise.all(running);

  return { results, failed };
}