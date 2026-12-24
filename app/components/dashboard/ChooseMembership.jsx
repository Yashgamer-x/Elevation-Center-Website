import { useRef, useState } from "react";
import { startMembership } from "../../auth/memberData";
import { priceFor, TIERS } from "../../data/joinOptions";
import PrimaryButton from "../PrimaryButton";

// Where a new member chooses their membership, and where a Free member upgrades. The account exists by now and its
// email address is confirmed, so the API can tell who gets Ambassador for free.
export default function ChooseMembership({ user, membership, onChosen }) {
    const isUpgrade = Boolean(membership);
    const tiers = TIERS.filter((tier) => !isUpgrade || tier.name !== "Free");

    const formRef = useRef(null);
    const [chosen, setChosen] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        if (!chosen) {
            setError("Choose a membership to continue.");
            formRef.current.querySelector("input").focus();
            return;
        }

        setError("");
        setSubmitting(true);
        try {
            await startMembership(chosen);
            await onChosen();
        } catch (apiError) {
            setError(apiError.message);
        } finally {
            setSubmitting(false);
        }
    }

    return(
        <section className="mb-8 rounded-lg border border-t-[3px] border-[#E3DDD3] border-t-[#B87333] bg-white px-5 py-5">
            <h2 className="mb-1.5 text-[18px] font-normal font-[Georgia] text-[#14213D]">
                {isUpgrade ? "Upgrade your membership" : "Choose your membership"}
            </h2>
            <p className="mb-5 max-w-xl text-sm text-[#5A6072]">
                If there are dues, we email you instructions to pay them. Ambassador is free with a confirmed University
                of New Haven email.
            </p>

            <form ref={formRef} onSubmit={handleSubmit} noValidate>
                <fieldset
                    className="grid min-w-0 gap-3 md:grid-cols-3"
                    aria-describedby={error ? "membership-error" : undefined}
                >
                    <legend className="sr-only">Membership</legend>
                    {tiers.map((tier) => (
                        <label
                            key={tier.name}
                            className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 text-sm
                                ${chosen === tier.name ? "border-[#14213D] bg-[#F7F3EC]" : "border-[#E3DDD3]"}`}
                        >
                            <input
                                type="radio"
                                name="tier"
                                value={tier.name}
                                checked={chosen === tier.name}
                                onChange={() => {
                                    setChosen(tier.name);
                                    setError("");
                                }}
                                disabled={submitting}
                                className="mt-1 accent-[#14213D]"
                            />
                            <span>
                                <strong className="block text-[#14213D]">{tier.name}</strong>
                                <span className="block text-lg text-[#8A5526]">{priceFor(tier.name, user)}</span>
                                <small className="block text-[12.5px] text-[#5A6072]">{tier.note}</small>
                            </span>
                        </label>
                    ))}
                </fieldset>

                {error && <p id="membership-error" role="alert" className="mt-4 text-sm text-[#b3261e]">{error}</p>}

                <PrimaryButton type="submit" disabled={submitting} className="mt-5">
                    {submitting ? "Saving..." : (isUpgrade ? "Upgrade" : "Start my membership")}
                </PrimaryButton>
            </form>
        </section>
    );
}
