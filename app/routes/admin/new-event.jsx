import { useNavigate } from "react-router";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import EventForm from "../../components/admin/EventForm";
import NotAnAdmin from "../../components/admin/NotAnAdmin";
import useCurrentUser from "../../auth/useCurrentUser";
import { createEvent } from "../../auth/adminApi";
import { isAdmin } from "../../utils/userDisplay";

export const meta = () => [{ title: "New event | Connecticut Manufacturing Ambassadors" }];

export default function NewEvent() {
    const { user, error, reload } = useCurrentUser();
    const navigate = useNavigate();

    async function handleSave(event) {
        const created = await createEvent(event);
        navigate("/admin/events", { state: { notice: `${created.title} was created.` } });
    }

    return(
        <DashboardLayout user={user} error={error} onRetry={reload}>
            {user && !isAdmin(user) && <NotAnAdmin/>}

            {isAdmin(user) && (
                <>
                    <h1 className="mb-6 text-3xl font-normal font-[Georgia] text-[#14213D]">New event</h1>
                    <EventForm onSave={handleSave} submitLabel="Create event"/>
                </>
            )}
        </DashboardLayout>
    );
}
