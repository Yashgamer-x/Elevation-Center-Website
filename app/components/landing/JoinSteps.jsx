import { MEMBER_TYPES, MENTEE_OPTIONS, MENTOR_OPTIONS, TIERS } from "../../data/joinOptions";
import Field from "./Field";

// The four steps of the join form. JoinForm holds the answers and decides which step is shown.

export function TierStep({ tier, onSelect, error }) {
    return(
        <>
            <h3>Choose your membership</h3>
            <p className="sub">Memberships run for 12 months from the date you join.</p>
            <div className="tsel" role="radiogroup" aria-label="Membership tier">
                {TIERS.map((option) => {
                    const id = `tier-${option.name.replace(" ", "-").toLowerCase()}`;
                    return(
                        <div key={option.name}>
                            <input
                                type="radio"
                                name="tier"
                                id={id}
                                value={option.name}
                                checked={tier === option.name}
                                onChange={() => onSelect(option.name)}
                            />
                            <label htmlFor={id}>
                                <span className="n">{option.name}</span>
                                <span className="p">{option.price}</span>
                                <span className="d">{option.note}</span>
                            </label>
                        </div>
                    );
                })}
            </div>
            {error && <div className="msg show" role="alert">{error}</div>}
        </>
    );
}

export function DetailsStep({ formData, errors, onChange }) {
    const isStudent = formData.tier === "Student";
    const field = (name) => ({ name, value: formData[name], error: errors[name], onChange });

    return(
        <>
            <h3>Your details</h3>
            <p className="sub">
                {isStudent
                    ? "Students join free with a school email, which the program team verifies."
                    : "Tell us a little about yourself."}
            </p>
            <div className="row">
                <Field label="First name" autoComplete="given-name" {...field("firstName")}/>
                <Field label="Last name" autoComplete="family-name" {...field("lastName")}/>
            </div>
            <Field
                label={isStudent ? "School email" : "Email address"}
                type="email"
                placeholder={isStudent ? "name@school.edu" : ""}
                autoComplete="email"
                {...field("email")}
            />
            {!isStudent && <Field label="I am a" options={MEMBER_TYPES} {...field("memberType")}/>}
            <Field
                label={isStudent ? "School" : "Employer or organization"}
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

function Checkbox({ label, note, checked, onChange }) {
    return(
        <label className="chk">
            <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)}/>
            <span>{label}{note && <small>{note}</small>}</span>
        </label>
    );
}

export function OptionsStep({ formData, error, onToggleOption, onWantsMentorChange, onFieldChange }) {
    const isStudent = formData.tier === "Student";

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
            <h3>How do you want to take part?</h3>
            <p className="sub">Check anything you would like. You can change these later.</p>

            {!isStudent && (
                <>
                    <h4>Mentors and speakers</h4>
                    <div className="opts">{checkboxes(MENTOR_OPTIONS)}</div>
                    <div style={{ marginTop: 6 }}>
                        <Checkbox
                            label="I would also like a mentor"
                            checked={formData.wantsMentor}
                            onChange={onWantsMentorChange}
                        />
                    </div>
                </>
            )}

            {(isStudent || formData.wantsMentor) && (
                <>
                    <h4>Students and anyone who wants a mentor</h4>
                    <div className="opts">{checkboxes(MENTEE_OPTIONS)}</div>
                </>
            )}

            <h4>Permissions</h4>
            <div className="opts">
                <Checkbox
                    label="I agree to be contacted and introduced."
                    note="Required to complete your membership."
                    checked={formData.consent}
                    onChange={(checked) => onFieldChange("consent", checked)}
                />
                {!isStudent && (
                    <Checkbox
                        label="List me on the Ambassador page."
                        note="Optional. Your name will appear on the program website."
                        checked={formData.listing}
                        onChange={(checked) => onFieldChange("listing", checked)}
                    />
                )}
            </div>
            {error && <div className="msg show" role="alert" style={{ marginTop: 8 }}>{error}</div>}
        </>
    );
}

export function ConfirmStep({ formData }) {
    const isStudent = formData.tier === "Student";
    const price = TIERS.find((tier) => tier.name === formData.tier).price;

    const rows = [
        ["Membership", `${formData.tier} (${price}${isStudent ? "" : " for 12 months"})`],
        ["Name", `${formData.firstName.trim()} ${formData.lastName.trim()}`],
        [isStudent ? "School email" : "Email", formData.email.trim()],
        [isStudent ? "School" : "Organization", formData.organization.trim()],
        !isStudent && ["Member type", formData.memberType],
        ["Options", formData.options.join(", ") || "None selected"],
        ["Contact and introductions", "Agreed"],
        !isStudent && ["Ambassador page", formData.listing ? "Yes, list me" : "No, do not list me"],
    ].filter(Boolean);

    return(
        <>
            <h3>{isStudent ? "Review and confirm" : "Review and payment"}</h3>
            <p className="sub">Check your details before you finish.</p>
            <dl className="sum">
                {rows.map(([label, value]) => (
                    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
            </dl>
            {isStudent ? (
                <div className="note">
                    <b>Free membership.</b> No payment is needed. After you finish, the program team verifies your school
                    email and activates your membership.
                </div>
            ) : (
                <div className="note">
                    <b>Payment.</b> Online payment opens here once the University approves the payment path. Your
                    registration is saved now, and we will email you instructions to pay your dues and activate your
                    membership.
                </div>
            )}
        </>
    );
}
