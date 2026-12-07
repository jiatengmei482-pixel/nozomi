import { test } from "node:test";
import assert from "node:assert/strict";
import {
  actionsOfGrants,
  PLATFORM_ACTIONS,
  PLATFORM_MENUS,
  PLATFORM_ROLES,
  TENANT_ACTIONS,
  TENANT_ROLES,
  checkStatusChange,
  isPlatformRole,
  isTenantRole,
  platformPermissions,
  platformRoleCan,
  removesLastKeyRoleHolder,
  tenantPermissions,
  tenantRoleCan,
} from "./access.ts";

test("角色清单与需求文档一致：平台 10 个、租户 5 个，键不重复", () => {
  assert.deepEqual(
    PLATFORM_ROLES.map((role) => role.name),
    ["超级管理员", "运营", "招商", "渠道经理", "客服", "财务", "风控", "主数据运营", "技术", "只读"],
  );
  assert.deepEqual(
    TENANT_ROLES.map((role) => role.name),
    ["管理员", "商品价格", "调度", "财务", "只读"],
  );
  assert.equal(new Set(PLATFORM_ROLES.map((role) => role.key)).size, PLATFORM_ROLES.length);
  assert.equal(new Set(TENANT_ROLES.map((role) => role.key)).size, TENANT_ROLES.length);
});

test("isPlatformRole / isTenantRole 只认清单里的键", () => {
  assert.equal(isPlatformRole("super_admin"), true);
  assert.equal(isPlatformRole("admin"), false);
  assert.equal(isTenantRole("admin"), true);
  assert.equal(isTenantRole("super_admin"), false);
  assert.equal(isTenantRole(""), false);
});

test("超级管理员拥有全部平台操作", () => {
  assert.deepEqual(platformPermissions("super_admin"), PLATFORM_ACTIONS);
  for (const action of PLATFORM_ACTIONS) assert.equal(platformRoleCan("super_admin", action), true);
});

test("平台账号管理和审计日志只有超级管理员能碰", () => {
  for (const { key } of PLATFORM_ROLES) {
    const expected = key === "super_admin";
    assert.equal(platformRoleCan(key, "staff.manage"), expected, key);
    assert.equal(platformRoleCan(key, "staff.read"), expected, key);
    assert.equal(platformRoleCan(key, "audit_log.read"), expected, key);
  }
});

test("租户管理归招商和运营；只读角色只能看；技术只能看集成状态", () => {
  for (const role of ["operations", "tenant_onboarding"] as const) {
    assert.deepEqual(platformPermissions(role), ["tenant.read", "tenant.create", "tenant.edit", "tenant.change_status", "tenant.review", "tenant.approve", "master_data.read", "quote.preview", "demand.read", "product.read", "channel.read", "approval.read", ...(role === "operations" ? ["order.read", "order.resend", "order.manage", "order.proxy_fulfilment", "order.proxy_review", "order.change_decide", "order.view_link_resend", "order.view_link_review", "payment.manage", "cancellation_policy.manage", "cancellation_policy.review", "rescue.manage", "rescue.review", "exception.manage", "ticket.read", "ticket.manage", "ticket.review", "compensation_table.manage", "compensation_table.review", "notification.read", "notification.retry", "manual_quote.read", "manual_quote.manage", "site_settings.read", "embed.read", "embed.manage", "route_template.read", "route_template.manage"] : [])]);
  }
  assert.deepEqual(platformPermissions("readonly"), ["tenant.read", "master_data.read", "product.read", "channel.read", "approval.read", "order.read", "ticket.read", "statement.read", "embed.read", "route_template.read"]);
  assert.deepEqual(platformPermissions("tech"), ["integration.read", "master_data.read", "channel.read", "approval.read"]);
  assert.equal(platformRoleCan("readonly", "tenant.create"), false);
  assert.equal(platformRoleCan("operations", "integration.read"), false);
  assert.deepEqual(platformPermissions("finance"), ["master_data.read", "channel.read", "approval.read", "order.read", "order.proxy_review", "payment.manage", "cancellation_policy.review", "exception.manage", "ticket.read", "compensation_table.review", "statement.read", "statement.manage", "statement.review"]);
  assert.deepEqual(platformPermissions("risk"), ["master_data.read", "product.read", "channel.read", "approval.read", "order.read", "ticket.read"]);
  // 报价试算（M2-01）：运营、招商、渠道经理、客服；里面有各供应商的结算价和加价比例，财务、风控、主数据、技术、只读不给
  assert.deepEqual(platformPermissions("customer_service"), ["master_data.read", "quote.preview", "product.read", "channel.read", "approval.read", "order.read", "order.resend", "order.manage", "order.view_link_resend", "rescue.manage", "exception.manage", "ticket.read", "ticket.manage", "notification.read", "notification.retry", "manual_quote.read", "manual_quote.manage", "site_settings.read", "route_template.read"]);
  for (const role of ["channel_manager", "customer_service"] as const) assert.equal(platformRoleCan(role, "quote.preview"), true);
  for (const role of ["finance", "risk", "master_data", "tech", "readonly"] as const) assert.equal(platformRoleCan(role, "quote.preview"), false);
});

