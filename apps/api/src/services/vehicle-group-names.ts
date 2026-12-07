/**
 * 车型组日文、英文名导入（M11-05 补充，监工 2026-12-07）。命令行入口是 cli/masterdata-import-vehicle-group-names.ts。
 * 算计划是 @nozomi/domain 的纯函数（vehicle-group-names.ts），这里只负责读库、按计划写库、写审计日志：
 * 整次在一个平台事务里；同一时间只允许一次（咨询锁，试运行不要锁）；每次写入核对版本号，运行期间平台在后台改过的车型组不覆盖；
 * 不改启用状态，不动代表车型。
 */
import { type VehicleGroupNamePlan, planVehicleGroupNames } from "@nozomi/domain";
import { withPlatformTx } from "../db/context.ts";
import type { Pool } from "../db/pool.ts";
import { type AuditOrigin, insertAuditLog } from "../repos/audit-logs.ts";
import { VEHICLE_GROUPS, listAllVehicleGroups, tryLockVehicleGroupNameImport, updateMasterRowAtVersion } from "../repos/master-data.ts";
import { MasterImportError } from "./import-errors.ts";

export class VehicleGroupNameImportError extends MasterImportError {}

const VEHICLE_GROUP_NAME_IMPORT_TEXTS = {
  running: "另一个车型组名称导入正在运行。数据库没有任何变化，请等它结束后再试",
};

export function importVehicleGroupNames(pool: Pool, now: Date, options: { dryRun: boolean }): Promise<VehicleGroupNamePlan> {
  const origin: AuditOrigin = { occurredAt: now, actor: { type: "system", id: null, email: null }, ip: null, source: "cli" };
  return withPlatformTx(pool, async (db) => {
    if (!options.dryRun && !(await tryLockVehicleGroupNameImport(db))) {
      throw new VehicleGroupNameImportError("IMPORT_ALREADY_RUNNING", VEHICLE_GROUP_NAME_IMPORT_TEXTS.running);
    }
    const existing = await listAllVehicleGroups(db);
    const plan = planVehicleGroupNames(existing.map((group) => ({ id: group.id, code: group.code, grade: group.grade, seats: group.seats, name: group.name })));
    if (options.dryRun) return plan;

    const byId = new Map(existing.map((group) => [group.id, group]));
    const applied: typeof plan.fills = [];
    for (const fill of plan.fills) {
      const current = byId.get(fill.id);
      if (!current) continue;
      const written = await updateMasterRowAtVersion(db, VEHICLE_GROUPS, fill.id, current.version, { name: fill.after }, current.status, now);
      if (!written) {
        plan.conflicts.push(fill.code);
        continue;
      }
      applied.push(fill);
      await insertAuditLog(db, origin, {
        tenantId: null,
        resource: "vehicle_group",
        resourceId: fill.id,
        action: "update",
        before: { name: fill.before },
        after: { name: fill.after, name_source: { source: "glossary", languages: fill.languages } },
      });
    }
    plan.fills = applied;
    return plan;
  });
}
