/**
 * 品牌标识：MoveGlobal（M12-11，ADR 0119；原来是 NOZOMI 的「N」形路线标志，ADR 0066）。
 * 图片是 moveglobal.io 上的 logo（金色 X 形标志 + 白色「MOVE GLOBAL」字标），缩成 2 倍图放在 public/brand/，不从外站加载。
 * - 品牌色带上（`tone="on-brand"`，海军蓝底）：整张 logo，替代文字「MoveGlobal」。
 * - 普通底色上（侧栏、顶栏）：白色字标在白底上看不见，只用左边的 X 形标志（装饰），旁边用文字「MoveGlobal」。
 * 业主给了矢量原件后，换掉这两张图即可，组件不用改。
 */
export const BRAND_NAME = "MoveGlobal";

export function BrandMark({ className = "brand-mark" }: { className?: string }) {
  return <img className={className} src="/brand/moveglobal-mark.png" alt="" width={83} height={64} />;
}

/** 标志 + 字标。`tone="on-brand"` 放在品牌色带上，默认放在普通底色上。 */
export function Brand({ tone = "default", className = "" }: { tone?: "default" | "on-brand"; className?: string }) {
  return (
    <span className={`brand brand--${tone} ${className}`.trim()}>
      {tone === "on-brand" ? (
        <img className="brand__logo" src="/brand/moveglobal-logo.png" alt={BRAND_NAME} width={434} height={64} />
      ) : (
        <>
          <BrandMark />
          <span className="brand__word">{BRAND_NAME}</span>
        </>
      )}
    </span>
  );
}
