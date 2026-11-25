-- M12-02：供应商账号的两步验证（TOTP）和恢复码（ADR 0111，照平台账号 M4-05 / ADR 0030 的做法）。
-- 业主 2026-11-25 决定：已填收款账户的供应商强制开启两步验证；没填的可选开启。
-- 只加结构，不改任何账号、会话：已有账号都是「没绑定」；强制的供应商的账号下一个请求起被引导去绑定。

-- ---- 租户用户：TOTP 密钥（加密）、防重放、待确认的新密钥、平台重置的时间 ----
alter table tenant_users
  -- TOTP 密钥（Base32），用 DATA_ENCRYPTION_KEY 派生的密钥 AES-256-GCM 加密后存（用途 tenant-totp-secret，附加数据是「租户编号:用户编号」）
  add column totp_secret text,
  add column totp_enabled_at timestamptz,
  -- 上次接受的时间窗编号（防重放：同一时间窗的码只能用一次）
  add column totp_last_step bigint,
  -- 正在绑定、还没确认的新密钥（同样加密）和它的有效期
  add column totp_pending_secret text,
  add column totp_pending_expires_at timestamptz,
  -- 平台批准「重置两步验证」的时间：这之前建的会话一律失效（平台角色碰不到 tenant_sessions，ADR 0010，所以用这一列让旧会话失效）
  add column mfa_reset_at timestamptz,
  add constraint tenant_users_totp_complete check ((totp_secret is null) = (totp_enabled_at is null)),
  add constraint tenant_users_totp_pending_complete check ((totp_pending_secret is null) = (totp_pending_expires_at is null)),
  add constraint tenant_users_totp_needs_password check (totp_secret is null or password_hash is not null);

-- ---- 会话：要做两步验证的会话在完成之前是「待验证」的 ----
-- 已有的会话这两列为空：账号没绑定、供应商又不强制时照常可用；否则下一个请求起先完成两步验证。
alter table tenant_sessions
  add column mfa_verified_at timestamptz,
  -- totp / recovery_code / enrollment（刚绑定时输入的那一次）
  add column mfa_method text,
  add constraint tenant_sessions_mfa_complete check ((mfa_verified_at is null) = (mfa_method is null)),
  add constraint tenant_sessions_mfa_method check (mfa_method is null or mfa_method in ('totp', 'recovery_code', 'enrollment'));

-- 租户角色可以改会话（完成两步验证时），但只能改这一件事（和平台会话的触发器同一规则，迁移 0047、0048）：
-- 从「待验证」变成「已验证」一次；验证时间落在会话的有效期里；过期时间不超过建会话起 8 小时（ADR 0008：续不了期）。
create function tenant_sessions_verify_only() returns trigger
  language plpgsql as $$
begin
  if new.tenant_id <> old.tenant_id or new.id <> old.id or new.user_id <> old.user_id or new.created_at <> old.created_at then
    raise exception '会话的租户、编号、账号、建立时间不能改' using errcode = 'P0001';
  end if;
  if old.mfa_verified_at is not null or new.mfa_verified_at is null then
    raise exception '会话只能从「待验证」改成「已完成两步验证」一次' using errcode = 'P0001';
  end if;
  if new.mfa_verified_at < old.created_at or new.mfa_verified_at >= old.expires_at then
    raise exception '待验证的会话已经过期（或验证时间不在它的有效期里），不能再完成两步验证' using errcode = 'P0001';
  end if;
  if new.expires_at > old.created_at + interval '8 hours' then
    raise exception '会话最长 8 小时' using errcode = 'P0001';
  end if;
  return new;
end
$$;

create trigger tenant_sessions_verify_only
  before update on tenant_sessions
  for each row execute function tenant_sessions_verify_only();

grant update on tenant_sessions to nozomi_app;

-- ---- 一次性恢复码：只存 SHA-256，用一个少一个 ----
create table tenant_recovery_codes (
  tenant_id uuid not null,
  id uuid not null default gen_random_uuid(),
  user_id uuid not null,
  -- 归一化之后（小写、去掉连字符）的恢复码的 SHA-256（十六进制）；原文只在生成的那一次应答里出现
  code_hash text not null,
  created_at timestamptz not null,
  used_at timestamptz,
  primary key (tenant_id, id),
  foreign key (tenant_id, user_id) references tenant_users (tenant_id, id) on delete cascade,
  constraint tenant_recovery_codes_hash_shape check (code_hash ~ '^[0-9a-f]{64}$')
);

create unique index tenant_recovery_codes_hash_key on tenant_recovery_codes (tenant_id, user_id, code_hash);

alter table tenant_recovery_codes enable row level security;
-- 本人生成（整组替换，所以能删）、用掉时记时间
create policy tenant_recovery_codes_same_tenant on tenant_recovery_codes to nozomi_app
  using (tenant_id = app_tenant_id())
  with check (tenant_id = app_tenant_id());
grant select, insert, update, delete on tenant_recovery_codes to nozomi_app;
-- 平台「重置两步验证」（双人复核批准时）作废整组；运营后台看剩几个（删除带条件要读权限）
create policy tenant_recovery_codes_platform on tenant_recovery_codes to nozomi_platform using (true) with check (true);
grant select, delete on tenant_recovery_codes to nozomi_platform;
