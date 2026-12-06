-- 订单记下下单时的客人语言（M11-04，ADR 0113 第 5 节）。只加结构，不含任何数据。
--
-- orders.guest_lang：客人下单时的界面语言 zh / ja / en。官网（主站 /book，嵌入页也走同一个下单接口）下单时按页面语言写；
--   OTA（/sales/v1）、人工报价转订单等其他建单路径不传，按默认的 zh（监工 2026-12-06：OTA 的单按中文发）。
--   以前的单都是中文官网下的，加列时按默认值填 zh，不另外回填。
-- 客人邮件按它选模板语言、订单页链接带 ?lang=。救援改派另起的那一行照抄（repos/rescues.ts）。
-- 供应商不能改（加进 orders_tenant_columns，列表照抄 0540，末尾加 guest_lang）。

alter table orders add column guest_lang text not null default 'zh';
alter table orders add constraint orders_guest_lang_check check (guest_lang in ('zh', 'ja', 'en'));

drop trigger orders_tenant_columns on orders;
create trigger orders_tenant_columns
  before update of tenant_id, id, order_no, category, city_id, place_id, direction, product_id, product_version, vehicle_group_id, package_hours,
                   service_at, service_local, timezone, service_date, urgent, passengers, luggage, pickup, dropoff, addons, driver_language, flight_no,
                   passenger, messaging, notes, settlement_minor, settlement_currency, settlement, free_wait_minutes, inventory_held, payment_due_at,
                   confirmed_at, cancelled_at, cancel_reason, created_at, dispatch_due_at, dispatch_overdue_at, departure_overdue_at, guest_landed_at,
                   cancel_policy, cancel_fee_bp, cancel_tenant_share_minor, cancel_note, rescued_at, arrival_overdue_at, driver_missing_reported_at,
                   passenger_anonymized_at, passenger_enc, passenger_email_bidx, passenger_phone_bidx, passenger_name_bidx, waypoints, flight_kind, free_wait_basis,
                   guest_lang
  on orders
  for each statement execute function reject_tenant_column_update();
