import { useId } from "react";

// The Ambassadors brand pieces used across the home page: the linked chain, the wordmark, the chain band,
// the Proud Member badge and the LinkedIn link.

const COPPER = "#9b5a2e";
const SAND = "#e3a779";

// Two interlocked chain links. The sand link is drawn again over the lower half of the overlap so the
// links look joined, as they do in the logo.
export function ChainLinks({ className, style }) {
    const clipId = useId();

    return(
        <svg viewBox="0 0 540 180" className={className} style={style} aria-hidden="true">
            <defs>
                <clipPath id={clipId}><rect x="196" y="92" width="150" height="90"/></clipPath>
            </defs>
            <g fill="none" strokeWidth="28">
                <rect x="210" y="14" width="316" height="152" rx="76" stroke={SAND}/>
                <rect x="14" y="14" width="316" height="152" rx="76" stroke={COPPER}/>
                <rect x="210" y="14" width="316" height="152" rx="76" stroke={SAND} clipPath={`url(#${clipId})`}/>
            </g>
        </svg>
    );
}

// "Ambassadors" with a hex nut for the o.
export function Wordmark() {
    return(
        <span className="wm">
            <span className="sr-only">Ambassadors</span>
            <span aria-hidden="true">
                Ambassad
                <svg className="nut" viewBox="0 0 100 86.6">
                    <path
                        fillRule="evenodd"
                        d="M0 43.3 25 0h50l25 43.3-25 43.3H25zM50 24.3a19 19 0 1 0 0 38 19 19 0 0 0 0-38z"
                    />
                </svg>
                rs
            </span>
        </span>
    );
}

// The wordmark in the link to the home page. A screen reader reads "Connecticut Manufacturing Ambassadors, home".
export function HomeName() {
    return(
        <span>
            <span className="sr-only">Connecticut Manufacturing </span>
            <Wordmark/>
            <span className="sr-only">, home</span>
        </span>
    );
}

// A full-width strip of repeating chain links.
export function ChainBand() {
    const patternId = useId();
    const link = { y: 12, width: 56, height: 40, rx: 20, fill: "none", strokeWidth: 9 };
    const bar = { y: 26, width: 30, height: 12, rx: 6, fill: "#f5f0e8" };

    return(
        <div className="chain" aria-hidden="true">
            <svg className="chainrow" height="64">
                <defs>
                    <pattern id={patternId} width="100" height="64" patternUnits="userSpaceOnUse">
                        <rect x="-46" {...link} stroke={SAND}/>
                        <rect x="54" {...link} stroke={SAND}/>
                        <rect x="4" {...link} stroke={COPPER}/>
                        <rect x="-8" {...bar}/>
                        <rect x="42" {...bar}/>
                        <rect x="92" {...bar}/>
                    </pattern>
                </defs>
                <rect width="100%" height="64" fill={`url(#${patternId})`}/>
            </svg>
        </div>
    );
}

// The chain around the bottom of the badge: the centre of each link and how far it is turned.
const BADGE_LINKS = [
    [78, 292, 180], [81.1, 316, 165.5], [90.1, 338.9, 151.5], [104.6, 359.3, 138], [123.9, 376.4, 125.2],
    [147.1, 389.3, 113.1], [172.9, 397.3, 101.4], [200, 400, 90], [227.1, 397.3, 78.6], [252.9, 389.3, 66.9],
    [276.1, 376.4, 54.8], [295.4, 359.3, 42], [309.9, 338.9, 28.5], [318.9, 316, 14.5], [322, 292, 0],
];

export function ProudMemberBadge() {
    return(
        <div className="badge" role="img" aria-label="Certified Proud Member badge: Ambassadors, Built in Connecticut">
            <svg viewBox="0 0 400 430" aria-hidden="true">
                <path d="M68 205 V150 A132 110 0 0 1 332 150 V205" fill="none" stroke={COPPER} strokeWidth="9"/>
                <path d="M86 205 V152 A114 94 0 0 1 314 152 V205" fill="none" stroke={SAND} strokeWidth="3"/>
                {BADGE_LINKS.map(([x, y, angle], index) => (
                    <rect
                        key={angle}
                        x={x - 14}
                        y={y - 8.5}
                        width="28"
                        height="17"
                        rx="8.5"
                        fill="none"
                        stroke={index % 2 === 0 ? COPPER : SAND}
                        strokeWidth="5.5"
                        transform={`rotate(${angle} ${x} ${y})`}
                    />
                ))}
                <path
                    d="M78 292 A122 108 0 0 0 322 292"
                    fill="none"
                    stroke="#17203a"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray="9 10"
                />
                <path d="M100 152 A100 82 0 0 1 300 152 V300 A100 92 0 0 1 100 300 Z" fill="#17203a"/>
                <rect x="30" y="196" width="340" height="84" fill="#ffffff"/>
                <rect x="36" y="202" width="328" height="72" fill="#17203a"/>
            </svg>
            <span className="b b-cert">Certified</span>
            <span className="b b-proud">Proud Member</span>
            <span className="b b-wm"><Wordmark/></span>
            <span className="b b-built">Built in Connecticut</span>
        </div>
    );
}

export function LinkedInLink() {
    return(
        <a
            className="social"
            href="https://www.linkedin.com/company/ambassadors-ct/posts/"
            target="_blank"
            rel="noopener"
        >
            <span className="li">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11.75H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1v6.1h-4v-5.4c0-1.3-.02-2.95-1.8-2.95-1.8 0-2.07 1.4-2.07 2.86v5.49h-4z"/>
                </svg>
            </span>
            <span>Follow us on LinkedIn<span className="sr-only"> (opens in a new tab)</span></span>
        </a>
    );
}
