import { ChainLinks, ProudMemberBadge, Wordmark } from "./BrandMarks";

export default function BadgeSection() {
    return(
        <section id="badge" className="earn">
            <div className="col">
                <ProudMemberBadge/>
                <div>
                    <span className="label">Your member badge</span>
                    <h2>Join and earn the Proud Member badge.</h2>
                    <p className="lede">
                        Every member gets the certified Ambassadors badge in their welcome email. Show Connecticut that
                        you stand behind its manufacturers.
                    </p>
                    <div className="uses">
                        <div><b>LinkedIn</b><span>Add it to your profile and posts.</span></div>
                        <div><b>Email</b><span>Put it in your email signature.</span></div>
                        <div><b>Events</b><span>Wear it at plant visits and talks.</span></div>
                    </div>
                    <div className="lock3" aria-hidden="true">
                        <ChainLinks className="lk"/>
                        <span className="bar3"/>
                        <div><Wordmark/><small>Built in Connecticut</small></div>
                    </div>
                </div>
            </div>
        </section>
    );
}
