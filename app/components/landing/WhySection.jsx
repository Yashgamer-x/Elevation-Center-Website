const STATS = [
    { value: "153,600", text: "people work in Connecticut manufacturing, about 1 in 10 private-sector jobs" },
    { value: "$100,745", text: "average manufacturing salary in Connecticut in 2024" },
    { value: "78%", text: "of open roles need a high school diploma, a certificate or no formal education" },
    { value: "1 → 5", text: "each manufacturing job supports about five more jobs across the economy" },
];

const MYTHS = [
    {
        myth: "Myth: it's dirty",
        title: "Modern plants are bright and advanced",
        text: "From submarines and jet engines to medical devices, Connecticut makes products the world depends on.",
    },
    {
        myth: "Myth: you need a degree",
        title: "Earn while you learn",
        text: "Apprentices are paid while employers sponsor their training, and many finish with little or no debt.",
    },
    {
        myth: "Myth: it's only the shop floor",
        title: "Every field has a place",
        text: "Manufacturers hire designers, programmers, analysts, accountants, marketers and IT specialists.",
    },
];

export default function WhySection() {
    return(
        <section id="why">
            <div className="col">
                <span className="label">Why manufacturing</span>
                <h2>Connecticut manufacturing is clean, high-tech and hiring.</h2>
                <p className="lede wide">
                    The old picture of a dark, dirty factory is out of date. Today's plants run on robotics, 3D printing,
                    AI and precision engineering, and many roles start with a paid apprenticeship instead of student debt.
                </p>
                <div className="stats">
                    {STATS.map((stat) => (
                        <div key={stat.value} className="stat"><b>{stat.value}</b><span>{stat.text}</span></div>
                    ))}
                </div>
                <p className="src">Source: CBIA, 2025 Connecticut Manufacturing Report (September 2025).</p>
                <div className="myths">
                    {MYTHS.map((item) => (
                        <div key={item.title}>
                            <span className="label">{item.myth}</span>
                            <h3>{item.title}</h3>
                            <p>{item.text}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