test("未覆盖需求（M8-20，ADR 0075）：超级管理员、运营、招商、渠道经理能看；客服、财务、风控、主数据运营、技术、只读不能（里面有各供应商的运营区域分布）；单独一个菜单格", () => {
  const allowed = ["super_admin", "operations", "tenant_onboarding", "channel_manager"];
  for (const { key } of PLATFORM_ROLES) assert.equal(platformRoleCan(key, "demand.read"), allowed.includes(key), key);
  const menu = PLATFORM_MENUS.find((entry) => entry.key === "uncovered_demands");
  assert.deepEqual(menu?.operations, { view: ["demand.read"] });
  assert.ok(!PLATFORM_MENUS.some((entry) => entry.key !== "uncovered_demands" && Object.values(entry.operations).some((actions) => (actions as readonly string[]).includes("demand.read"))), "不并进别的菜单格");
});

test("查看供应商的商品（M1-12，ADR 0021）：超级管理员、运营、招商、渠道经理、客服、风控、只读；财务、主数据运营、技术没有。平台没有改租户商品的操作", () => {
  const allowed = ["super_admin", "operations", "tenant_onboarding", "channel_manager", "customer_service", "risk", "readonly"];
  for (const { key } of PLATFORM_ROLES) assert.equal(platformRoleCan(key, "product.read"), allowed.includes(key), key);
  assert.ok(!(PLATFORM_ACTIONS as readonly string[]).some((action) => action.startsWith("product.") && action !== "product.read"));
});

test("主数据：每个平台角色都能看，只有主数据运营和超级管理员能改；租户每个角色都能看，没有「改主数据」这个操作", () => {
  for (const { key } of PLATFORM_ROLES) {
    assert.equal(platformRoleCan(key, "master_data.read"), true, key);
    assert.equal(platformRoleCan(key, "master_data.manage"), key === "master_data" || key === "super_admin", key);
  }
  assert.deepEqual(platformPermissions("master_data"), ["master_data.read", "master_data.manage", "fx.manage", "fx.review", "approval.read"]);
  // 汇率中心（M2-03）：每个角色都能看（master_data.read）；立即拉取、确认 / 放弃挂起的汇率只归主数据运营和超级管理员
  for (const { key } of PLATFORM_ROLES) assert.equal(platformRoleCan(key, "fx.manage"), key === "master_data" || key === "super_admin", key);
  for (const { key } of TENANT_ROLES) assert.equal(tenantRoleCan(key, "master_data.read"), true, key);
  assert.ok(!(TENANT_ACTIONS as readonly string[]).some((action) => action.startsWith("master_data.") && action !== "master_data.read"));
});

