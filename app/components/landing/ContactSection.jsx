import { useRef, useState } from "react";
import { sendContactMessage } from "../../api/contactApi";
import { validateContact } from "../../utils/validateContact";
import Field from "./Field";

const emptyForm = { contactName: "", contactEmail: "", contactMessage: "" };

// The field names start with "contact" because the join and sign-in forms on this page have an "email" field too.
function ContactForm() {
    const formRef = useRef(null);
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);

    const field = (name) => ({
        name,
        value: form[name],
        error: errors[name],
        onChange: (event) => {
            setForm({ ...form, [name]: event.target.value });
            setErrors({ ...errors, [name]: "" });
        },
    });

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        const found = validateContact(form);
        setErrors(found);
        const [firstBad] = Object.keys(found);
        if (firstBad) {
            formRef.current.elements[firstBad].focus();
            return;
        }

        setSending(true);
        try {
            await sendContactMessage({
                name: form.contactName.trim(),
                email: form.contactEmail.trim(),
                message: form.contactMessage.trim(),
            });
            setForm(emptyForm);
            setSent(true);
        } catch (apiError) {
            // What was typed stays, so it can be sent again.
            setError(apiError.message);
        } finally {
            setSending(false);
        }
    }

    if (sent) {
        return(
            <div role="status">
                <h3>Message sent</h3>
                <p className="sub">Thank you. The program team will answer by email.</p>
                <button type="button" className="btn ol" onClick={() => setSent(false)}>Send another message</button>
            </div>
        );
    }

    return(
        <form ref={formRef} onSubmit={handleSubmit} noValidate>
            <div className="row">
                <Field label="Your name" autoComplete="name" {...field("contactName")}/>
                <Field label="Your email" type="email" autoComplete="email" {...field("contactEmail")}/>
            </div>
            <Field label="Message" multiline rows={6} {...field("contactMessage")}/>
            {error && <p className="alert" role="alert">{error}</p>}
            <div className="nav">
                <button type="submit" className="btn cu" disabled={sending}>
                    {sending ? "Sending..." : "Send message"}
                </button>
            </div>
        </form>
    );
}

export default function ContactSection() {
    return(
        <section id="contact" className="join">
            <div className="col">
                <aside>
                    <span className="label">Contact</span>
                    <h2>Questions? Write to us.</h2>
                    <p>Ask about membership, events, mentoring or working with the program.</p>
                </aside>
                <div className="card"><ContactForm/></div>
            </div>
        </section>
    );
}
