-- 常用线路（M9E-04）：运营在后台配的包车行程模板（如「东京一日游」：新宿上车 → 浅草停 60 分钟 → 东京塔停 60 分钟 → 银座下车），
-- 客人在 /book/new?route=<code> 选一条，页面预填上车点、经停点和停留、下车点。只建表、不含任何数据（不预置任何线路）。
--
-- - 不存价格：报价时和手填同样的地点一样算。
-- - 平台的主数据，不属于任何供应商（没有 tenant_id）；只给 nozomi_platform 读、增、改，不删（下线是改状态），租户角色没有任何权限。
-- - 内容的细则（地点名称、7 位小数以内的坐标、停留 30 分钟一档 30–480、经停点 ≤ 25 个，和预订页、包车询价同一口径）
--   由 @nozomi/domain 的 routeTemplateIssues 在接口保存时核对，这里兜底结构和范围。
-- - jsonb 的检查缺了键时会得到 null（检查约束把 null 当通过），所以用 coalesce(…, false) 包起来；类型不对的先用 case 挡掉，不让取值、转换报别的错。
-- - code 写在链接里，建好后不能改（接口不收；这里不加触发器，和 cities.code 等编码一样由接口保证）。
-- 编号：0760、0770 由开着的 PR 占用，这里用 0780。
create table route_templates (
  id uuid primary key,
  code text not null,
  name jsonb not null,
  summary jsonb,
  city_id uuid not null references cities (id),
  pickup jsonb not null,
  waypoints jsonb not null default '[]'::jsonb,
  dropoff jsonb not null,
  suggested_start text,
  sort_order integer not null default 0,
  status text not null default 'draft',
  version integer not null default 1,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  created_by uuid not null references platform_users (id),
  updated_by uuid not null references platform_users (id),
  constraint route_templates_code_key unique (code),
  constraint route_templates_code_format check (char_length(code) between 3 and 60 and code ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint route_templates_name_check check (
    case when jsonb_typeof(name) = 'object' then coalesce(
      name - array['zh', 'ja', 'en'] = '{}'::jsonb
      and name ? 'zh' and jsonb_typeof(name -> 'zh') = 'string' and length(btrim(name ->> 'zh')) > 0 and char_length(name ->> 'zh') <= 100
      and (not name ? 'ja' or (jsonb_typeof(name -> 'ja') = 'string' and length(btrim(name ->> 'ja')) > 0 and char_length(name ->> 'ja') <= 100))
      and (not name ? 'en' or (jsonb_typeof(name -> 'en') = 'string' and length(btrim(name ->> 'en')) > 0 and char_length(name ->> 'en') <= 100)),
      false
    ) else false end
  ),
  constraint route_templates_summary_check check (
    summary is null or case when jsonb_typeof(summary) = 'object' then coalesce(
      summary - array['zh', 'ja', 'en'] = '{}'::jsonb
      and summary ? 'zh' and jsonb_typeof(summary -> 'zh') = 'string' and length(btrim(summary ->> 'zh')) > 0 and char_length(summary ->> 'zh') <= 500
      and (not summary ? 'ja' or (jsonb_typeof(summary -> 'ja') = 'string' and length(btrim(summary ->> 'ja')) > 0 and char_length(summary ->> 'ja') <= 500))
      and (not summary ? 'en' or (jsonb_typeof(summary -> 'en') = 'string' and length(btrim(summary ->> 'en')) > 0 and char_length(summary ->> 'en') <= 500)),
      false
    ) else false end
  ),
  constraint route_templates_pickup_check check (
    case when jsonb_typeof(pickup) = 'object' then coalesce(
      pickup - array['name', 'lat', 'lng'] = '{}'::jsonb
      and jsonb_typeof(pickup -> 'name') = 'string' and length(btrim(pickup ->> 'name')) > 0 and char_length(pickup ->> 'name') <= 200
      and case when jsonb_typeof(pickup -> 'lat') = 'number' then (pickup ->> 'lat')::numeric between -90 and 90 else false end
      and case when jsonb_typeof(pickup -> 'lng') = 'number' then (pickup ->> 'lng')::numeric between -180 and 180 else false end,
      false
    ) else false end
  ),
  constraint route_templates_dropoff_check check (
    case when jsonb_typeof(dropoff) = 'object' then coalesce(
      dropoff - array['name', 'lat', 'lng'] = '{}'::jsonb
      and jsonb_typeof(dropoff -> 'name') = 'string' and length(btrim(dropoff ->> 'name')) > 0 and char_length(dropoff ->> 'name') <= 200
      and case when jsonb_typeof(dropoff -> 'lat') = 'number' then (dropoff ->> 'lat')::numeric between -90 and 90 else false end
      and case when jsonb_typeof(dropoff -> 'lng') = 'number' then (dropoff ->> 'lng')::numeric between -180 and 180 else false end,
      false
    ) else false end
  ),
  -- 经停点：数组、0–25 个，每个是对象、停留分钟是 30–480 的数（名称、坐标、30 分钟一档由接口逐个核对）
  constraint route_templates_waypoints_check check (
    case when jsonb_typeof(waypoints) = 'array' then
      jsonb_array_length(waypoints) <= 25
      and not jsonb_path_exists(waypoints, '$[*] ? (@.type() != "object" || !exists(@.stay_minutes) || @.stay_minutes.type() != "number" || !(@.stay_minutes >= 30 && @.stay_minutes <= 480))')
    else false end
  ),
  constraint route_templates_suggested_start_format check (suggested_start is null or suggested_start ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  constraint route_templates_sort_order_range check (sort_order between -100000 and 100000),
  constraint route_templates_status_check check (status in ('draft', 'published', 'archived')),
  constraint route_templates_version_check check (version >= 1)
);

-- 官网按城市列已发布的线路（排序号、建立时间）
create index route_templates_city_idx on route_templates (city_id, status, sort_order, created_at);

grant select, insert, update on route_templates to nozomi_platform;
