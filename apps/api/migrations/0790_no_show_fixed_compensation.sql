-- 司机未到的固定补偿 US$70（M11-13，业主 2026-12-07「ドライバー不着保証」；ADR 0117，按推荐做，监工可改）。只改结构，不含任何数据。
--
-- 赔付记录（ticket_compensations，平台表）记下这一笔固定补偿：
-- - fixed_usd_minor：判定时赔付表里的金额（美元最小单位，默认表 7000 = US$70；改它走赔付表的双人复核，存在 compensation_tables.rules 里，不进迁移）；
-- - fixed_minor：换成客人支付币种、向上取整后的金额（由财务线下打款，计入 manual_payout_minor）；
-- - fixed_fx：换算用的汇率（判定时汇率中心的 USD → 客人币种，{from, to, rate, as_of}）；客人付美元或金额为 0 时为空。
-- 以前的赔付记录和别的情形都没有固定补偿：默认 0 / 空（司机未到的判定由服务端写明金额和汇率）。

alter table ticket_compensations
  add column fixed_usd_minor bigint not null default 0,
  add column fixed_minor bigint not null default 0,
  add column fixed_fx jsonb;

alter table ticket_compensations add constraint ticket_compensations_fixed check (
  fixed_usd_minor >= 0 and fixed_minor >= 0
  and (scenario = 'driver_no_show' or (fixed_usd_minor = 0 and fixed_minor = 0 and fixed_fx is null))
  and ((fixed_usd_minor = 0) = (fixed_minor = 0))
  and (fixed_fx is null or (jsonb_typeof(fixed_fx) = 'object' and fixed_fx ->> 'from' = 'USD' and fixed_fx ->> 'to' = currency))
  and (currency <> 'USD' or (fixed_fx is null and fixed_minor = fixed_usd_minor))
  and (currency = 'USD' or fixed_minor = 0 or fixed_fx is not null)
  and (fixed_minor <= manual_payout_minor)
);
