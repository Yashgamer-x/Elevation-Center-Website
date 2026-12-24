import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import InfoCard, { InfoRow } from "../../components/dashboard/InfoCard";
import ConfirmSection from "../../components/admin/ConfirmSection";
import EventForm from "../../components/admin/EventForm";
import NotAnAdmin from "../../components/admin/NotAnAdmin";
import useCurrentUser from "../../auth/useCurrentUser";
import { cancelEvent, deleteEvent, fetchEvent, updateEvent } from "../../auth/adminApi";
import { closedReason, formatLabel, registeredCount } from "../../utils/eventForm";
import { formatEventTime } from "../../utils/eventTime";
import { isAdmin } from "../../utils/userDisplay";

export const meta = () => [{ title: "Edit event | Connecticut Manufacturing Ambassadors" }];

function EventDetails({ event }) {
    return(
        <InfoCard title="Details">
            <InfoRow label="Format" value={formatLabel(event.format)}/>
            <InfoRow label="Description" value={<span className="whitespace-pre-line">{event.description}</span>}/>
            <InfoRow label="Host" value={event.host}/>
            <InfoRow label="Location" value={event.location}/>
            <InfoRow label="Starts" value={formatEventTime(event.startsAt)}/>
            <InfoRow label="Capacity" value={event.capacity}/>
            <InfoRow label="Registration opens" value={formatEventTime(event.registrationOpensAt)}/>
            {event.plusRegistrationOpensAt && (
                <InfoRow label="Ambassador Plus" value={formatEventTime(event.plusRegistrationOpensAt)}/>
            )}
            {event.cancelledAt && <InfoRow label="Cancelled" value={formatEventTime(event.cancelledAt)}/>}
        </InfoCard>
    );
}

// One event, for an admin: a form to change it and a way to cancel it, or only its details once it is cancelled or
// has started. It can be deleted at any time.
export default function Event() {
    const { eventId } = useParams();
    const { user, error, reload } = useCurrentUser();
    const admin = isAdmin(user);
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [eventError, setEventError] = useState("");

    async function loadEvent() {
        setEvent(null);
        setEventError("");
        try {
            setEvent(await fetchEvent(eventId));
        } catch (apiError) {
            setEventError(apiError.message);
        }
    }

    useEffect(() => {
        if (admin) loadEvent();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [admin, eventId]);

    const backToList = (notice) => navigate("/admin/events", { state: { notice } });

    async function handleSave(changes) {
        const saved = await updateEvent(eventId, changes);
        backToList(`${saved.title} was updated.`);
    }

    async function handleCancel() {
        const cancelled = await cancelEvent(eventId);
        backToList(`${cancelled.title} was cancelled.`);
    }

    async function handleDelete() {
        await deleteEvent(eventId);
        backToList(`${event.title} was deleted.`);
    }

    const closed = event && closedReason(event);

    return(
        <DashboardLayout user={user} error={error} onRetry={reload}>
            {user && !admin && <NotAnAdmin/>}

            {user && admin && (
                <>
                    <Link to="/admin/events" className="mb-4 inline-block text-sm font-semibold text-[#2B3F66] hover:underline">
                        All events
                    </Link>
                    {eventError && (
                        <div className="flex items-center gap-4 text-sm">
                            <p role="alert" className="text-[#b3261e]">{eventError}</p>
                            <button type="button" onClick={loadEvent} className="cursor-pointer font-semibold text-[#2B3F66] hover:underline">
                                Try again
                            </button>
                        </div>
                    )}
                    {!event && !eventError && <p role="status" className="text-sm text-[#5A6072]">Loading event...</p>}

                    {event && (
                        <>
                            <h1 className="mb-1.5 text-3xl font-normal break-words font-[Georgia] text-[#14213D]">{event.title}</h1>
                            <p className="mb-6 text-[#5A6072]">
                                {registeredCount(event)} places taken.{" "}
                                <Link to={`/admin/events/${eventId}/registrations`} className="font-semibold text-[#2B3F66] underline">
                                    See who registered
                                </Link>
                            </p>
                            {closed ? (
                                <>
                                    <p className="mb-6 rounded-md border border-[#E3DDD3] border-l-[3px] border-l-[#B87333] bg-white px-4 py-3 text-sm">
                                        {closed}
                                    </p>
                                    <EventDetails event={event}/>
                                </>
                            ) : (
                                <>
                                    <EventForm key={event.id} event={event} onSave={handleSave} submitLabel="Save changes"/>
                                    <ConfirmSection
                                        title="Cancel this event"
                                        label="Cancel event"
                                        confirmLabel="Yes, cancel it for good"
                                        busyLabel="Cancelling..."
                                        onConfirm={handleCancel}
                                    >
                                        For an event that is called off. It stays in the list, marked as cancelled. This
                                        cannot be undone. The website does not email anyone about it, so your team has
                                        to tell people.
                                    </ConfirmSection>
                                </>
                            )}
                            <ConfirmSection
                                title="Delete this event"
                                label="Delete event"
                                confirmLabel="Yes, delete it for good"
                                busyLabel="Deleting..."
                                onConfirm={handleDelete}
                            >
                                For an event that was created by mistake. It disappears completely, and this cannot be undone.
                                An event that members have registered for cannot be deleted, only cancelled.
                            </ConfirmSection>
                        </>
                    )}
                </>
            )}
        </DashboardLayout>
    );
}
