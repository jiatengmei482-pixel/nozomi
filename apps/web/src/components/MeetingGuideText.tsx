import type { MeetingGuideLine } from "../lib/meeting-guide.ts";

/** 集合地点或乘车处的几行（M12-06）：只有一条时直接写文字，多条时每条前面写航站楼名称 */
export function MeetingGuideText({ lines }: { lines: readonly MeetingGuideLine[] }) {
  if (lines.length === 1 && lines[0]?.place === null) return <span lang={lines[0].text.lang}>{lines[0].text.text}</span>;
  return (
    <ul className="meeting-guide">
      {lines.map((line) => (
        <li key={line.key} className="meeting-guide__item">
          {line.place !== null && <span lang={line.place.lang} className="meeting-guide__place">{`${line.place.text}：`}</span>}
          <span lang={line.text.lang}>{line.text.text}</span>
        </li>
      ))}
    </ul>
  );
}
