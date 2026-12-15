import { Link } from "react-router";
import { ChainLinks, LinkedInLink, Wordmark } from "./BrandMarks";

export default function HeroSection() {
    return(
        <section className="hero navy">
            <div className="col">
                <div>
                    <span className="label">Connecticut Manufacturing Ambassadors</span>
                    <h1>The people who believe in <em>Connecticut manufacturing</em>, in one network.</h1>
                    <p className="lede">
                        Manufacturing leaders and employees, educators, students, retirees and service providers join as
                        themselves. Members tell the story of modern manufacturing, mentor students and meet at plant
                        visits and events.
                    </p>
                    <ul className="pillars">
                        <li>Advocate</li>
                        <li>Connect</li>
                        <li>Mentor</li>
                        <li>Celebrate</li>
                    </ul>
                    <div className="ctas">
                        <Link className="btn cu" to="#join">Become an Ambassador</Link>
                        <Link className="btn gh" to="#membership">See membership options</Link>
                    </div>
                    <LinkedInLink/>
                    <p className="aff">
                        A University of New Haven Elevation Center program, in partnership with ManufactureCT.
                    </p>
                </div>
                <div className="mark lock" aria-hidden="true">
                    <ChainLinks style={{ maxWidth: 300, alignSelf: "center" }}/>
                    <Wordmark/>
                    <div className="tag">Built in Connecticut</div>
                </div>
            </div>
        </section>
    );
}
