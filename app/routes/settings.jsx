import { useState } from "react";
import { Link } from "react-router";
import Icon from "../components/Icon";
import AdminAccountCard from "../components/dashboard/AdminAccountCard";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import InfoCard, { InfoRow } from "../components/dashboard/InfoCard";
import MembershipCard from "../components/dashboard/MembershipCard";
import ProfileCard from "../components/dashboard/ProfileCard";
import ChangePasswordSection from "../components/settings/ChangePasswordSection";
import DeleteAccountSection from "../components/settings/DeleteAccountSection";
import DevicesSection from "../components/settings/DevicesSection";
import PreferencesSection from "../components/settings/PreferencesSection";
import useCurrentUser from "../auth/useCurrentUser";
import { accountStatus, formatDate, isAdmin, roleNames } from "../utils/userDisplay";

export const meta = () => [{ title: "Settings | Connecticut Manufacturing Ambassadors" }];

export default function Settings() {
    const { user, membership, profile, error, reload } = useCurrentUser();
    const [passwordChanges, setPasswordChanges] = useState(0);

    return(
        <DashboardLayout user={user} error={error} onRetry={reload}>
            {user && (
                <>
                    <Link to="/dashboard" className="mb-4 inline-flex items-center gap-1 text-sm text-[#2B3F66] hover:underline">
                        <Icon name="arrow_back" size={16}/>
                        Back to dashboard
                    </Link>
                    <h1 className="mb-1.5 text-3xl font-normal font-[Georgia] text-[#14213D]">
                        Settings
                    </h1>
                    <p className="mb-8 text-[#5A6072]">
                        Your account information and options.
                    </p>

                    <div className="flex max-w-2xl flex-col gap-5">
                        <InfoCard title="Your information">
                            <InfoRow label="First name" value={user.firstName}/>
                            <InfoRow label="Last name" value={user.lastName}/>
                            <InfoRow label="Email" value={user.email}/>
                            <InfoRow label="Role" value={roleNames(user.roles)}/>
                            <InfoRow label="Status" value={accountStatus(user)}/>
                            <InfoRow label="Member since" value={formatDate(user.createdAt)}/>
                            <InfoRow label="Last updated" value={formatDate(user.updatedAt)}/>
                        </InfoCard>

                        {isAdmin(user) ? (
                            // Admins have no membership, details or preferences to manage
                            <AdminAccountCard/>
                        ) : (
                            <>
                                <MembershipCard membership={membership}/>

                                <ProfileCard profile={profile} hidePreferences/>

                                {profile ? (
                                    <PreferencesSection profile={profile} membership={membership} onSaved={reload}/>
                                ) : (
                                    <InfoCard
                                        title="Your preferences"
                                        emptyText="Finish your membership on the dashboard first, then you can set your preferences here."
                                    />
                                )}
                            </>
                        )}

                        <ChangePasswordSection onChanged={() => setPasswordChanges((count) => count + 1)}/>

                        {/* A new password signs the other devices out, so the key makes the list load again. */}
                        <DevicesSection key={passwordChanges}/>

                        <DeleteAccountSection email={user.email}/>
                    </div>
                </>
            )}
        </DashboardLayout>
    );
}
