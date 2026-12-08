/**
 * 法律文案待补项的数据访问（M9E-24，ADR 0107）：平台表 `site_legal_settings`，全站一行，只在平台事务里用。
 * ADR 0118 以后只读（运营后台不再能改，表和以前存的值保留）。
 */
import { type LegalFields, legalFieldsOf } from "@nozomi/domain";
import type { Db } from "../db/context.ts";

/** 已存的待补项；没存过（没有那一行）时每项都是 null */
export async function readLegalFields(db: Db): Promise<LegalFields> {
  const row = (await db.query<{ fields: Record<string, unknown> }>("select fields from site_legal_settings")).rows[0];
  return legalFieldsOf(row?.fields ?? null);
}
