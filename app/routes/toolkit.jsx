import { useEffect, useState } from "react";
import { Link } from "react-router";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import PrimaryButton from "../components/PrimaryButton";
import {
    CareerPathwaysSection,
    DigitalBadgeSection,
    PresentationsSection,
    SocialPostsSection,
    StayConnectedSection,
    TalkingPointsSection,
} from "../components/toolkit/ToolkitSections";
import useCurrentUser from "../auth/useCurrentUser";
import { fetchToolkit } from "../auth/toolkitApi";
import { toolkitAccess } from "../utils/toolkitAccess";

export const meta = () => [{ title: "Ambassador Toolkit | Connecticut Manufacturing Ambassadors" }];

// The Ambassador Toolkit, for accepted and paid members (and admins). The content comes from
// GET /api/v1/toolkit, so it only ever reaches accounts the server allows.
export default function Toolkit() {
    const { user, membership, error, reload } = useCurrentUser();
    // Decided here from the membership so a locked member sees why without a request;
    // the server checks again and has the last word.
    const access = user ? toolkitAccess(user, membership) : null;

    const [toolkit, setToolkit] = useState(null);
    const [lockedReason, setLockedReason] = useState("");
    const [loadError, setLoadError] = useState("");

    async function loadToolkit() {
        setLoadError("");
        try {
            setToolkit(await fetchToolkit());
        } catch (apiError) {
            if (apiError.status === 403) setLockedReason(apiError.message);
            else setLoadError(apiError.message);
        }
    }

    useEffect(() => {
        if (access?.allowed) loadToolkit();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [access?.allowed]);

    const reason = access && !access.allowed ? access.reason : lockedReason;

    return(
        <DashboardLayout user={user} error={error} onRetry={reload}>
            {reason && <ToolkitLocked reason={reason}/>}

            {!reason && access?.allowed && !toolkit && (
                loadError ? (
                    <div>
                        <p role="alert" className="mb-4 text-sm text-[#b3261e]">{loadError}</p>
                        <PrimaryButton onClick={loadToolkit}>Try again</PrimaryButton>
                    </div>
                ) : (
                    <p role="status" className="text-sm text-[#5A6072]">Loading the toolkit...</p>
                )
            )}

            {!reason && toolkit && <ToolkitPage toolkit={toolkit} asAdmin={access.asAdmin}/>}
        </DashboardLayout>
    );
}

function ToolkitPage({ toolkit, asAdmin }) {
    const { intro, sections } = toolkit;

    return(
        <>
            <p role="note" className="mb-8 rounded-md border border-dashed border-[#C47A45] bg-[#FBEBDD] px-4 py-3 text-sm text-[#8A3F12]">
                <strong>Preview for review.</strong> The slide downloads, the badge image, the partner list and the
                program email are not ready yet.
                {asAdmin && " You can see the toolkit because your account is an admin."}
            </p>

            <header className="mb-10">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#5A6072]">Members only</p>
                <h1 className="mb-2 text-3xl font-normal font-[Georgia] text-[#14213D] text-balance sm:text-4xl">
                    {intro.title}
                </h1>
                <p className="font-[Georgia] text-lg text-[#A8541F]">{intro.tagline}</p>
                <p className="mt-1 text-sm text-[#5A6072]">{intro.affiliation}</p>
                <p className="mt-5 max-w-2xl text-[#1C2333]">{intro.welcome}</p>
            </header>

            <div className="grid gap-10 lg:grid-cols-[210px_minmax(0,1fr)]">
                <nav aria-label="Toolkit sections" className="lg:sticky lg:top-6 lg:self-start">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#5A6072]">What is inside</p>
                    <ol className="flex flex-col gap-1 text-sm">
                        {sections.map((section) => (
                            <li key={section.id}>
                                <a
                                    href={`#${section.id}`}
                                    className="flex gap-2 rounded-md px-2 py-1.5 text-[#2B3F66] hover:bg-white hover:underline"
                                >
                                    <span className="w-4 shrink-0 text-[#A8541F]">{section.number ?? ""}</span>
                                    <span>{section.title}</span>
                                </a>
                            </li>
                        ))}
                    </ol>
                </nav>

                <div className="flex min-w-0 flex-col gap-12">
                    <TalkingPointsSection data={toolkit.talkingPoints}/>
                    <CareerPathwaysSection data={toolkit.careerPathways}/>
                    <PresentationsSection data={toolkit.presentations}/>
                    <SocialPostsSection data={toolkit.socialPosts}/>
                    <DigitalBadgeSection data={toolkit.digitalBadge}/>
                    <StayConnectedSection items={toolkit.stayConnected} reviewNote={intro.reviewNote}/>
                </div>
            </div>
        </>
    );
}

function ToolkitLocked({ reason }) {
    return(
        <div className="mx-auto max-w-xl rounded-lg border border-[#E3DDD3] border-t-[3px] border-t-[#14213D] bg-white px-6 py-8 text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#5A6072]">Members only</p>
            <h1 className="mb-2 text-2xl font-normal font-[Georgia] text-[#14213D]">Ambassador Toolkit</h1>
            <p className="mb-5 text-sm text-[#5A6072]">{reason}</p>
            <Link to="/dashboard" className="text-sm font-semibold text-[#2B3F66] hover:underline">
                Back to your dashboard
            </Link>
        </div>
    );
}
