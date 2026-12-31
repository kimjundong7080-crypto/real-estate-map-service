-- 부동산 실거래가 지도 서비스 데이터베이스 스키마
-- PostgreSQL + PostGIS

CREATE EXTENSION IF NOT EXISTS postgis;

-- 단지·위치 마스터
CREATE TABLE IF NOT EXISTS complexes (
  complex_id VARCHAR(100) PRIMARY KEY,
  lawd_cd VARCHAR(5) NOT NULL,
  dong_name VARCHAR(100) NOT NULL,
  jibun VARCHAR(50) NOT NULL,
  complex_name VARCHAR(200) NOT NULL,
  geom GEOMETRY(Point, 4326) NOT NULL,
  geocoded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_complexes_geom ON complexes USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_complexes_lawd_cd ON complexes (lawd_cd);
CREATE INDEX IF NOT EXISTS idx_complexes_name ON complexes (complex_name);

-- 실거래 이력
CREATE TABLE IF NOT EXISTS transactions (
  tx_id VARCHAR(100) PRIMARY KEY,
  complex_id VARCHAR(100) NOT NULL REFERENCES complexes(complex_id),
  deal_ymd CHAR(6) NOT NULL,
  deal_day INT NOT NULL,
  deal_amount BIGINT NOT NULL,
  area_m2 NUMERIC(10, 2) NOT NULL,
  floor INT NOT NULL,
  dealing_gbn VARCHAR(20) NOT NULL,
  is_canceled BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_complex_id ON transactions (complex_id);
CREATE INDEX IF NOT EXISTS idx_transactions_deal_ymd ON transactions (deal_ymd);
CREATE INDEX IF NOT EXISTS idx_transactions_amount ON transactions (deal_amount);
CREATE INDEX IF NOT EXISTS idx_transactions_area ON transactions (area_m2);
CREATE INDEX IF NOT EXISTS idx_transactions_canceled ON transactions (is_canceled);

-- 지역별 집계 캐시 (줌 레벨별)
CREATE TABLE IF NOT EXISTS region_stats (
  region_code VARCHAR(20) NOT NULL,
  region_name VARCHAR(100) NOT NULL,
  zoom_level INT NOT NULL,
  deal_type VARCHAR(20) NOT NULL,
  area_type VARCHAR(20) NOT NULL,
  median_price BIGINT,
  avg_price BIGINT,
  min_price BIGINT,
  max_price BIGINT,
  transaction_count INT DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (region_code, zoom_level, deal_type, area_type)
);

CREATE INDEX IF NOT EXISTS idx_region_stats_zoom ON region_stats (zoom_level);
CREATE INDEX IF NOT EXISTS idx_region_stats_code ON region_stats (region_code);

-- 실패한 지오코딩 재처리 큐
CREATE TABLE IF NOT EXISTS failed_geocodes (
  id SERIAL PRIMARY KEY,
  address TEXT NOT NULL,
  lawd_cd VARCHAR(5),
  jibun VARCHAR(50),
  complex_name VARCHAR(200),
  retry_count INT DEFAULT 0,
  last_error TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_failed_geocodes_retry ON failed_geocodes (retry_count, updated_at);