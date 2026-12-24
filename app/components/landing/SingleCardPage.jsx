import { Link } from "react-router";
import SkipLink from "../SkipLink";
import { ChainLinks, HomeName } from "./BrandMarks";

// The frame of the pages that emails link to: the logo and one card.
export default function SingleCardPage({ children }) {
    return(
        <div className="landing single">
            <SkipLink/>
            <header>
                <div className="col bar">
                    <Link className="brand" to="/">
                        <ChainLinks/>
                        <span className="vr" aria-hidden="true"/>
                        <HomeName/>
                    </Link>
                </div>
            </header>
            <main id="main" tabIndex={-1} className="col">
                <div className="card">{children}</div>
            </main>
        </div>
    );
}
