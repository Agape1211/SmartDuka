import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/dashboard/chart?days=14 — daily sales totals for the trailing N days
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized" }, { status: 401 });
  if (session.role !== "OWNER") {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const days = Math.min(parseInt(searchParams.get("days") ?? "14", 10) || 14, 90);

  const result = await query(
    `WITH revenue AS (
       SELECT s.created_at::date AS day, SUM(s.total) AS total
       FROM sales s
       WHERE s.shop_id = $1
         AND s.created_at::date >= CURRENT_DATE - ($2::int - 1)
       GROUP BY s.created_at::date
     ), margins AS (
       SELECT g.day,
              g.gross_profit - COALESCE(d.discount_amount, 0) AS profit
       FROM (
         SELECT s.created_at::date AS day,
                SUM((si.unit_price - si.unit_cost) * si.quantity) AS gross_profit
         FROM sale_items si
         JOIN sales s ON s.id = si.sale_id
         WHERE s.shop_id = $1
           AND s.created_at::date >= CURRENT_DATE - ($2::int - 1)
         GROUP BY s.created_at::date
       ) g
       LEFT JOIN (
         SELECT created_at::date AS day, SUM(discount_amount) AS discount_amount
         FROM sales
         WHERE shop_id = $1
           AND created_at::date >= CURRENT_DATE - ($2::int - 1)
         GROUP BY created_at::date
       ) d ON d.day = g.day
     )
     SELECT d::date AS day,
            COALESCE(r.total, 0) AS total,
            COALESCE(m.profit, 0) AS profit,
            GREATEST(COALESCE(m.profit, 0), 0) AS positive_profit,
            GREATEST(-COALESCE(m.profit, 0), 0) AS loss
     FROM generate_series(CURRENT_DATE - ($2::int - 1), CURRENT_DATE, interval '1 day') d
     LEFT JOIN revenue r ON r.day = d::date
     LEFT JOIN margins m ON m.day = d::date
     ORDER BY d ASC`,
    [session.shopId, days]
  );

  return NextResponse.json({ points: result.rows });
}
