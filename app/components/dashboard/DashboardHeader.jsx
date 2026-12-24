import { Link, NavLink } from "react-router";
import ProfileMenu from "./ProfileMenu";
import { ADMIN_PAGES, isAdmin } from "../../utils/userDisplay";

export default function DashboardHeader({ user, onSignOut, signingOut = false }) {
    return(
        <header className="on-navy relative flex items-center justify-between gap-4 bg-[#14213D] px-6 py-4 text-white">
            <Link to="/dashboard" className="flex flex-col gap-1 no-underline">
                <span className="font-serif text-[15px] font-semibold leading-tight text-white">
                    The Elevation Center
                </span>
                <span className="text-xs uppercase tracking-[0.12em] text-white/65">
                    University of New Haven
                </span>
            </Link>

            <div className="flex items-center gap-4">
                {/* Phones have no room for these links; there they are in the profile menu. */}
                <nav aria-label="Main" className={`items-center gap-4 ${user ? "hidden sm:flex" : "flex"}`}>
                    {/* The public pages. Their header has a Dashboard button that leads back here. */}
                    <Link to="/" className="text-sm whitespace-nowrap font-semibold text-white hover:underline">
                        Main website
                    </Link>
                    {isAdmin(user) && ADMIN_PAGES.map(({ to, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className="text-sm font-semibold text-white underline-offset-4 hover:underline aria-[current=page]:underline"
                        >
                            {label}
                        </NavLink>
                    ))}
                </nav>
                {user ? (
                    <ProfileMenu user={user} onSignOut={onSignOut} signingOut={signingOut}/>
                ) : (
                    <button
                        onClick={onSignOut}
                        disabled={signingOut}
                        className="rounded-md border border-white/40 px-4 py-2 text-sm font-semibold cursor-pointer hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {signingOut ? "Signing out..." : "Sign out"}
                    </button>
                )}
            </div>
        </header>
    );
}
