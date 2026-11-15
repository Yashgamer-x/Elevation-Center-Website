import { Link } from "react-router";

// Takes the place of the membership and member-details sections for admin accounts. An admin runs the
// program for the members, so it never needs a tier, an organization or the join form's options.
export default function AdminAccountCard() {
    return(
        <section className="rounded-lg border border-t-[3px] border-[#D9DFE9] border-t-[#0B2545] bg-white px-5 py-4.5">
            <h2 className="mb-1.5 text-[15px] font-semibold text-[#0B2545]">Admin account</h2>
            <p className="mb-4 max-w-xl text-sm text-[#5D6B82]">
                This account manages Elevation Center members, so it does not need a membership or member details.
            </p>
            <Link
                to="/admin/members"
                className="inline-block rounded-lg bg-[#0B2545] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#133868]"
            >
                Go to Members
            </Link>
        </section>
    );
}
