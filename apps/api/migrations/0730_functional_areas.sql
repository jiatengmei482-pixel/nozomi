-- 功能区域（M12-08，业主 2026-11-29）：运营后台在地图上画的一块多边形（航站楼、上车区、其他），起名、选类型、可以停用。
-- 平台自己的数据，不属于任何供应商（没有 tenant_id），只给平台事务用；这一步只画和存，不接报价、订单、地址搜索。
-- 图形是一块不带洞的 GeoJSON 多边形，6 位小数、闭合；能不能存由 @nozomi/domain 的 functionalAreaRing 检查（接口保存时），这里只兜底类型。
-- 只建表、不含任何数据。
create table functional_areas (
  id uuid primary key,
  name text not null,
  kind text not null,
  geometry jsonb not null,
  status text not null default 'active',
  version integer not null default 1,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  created_by uuid not null references platform_users (id),
  updated_by uuid not null references platform_users (id),
  constraint functional_areas_name_check check (length(btrim(name)) > 0 and name = btrim(name) and length(name) <= 100),
  constraint functional_areas_kind_check check (kind in ('terminal', 'pickup_zone', 'other')),
  constraint functional_areas_status_check check (status in ('active', 'disabled')),
  constraint functional_areas_version_check check (version >= 1),
  constraint functional_areas_geometry_check check (
    jsonb_typeof(geometry) = 'object'
    and geometry ->> 'type' = 'Polygon'
    and jsonb_typeof(geometry -> 'coordinates') = 'array'
    and jsonb_array_length(geometry -> 'coordinates') = 1
    and jsonb_array_length(geometry -> 'coordinates' -> 0) >= 4
  )
);

create index functional_areas_updated_idx on functional_areas (updated_at desc, id);

grant select, insert, update on functional_areas to nozomi_platform;
