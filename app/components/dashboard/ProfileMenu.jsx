import { Link, NavLink } from "react-router";
import Icon from "../Icon";
import { ADMIN_PAGES, isAdmin } from "../../utils/userDisplay";
import useMenu from "../../utils/useMenu";

function initials(user) {
    const letters = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`;
    return (letters || user.email[0]).toUpperCase();
}

const itemClass = "block px-4 py-3.5 text-base hover:bg-[#F7F3EC] aria-[current=page]:font-semibold aria-[current=page]:underline sm:py-2.5 sm:text-sm";

// The account menu. On a phone it is the only menu, with a hamburger icon, so there it also has the links of the header.
export default function ProfileMenu({ user, onSignOut, signingOut = false }) {
    const { open, toggle, close, menuRef, buttonRef } = useMenu();
    const name = [user.firstName, user.lastName].filter(Boolean).join(" ");

    return(
        <div ref={menuRef} className="relative">
            <button
                ref={buttonRef}
                type="button"
                onClick={toggle}
                aria-expanded={open}
                className="flex cursor-pointer items-center gap-2.5 rounded-md border border-white/40 py-1.5 pl-1.5 pr-3 text-sm font-semibold hover:bg-white/10"
            >
                <span
                    aria-hidden="true"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EBA672] text-xs font-bold text-[#14213D]"
                >
                    {initials(user)}
                </span>
                {/* Phones have no room for the name, so there only screen readers get it. */}
                <span className="sr-only sm:not-sr-only">{user.firstName || user.email}</span>
                <span className="sr-only">, profile menu</span>
                <Icon name={open ? "expand_less" : "expand_more"} size={18} className="max-sm:hidden"/>
                <Icon name={open ? "close" : "menu"} size={24} className="sm:hidden"/>
            </button>

            {open && (
                <div className="on-light absolute right-0 top-full z-10 mt-2 max-h-[calc(100dvh-6rem)] w-72 max-w-[calc(100vw-3rem)] overflow-x-hidden overflow-y-auto rounded-lg border border-[#E3DDD3] bg-white text-[#1C2333] shadow-lg">
                    <div className="border-b border-[#E3DDD3] px-4 py-3">
                        {name && <p className="text-sm font-semibold">{name}</p>}
                        <p className="break-all text-[13px] text-[#5A6072]">{user.email}</p>
                    </div>
                    <NavLink to="/dashboard" onClick={close} className={itemClass}>Dashboard</NavLink>
                    {isAdmin(user) && ADMIN_PAGES.map(({ to, label }) => (
                        <NavLink key={to} to={to} onClick={close} className={itemClass}>{label}</NavLink>
                    ))}
                    <NavLink to="/settings" onClick={close} className={itemClass}>Settings</NavLink>
                    <Link to="/" onClick={close} className={`${itemClass} sm:hidden`}>Main website</Link>
                    <button
                        type="button"
                        onClick={onSignOut}
                        disabled={signingOut}
                        className="block w-full cursor-pointer border-t border-[#E3DDD3] px-4 py-3.5 text-left text-base hover:bg-[#F7F3EC] sm:py-2.5 sm:text-sm disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {signingOut ? "Signing out..." : "Sign out"}
                    </button>
                </div>
            )}
        </div>
    );
}
