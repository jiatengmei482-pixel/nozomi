-- 车型组的代表车型多语言（M11-05，ADR 0068「M11-05 实现」）：不加新字段，`vehicle_groups.sample_models` 的每一项
-- 从一个字符串改成多语言写法 `{ "zh": …, "ja": …, "en": …, "ko": … }`（同 `name`），至少一种语言非空。
--
-- 现有的字符串按文字归到一种语言（和 @nozomi/domain 的 `sampleModelLanguage` 同一组字符范围）：
--   含假名（平假名、片假名但不含「・」U+30FB、片假名音标扩展、半角片假名）→ ja；
--   含汉字（没有假名）→ zh；
--   其余（拉丁字母、数字等）→ en。
-- 去掉首尾空白；空白的项去掉（接口从来不收空白项，这里只是兜底）；已经是对象的项原样不动，所以再执行一遍结果不变。
-- 不改版本号、更新时间：只是换写法，车型名本身没有变。

alter table vehicle_groups drop constraint vehicle_groups_sample_models_is_array;

update vehicle_groups g
set sample_models = (
  select coalesce(
    jsonb_agg(
      case
        when jsonb_typeof(e.item) <> 'string' then e.item
        when e.item #>> '{}' ~ '[぀-ゟ゠-ヺー-ヿㇰ-ㇿｦ-ﾟ]'
          then jsonb_build_object('ja', btrim(e.item #>> '{}'))
        when e.item #>> '{}' ~ '[㐀-䶿一-鿿豈-﫿\U00020000-\U0002FA1F]'
          then jsonb_build_object('zh', btrim(e.item #>> '{}'))
        else jsonb_build_object('en', btrim(e.item #>> '{}'))
      end
      order by e.ord
    ),
    '[]'::jsonb
  )
  from jsonb_array_elements(g.sample_models) with ordinality as e(item, ord)
  where jsonb_typeof(e.item) <> 'string' or btrim(e.item #>> '{}') <> ''
)
where jsonb_typeof(g.sample_models) = 'array'
  and exists (select 1 from jsonb_array_elements(g.sample_models) as e(item) where jsonb_typeof(e.item) = 'string');

-- 数组、最多 10 项；每项是对象，键只能是 ja / zh / en / ko、值是字符串，至少一种语言非空。
-- 每种最多 100 个字、不能只有不可见字符由接口校验（@nozomi/domain 的 `sampleModelsIssues`）。
alter table vehicle_groups add constraint vehicle_groups_sample_models_localized check (
  jsonb_typeof(sample_models) = 'array'
  and jsonb_array_length(sample_models) <= 10
  and not jsonb_path_exists(sample_models, '$[*] ? (@.type() != "object")')
  and not jsonb_path_exists(sample_models, '$[*].keyvalue() ? (!(@.key == "ja" || @.key == "zh" || @.key == "en" || @.key == "ko") || @.value.type() != "string")')
  and not jsonb_path_exists(sample_models, '$[*] ? (!(exists (@.* ? (@.type() == "string" && @ != ""))))')
);
