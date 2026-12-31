import { NextResponse } from "next/server";
import { geocodeAddress } from "@/utils/geocoder";

const VWORLD_KEY = process.env.VWORLD_API_KEY || process.env.NEXT_PUBLIC_VWORLD_KEY || "";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const address = searchParams.get("address");

  if (!address) {
    return NextResponse.json(
      { ok: false, error: "address 파라미터가 필요합니다." },
      { status: 400 }
    );
  }

  if (!VWORLD_KEY) {
    return NextResponse.json(
      { ok: false, error: "VWORLD_API_KEY 환경 변수가 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  try {
    const result = await geocodeAddress(address, VWORLD_KEY);
    return NextResponse.json({
      ok: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        ok: false,
        error: error?.message || "지오코딩에 실패했습니다.",
        attempt: error?.attempt,
      },
      { status: 502 }
    );
  }
}