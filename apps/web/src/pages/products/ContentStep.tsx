/**
 * ⑤ 商品详情（docs/design/pages/tenant-products.md 第 6 节）：给客人看的文字，四种语言各一张卡片（不做成页签）。
 * 至少一种语言要有标题；接送机商品，每种有标题的语言都要有接机指引。长度和缺项问 @nozomi/domain。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import { PRODUCT_LIMITS, type ProductContent, contentIssues, contentMissing } from "@nozomi/domain";
import { useEffect, useMemo, useState } from "react";
import { type Product, type ProductContentBody, type ProductContentResponse, putProductContent } from "../../api/products.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Button, IconButton } from "../../components/Button.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { FieldErrors } from "../../components/FormFields.tsx";
import { Icon, type IconName } from "../../components/Icon.tsx";
import { StepLoadState } from "./StepLoadState.tsx";
import { CONTENT_LANGUAGES, type ContentLanguage, LANGUAGE_NAMES, LANGUAGE_TAGS, checkReasons, languageName } from "../../lib/product-display.ts";
import type { ServerIssue } from "../../lib/product-failure.ts";
import { useLoad } from "../../lib/use-load.ts";
import { type StepController, StepShell } from "./StepShell.tsx";
import { type ProductFrame, type StepProblem, stepMissing } from "./frame.ts";

interface LanguageForm {
  title: string;
  summary: string;
  includes: string[];
  excludes: string[];
  itinerary: string;
  pickupGuide: string;
}
type ContentForm = Record<ContentLanguage, LanguageForm>;
const EMPTY: LanguageForm = { title: "", summary: "", includes: [], excludes: [], itinerary: "", pickupGuide: "" };

const clean = (text: string): string | null => (text.trim() === "" ? null : text.trim());
const cleanList = (list: readonly string[]): string[] => list.map((item) => item.trim()).filter((item) => item !== "");
const isBlank = (form: LanguageForm): boolean => clean(form.title) === null && clean(form.summary) === null && clean(form.itinerary) === null && clean(form.pickupGuide) === null && cleanList(form.includes).length === 0 && cleanList(form.excludes).length === 0;

function formFromContent(content: ProductContentBody): ContentForm {
  const one = (language: ContentLanguage): LanguageForm => {
    const text = content[language];
    return text ? { title: text.title ?? "", summary: text.summary ?? "", includes: [...text.includes], excludes: [...text.excludes], itinerary: text.itinerary ?? "", pickupGuide: text.pickup_guide ?? "" } : { ...EMPTY };
  };
  return { zh: one("zh"), ja: one("ja"), en: one("en"), ko: one("ko") };
}

/** 表单 → 请求体（一项都没填的语言不提交）和域里的写法。包车才有行程路线，接送机才有接机指引。 */
function readContent(form: ContentForm, category: Product["category"]): { body: ProductContentBody; content: ProductContent } {
  const body: ProductContentBody = {};
  const content: ProductContent = {};
  for (const language of CONTENT_LANGUAGES) {
    const text = form[language];
    if (isBlank(text)) continue;
    const itinerary = category === "charter" ? clean(text.itinerary) : null;
    const pickupGuide = category === "airport_transfer" ? clean(text.pickupGuide) : null;
    body[language] = { title: clean(text.title), summary: clean(text.summary), includes: cleanList(text.includes), excludes: cleanList(text.excludes), itinerary, pickup_guide: pickupGuide };
    content[language] = { title: clean(text.title), summary: clean(text.summary), includes: cleanList(text.includes), excludes: cleanList(text.excludes), itinerary, pickupGuide };
  }
  return { body, content };
}

