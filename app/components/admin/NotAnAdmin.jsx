import { Link } from "react-router";

// Shown to a signed-in member who opens an admin page. The API refuses them with a 403 as well.
export default function NotAnAdmin() {
    return(
        <div className="rounded-lg border border-[#E3DDD3] bg-white px-5 py-6">
            <h1 className="mb-1.5 text-2xl font-normal font-[Georgia] text-[#14213D]">Admins only</h1>
            <p className="mb-4 text-sm text-[#5A6072]">
                This page is for Elevation Center admins. Your account does not have admin access.
            </p>
            <Link to="/dashboard" className="text-sm font-semibold text-[#2B3F66] hover:underline">
                Back to your dashboard
            </Link>
        </div>
    );
}
