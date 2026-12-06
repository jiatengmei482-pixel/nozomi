/**
 * 包车的对外价明细（M9W-02，ADR 0088 第 4 节；M9P-04 起不填经停点也显示）：套餐（下面写预计用时）、上 / 下车加价、行程加价（逐区域，第几个经停 / 下车点）、调价、其他费用……
 * 各项之和等于总价。明细对不上总价时 `breakdownLines` 给 null，这里什么都不画（只显示总价）。`note` 是按经停点计价的那句提示，不按行程计价时不写。
 */
import { type BreakdownLine, itineraryNote } from "../../../lib/charter-itinerary.ts";
import { useGuestLang } from "../../../lib/guest-lang-context.tsx";
import { bookPartsCopy } from "./book-parts-texts.ts";

export function PriceBreakdown({ lines, total, note = true }: { lines: readonly BreakdownLine[] | null; total?: string; note?: boolean }) {
  const lang = useGuestLang();
  return (
    <div className="price-breakdown">
      {lines !== null && (
        <dl className="price-breakdown__list" aria-label={bookPartsCopy("breakdownLabel", lang)}>
          {lines.map((line) => (
            <div key={line.key} className="price-breakdown__row">
              <dt>
                {line.label}
                {line.note !== undefined && <span className="price-breakdown__sub">{line.note}</span>}
              </dt>
              <dd className="price-breakdown__amount">{line.amount}</dd>
            </div>
          ))}
          {total !== undefined && (
            <div className="price-breakdown__row price-breakdown__row--total">
              <dt>{bookPartsCopy("total", lang)}</dt>
              <dd className="price-breakdown__amount">{total}</dd>
            </div>
          )}
        </dl>
      )}
      {note && <p className="price-breakdown__note">{itineraryNote(lang)}</p>}
    </div>
  );
}