test("渠道（M2-04，ADR 0023）：除主数据运营外都能看；新建、修改、发起复核和审核只归渠道经理和超级管理员；待审核队列每个角色都能进（只列自己看得到的那几类）", () => {
  for (const { key } of PLATFORM_ROLES) {
    assert.equal(platformRoleCan(key, "channel.read"), key !== "master_data", key);
    assert.equal(platformRoleCan(key, "approval.read"), true, key);
    assert.equal(platformRoleCan(key, "channel.manage"), key === "channel_manager" || key === "super_admin", key);
    assert.equal(platformRoleCan(key, "channel.review"), key === "channel_manager" || key === "super_admin", key);
  }
  // 渠道经理要选「卖哪些供应商」：能看供应商名单，不能建、不能暂停
  assert.deepEqual(["tenant.read", "tenant.create", "tenant.change_status"].map((action) => platformRoleCan("channel_manager", action as never)), [true, false, false]);
});

test("汇率人工锁定（M2-06，ADR 0025）：发起沿用 fx.manage，审核 fx.review 只归主数据运营和超级管理员；主数据运营能进待审核队列", () => {
  for (const { key } of PLATFORM_ROLES) {
    const fxPeople = key === "master_data" || key === "super_admin";
    assert.equal(platformRoleCan(key, "fx.manage"), fxPeople, key);
    assert.equal(platformRoleCan(key, "fx.review"), fxPeople, key);
  }
  assert.equal(platformRoleCan("master_data", "approval.read"), true);
  assert.equal(platformRoleCan("master_data", "channel.review"), false, "不能审渠道的复核");
  assert.equal(platformRoleCan("channel_manager", "fx.review"), false, "渠道经理不能审汇率锁定");
});

test("租户：操作日志只有管理员能看", () => {
  for (const { key } of TENANT_ROLES) assert.equal(tenantRoleCan(key, "audit_log.read"), key === "admin", key);
  assert.deepEqual(tenantPermissions("readonly"), ["user.read", "master_data.read", "area.read", "product.read", "order.read", "fleet.read", "webhook.read", "company.read", "performance.read", "ticket.read", "statement.read", "notification.read"]);
});

test("租户：账号管理只归管理员，只读角色只能看账号列表，其他角色都不行", () => {
  assert.deepEqual(tenantPermissions("admin"), TENANT_ACTIONS);
  assert.equal(tenantRoleCan("admin", "user.manage"), true);
  assert.equal(tenantRoleCan("readonly", "user.read"), true);
  assert.equal(tenantRoleCan("readonly", "user.manage"), false);
  for (const role of ["pricing", "dispatch", "finance"] as const) {
    const expected: Record<typeof role, string[]> = {
      pricing: ["master_data.read", "area.read", "area.manage", "product.read", "product.manage", "performance.read"],
      dispatch: ["master_data.read", "order.read", "order.dispatch", "order.extra_charge", "fleet.read", "fleet.manage", "webhook.read", "performance.read", "ticket.read", "ticket.manage", "notification.read"],
      finance: ["master_data.read", "order.read", "order.extra_charge", "company.read", "performance.read", "ticket.read", "ticket.manage", "statement.read", "statement.confirm"],
    };
    assert.deepEqual(tenantPermissions(role), expected[role]);
    assert.equal(tenantRoleCan(role, "user.read"), false);
  }
});

test("至少保留一个管理员：唯一在用的管理员不能被降级或停用", () => {
  const admin = { role: "admin", status: "active" } as const;
  assert.equal(removesLastKeyRoleHolder("admin", 1, admin, { role: "readonly", status: "active" }), true);
  assert.equal(removesLastKeyRoleHolder("admin", 1, admin, { role: "admin", status: "disabled" }), true);
});

test("至少保留一个管理员：还有别的管理员、或改动不影响管理员身份时放行", () => {
  const admin = { role: "admin", status: "active" } as const;
  assert.equal(removesLastKeyRoleHolder("admin", 2, admin, { role: "readonly", status: "active" }), false);
  assert.equal(removesLastKeyRoleHolder("admin", 1, admin, { role: "admin", status: "active" }), false);
  // 目标不是在用的管理员：怎么改都不会减少管理员
  assert.equal(
    removesLastKeyRoleHolder("admin", 1, { role: "dispatch", status: "active" }, { role: "dispatch", status: "disabled" }),
    false,
  );
  assert.equal(
    removesLastKeyRoleHolder("admin", 0, { role: "admin", status: "invited" }, { role: "admin", status: "disabled" }),
    false,
  );
  assert.equal(
    removesLastKeyRoleHolder("admin", 1, { role: "admin", status: "disabled" }, { role: "readonly", status: "disabled" }),
    false,
  );
});

