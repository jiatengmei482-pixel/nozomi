-- 客人上传交通费凭证（M11-13 司机未到赔付，业主 2026-12-07）。只改结构，不含任何数据。
--
-- 司机没来、客人自己另找交通时，客人在订单页上传交通费凭证（照片），运营在工单里核对后按赔偿表赔付（ADR 0034 的「司机未到」场景）。
-- 存进 order_files，kind = guest_receipt：没有司机链接、也没有供应商用户（由客人的订单链接上传，服务端在这一单的租户事务里写）。
-- 这一单的供应商和运营都看得到，保存方式和别的订单照片一样。

alter table order_files drop constraint order_files_kind_check;
alter table order_files add constraint order_files_kind_check check (kind in ('arrival_screen', 'signboard', 'contact_screenshot', 'receipt', 'guest_receipt'));
alter table order_files drop constraint order_files_uploader;
-- 谁传的：司机链接、供应商后台的用户（二选一）；客人的凭证两样都没有
alter table order_files add constraint order_files_uploader check (
  (kind = 'guest_receipt' and link_id is null and uploaded_by is null)
  or (kind <> 'guest_receipt' and (link_id is null) <> (uploaded_by is null))
);
