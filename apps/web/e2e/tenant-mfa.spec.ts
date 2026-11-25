/**
 * 供应商账号的两步验证（M12-02，ADR 0111）的关键流程：已填收款账户的供应商，另一位管理员登录 → 被要求先绑定 → 绑定
 * → 提交收款账户要输入动态码。准备数据走真实接口（第一位管理员绑定、提交第一个收款账户），之后全部在页面上操作。
 * 账号都是虚构的。
 */
import { type APIRequestContext, expect, test } from "@playwright/test";
import { nextCode, rememberSecret, secretOf } from "./mfa.ts";
import { createActiveTenant, newPassword, uniqueEmail } from "./support.ts";

async function okJson<T>(response: Awaited<ReturnType<APIRequestContext["post"]>>, what: string): Promise<T> {
  expect(response.ok(), `${what}失败：HTTP ${response.status()} ${await response.text()}`).toBe(true);
  return (await response.json()) as T;
}

const ACCOUNT = { beneficiary_name: "Fictional Transport KK", beneficiary_address: "1-1 Example Dori Testville", bank_name: "Fictional Bank", bank_address: "2 Sample Street Testville", swift_bic: "FAKEJPJT", account_kind: "account" };

test("已填收款账户的供应商：管理员登录先被要求绑定两步验证，绑定后提交收款账户要输入动态码", async ({ page, request }) => {
  // 第一位管理员经接口：登录（不强制，直接可用）→ 开启两步验证 → 提交 JPY 收款账户（要动态码）
  const tenant = await createActiveTenant(request);
  const login = await okJson<{ access_token: string; second_factor: { status: string } }>(await request.post("/tenant/v1/auth/login", { data: { email: tenant.adminEmail, password: tenant.password } }), "登录");
  expect(login.second_factor.status).toBe("not_enrolled");
  const headers = { authorization: `Bearer ${login.access_token}` };
  const started = await okJson<{ secret: string }>(await request.post("/tenant/v1/auth/mfa/enrollment", { headers, data: {} }), "开始绑定");
  rememberSecret(tenant.adminEmail, started.secret);
  await okJson(await request.post("/tenant/v1/auth/mfa/enrollment/confirm", { headers, data: { code: (await nextCode(started.secret)).code } }), "确认绑定");
  await okJson(await request.post("/tenant/v1/payout-accounts", { headers, data: { ...ACCOUNT, currency: "JPY", account_number: "00998877", code: (await nextCode(secretOf(tenant.adminEmail))).code } }), "提交收款账户");

  // 邀请第二位管理员，经接口设密码
  const email = uniqueEmail("tenant-mfa-admin");
  const password = newPassword();
  const invited = await okJson<{ invite: { token: string } }>(await request.post("/tenant/v1/users", { headers, data: { email, name: "第二位管理员", role: "admin" } }), "邀请管理员");
  await okJson(await request.post("/tenant/v1/auth/accept-invite", { data: { token: invited.invite.token, password } }), "接受邀请");

  // 页面上登录：密码对了先被要求绑定
  await page.goto("/statements/payout-accounts");
  await page.getByLabel("邮箱").fill(email);
  await page.getByLabel("密码", { exact: true }).fill(password);
  await page.getByRole("button", { name: "登录" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "绑定两步验证" })).toBeVisible();
  await expect(page.getByText("你们已经在平台填了收款账户")).toBeVisible();
  const secret = ((await page.locator(".mfa-secret__value").textContent()) ?? "").replace(/\s/g, "");
  rememberSecret(email, secret);
  await page.getByLabel("动态码").fill((await nextCode(secret)).code);
  await page.getByRole("button", { name: "完成绑定" }).click();
  await expect(page.getByRole("list", { name: "恢复码" })).toBeVisible();
  await page.getByLabel("我已经把恢复码存好了").check();
  await page.getByRole("button", { name: "继续" }).click();

  // 回到原来要去的收款账户页：提交 USD 账户，要输入动态码
  await expect(page.getByRole("heading", { level: 1, name: "收款账户" })).toBeVisible();
  await page.getByRole("button", { name: "提交收款账户" }).click();
  const dialog = page.getByRole("dialog", { name: "提交收款账户" });
  await expect(dialog.getByLabel(/当前登录密码/)).toHaveCount(0);
  await dialog.getByRole("combobox", { name: /币种/ }).selectOption("USD");
  await dialog.getByLabel(/收款人名称/).fill(ACCOUNT.beneficiary_name);
  await dialog.getByLabel(/收款人地址/).fill(ACCOUNT.beneficiary_address);
  await dialog.getByLabel(/银行名称/).fill(ACCOUNT.bank_name);
  await dialog.getByLabel(/银行地址/).fill(ACCOUNT.bank_address);
  await dialog.getByLabel(/SWIFT/).fill("FAKEUS33");
  await dialog.getByRole("textbox", { name: /^银行账号/ }).fill("00112233");
  await dialog.getByRole("button", { name: "提交审核" }).click();
  await expect(dialog.getByText("请输入验证器上显示的 6 位数字")).toBeVisible();
  await dialog.getByLabel(/两步验证动态码/).fill((await nextCode(secret)).code);
  await dialog.getByRole("button", { name: "提交审核" }).click();
  await expect(page.getByText("已提交，平台审核通过后生效")).toBeVisible();
  await expect(page.getByRole("dialog", { name: "提交收款账户" })).toHaveCount(0);

  // 「账号安全」里是已开启，强制的供应商没有「关闭」
  await page.goto("/account/security");
  await expect(page.getByRole("heading", { level: 1, name: "账号安全" })).toBeVisible();
  await expect(page.getByText("已开启")).toBeVisible();
  await expect(page.getByRole("button", { name: "关闭两步验证" })).toHaveCount(0);
});
