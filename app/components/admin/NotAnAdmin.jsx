import { Link } from "react-router";

// Shown to a signed-in member who opens an admin page. The API refuses them with a 403 as well.
export default function NotAnAdmin() {
    return(
        <div className="rounded-lg border border-[#D9DFE9] bg-white px-5 py-6">
            <h1 className="mb-1.5 text-2xl font-normal font-[Georgia] text-[#0B2545]">Admins only</h1>
            <p className="mb-4 text-sm text-[#5D6B82]">
                This page is for Elevation Center admins. Your account does not have admin access.
            </p>
            <Link to="/dashboard" className="text-sm font-semibold text-[#13386B] hover:underline">
                Back to your dashboard
            </Link>
        </div>
    );
}
