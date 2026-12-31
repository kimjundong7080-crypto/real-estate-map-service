import { Pool } from "pg";

export interface DbConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

export function createDbPool(config: DbConfig): Pool {
  return new Pool({
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });
}

export interface Complex {
  complex_id: string;
  lawd_cd: string;
  dong_name: string;
  jibun: string;
  complex_name: string;
  lng: number;
  lat: number;
  geocoded_at: Date;
}

export interface Transaction {
  tx_id: string;
  complex_id: string;
  deal_ymd: string;
  deal_day: number;
  deal_amount: number;
  area_m2: number;
  floor: number;
  dealing_gbn: string;
  is_canceled: boolean;
}

export interface RegionStat {
  region_code: string;
  region_name: string;
  zoom_level: number;
  deal_type: string;
  area_type: string;
  median_price: number;
  avg_price: number;
  min_price: number;
  max_price: number;
  transaction_count: number;
  updated_at: Date;
}