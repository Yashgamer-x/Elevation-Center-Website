import { Link } from "react-router";

const PLANS = [
    {
        tier: "Free",
        price: "$0",
        per: "no dues, no end date",
        benefits: [
            "Newsletter and program updates",
            "Social posts and manufacturer spotlights",
            "Upgrade to Ambassador whenever you like",
        ],
    },
    {
        tier: "Ambassador",
        price: "$50",
        per: "per year",
        benefits: [
            "Full Ambassador Toolkit (members-only page)",
            "3–4 member events a year",
            "Mentor, speak or network with the team",
            "Ask for a mentor in manufacturing",
            "Digital badge and website listing",
            "Newsletter, posts and manufacturer spotlights",
        ],
    },
    {
        tier: "Ambassador Plus",
        price: "$75",
        per: "per year",
        benefits: ["Everything in Ambassador"],
        extras: [
            "Early registration for plant experiences",
            "Priority line to the team for requests and ideas",
            "Introductions on request to manufacturers, students or Ambassadors",
        ],
        featured: true,
    },
];

export default function MembershipSection() {
    return(
        <section id="membership" className="navy">
            <div className="col">
                <span className="label">Membership</span>
                <h2 style={{ color: "var(--white)" }}>Join as yourself, not as a company.</h2>
                <p className="lede">
                    Ambassador memberships last 12 months from the day they start. You get a reminder 30 days before renewal.
                </p>
                <div className="tiers">
                    {PLANS.map((plan) => (
                        <div key={plan.tier} className={`tier ${plan.featured ? "feat" : ""}`}>
                            <h3>{plan.tier}</h3>
                            <div className="price">{plan.price}</div>
                            <div className="per">{plan.per}</div>
                            <ul>
                                {plan.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}
                                {plan.extras?.map((extra) => <li key={extra} className="plus">{extra}</li>)}
                            </ul>
                        </div>
                    ))}
                </div>
                <div className="start">
                    <Link className="btn cu" to="#join">Create your account</Link>
                    <p>Everyone signs up the same way. You choose your membership once your account is confirmed.</p>
                </div>
                <p className="free">
                    University of New Haven students and professors: Ambassador is free with your @unh.newhaven.edu or
                    @newhaven.edu email.
                </p>
                <p className="free">
                    Not ready to join? The newsletter, social posts and manufacturer spotlights are free for everyone.
                </p>
            </div>
        </section>
    );
}