test("账号状态变更：不能手工改成待激活；没激活过的账号不能手工启用；其余允许", () => {
  assert.equal(checkStatusChange("active", true, "active"), null);
  assert.equal(checkStatusChange("invited", false, "invited"), null);
  assert.equal(checkStatusChange("active", true, "disabled"), null);
  assert.equal(checkStatusChange("disabled", true, "active"), null);
  assert.equal(checkStatusChange("invited", false, "disabled"), null);
  assert.equal(checkStatusChange("active", true, "invited"), "STATUS_INVITED_IS_NOT_SETTABLE");
  assert.equal(checkStatusChange("disabled", false, "invited"), "STATUS_INVITED_IS_NOT_SETTABLE");
  assert.equal(checkStatusChange("invited", false, "active"), "ACCOUNT_NOT_ACTIVATED");
  assert.equal(checkStatusChange("disabled", false, "active"), "ACCOUNT_NOT_ACTIVATED");
});

test("区域：管理员和商品价格能改，只读能看不能改，调度和财务都不能", () => {
  const expected: Record<string, [boolean, boolean]> = { admin: [true, true], pricing: [true, true], dispatch: [false, false], finance: [false, false], readonly: [true, false] };
  for (const { key } of TENANT_ROLES) {
    assert.deepEqual([tenantRoleCan(key, "area.read"), tenantRoleCan(key, "area.manage")], expected[key], key);
  }
});

test("商品：管理员和商品价格能改，只读能看不能改，调度和财务都不能；子品牌只有管理员能建", () => {
  const expected: Record<string, [boolean, boolean, boolean]> = {
    admin: [true, true, true], pricing: [true, true, false], dispatch: [false, false, false], finance: [false, false, false], readonly: [true, false, false],
  };
  for (const { key } of TENANT_ROLES) {
    assert.deepEqual([tenantRoleCan(key, "product.read"), tenantRoleCan(key, "product.manage"), tenantRoleCan(key, "brand.manage")], expected[key], key);
  }
});

test("订单（M3-01，ADR 0026）：平台的超级管理员、运营、客服、财务、风控、只读能看；租户的管理员、调度、财务、只读能看；里面有乘客的联系方式，其余角色不给。没有改订单的操作", () => {
  const platform = ["super_admin", "operations", "customer_service", "finance", "risk", "readonly"];
  for (const { key } of PLATFORM_ROLES) assert.equal(platformRoleCan(key, "order.read"), platform.includes(key), key);
  const tenant = ["admin", "dispatch", "finance", "readonly"];
  for (const { key } of TENANT_ROLES) assert.equal(tenantRoleCan(key, "order.read"), tenant.includes(key), key);
  assert.ok(!(PLATFORM_ACTIONS as readonly string[]).some((action) => action.startsWith("order.") && !["order.read", "order.resend", "order.manage", "order.proxy_fulfilment", "order.proxy_review", "order.change_decide", "order.view_link_resend", "order.view_link_review"].includes(action)));
  assert.ok(!(TENANT_ACTIONS as readonly string[]).some((action) => action.startsWith("order.") && !["order.read", "order.dispatch", "order.extra_charge"].includes(action)));
});

test("派车、司机车辆、Webhook（M3-02，ADR 0027）：派车和管理司机车辆归管理员和调度；Webhook 的设置和重推只归管理员；平台手动重推归运营和客服", () => {
  const can = (action: Parameters<typeof tenantRoleCan>[1]): string[] => TENANT_ROLES.filter(({ key }) => tenantRoleCan(key, action)).map(({ key }) => key);
  assert.deepEqual(can("order.dispatch"), ["admin", "dispatch"]);
  assert.deepEqual(can("fleet.manage"), ["admin", "dispatch"]);
  assert.deepEqual(can("fleet.read"), ["admin", "dispatch", "readonly"]);
  assert.deepEqual(can("webhook.manage"), ["admin"]);
  assert.deepEqual(can("webhook.read"), ["admin", "dispatch", "readonly"]);
  assert.deepEqual(PLATFORM_ROLES.filter(({ key }) => platformRoleCan(key, "order.resend")).map(({ key }) => key), ["super_admin", "operations", "customer_service"]);
  for (const { key } of PLATFORM_ROLES) if (platformRoleCan(key, "order.resend")) assert.equal(platformRoleCan(key, "order.read"), true, `${key} 能重推就能看订单`);
});

