# VWorld Geocoder Integration Plan

## Goal
VWorld Geocoder API 2.0 연동 + 재시도 유틸 코드

## Scope (Implementation-Ready)
- utils/geocoder.js - VWorld API 클라이언트
- scripts/geocode-batch.js - 배치 지오코딩 처리기
- PostgreSQL 스키마 업데이트 - geocoded_at 추적
- api/geocode/route.js - 단건 지오코딩 API

## Dependencies
- VWorld API 키 (Week 1 확보 예정)
- Node.js fetch/https
- PostgreSQL

## Implementation Steps

### 1. API Client Layer (`utils/geocoder.js`)
- 엔드포인트: `http://api.vworld.kr/req/geocode`
- 파라미터: `address`, `confidential=false`, `crs=4326`, `key=`
- 응답 파싱: `x` (경도), `y` (위도), `matchedRoad` 또는 `jibun` 추출
- 오류 처리: 네트워크 오류, 잘못된 API 키, 결과 없음

### 2. Retry & Backoff Logic
- 최대 3회 재시도, 지수 백오프: 1s → 2s → 4s
- ETIMEDOUT, ECONNREFUSED, 비-200 상태 코드 처리
- 시도 기록: 타임스탬프 및 오류 타입 로깅

### 3. Batch Processor (`scripts/geocode-batch.js`)
- 입력: CSV 또는 PostgreSQL 주소 목록
- 동시성: 5개 동시 요청 (환경 변수로 조절 가능)
- 성공 경로: `complexes` 테이블에 `ST_SetSRID(ST_MakePoint(lng, lat, 4326))` 작성
- 실패 경로: `failed_geocodes` 재시도 큐 이동
- 보고서: 전체 처리 수, 성공률, 실패 건수

### 4. Caching Strategy
- 사전 확인: `complexes` 테이블에서 주소 조회
- 스킵 조건: `geom` 이미 채워져 있으면 스킵
- 타임스탬프: 성공 시 `geocoded_at` 갱신

### 5. Next.js API Route (`api/geocode/route.js`)
- 엔드포인트: `GET /api/geocode?address=서울특별시 강남구 ...`
- 응답: `{ x: lng, y: lat, formattedAddress: string }`
- 목적: 클라이언트 측 단건 지오코딩

## Risks & Mitigations
| 리스크 | 대응 방안 |
|-------|----------|
| API 호출 제한 | 스로틀링, VWorld QPS 제한 준수 |
| 잘못된 주소 | 결과 없음 처리, "지오코딩 불가" 마킹 |
| API 키 노출 | 서버측 환경 변수만 사용 (`process.env.VWORLD_KEY`) |
| 좌표계 | SRID 4326 (WGS84) PostGIS 호환성 |

## Validation Plan
1. 알려진 주소 테스트: 법정동코드 11110 + 지번 12345 → 공식 기록 좌표 일치 확인
2. 기하학 유효성: `ST_SetSRID(ST_MakePoint(lng, lat, 4326))` 유효한 PostGIS Point 생성 확인
3. 배치 성공률: 10개 테스트 주소로 실행, >90% 성공률 확인
4. 성능: 요청당 평균 응답 시간 < 2초 측정

## Open Questions (Recommendation)
1. 배치 처리기: Node.js vs Python FastAPI → Node.js (Next.js 일관성)
2. 캐싱 계층: PostgreSQL vs Redis → PostgreSQL (영속성) + Redis 선택사항
3. 동시성 수준: 5개 동시 요청 (환경 변수 `GEOCODE_CONCURRENCY` 조절 가능)

## Next Actions (Week 1)
1. VWorld API 키 확보
2. `utils/geocoder.js` 골격 작성 (엔드포인트 구성, fetch 래퍼)
3. 지수 백오프 재시도 로직 구현 (1s→2s→4s, 최대 3회)
4. `scripts/geocode-batch.js` 골격 작성 (동시성 제어, CSV 입력)
5. 샘플 주소 3개로 테스트, 좌표 출력 검증

---

계획서 출처: 문서.txt (부동산 실거래가 지도 서비스 개발계획서) - Phase 1: VWorld Geocoder 연동