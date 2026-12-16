import { Link } from "react-router";

const PLANS = [
    {
        tier: "Student",
        price: "Free",
        per: "with a school email",
        benefits: [
            "Full Ambassador Toolkit (members-only page)",
            "3–4 member events a year",
            "Ask for a mentor in manufacturing",
            "Learn about careers and ways in",
            "Meet Ambassadors and manufacturers at events",
        ],
        cta: "Join as a student",
    },
    {
        tier: "Ambassador",
        price: "$50",
        per: "per year",
        benefits: [
            "Full Ambassador Toolkit (members-only page)",
            "3–4 member events a year",
            "Mentor, speak or network with the team",
            "Digital badge and website listing",
            "Newsletter, posts and manufacturer spotlights",
        ],
        cta: "Join as Ambassador",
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
        cta: "Join as Ambassador Plus",
        featured: true,
    },
];

// Each button opens the join form with its tier already chosen (JoinForm reads state.tier).
export default function MembershipSection() {
    return(
        <section id="membership" className="navy">
            <div className="col">
                <span className="label">Membership</span>
                <h2 style={{ color: "var(--white)" }}>Join as yourself, not as a company.</h2>
                <p className="lede">
                    Memberships last 12 months from the day you join. You get a reminder 30 days before renewal.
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
                            <Link className={`btn ${plan.featured ? "cu" : "gh"}`} to="#join" state={{ tier: plan.tier }}>
                                {plan.cta}
                            </Link>
                        </div>
                    ))}
                </div>
                <p className="free">
                    Not ready to join? The newsletter, social posts and manufacturer spotlights are free for everyone.
                </p>
            </div>
        </section>
    );
}
