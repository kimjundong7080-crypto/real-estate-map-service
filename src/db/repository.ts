import { Pool } from "pg";
import type { Complex, Transaction, RegionStat, DbConfig } from "@/lib/db";

export class RealEstateRepository {
  private pool: Pool;

  constructor(config: DbConfig) {
    const { createDbPool } = require("@/lib/db");
    this.pool = createDbPool(config);
  }

  async upsertComplex(complex: Complex): Promise<void> {
    await this.pool.query(
      `INSERT INTO complexes (complex_id, lawd_cd, dong_name, jibun, complex_name, geom, geocoded_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, ST_SetSRID(ST_MakePoint($6, $7), 4326), NOW(), NOW())
       ON CONFLICT (complex_id) DO UPDATE SET
         lawd_cd = EXCLUDED.lawd_cd,
         dong_name = EXCLUDED.dong_name,
         jibun = EXCLUDED.jibun,
         complex_name = EXCLUDED.complex_name,
         geom = EXCLUDED.geom,
         geocoded_at = EXCLUDED.geocoded_at,
         updated_at = NOW()`,
      [
        complex.complex_id,
        complex.lawd_cd,
        complex.dong_name,
        complex.jibun,
        complex.complex_name,
        complex.lng,
        complex.lat,
      ]
    );
  }

  async insertTransaction(tx: Transaction): Promise<void> {
    await this.pool.query(
      `INSERT INTO transactions (tx_id, complex_id, deal_ymd, deal_day, deal_amount, area_m2, floor, dealing_gbn, is_canceled)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (tx_id) DO NOTHING`,
      [
        tx.tx_id,
        tx.complex_id,
        tx.deal_ymd,
        tx.deal_day,
        tx.deal_amount,
        tx.area_m2,
        tx.floor,
        tx.dealing_gbn,
        tx.is_canceled,
      ]
    );
  }

  async getComplexesInBounds(
    swLng: number,
    swLat: number,
    neLng: number,
    neLat: number,
    zoomLevel: number
  ): Promise<Complex[]> {
    let query = `
      SELECT complex_id, lawd_cd, dong_name, jibun, complex_name,
             ST_X(geom)::float as lng, ST_Y(geom)::float as lat, geocoded_at
      FROM complexes
      WHERE ST_Intersects(geom, ST_MakeEnvelope($1, $2, $3, $4, 4326))
    `;
    const params: any[] = [swLng, swLat, neLng, neLat];

    if (zoomLevel >= 14) {
      query += ` LIMIT 500`;
    } else if (zoomLevel >= 12) {
      query += ` LIMIT 200`;
    } else {
      query += ` LIMIT 50`;
    }

    const result = await this.pool.query(query, params);
    return result.rows.map((row: any) => ({
      complex_id: row.complex_id,
      lawd_cd: row.lawd_cd,
      dong_name: row.dong_name,
      jibun: row.jibun,
      complex_name: row.complex_name,
      lng: row.lng,
      lat: row.lat,
      geocoded_at: row.geocoded_at,
    }));
  }

  async getTransactionsByComplex(
    complexId: string,
    limit: number = 50
  ): Promise<Transaction[]> {
    const result = await this.pool.query(
      `SELECT tx_id, complex_id, deal_ymd, deal_day, deal_amount, area_m2, floor, dealing_gbn, is_canceled
       FROM transactions
       WHERE complex_id = $1
       ORDER BY deal_ymd DESC, deal_day DESC
       LIMIT $2`,
      [complexId, limit]
    );
    return result.rows.map((row: any) => ({
      tx_id: row.tx_id,
      complex_id: row.complex_id,
      deal_ymd: row.deal_ymd,
      deal_day: row.deal_day,
      deal_amount: row.deal_amount,
      area_m2: parseFloat(row.area_m2),
      floor: row.floor,
      dealing_gbn: row.dealing_gbn,
      is_canceled: row.is_canceled,
    }));
  }

  async getRegionStats(
    regionCode: string,
    zoomLevel: number,
    dealType: string,
    areaType: string
  ): Promise<RegionStat | null> {
    const result = await this.pool.query(
      `SELECT region_code, region_name, zoom_level, deal_type, area_type,
              median_price, avg_price, min_price, max_price, transaction_count, updated_at
       FROM region_stats
       WHERE region_code = $1 AND zoom_level = $2 AND deal_type = $3 AND area_type = $4`,
      [regionCode, zoomLevel, dealType, areaType]
    );
    if (result.rows.length === 0) return null;
    const row = result.rows[0];
    return {
      region_code: row.region_code,
      region_name: row.region_name,
      zoom_level: row.zoom_level,
      deal_type: row.deal_type,
      area_type: row.area_type,
      median_price: row.median_price,
      avg_price: row.avg_price,
      min_price: row.min_price,
      max_price: row.max_price,
      transaction_count: row.transaction_count,
      updated_at: row.updated_at,
    };
  }

  async upsertRegionStat(stat: RegionStat): Promise<void> {
    await this.pool.query(
      `INSERT INTO region_stats (region_code, region_name, zoom_level, deal_type, area_type,
              median_price, avg_price, min_price, max_price, transaction_count, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
       ON CONFLICT (region_code, zoom_level, deal_type, area_type) DO UPDATE SET
         region_name = EXCLUDED.region_name,
         median_price = EXCLUDED.median_price,
         avg_price = EXCLUDED.avg_price,
         min_price = EXCLUDED.min_price,
         max_price = EXCLUDED.max_price,
         transaction_count = EXCLUDED.transaction_count,
         updated_at = NOW()`,
      [
        stat.region_code,
        stat.region_name,
        stat.zoom_level,
        stat.deal_type,
        stat.area_type,
        stat.median_price,
        stat.avg_price,
        stat.min_price,
        stat.max_price,
        stat.transaction_count,
      ]
    );
  }

  async getFailedGeocodes(limit: number = 100): Promise<any[]> {
    const result = await this.pool.query(
      `SELECT id, address, lawd_cd, jibun, complex_name, retry_count, last_error
       FROM failed_geocodes
       WHERE retry_count < 3
       ORDER BY updated_at ASC
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  }

  async updateFailedGeocode(
    id: number,
    success: boolean,
    lng?: number,
    lat?: number,
    error?: string
  ): Promise<void> {
    if (success && lng !== undefined && lat !== undefined) {
      await this.pool.query(
        `DELETE FROM failed_geocodes WHERE id = $1`,
        [id]
      );
    } else {
      await this.pool.query(
        `UPDATE failed_geocodes SET retry_count = retry_count + 1, last_error = $2, updated_at = NOW() WHERE id = $1`,
        [id, error || null]
      );
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}