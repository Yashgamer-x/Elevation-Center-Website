// The first thing the Tab key reaches: jumps over the header to the page itself. It is only visible while focused.
// It moves the focus itself instead of changing the address, because the email links keep their token after the #.
export default function SkipLink() {
    function skip(event) {
        event.preventDefault();
        const main = document.getElementById("main");
        main?.focus({ preventScroll: true });
        main?.scrollIntoView();
    }

    return <a href="#main" className="skip-link" onClick={skip}>Skip to main content</a>;
}