test("供应商入驻（M4-01，ADR 0028）：资质审核和合同、复核的审核只归超级管理员、运营、招商；供应商的企业信息只有管理员能改，评分每个角色都能看", () => {
  for (const { key } of PLATFORM_ROLES) {
    const onboarding = key === "super_admin" || key === "operations" || key === "tenant_onboarding";
    assert.equal(platformRoleCan(key, "tenant.review"), onboarding, key);
    assert.equal(platformRoleCan(key, "tenant.approve"), onboarding, key);
  }
  for (const { key } of TENANT_ROLES) {
    assert.equal(tenantRoleCan(key, "company.manage"), key === "admin", key);
    assert.equal(tenantRoleCan(key, "company.read"), key === "admin" || key === "finance" || key === "readonly", key);
    assert.equal(tenantRoleCan(key, "performance.read"), true, key);
  }
});

test("取消、改单、事后加收（M3-03，ADR 0029）：代取消改单归运营和客服；退款和扣款的异常、多退给客人的审核归财务和运营；改取消政策运营发起、运营或财务审核；加收归供应商的管理员、调度、财务", () => {
  const platform = (action: Parameters<typeof platformRoleCan>[1]): string[] => PLATFORM_ROLES.filter(({ key }) => platformRoleCan(key, action)).map(({ key }) => key);
  assert.deepEqual(platform("order.manage"), ["super_admin", "operations", "customer_service"]);
  assert.deepEqual(platform("payment.manage"), ["super_admin", "operations", "finance"]);
  assert.deepEqual(platform("cancellation_policy.manage"), ["super_admin", "operations"]);
  assert.deepEqual(platform("cancellation_policy.review"), ["super_admin", "operations", "finance"]);
  for (const action of ["order.manage", "payment.manage"] as const) for (const role of platform(action)) assert.equal(platformRoleCan(role as never, "order.read"), true, `${role} 能处理订单的钱就能看订单`);
  const tenant = TENANT_ROLES.filter(({ key }) => tenantRoleCan(key, "order.extra_charge")).map(({ key }) => key);
  assert.deepEqual(tenant, ["admin", "dispatch", "finance"]);
});

test("救援改派（M3-04，ADR 0031）：发起、发救援单、不可抗力归运营和客服；人工指定的审核归运营（两位运营互审或超级管理员）；供应商声明和接单用 order.dispatch", () => {
  const platform = (action: Parameters<typeof platformRoleCan>[1]): string[] => PLATFORM_ROLES.filter(({ key }) => platformRoleCan(key, action)).map(({ key }) => key);
  assert.deepEqual(platform("rescue.manage"), ["super_admin", "operations", "customer_service"]);
  assert.deepEqual(platform("rescue.review"), ["super_admin", "operations"]);
  for (const role of [...platform("rescue.manage"), ...platform("rescue.review")]) assert.equal(platformRoleCan(role as never, "order.read"), true, `${role} 能处理救援就能看订单`);
  assert.deepEqual(TENANT_ROLES.filter(({ key }) => tenantRoleCan(key, "order.dispatch")).map(({ key }) => key), ["admin", "dispatch"]);
});

