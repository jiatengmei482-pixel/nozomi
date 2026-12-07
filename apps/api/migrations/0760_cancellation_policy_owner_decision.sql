-- 平台取消政策可以按业主决定直接写入一版（M11-12，ADR 0114）。只改结构，不含任何数据。
--
-- 原来每一版都要两位运营复核（发起人 ≠ 批准人，approval_id / requested_by / approved_by 必填）。业主 2026-12-07 定下统一的取消规则
-- （用车前 12 小时以上免费、12 小时内取消 100%），监工要求做成 Actions 一次性导入（试运行 + 写入，由监工手动运行）：
-- 这一版不经后台复核，来源记为 owner_decision，并写明依据（decision_note）；审计日志记操作者「系统」、入口「命令行」。
-- 照旧只追加、不改不删；已经下了的单仍按下单时抄进 orders.cancel_policy 的阶梯。

alter table cancellation_policies add column source text not null default 'approval';
alter table cancellation_policies add column decision_note text;
alter table cancellation_policies alter column approval_id drop not null;
alter table cancellation_policies alter column requested_by drop not null;
alter table cancellation_policies alter column approved_by drop not null;
alter table cancellation_policies drop constraint cancellation_policies_two_people;
alter table cancellation_policies add constraint cancellation_policies_source check (
  (source = 'approval' and approval_id is not null and requested_by is not null and approved_by is not null and approved_by <> requested_by and decision_note is null)
  or (source = 'owner_decision' and approval_id is null and requested_by is null and approved_by is null and decision_note is not null and length(btrim(decision_note)) > 0)
);
