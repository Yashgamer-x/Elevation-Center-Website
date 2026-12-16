import { useState } from "react";

// One labelled input of the account forms, with its hint and error. Give options to get a dropdown, or multiline for a
// text area.
// Password fields get a Show button.
export default function Field({ label, name, type = "text", value, onChange, error, hint, options, multiline, ...inputProps }) {
    const [shown, setShown] = useState(false);
    const isPassword = type === "password";
    const errorId = `${name}-error`;
    const hintId = `${name}-hint`;

    const shared = {
        ...inputProps,
        id: name,
        name,
        value,
        onChange,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined,
    };

    let control = <input {...shared} type={isPassword && shown ? "text" : type}/>;
    if (options) {
        control = (
            <select {...shared}>
                <option value="">Select one</option>
                {options.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
        );
    } else if (multiline) {
        control = <textarea {...shared}/>;
    } else if (isPassword) {
        control = (
            <div className="pw">
                {control}
                <button
                    type="button"
                    onClick={() => setShown(!shown)}
                    aria-label={shown ? "Hide password" : "Show password"}
                >
                    {shown ? "Hide" : "Show"}
                </button>
            </div>
        );
    }

    return(
        <div className={`f ${error ? "bad" : ""}`}>
            <label className="l" htmlFor={name}>{label}</label>
            {control}
            {hint && <div className="hint" id={hintId}>{hint}</div>}
            {error && <div className="msg" id={errorId}>{error}</div>}
        </div>
    );
}