test("订单中心、工单、赔付表（M4-02，ADR 0034）：异常认领关闭归运营、客服、财务；工单看和订单一样，处理和判定归运营和客服，复核归运营；改赔付表运营发起、运营或财务审核；供应商看工单给管理员、调度、财务、只读，回复和申诉给管理员、调度、财务", () => {
  const holders = (action: (typeof PLATFORM_ACTIONS)[number]): string[] => PLATFORM_ROLES.filter((role) => platformRoleCan(role.key, action)).map((role) => role.key);
  assert.deepEqual(holders("exception.manage"), ["super_admin", "operations", "customer_service", "finance"]);
  assert.deepEqual(holders("ticket.read"), holders("order.read"));
  assert.deepEqual(holders("ticket.manage"), ["super_admin", "operations", "customer_service"]);
  assert.deepEqual(holders("ticket.review"), ["super_admin", "operations"]);
  assert.deepEqual(holders("compensation_table.manage"), ["super_admin", "operations"]);
  assert.deepEqual(holders("compensation_table.review"), ["super_admin", "operations", "finance"]);
  const tenantHolders = (action: (typeof TENANT_ACTIONS)[number]): string[] => TENANT_ROLES.filter((role) => tenantRoleCan(role.key, action)).map((role) => role.key);
  assert.deepEqual(tenantHolders("ticket.read"), ["admin", "dispatch", "finance", "readonly"]);
  assert.deepEqual(tenantHolders("ticket.manage"), ["admin", "dispatch", "finance"]);
});

test("账单与付款批次（M5-01，ADR 0040）：平台财务出账、答复、作废、发起和审核付款复核，只读能看；供应商的管理员、财务能确认和提异议，只读能看", () => {
  const platform = (action: Parameters<typeof platformRoleCan>[1]): string[] => PLATFORM_ROLES.filter(({ key }) => platformRoleCan(key, action)).map(({ key }) => key);
  assert.deepEqual(platform("statement.read"), ["super_admin", "finance", "readonly"]);
  assert.deepEqual(platform("statement.manage"), ["super_admin", "finance"]);
  assert.deepEqual(platform("statement.review"), ["super_admin", "finance"]);
  const tenant = (action: Parameters<typeof tenantRoleCan>[1]): string[] => TENANT_ROLES.filter(({ key }) => tenantRoleCan(key, action)).map(({ key }) => key);
  assert.deepEqual(tenant("statement.read"), ["admin", "finance", "readonly"]);
  assert.deepEqual(tenant("statement.confirm"), ["admin", "finance"]);
});

test("通知中心（M4-08，ADR 0049）：平台运营、客服能看和重试；供应商管理员能改免打扰，调度、只读能看，商品价格、财务看不到", () => {
  const platform = (action: Parameters<typeof platformRoleCan>[1]): string[] => PLATFORM_ROLES.filter(({ key }) => platformRoleCan(key, action)).map(({ key }) => key);
  assert.deepEqual(platform("notification.read"), ["super_admin", "operations", "customer_service"]);
  assert.deepEqual(platform("notification.retry"), ["super_admin", "operations", "customer_service"]);
  const tenant = (action: Parameters<typeof tenantRoleCan>[1]): string[] => TENANT_ROLES.filter(({ key }) => tenantRoleCan(key, action)).map(({ key }) => key);
  assert.deepEqual(tenant("notification.read"), ["admin", "dispatch", "readonly"]);
  assert.deepEqual(tenant("notification.manage"), ["admin"]);
});

test("代传履约（M4-18，ADR 0052）：发起归运营；审核单独一个操作，归运营和财务；客服、只读都没有；勾选表单独一格，不在「订单」那一格里", () => {
  const holders = (action: (typeof PLATFORM_ACTIONS)[number]): string[] => PLATFORM_ROLES.filter((role) => platformRoleCan(role.key, action)).map((role) => role.key);
  assert.deepEqual(holders("order.proxy_fulfilment"), ["super_admin", "operations"]);
  assert.deepEqual(holders("order.change_decide"), ["super_admin", "operations"]);
  assert.deepEqual(holders("order.proxy_review"), ["super_admin", "operations", "finance"]);
  assert.deepEqual(actionsOfGrants(["orders:view", "orders:edit", "orders:review"]), ["order.read", "order.resend", "order.manage", "payment.manage"], "已有的自建角色不会多出代传和审批权");
  assert.deepEqual(actionsOfGrants(["order_proxy:view", "order_proxy:review"]), ["order.read", "order.proxy_review"]);
});

