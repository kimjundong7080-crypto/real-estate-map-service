const BASE_URL = "http://apis.data.go.kr/1613000/RTMSDataSvcAptTradeDev";

export interface AptTradeItem {
  dealYear: string;
  dealMonth: string;
  dealDay: string;
  dealAmount: string;
  aptName: string;
  exclusiveUseArea: string;
  floor: string;
  jibun: string;
  sggCd: string;
  umdNm: string;
  dealGbn: string;
  cdealType: string;
  buildYear: string;
  jibunBonbun: string;
  jibunBubun: string;
  sigunguCd: string;
  eupmyeondongCd: string;
}

export interface RealEstateApiResponse {
  resultCode: string;
  resultMsg: string;
  totalCount: number;
  items: AptTradeItem[];
}

export interface FetchOptions {
  serviceKey: string;
  LAWD_CD: string;
  DEAL_YMD: string;
  numOfRows?: number;
  pageNo?: number;
}

export async function fetchAptTradeDeals(
  options: FetchOptions
): Promise<RealEstateApiResponse> {
  const { serviceKey, LAWD_CD, DEAL_YMD, numOfRows = 1000, pageNo = 1 } = options;

  const params = new URLSearchParams({
    serviceKey,
    LAWD_CD,
    DEAL_YMD,
    numOfRows: String(numOfRows),
    pageNo: String(pageNo),
  });

  const response = await fetch(`${BASE_URL}?${params.toString()}`, {
    headers: { Accept: "application/xml" },
  });

  if (!response.ok) {
    throw new Error(`실거래가 API 호출 실패: HTTP ${response.status}`);
  }

  const xmlText = await response.text();
  return parseRealEstateXml(xmlText);
}

function parseRealEstateXml(xmlText: string): RealEstateApiResponse {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, "application/xml");

  const resultCode = doc.querySelector("resultCode")?.textContent || "";
  const resultMsg = doc.querySelector("resultMsg")?.textContent || "";
  const totalCount = parseInt(doc.querySelector("totalCount")?.textContent || "0", 10);

  const items: AptTradeItem[] = [];
  const itemElements = doc.querySelectorAll("item");

  itemElements.forEach((item) => {
    const getText = (tag: string) =>
      item.querySelector(tag)?.textContent?.trim() || "";

    items.push({
      dealYear: getText("dealYear"),
      dealMonth: getText("dealMonth"),
      dealDay: getText("dealDay"),
      dealAmount: getText("dealAmount"),
      aptName: getText("aptNm"),
      exclusiveUseArea: getText("excluUseAr"),
      floor: getText("floor"),
      jibun: getText("jibun"),
      sggCd: getText("sggCd"),
      umdNm: getText("umdNm"),
      dealGbn: getText("dealGbn"),
      cdealType: getText("cdealType"),
      buildYear: getText("buildYear"),
      jibunBonbun: getText("jibunBonbun"),
      jibunBubun: getText("jibunBubun"),
      sigunguCd: getText("sigunguCd"),
      eupmyeondongCd: getText("eupmyeondongCd"),
    });
  });

  return { resultCode, resultMsg, totalCount, items };
}

export function filterValidTransactions(
  items: AptTradeItem[]
): { valid: AptTradeItem[]; canceled: AptTradeItem[]; direct: AptTradeItem[] } {
  const valid: AptTradeItem[] = [];
  const canceled: AptTradeItem[] = [];
  const direct: AptTradeItem[] = [];

  items.forEach((item) => {
    if (item.cdealType === "Y") {
      canceled.push(item);
      return;
    }
    if (item.dealGbn === "직거래") {
      direct.push(item);
      return;
    }
    valid.push(item);
  });

  return { valid, canceled, direct };
}

export function parseDealAmount(amountStr: string): number | null {
  if (!amountStr) return null;
  const cleaned = amountStr.replace(/,/g, "").replace(/만원/, "").trim();
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? null : parsed;
}

export function parseArea(areaStr: string): number | null {
  if (!areaStr) return null;
  const parsed = parseFloat(areaStr.replace(/,/g, "").trim());
  return isNaN(parsed) ? null : parsed;
}

export function buildAddressKey(
  lawdCd: string,
  jibunBonbun: string,
  jibunBubun: string
): string {
  const bubun = jibunBubun ? `-${jibunBubun}` : "";
  return `${lawdCd}|${jibunBonbun}${bubun}`;
}