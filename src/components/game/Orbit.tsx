import { useI18n } from "@/hooks/useI18n";

// The same flight path is used in both directions. Only the labels change.
export function Orbit() {
  const { language } = useI18n();
  const dari = language === "fa-AF";
  const labels = dari ? ["ستاره", "م", "ماه"] : ["star", "M", "moon"];
  return (
    <div className="orbit" aria-hidden="true">
      <div className="planet" />
      <svg viewBox="0 0 640 500" fill="none" className="flight">
        <defs>
          <linearGradient id="tail" x2="0" y2="1">
            <stop stopColor="#fcffff"/><stop offset=".25" stopColor="#72f9ec"/>
            <stop offset="1" stopColor="#27adb6" stopOpacity="0"/>
          </linearGradient>
        </defs>
        <g stroke="#ffddb4" strokeWidth=".8" opacity=".55">
          <path d="M34 335Q310 500 610 120" strokeDasharray="2 7"/>
          <path d="M58 109L149 66M524 405l64-31M69 378l28-14"/>
        </g>
        <g className="bolt" stroke="#95fff4" strokeLinecap="round">
          <path d="M316 352L274 174" opacity=".45"/>
          <path d="M300 286l-6-26m-10-42-4-17" strokeWidth="4"/>
        </g>
        <g className="fighter">
          <path fill="url(#tail)" d="M306 406h28l-14 94zM272 416h13l-6 42zM355 416h13l-6 42z"/>
          <path fill="#384859" stroke="#bdcbd1" d="M320 318l23 58 14-11 4 13 33 37-59-8-15 10-15-10-59 8 33-37 4-13 14 11z"/>
          <path fill="#f8ede0" d="M320 314l21 75-21-12-21 12zM298 373l-12 30-38 10zM342 373l12 30 38 10z"/>
          <path fill="#ff7849" d="M320 314l8 33-8-5-8 5zM248 413l24-21-5 15zM392 413l-24-21 5 15z"/>
          <path fill="#131f2b" d="M320 344l11 26-11 17-11-17zM300 394l20-10 20 10-6 16h-28z"/>
          <path fill="#7fffee" d="M320 349l6 16-6 6-6-6zM310 401h20v5h-20zM272 409h13v5h-13zM355 409h13v5h-13z"/>
        </g>
      </svg>
      {labels.map((word,i) => <bdi key={i} className={"lock lock-" + i}>{word}</bdi>)}
    </div>
  );
}
