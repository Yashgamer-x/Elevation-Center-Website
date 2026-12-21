import { Link } from "react-router";
import { ChainLinks, Wordmark } from "./BrandMarks";

// The frame of the pages that emails link to: the logo and one card.
export default function SingleCardPage({ children }) {
    return(
        <div className="landing single">
            <header>
                <div className="col bar">
                    <Link className="brand" to="/" aria-label="Connecticut Manufacturing Ambassadors, home">
                        <ChainLinks/>
                        <span className="vr" aria-hidden="true"/>
                        <Wordmark/>
                    </Link>
                </div>
            </header>
            <main className="col">
                <div className="card">{children}</div>
            </main>
        </div>
    );
}
