import { fetchAptTradeDeals, filterValidTransactions, parseDealAmount, parseArea, buildAddressKey } from "../src/utils/realestate-api";
import { geocodeBatch } from "../src/utils/geocoder";

interface CollectedTransaction {
  complexId: string;
  complexName: string;
  lawdCd: string;
  jibun: string;
  dealYmd: string;
  dealAmount: number;
  areaM2: number;
  floor: number;
  dealType: string;
  lng: number;
  lat: number;
}

export async function collectRealEstateData(
  serviceKey: string,
  lawdCd: string,
  dealYmd: string
): Promise<{ transactions: CollectedTransaction[]; summary: any }> {
  const response = await fetchAptTradeDeals({
    serviceKey,
    LAWD_CD: lawdCd,
    DEAL_YMD: dealYmd,
    numOfRows: 1000,
    pageNo: 1,
  });

  if (response.resultCode !== "00") {
    throw new Error(`API 오류: ${response.resultMsg}`);
  }

  const { valid, canceled, direct } = filterValidTransactions(response.items);

  const addresses = valid.map((item) => {
    const dong = item.umdNm || "";
    const bonbun = item.jibunBonbun || "";
    const bubun = item.jibunBubun || `-${item.jibunBubun}`;
    return `${dong} ${bonbun}${bubun} ${item.aptName}`;
  });

  const vworldKey = process.env.VWORLD_API_KEY || process.env.NEXT_PUBLIC_VWORLD_KEY || "";
  const { results: geoResults, failed } = await geocodeBatch(addresses, vworldKey, {
    concurrency: 5,
    maxRetries: 3,
  });

  const geoMap = new Map<string, { lng: number; lat: number }>();
  geoResults.forEach((r) => {
    geoMap.set(r.address, { lng: r.x, lat: r.y });
  });

  const transactions: CollectedTransaction[] = [];
  valid.forEach((item, idx) => {
    const address = addresses[idx];
    const geo = geoMap.get(address);
    if (!geo) return;

    const amount = parseDealAmount(item.dealAmount);
    const area = parseArea(item.exclusiveUseArea);
    const floor = parseInt(item.floor, 10) || 0;

    if (amount === null || area === null) return;

    transactions.push({
      complexId: buildAddressKey(item.sigunguCd || lawdCd, item.jibunBonbun || "", item.jibunBubun || ""),
      complexName: item.aptName,
      lawdCd: item.sigunguCd || lawdCd,
      jibun: item.jibun,
      dealYmd: `${item.dealYear}${item.dealMonth.padStart(2, "0")}`,
      dealAmount: amount,
      areaM2: area,
      floor,
      dealType: item.dealGbn,
      lng: geo.lng,
      lat: geo.lat,
    });
  });

  const summary = {
    totalFetched: response.totalCount,
    validCount: valid.length,
    canceledCount: canceled.length,
    directCount: direct.length,
    geocodedCount: geoResults.length,
    failedCount: failed.length,
    collectedCount: transactions.length,
    failedAddresses: failed.map((f) => f.address),
  };

  return { transactions, summary };
}