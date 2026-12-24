// Icons from Google's Material Icons (https://fonts.google.com/icons), licensed under Apache 2.0, which allows
// using them on this site. They are drawn as inline SVG so the browser does not load anything from Google.
// The website uses these icons instead of emoji. To add one, copy its 24x24 path from Material Icons.
const PATHS = {
    menu: "M3 18h18v-2H3zm0-5h18v-2H3zm0-7v2h18V6z",
    close: "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
    lock: "M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2m-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2m3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1z",
    expand_more: "M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6z",
    expand_less: "m12 8-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z",
    arrow_back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20z",
};

// Decorative by default (hidden from screen readers); pass a label when the icon is the only content.
export default function Icon({ name, size = 18, className = "", label }) {
    return(
        <svg
            viewBox="0 0 24 24"
            width={size}
            height={size}
            fill="currentColor"
            className={`inline-block shrink-0 ${className}`}
            aria-hidden={label ? undefined : "true"}
            role={label ? "img" : undefined}
            aria-label={label}
        >
            <path d={PATHS[name]}/>
        </svg>
    );
}
