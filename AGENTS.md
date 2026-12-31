# 부동산 실거래가 지도 서비스 - AI Agent Instructions

## 프로젝트 개요
Next.js 15 + MapLibre GL JS + VWorld API + 공공데이터포털 실거래가 API 기반 부동산 지도 서비스

## 빠른 시작

### 1. 스킬 로드 (권장)
```bash
skill project-setup-realestate
```

### 2. 필수 환경 변수 설정
```bash
# .env.local 생성
cat > .env.local << 'EOF'
NEXT_PUBLIC_VWORLD_KEY=your_vworld_api_key
VWORLD_API_KEY=your_vworld_api_key
DATABASE_URL=postgresql://user:pass@localhost:5432/realestate
EOF
```

### 3. 개발 서버 실행
```bash
npm run dev
# http://localhost:3000
```

## 핵심 설정 문서
- **전역 스킬**: `project-setup-realestate` (C:\Users\ssii\.kilo\skills\project-setup-realestate\SKILL.md)
- **참조 문서**: `project-setup-realestate` (C:\Users\ssii\.kilo\skills\project-setup-realestate\reference.md)

## 주요 명령어

| 작업 | 명령어 |
|------|--------|
| 타입 체크 | `npm run typecheck` |
| 린트 | `npm run lint` |
| 빌드 | `npm run build` |
| 개발 서버 | `npm run dev` |
| Vercel 배포 | `vercel deploy --prod` |
| Vercel 환경 변수 | `vercel env add KEY` |
| DB 스키마 적용 | `psql -f src/db/schema.sql` |

## 배포 정보
- **Vercel**: https://real-estate-map-service-six.vercel.app
- **GitHub**: https://github.com/kimjundong7080-crypto/real-estate-map-service
- **팀**: kimjundong7080-crypto

## 필수 환경 변수 (.env.local)
```env
NEXT_PUBLIC_VWORLD_KEY=your_key  # 브이월드 지도 타일용
VWORLD_API_KEY=your_key          # 지오코더 API용
DATABASE_URL=postgresql://...    # PostgreSQL + PostGIS
```

## 알려진 이슈 & 해결
| 이슈 | 해결 |
|------|------|
| `maplibre-gl/dist/maplibre.css` not found | `maplibre-gl/dist/maplibre-gl.css`로 수정 |
| Vercel 프로젝트 이름 에러 | `vercel link --scope team --project name` 사용 |
| VWorld 지도 안 나옴 | `.env.local`에 API 키 확인 |

## 다음 작업 우선순위
1. VWorld API 키 발급 및 `.env.local` 설정
2. PostgreSQL + PostGIS 설치 및 `src/db/schema.sql` 적용
3. Mock 데이터 → 실제 API 연동 (`src/utils/realestate-api.ts`)
4. 지도 클러스터링 및 가격 배지 최적화
5. 단지 상세 패널 차트 추가 (Recharts 등)

---

*이 문서는 전역 스킬 `project-setup-realestate`와 연동됩니다.*
*스킬 경로: C:\Users\ssii\.kilo\skills\project-setup-realestate\*