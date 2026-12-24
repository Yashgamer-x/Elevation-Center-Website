import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import FormInput from "../FormInput";
import PrimaryButton from "../PrimaryButton";
import { changePassword } from "../../auth/session";
import { passwordError } from "../../utils/validateJoinStep";
import validatePasswordChange from "../../utils/validatePasswordChange";

// Which field a message from validatePasswordChange is about.
function fieldToFix({ currentPassword, newPassword, confirmPassword }) {
    if (!currentPassword) return "currentPassword";
    return newPassword !== confirmPassword && !passwordError(newPassword) ? "confirmPassword" : "newPassword";
}

const emptyForm = { currentPassword: "", newPassword: "", confirmPassword: "" };

export default function ChangePasswordSection() {
    const navigate = useNavigate();
    const [form, setForm] = useState(emptyForm);
    const formRef = useRef(null);
    const [error, setError] = useState("");
    const [badField, setBadField] = useState(""); // the field the error is about
    const [changed, setChanged] = useState(false);
    const [saving, setSaving] = useState(false);

    function onInputChange(event) {
        setChanged(false);
        setError("");
        setBadField("");
        setForm({ ...form, [event.target.name]: event.target.value });
    }

    function showError(message, field) {
        setError(message);
        setBadField(field);
        formRef.current.elements[field].focus();
    }

    const fieldProps = (name, hintId) => ({
        name,
        type: "password",
        value: form[name],
        onChange: onInputChange,
        required: true,
        "aria-invalid": badField === name ? true : undefined,
        "aria-describedby": [hintId, badField === name && "change-password-error"].filter(Boolean).join(" ") || undefined,
    });

    async function handleSubmit(event) {
        event.preventDefault();
        setChanged(false);

        const message = validatePasswordChange(form);
        if (message) {
            showError(message, fieldToFix(form));
            return;
        }

        setError("");
        setSaving(true);
        try {
            await changePassword(form.currentPassword, form.newPassword);
            setForm(emptyForm);
            setChanged(true);
        } catch (apiError) {
            // 401: the session ended on its own (refreshing it already failed).
            if (apiError.status === 401) {
                navigate("/#signin", { replace: true });
                return;
            }
            // 403: wrong current password. The session is still fine, so the form stays.
            if (apiError.status === 403) showError("Your current password is not right.", "currentPassword");
            else setError(apiError.message);
        } finally {
            setSaving(false);
        }
    }

    return(
        <section className="rounded-lg border border-t-[3px] border-[#E3DDD3] border-t-[#B87333] bg-white px-5 py-4.5">
            <h2 className="mb-1.5 text-[15px] font-semibold text-[#14213D]">Change password</h2>
            <p className="mb-4 max-w-xl text-sm text-[#5A6072]">
                You stay signed in here. Other devices will have to sign in again once their session runs out,
                within 24 hours.
            </p>

            <form ref={formRef} onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4" noValidate>
                <FormInput
                    label="Current password"
                    {...fieldProps("currentPassword")}
                    autoComplete="current-password"
                />
                <div className="flex flex-col gap-1.5">
                    <FormInput
                        label="New password"
                        {...fieldProps("newPassword", "new-password-rules")}
                        autoComplete="new-password"
                    />
                    <p id="new-password-rules" className="text-[12.5px] text-[#5A6072]">
                        8 to 72 characters, with an uppercase letter, a lowercase letter, a number, and one of _ @ $ ! % * ? & -
                    </p>
                </div>
                <FormInput
                    label="Confirm new password"
                    {...fieldProps("confirmPassword")}
                    autoComplete="new-password"
                />

                {error && (
                    <p id="change-password-error" role="alert" className="text-sm text-[#b3261e]">{error}</p>
                )}
                {changed && (
                    <p role="status" className="text-sm text-[#17703f]">Your password was changed.</p>
                )}

                <PrimaryButton type="submit" disabled={saving} className="self-start">
                    {saving ? "Changing..." : "Change password"}
                </PrimaryButton>
            </form>
        </section>
    );
}
