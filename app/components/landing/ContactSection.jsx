// The program team's address. Emails sent from the website come from this address too.
export const CONTACT_EMAIL = "ambassador@newhaven.edu";

export default function ContactSection() {
    return(
        <section id="contact" className="join">
            <div className="col">
                <aside>
                    <span className="label">Contact</span>
                    <h2>Questions? Write to us.</h2>
                    <p>Ask about membership, events, mentoring or working with the program.</p>
                </aside>
                <div className="card">
                    <h3>Email the program team</h3>
                    <p className="sub">We answer by email.</p>
                    <a className="btn cu mail" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </div>
            </div>
        </section>
    );
}