test("订单链接重发（M4-30，ADR 0061）：发起归运营、客服；发到新邮箱的复核归运营；勾选表单独一格，已有的自建角色不会多出来", () => {
  const holders = (action: (typeof PLATFORM_ACTIONS)[number]): string[] => PLATFORM_ROLES.filter((role) => platformRoleCan(role.key, action)).map((role) => role.key);
  assert.deepEqual(holders("order.view_link_resend"), ["super_admin", "operations", "customer_service"]);
  assert.deepEqual(holders("order.view_link_review"), ["super_admin", "operations"]);
  assert.deepEqual(actionsOfGrants(["orders:view", "orders:edit", "orders:review"]), ["order.read", "order.resend", "order.manage", "payment.manage"]);
  assert.deepEqual(actionsOfGrants(["order_view_link:view", "order_view_link:edit"]), ["order.read", "order.view_link_resend"]);
  assert.deepEqual(actionsOfGrants(["order_view_link:review"]), ["order.view_link_review"]);
});

test("人工报价申请（M8-21，ADR 0076）：看和跟进只归运营、客服（有客人的联系方式）；官网设置运营、客服能看，只有超级管理员能改，自建角色勾不了「官网设置 · 编辑」", () => {
  const holders = (action: (typeof PLATFORM_ACTIONS)[number]): string[] => PLATFORM_ROLES.filter((role) => platformRoleCan(role.key, action)).map((role) => role.key);
  assert.deepEqual(holders("manual_quote.read"), ["super_admin", "operations", "customer_service"]);
  assert.deepEqual(holders("manual_quote.manage"), ["super_admin", "operations", "customer_service"]);
  assert.deepEqual(holders("site_settings.read"), ["super_admin", "operations", "customer_service"]);
  assert.deepEqual(holders("site_settings.manage"), ["super_admin"]);
  assert.deepEqual(actionsOfGrants(["manual_quotes:view", "manual_quotes:edit"]), ["manual_quote.read", "manual_quote.manage"]);
  assert.deepEqual(actionsOfGrants(["site_settings:view", "site_settings:edit"]), ["site_settings.read"], "改号码只归超级管理员");
  assert.deepEqual(actionsOfGrants(["orders:view", "orders:edit", "tickets:view", "tickets:edit"]).filter((action) => action.startsWith("manual_quote.")), [], "已有的自建角色不会多出看客人联系方式的权限");
});

test("嵌入组件（M9E-02，ADR 0090）：看给运营、渠道经理、只读；新建、改白名单、停用给运营、渠道经理；勾选表单独一格", () => {
  const holders = (action: (typeof PLATFORM_ACTIONS)[number]): string[] => PLATFORM_ROLES.filter((role) => platformRoleCan(role.key, action)).map((role) => role.key);
  assert.deepEqual(holders("embed.read"), ["super_admin", "operations", "channel_manager", "readonly"]);
  assert.deepEqual(holders("embed.manage"), ["super_admin", "operations", "channel_manager"]);
  assert.deepEqual(actionsOfGrants(["embed_keys:view", "embed_keys:edit"]), ["embed.read", "embed.manage"]);
  assert.deepEqual(actionsOfGrants(["channels:view", "channels:edit", "channels:review"]).filter((action) => action.startsWith("embed.")), [], "已有的自建角色不会多出改白名单的权限");
});

test("常用线路（M9E-04）：新增、编辑、发布、下线给运营；看再给客服、只读；勾选表单独一格", () => {
  const holders = (action: (typeof PLATFORM_ACTIONS)[number]): string[] => PLATFORM_ROLES.filter((role) => platformRoleCan(role.key, action)).map((role) => role.key);
  assert.deepEqual(holders("route_template.read"), ["super_admin", "operations", "customer_service", "readonly"]);
  assert.deepEqual(holders("route_template.manage"), ["super_admin", "operations"]);
  assert.deepEqual(actionsOfGrants(["route_templates:view", "route_templates:edit"]), ["route_template.read", "route_template.manage"]);
  assert.deepEqual(actionsOfGrants(["master_data:view", "master_data:edit", "embed_keys:view", "embed_keys:edit"]).filter((action) => action.startsWith("route_template.")), [], "已有的自建角色不会多出改线路的权限");
});
