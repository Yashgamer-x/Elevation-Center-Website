import { LISTING_HINT, MEMBER_TYPES, MENTEE_OPTIONS, MENTOR_OPTIONS } from "../../data/joinOptions";
import Field from "./Field";

// The three steps of the join form. JoinForm holds the answers and decides which step is shown.

export function DetailsStep({ formData, errors, onChange }) {
    const field = (name) => ({ name, value: formData[name], error: errors[name], onChange, required: true });

    return(
        <>
            <h3 tabIndex={-1}>Your details</h3>
            <p className="sub">Tell us a little about yourself. All fields are required.</p>
            <div className="row">
                <Field label="First name" autoComplete="given-name" {...field("firstName")}/>
                <Field label="Last name" autoComplete="family-name" {...field("lastName")}/>
            </div>
            <Field
                label="Email address"
                type="email"
                autoComplete="email"
                {...field("email")}
            />
            <Field label="I am a" options={MEMBER_TYPES} {...field("memberType")}/>
            <Field
                label="Employer, school or organization"
                autoComplete="organization"
                {...field("organization")}
            />
            <Field
                label="Password"
                type="password"
                hint="At least 8 characters, with an uppercase letter, a lowercase letter, a number, and one of _ @ $ ! % * ? & -"
                autoComplete="new-password"
                {...field("password")}
            />
        </>
    );
}

function Checkbox({ label, note, checked, onChange, ...inputProps }) {
    return(
        <label className="chk">
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                {...inputProps}
            />
            <span>{label}{note && <small>{note}</small>}</span>
        </label>
    );
}

export function OptionsStep({ formData, error, onToggleOption, onWantsMentorChange, onFieldChange }) {
    const checkboxes = (options) => options.map((option) => (
        <Checkbox
            key={option}
            label={option}
            checked={formData.options.includes(option)}
            onChange={() => onToggleOption(option)}
        />
    ));

    return(
        <>
            <h3 tabIndex={-1}>How do you want to take part?</h3>
            <p className="sub">
                Check anything you would like. You can change these later. Mentoring, introductions and the Ambassador
                page come with an Ambassador membership.
            </p>

            <fieldset>
                <legend><h4>Mentors and speakers</h4></legend>
                <div className="opts">{checkboxes(MENTOR_OPTIONS)}</div>
            </fieldset>
            <div style={{ marginTop: 6 }}>
                <Checkbox
                    label="I would also like a mentor"
                    checked={formData.wantsMentor}
                    onChange={onWantsMentorChange}
                />
            </div>

            {formData.wantsMentor && (
                <fieldset>
                    <legend><h4>Students and anyone who wants a mentor</h4></legend>
                    <div className="opts">{checkboxes(MENTEE_OPTIONS)}</div>
                </fieldset>
            )}

            <fieldset>
                <legend><h4>Permissions</h4></legend>
                <div className="opts">
                    <Checkbox
                        name="consent"
                        required
                        aria-invalid={error ? true : undefined}
                        aria-describedby={error ? "consent-error" : undefined}
                        label="I agree to be contacted and introduced."
                        note="Required to create your account."
                        checked={formData.consent}
                        onChange={(checked) => onFieldChange("consent", checked)}
                    />
                    <Checkbox
                        label="List me on the Ambassador page."
                        note={LISTING_HINT}
                        checked={formData.listing}
                        onChange={(checked) => onFieldChange("listing", checked)}
                    />
                </div>
            </fieldset>
            {error && <div id="consent-error" className="msg show" role="alert" style={{ marginTop: 8 }}>{error}</div>}
        </>
    );
}

export function ConfirmStep({ formData }) {
    const rows = [
        ["Name", `${formData.firstName.trim()} ${formData.lastName.trim()}`],
        ["Email", formData.email.trim()],
        ["Organization", formData.organization.trim()],
        ["Member type", formData.memberType],
        ["Options", formData.options.join(", ") || "None selected"],
        ["Contact and introductions", "Agreed"],
        ["Ambassador page", formData.listing ? "Yes, show my name, occupation and organization" : "No, do not list me"],
    ];

    return(
        <>
            <h3 tabIndex={-1}>Review and confirm</h3>
            <p className="sub">Check your details before you finish.</p>
            <dl className="sum">
                {rows.map(([label, value]) => (
                    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
            </dl>
            <div className="note">
                <b>Nothing to pay now.</b> Confirm your email address, sign in, and choose your membership on your
                dashboard.
            </div>
        </>
    );
}
