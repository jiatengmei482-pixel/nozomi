-- 机场 / 航站楼的车辆乘车处说明（M12-06，监工 2026-11-28：「待确认」的乘车处先不显示给客人）。只改结构，不含任何数据。
--
-- 1. places.pickup_point：车辆在哪里上车（专车 / 包车乘车处、停车场几层等），多语言文字 {"zh": …, "ja": …, "en": …}，
--    写法和约束同 meeting_point（迁移 0700）：只有机场、航站楼能填（可空），至少一种语言，每种去掉首尾空白后不为空、最多 1000 字。
-- 2. places.pickup_point_confirmed：这段说明是否已经核实过（机场官网写明或车队确认）（默认 false = 待确认）。
--    待确认的只在运营后台看得到；租户接口和以后给客人、司机看的页面只在已确认时返回（@nozomi/domain confirmedPickupPoint）。
--    没有说明就不能是「已确认」。
-- 3. places.content_sources 多认一个键 pickup_point（航站楼核对表导入填的，用法同 address、meeting_point）。
-- 授权不变（places 已授权给 nozomi_platform 读、增、改，nozomi_app 只读，迁移 0007）。

alter table places add column pickup_point jsonb;
alter table places add constraint places_pickup_point_check check (
  pickup_point is null or (
    type in ('airport', 'terminal')
    and jsonb_typeof(pickup_point) = 'object'
    and pickup_point <> '{}'::jsonb
    and pickup_point - array['zh', 'ja', 'en'] = '{}'::jsonb
    and (not pickup_point ? 'zh' or (jsonb_typeof(pickup_point -> 'zh') = 'string' and length(btrim(pickup_point ->> 'zh')) > 0 and char_length(pickup_point ->> 'zh') <= 1000))
    and (not pickup_point ? 'ja' or (jsonb_typeof(pickup_point -> 'ja') = 'string' and length(btrim(pickup_point ->> 'ja')) > 0 and char_length(pickup_point ->> 'ja') <= 1000))
    and (not pickup_point ? 'en' or (jsonb_typeof(pickup_point -> 'en') = 'string' and length(btrim(pickup_point ->> 'en')) > 0 and char_length(pickup_point ->> 'en') <= 1000))
  )
);

alter table places add column pickup_point_confirmed boolean not null default false;
alter table places add constraint places_pickup_point_confirmed_needs_text check (not pickup_point_confirmed or pickup_point is not null);

alter table places drop constraint places_content_sources_is_object;
alter table places add constraint places_content_sources_is_object check (
  jsonb_typeof(content_sources) = 'object' and content_sources - array['address', 'meeting_point', 'pickup_point'] = '{}'::jsonb
);
