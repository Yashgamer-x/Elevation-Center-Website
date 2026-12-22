import { useState } from "react";
import CheckboxOption from "../CheckboxOption";
import OptionList from "../OptionList";
import PrimaryButton from "../PrimaryButton";
import { LISTING_HINT, MENTEE_OPTIONS, MENTOR_OPTIONS } from "../../data/joinOptions";
import { updatePreferences } from "../../auth/memberData";
import { optionLabels } from "../../utils/memberDisplay";

const sameItems = (a, b) => a.length === b.length && a.every((item) => b.includes(item));

// Lets a member change the options they checked when they joined, and whether they are listed on the
// Ambassador page. It saves with PATCH, so nothing else in the profile is touched.
export default function PreferencesSection({ profile, membership, onSaved }) {
    const savedOptions = optionLabels(profile.options);
    const [options, setOptions] = useState(savedOptions);
    const [wantsMentor, setWantsMentor] = useState(() =>
        savedOptions.some((option) => MENTEE_OPTIONS.includes(option) && !MENTOR_OPTIONS.includes(option))
    );
    const [listing, setListing] = useState(profile.listingConsent);
    const [showDetails, setShowDetails] = useState(false);
    const [error, setError] = useState("");
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);

    // Members who agreed before the form named every detail only agreed to their name. They get a checkbox of their own
    // for the rest, so saving something else here never shows more about them.
    const nameOnly = profile.listingConsent && !profile.listingDetailsConsent;
    const listingDetails = listing && (nameOnly ? showDetails : true);

    const changed = !sameItems(options, savedOptions)
        || listing !== profile.listingConsent
        || listingDetails !== Boolean(profile.listingDetailsConsent);

    function edited(change) {
        setSaved(false);
        setError("");
        change();
    }

    function toggleOption(option) {
        edited(() => setOptions((current) =>
            current.includes(option) ? current.filter((item) => item !== option) : [...current, option]
        ));
    }

    function changeWantsMentor(checked) {
        edited(() => {
            setWantsMentor(checked);
            // Hiding the mentee list also clears what was picked in it (the options shared with the mentor list stay).
            if (!checked) setOptions((current) => current.filter((option) => MENTOR_OPTIONS.includes(option)));
        });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSaved(false);
        setSaving(true);

        try {
            await updatePreferences({ options, listingConsent: listing, listingDetailsConsent: listingDetails });
            await onSaved();
            setSaved(true);
        } catch (apiError) {
            setError(apiError.message);
        } finally {
            setSaving(false);
        }
    }

    const renderCheckboxes = (list) => list.map((option) => (
        <CheckboxOption
            key={option}
            label={option}
            checked={options.includes(option)}
            onChange={() => toggleOption(option)}
        />
    ));

    return(
        <section className="rounded-lg border border-t-[3px] border-[#E3DDD3] border-t-[#B87333] bg-white px-5 py-4.5">
            <h2 className="mb-1.5 text-[15px] font-semibold text-[#14213D]">Your preferences</h2>
            <p className="mb-1 max-w-xl text-sm text-[#5A6072]">
                Change what you would like from the Elevation Center. This does not change your membership.
                {membership?.tier === "FREE" && " Mentoring, introductions and the Ambassador page come with an Ambassador membership."}
            </p>

            <form onSubmit={handleSubmit} className="max-w-xl">
                <OptionList title="Mentors and speakers">
                    {renderCheckboxes(MENTOR_OPTIONS)}
                </OptionList>
                <div className="mt-2">
                    <CheckboxOption
                        label="I would also like a mentor"
                        checked={wantsMentor}
                        onChange={changeWantsMentor}
                    />
                </div>

                {wantsMentor && (
                    <OptionList title="Students and anyone who wants a mentor">
                        {renderCheckboxes(MENTEE_OPTIONS)}
                    </OptionList>
                )}

                <OptionList title="Ambassador page">
                    <CheckboxOption
                        label="List me on the Ambassador page."
                        hint={nameOnly ? "Right now the page shows only your name." : LISTING_HINT}
                        checked={listing}
                        onChange={(checked) => edited(() => setListing(checked))}
                    />
                    {nameOnly && listing && (
                        <CheckboxOption
                            label="Also show my occupation and my employer, school or organization."
                            hint="Optional. Anyone can see them on the program website."
                            checked={showDetails}
                            onChange={(checked) => edited(() => setShowDetails(checked))}
                        />
                    )}
                </OptionList>

                {error && (
                    <p role="alert" className="mt-4 text-sm text-[#b3261e]">{error}</p>
                )}
                {saved && (
                    <p role="status" className="mt-4 text-sm text-[#17703f]">Your preferences were saved.</p>
                )}

                <PrimaryButton type="submit" disabled={saving || !changed} className="mt-5">
                    {saving ? "Saving..." : "Save preferences"}
                </PrimaryButton>
            </form>
        </section>
    );
}