export function ContentStep({ frame, product }: { frame: ProductFrame; product: Product }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { readOnly } = frame;
  /** 运营后台只读查看：说明文字不对供应商说「你」，不教怎么填（M1-13） */
  const onPlatform = frame.source.portal === "platform";
  const { token } = usePortalSession();
  const loaded = useLoad<ProductContentResponse>(`product-content:${product.id}`, (authToken) => frame.source.content(authToken, product.id));
  const data = loaded.state.data;
  const category = product.category;
  const guideName = product.poi?.type === "station" ? tx("接站指引", "Station pickup guide") : tx("接机指引", "Airport pickup guide");
  const FIELD_NAMES: Readonly<Record<string, string>> = lang === "en" ? { title: "title", summary: "summary", includes: "included items", excludes: "excluded items", itinerary: "itinerary", pickup_guide: guideName.toLowerCase() } : { title: "标题", summary: "简介", includes: "包含", excludes: "不含", itinerary: "行程路线", pickup_guide: guideName };

  const [form, setForm] = useState<ContentForm | null>(null);
  const [baseline, setBaseline] = useState("");
  const [adopted, setAdopted] = useState<ProductContentResponse | null>(null);
  const [open, setOpen] = useState<ReadonlySet<ContentLanguage>>(new Set());
  const [clearing, setClearing] = useState<ContentLanguage | null>(null);
  const [server, setServer] = useState<Record<string, string[]>>({});
  const syncVersion = frame.syncVersion;
  useEffect(() => {
    if (data === null || data === adopted) return;
    const next = formFromContent(data.content);
    setForm(next);
    setBaseline(JSON.stringify(readContent(next, category).body));
    setAdopted(data);
    setServer({});
    const filled = CONTENT_LANGUAGES.filter((language) => !isBlank(next[language]));
    setOpen(new Set(filled.length > 0 ? filled : readOnly ? [] : ["zh"]));
    syncVersion(data.version);
  }, [data]);
  const reading = useMemo(() => (form ? readContent(form, category) : null), [form, category]);

  if (form === null || reading === null || data === null) {
    return (
      <div className="step">
        <h2 className="step__title">{tx("⑤ 商品详情", "⑤ Product details")}</h2>
        <section className="card">
          <StepLoadState status={loaded.state.status} reload={loaded.reload} lines={["medium", "control", "long"]} />
        </section>
      </div>
    );
  }

  /** 域里的路径（/zh/includes/2）→ 页面上元素的 id 和字段的中文名。 */
  const place = (path: string): { target: string; label: string } => {
    const [, language = "zh", field = "title", index] = path.split("/");
    const name = lang === "en" ? `${languageName(language as ContentLanguage, "en")} ${FIELD_NAMES[field] ?? "content"}` : `${(LANGUAGE_NAMES as Record<string, string>)[language] ?? ""}的${FIELD_NAMES[field] ?? "内容"}`;
    const base = field === "pickup_guide" ? `pickup-guide-${language}` : `${field}-${language}`;
    return { target: index !== undefined ? `${base}-${index}` : field === "includes" || field === "excludes" ? `${base}-add` : base, label: index !== undefined ? tx(`${name}第 ${Number(index) + 1} 条`, `${name} item ${Number(index) + 1}`) : name };
  };
  const problems: StepProblem[] = contentIssues(reading.content)
    .filter((issue) => issue.reason !== "REQUIRED")
    .map((issue) => {
      const at = place(issue.path);
      const max = issue.detail?.["max"] ?? "";
      return { target: at.target, text: issue.reason === "TOO_MANY" ? tx(`${at.label}最多 ${max} 条`, `${at.label}: at most ${max} items`) : tx(`${at.label}最多 ${max} 个字`, `${at.label}: at most ${max} characters`) };
    });
  const gaps = checkReasons({ key: "content", required: true, passed: false, issues: contentMissing(reading.content, category).map((issue) => ({ ...issue, message: "" })) }, { category, brandName: "", cityName: "", placeName: null, station: product.poi?.type === "station" });

  const dirty = JSON.stringify(reading.body) !== baseline;
  const controller: StepController = {
    dirty,
    missing: stepMissing(frame, "content", dirty, { count: gaps.length, anchor: gaps[0]?.anchor ?? null }),
    validate: () => {
      const languages = new Set(problems.map((problem) => problem.target.split("-").find((part) => (CONTENT_LANGUAGES as readonly string[]).includes(part)) as ContentLanguage));
      if (languages.size > 0) setOpen(new Set([...open, ...languages]));
      return problems;
    },
    submit: async () => {
      const saved = await putProductContent(token, product.id, frame.version, reading.body);
      loaded.set(saved);
      frame.saved(saved.version);
      return product.id;
    },
    placeServerIssues: (issues: ServerIssue[]): StepProblem[] => {
      const errors: Record<string, string[]> = {};
      const found = issues.map((issue) => {
        const at = place(issue.path);
        const message = lang === "en" && /[一-鿿]/.test(issue.message) ? "This item doesn’t meet the requirements" : issue.message;
        errors[at.target] = [...(errors[at.target] ?? []), message];
        return { target: at.target, text: lang === "en" ? `${at.label}: ${message}` : `${at.label}：${message}` };
      });
      setServer(errors);
      return found;
    },
    reload: loaded.reload,
  };

  return (
    <StepShell frame={frame} slug="content" title={tx("⑤ 商品详情", "⑤ Product details")} next={{ slug: "publish", label: tx("保存并看上架检查", "Save and view listing check") }} controller={controller} intro={<p className="step__intro">{onPlatform ? "这里的内容会显示给客人：客人用哪种语言看这个商品，就看到哪种语言的内容。使用条款、取消政策、附加费用这些文字以后由平台的模版按服务规则自动生成。" : tx("这里的内容会显示给客人。至少要有一种语言填了标题；客人用哪种语言看这个商品，就看到哪种语言的内容。使用条款、取消政策、附加费用这些文字以后由平台的模版按你设的规则自动生成，不用在这里写。", "This content is shown to customers. At least one language needs a title; customers see the content in the language they view the product in. Terms of use, the cancellation policy and extra fee texts will be generated from the platform template based on your rules, so you don’t write them here.")}</p>}>
      {({ busy, attempted, hint }) => {
        const locked = busy || readOnly;
        const errors = (target: string): string[] => [...(attempted ? problems.filter((problem) => problem.target === target).map((problem) => problem.text) : []), ...(server[target] ?? [])];
        return (
          <div id="title" className="step__cards">
            {CONTENT_LANGUAGES.map((language) => {
              const text = form[language];
              const name = languageName(language, lang);
              const htmlLang = LANGUAGE_TAGS[language];
              const blank = isBlank(text);
              const expanded = open.has(language);
              const change = (changes: Partial<LanguageForm>): void => {
                setForm({ ...form, [language]: { ...text, ...changes } });
                setServer({});
              };
              const status: { icon: IconName | null; tone: string; text: string } = blank
                ? { icon: null, tone: "muted", text: tx("没有填", "Not filled") }
                : clean(text.title) === null
                  ? { icon: "alert-triangle", tone: "warning", text: tx("还没有标题，这种语言不会显示给客人", "No title yet; this language won’t be shown to customers") }
                  : category === "airport_transfer" && clean(text.pickupGuide) === null
                    ? { icon: "alert-triangle", tone: "warning", text: tx(`还差${guideName}`, `${guideName} missing`) }
                    : { icon: "check", tone: "success", text: tx("已填", "Filled") };
              if (readOnly && blank) return null;
              const area = (id: string, label: string, value: string, onChange: (value: string) => void, help: string, required = false) => (
                <div className="field">
                  <label className="field__label" htmlFor={id}>
                    {label}
                    {required && (
                      <span className="field__required" aria-hidden="true">
                        {" *"}
                      </span>
                    )}
                  </label>
                  <textarea className="input textarea content__text" id={id} rows={4} lang={htmlLang} readOnly={locked} aria-invalid={errors(id).length > 0 || undefined} value={value} onChange={(event) => onChange(event.target.value)} />
                  <FieldErrors id={`${id}-error`} errors={errors(id)} />
                  {hint === id && value.trim() === "" && (
                    <p className="field__hint field__hint--warning">
                      <Icon name="alert-triangle" />
                      <span>{tx("上架前要填这一项。", "Fill this in before listing.")}</span>
                    </p>
                  )}
                  {help !== "" && <p className="field__hint">{help}</p>}
                </div>
              );
              const list = (field: "includes" | "excludes", label: string, help: string) => (
                <fieldset className="field fieldset">
                  <legend className="field__label">{tx(`${label}（选填）`, `${label} (optional)`)}</legend>
                  {text[field].map((item, index) => (
                    <div key={index} className="prow">
                      <input className="input" id={`${field}-${language}-${index}`} lang={htmlLang} aria-label={tx(`${name}${label}第 ${index + 1} 条`, `${name} ${label.toLowerCase()} item ${index + 1}`)} readOnly={locked} aria-invalid={errors(`${field}-${language}-${index}`).length > 0 || undefined} value={item} onChange={(event) => change({ [field]: text[field].map((entry, at) => (at === index ? event.target.value : entry)) })} />
                      {!readOnly && <IconButton icon="x" label={tx(`删除${name}${label}第 ${index + 1} 条`, `Delete ${name} ${label.toLowerCase()} item ${index + 1}`)} disabled={busy} onClick={() => change({ [field]: text[field].filter((_, at) => at !== index) })} />}
                      <FieldErrors id={`${field}-${language}-${index}-error`} errors={errors(`${field}-${language}-${index}`)} />
                    </div>
                  ))}
                  {!readOnly && (
                    <div>
                      <Button size="sm" id={`${field}-${language}-add`} disabled={busy || text[field].length >= PRODUCT_LIMITS.maxListItems} onClick={() => change({ [field]: [...text[field], ""] })}>
                        <Icon name="plus" />
                        {tx("添加一条", "Add item")}
                      </Button>
                      {text[field].length >= PRODUCT_LIMITS.maxListItems && <span className="field__hint">{tx(` 最多 ${PRODUCT_LIMITS.maxListItems} 条`, ` Up to ${PRODUCT_LIMITS.maxListItems}`)}</span>}
                    </div>
                  )}
                  <p className="field__hint">{help}</p>
                </fieldset>
              );
              return (
                <section key={language} className="card" aria-labelledby={`content-${language}-title`}>
                  <div className="card__title-row">
                    <h3 className="card__title" id={`content-${language}-title`}>
                      {name}
                    </h3>
                    <span className={`content__status content__status--${status.tone}`}>
                      {status.icon && <Icon name={status.icon} />}
                      {status.text}
                    </span>
                  </div>
                  {!expanded ? (
                    <div>
                      <Button
                        aria-expanded={false}
                        disabled={busy}
                        onClick={() => {
                          setOpen(new Set([...open, language]));
                          requestAnimationFrame(() => document.getElementById(`title-${language}`)?.focus());
                        }}
                      >
                        {tx(`填写${name}`, `Fill in ${name}`)}
                      </Button>
                    </div>
                  ) : (
                    <div className="form">
                      <div className="field">
                        <label className="field__label" htmlFor={`title-${language}`}>
                          {tx("标题", "Title")}
                          <span className="field__required" aria-hidden="true">
                            {" *"}
                          </span>
                        </label>
                        <input className="input" id={`title-${language}`} lang={htmlLang} autoComplete="off" readOnly={locked} aria-invalid={errors(`title-${language}`).length > 0 || undefined} value={text.title} onChange={(event) => change({ title: event.target.value })} />
                        <FieldErrors id={`title-${language}-error`} errors={errors(`title-${language}`)} />
                        {hint === "title" && gaps.some((gap) => gap.anchor === "title") && (
                          <p className="field__hint field__hint--warning">
                            <Icon name="alert-triangle" />
                            <span>{tx("上架前至少一种语言要填标题。", "At least one language needs a title before listing.")}</span>
                          </p>
                        )}
                        <p className="field__hint">{onPlatform ? "商品的名字，客人和后台列表里看到的都是它。" : tx("商品的名字，也是你们在后台列表里看到的名字。例如「羽田机场接送」「东京市内包车」。", "The product’s name, also what you see in the console list. E.g. “Haneda Airport transfer”, “Tokyo city charter”.")}</p>
                      </div>
                      {area(`summary-${language}`, tx("简介（选填）", "Summary (optional)"), text.summary, (summary) => change({ summary }), "")}
                      {list("includes", tx("包含", "Included"), onPlatform ? "价格里已经包含的。" : tx("价格里已经包含的，一条写一项。例如「高速费」「停车费」「举牌接机」。", "What the price already includes, one per line. E.g. “Highway tolls”, “Parking fees”, “Name sign meet”."))}
                      {list("excludes", tx("不含", "Not included"), onPlatform ? "价格里不包含、可能另收的。" : tx("价格里不包含、可能另收的，一条写一项。", "What the price doesn’t include and may be charged extra, one per line."))}
                      {category === "charter" && area(`itinerary-${language}`, tx("行程路线（选填）", "Itinerary (optional)"), text.itinerary, (itinerary) => change({ itinerary }), tx("推荐的行程或可以去的范围。", "Suggested routes or the range you can go."))}
                      {category === "airport_transfer" && area(`pickup-guide-${language}`, guideName, text.pickupGuide, (pickupGuide) => change({ pickupGuide }), tx("客人到达后怎么找到司机：在哪个出口、司机举什么牌、找不到时打哪个电话。", "How customers find the driver on arrival: which exit, what sign the driver holds, and which number to call if they can’t find them."), true)}
                      {!readOnly && (
                        <div>
                          <Button variant="text" className="button--danger-text" disabled={busy} onClick={() => (blank ? setOpen(new Set([...open].filter((entry) => entry !== language))) : setClearing(language))}>
                            {tx(`清空${name}`, `Clear ${name}`)}
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              );
            })}
            {readOnly && CONTENT_LANGUAGES.every((language) => isBlank(form[language])) && (
              <section className="card">
                <p className="field__hint">{tx("还没有填任何一种语言的商品详情。", "No product details in any language yet.")}</p>
              </section>
            )}
            <Dialog
              open={clearing !== null}
              title={clearing ? tx(`清空${LANGUAGE_NAMES[clearing]}的全部内容？`, `Clear all ${languageName(clearing, "en")} content?`) : ""}
              onClose={() => setClearing(null)}
              footer={
                <>
                  <Button variant="secondary" data-autofocus onClick={() => setClearing(null)}>
                    {tx("取消", "Cancel")}
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => {
                      if (clearing === null) return;
                      setForm({ ...form, [clearing]: { ...EMPTY } });
                      setOpen(new Set([...open].filter((entry) => entry !== clearing)));
                      setClearing(null);
                    }}
                  >
                    {tx("清空", "Clear")}
                  </Button>
                </>
              }
            >
              <p>{tx("保存后生效。", "Takes effect when saved.")}</p>
            </Dialog>
          </div>
        );
      }}
    </StepShell>
  );
}
