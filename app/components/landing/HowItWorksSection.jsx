const STEPS = [
    { title: "Join online", text: "Pick a tier and tell us how you want to take part." },
    {
        title: "Get your welcome",
        text: "An email with your digital badge and upcoming events. The toolkit opens in your account once your membership is active.",
    },
    {
        title: "We follow up",
        text: "The team reaches out only about the options you checked, such as a mentor match.",
    },
    { title: "Take part", text: "Come to events, use the toolkit, mentor or speak, and share the story." },
    { title: "Renew yearly", text: "A reminder arrives 30 days before your 12 months are up." },
];

export default function HowItWorksSection() {
    return(
        <section id="how">
            <div className="col">
                <span className="label">How it works</span>
                <h2>From sign-up to your first plant visit.</h2>
                <ol className="steps">
                    {STEPS.map((step) => (
                        <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
