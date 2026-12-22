import { Link } from "react-router";
import { ADMIN_PAGES } from "../../utils/userDisplay";

// Takes the place of the membership and member-details sections for admin accounts. An admin runs the
// program for the members, so it never needs a tier, an organization or the join form's options.
export default function AdminAccountCard() {
    return(
        <section className="rounded-lg border border-t-[3px] border-[#E3DDD3] border-t-[#14213D] bg-white px-5 py-4.5">
            <h2 className="mb-1.5 text-[15px] font-semibold text-[#14213D]">Admin account</h2>
            <p className="mb-4 max-w-xl text-sm text-[#5A6072]">
                This account manages Elevation Center members and events, so it does not need a membership or member details.
            </p>
            <div className="flex flex-wrap gap-3">
                {ADMIN_PAGES.map(({ to, label }) => (
                    <Link
                        key={to}
                        to={to}
                        className="inline-block rounded-lg bg-[#A8541F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8C4517]"
                    >
                        Go to {label}
                    </Link>
                ))}
            </div>
        </section>
    );
}
