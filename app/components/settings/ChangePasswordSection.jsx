import { useState } from "react";
import { useNavigate } from "react-router";
import FormInput from "../FormInput";
import PrimaryButton from "../PrimaryButton";
import { changePassword } from "../../auth/session";
import validatePasswordChange from "../../utils/validatePasswordChange";

const emptyForm = { currentPassword: "", newPassword: "", confirmPassword: "" };

export default function ChangePasswordSection() {
    const navigate = useNavigate();
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState("");
    const [changed, setChanged] = useState(false);
    const [saving, setSaving] = useState(false);

    function onInputChange(event) {
        setChanged(false);
        setError("");
        setForm({ ...form, [event.target.name]: event.target.value });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setChanged(false);

        const message = validatePasswordChange(form);
        if (message) {
            setError(message);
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
            setError(apiError.status === 403 ? "Your current password is not right." : apiError.message);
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

            <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4" noValidate>
                <FormInput
                    label="Current password"
                    name="currentPassword"
                    type="password"
                    value={form.currentPassword}
                    onChange={onInputChange}
                    autoComplete="current-password"
                />
                <div className="flex flex-col gap-1.5">
                    <FormInput
                        label="New password"
                        name="newPassword"
                        type="password"
                        value={form.newPassword}
                        onChange={onInputChange}
                        autoComplete="new-password"
                    />
                    <p className="text-[12.5px] text-[#5A6072]">
                        8 to 72 characters, with an uppercase letter, a lowercase letter, a number, and one of _ @ $ ! % * ? & -
                    </p>
                </div>
                <FormInput
                    label="Confirm new password"
                    name="confirmPassword"
                    type="password"
                    value={form.confirmPassword}
                    onChange={onInputChange}
                    autoComplete="new-password"
                />

                {error && (
                    <p role="alert" className="text-sm text-[#b3261e]">{error}</p>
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
