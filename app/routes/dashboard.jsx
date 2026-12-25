import AdminAccountCard from "../components/dashboard/AdminAccountCard";
import ChooseMembership from "../components/dashboard/ChooseMembership";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import FinishProfile from "../components/dashboard/FinishProfile";
import InfoCard, { InfoRow } from "../components/dashboard/InfoCard";
import MembershipCard from "../components/dashboard/MembershipCard";
import ProfileCard from "../components/dashboard/ProfileCard";
import ToolkitCard from "../components/dashboard/ToolkitCard";
import useCurrentUser from "../auth/useCurrentUser";
import { accountStatus, formatDate, isAdmin, roleNames } from "../utils/userDisplay";

export const meta = () => [{ title: "Dashboard | Connecticut Manufacturing Ambassadors" }];

export default function Dashboard() {
    const { user, membership, profile, session, error, reload } = useCurrentUser();
    // Admins run the program and never need a membership or member details, so they are not asked for them.
    const admin = isAdmin(user);

    return(
        <DashboardLayout user={user} error={error} onRetry={reload}>
            {user && (
                <>
                    <h1 className="mb-1.5 text-3xl font-normal font-[Georgia] text-[#14213D]">
                        Welcome, {user.firstName}
                    </h1>
                    <p className="mb-8 text-[#5A6072]">
                        You are signed in to your Elevation Center account.
                    </p>

                    {!admin && !profile && <FinishProfile onSaved={reload}/>}
                    {!admin && (!membership || membership.tier === "FREE") && (
                        <ChooseMembership user={user} membership={membership} onChosen={reload}/>
                    )}
                    {!admin && membership?.status === "PENDING_PAYMENT" && (
                        <p className="mb-8 rounded-lg border border-[#E3DDD3] bg-white px-5 py-4 text-sm text-[#5A6072]">
                            We will email you instructions to pay your dues. Your membership starts once they are confirmed.
                        </p>
                    )}

                    <div className="grid gap-5 md:grid-cols-2">
                        <InfoCard title="Your account">
                            <InfoRow label="Name" value={`${user.firstName} ${user.lastName}`}/>
                            <InfoRow label="Email" value={user.email}/>
                            <InfoRow label="Role" value={roleNames(user.roles)}/>
                            <InfoRow label="Status" value={accountStatus(user)}/>
                            <InfoRow label="Member since" value={formatDate(user.createdAt)}/>
                        </InfoCard>

                        {admin ? (
                            <AdminAccountCard/>
                        ) : (
                            <>
                                <MembershipCard membership={membership}/>
                                <ProfileCard profile={profile}/>
                            </>
                        )}

                        <ToolkitCard user={user} membership={membership}/>

                        <InfoCard title="Your session">
                            <InfoRow label="Last renewed" value={formatDate(session?.renewedAt)}/>
                            <InfoRow label="Next renewal by" value={formatDate(session?.expiresAt)}/>
                            <InfoRow label="Renewal" value="Automatic, while you stay signed in"/>
                        </InfoCard>
                    </div>
                </>
            )}
        </DashboardLayout>
    );
}
