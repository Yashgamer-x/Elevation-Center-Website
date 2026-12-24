import { Link, NavLink } from "react-router";
import Icon from "../Icon";
import MenuIcon from "../MenuIcon";
import { ADMIN_PAGES, isAdmin } from "../../utils/userDisplay";
import useMenu from "../../utils/useMenu";

function initials(user) {
    const letters = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`;
    return (letters || user.email[0]).toUpperCase();
}

const itemClass = "block px-6 py-3.5 text-base max-sm:border-b max-sm:border-[#F0EBE2] sm:px-4 hover:bg-[#F7F3EC] aria-[current=page]:font-semibold aria-[current=page]:underline sm:py-2.5 sm:text-sm";

// The account menu. On a phone it is the only menu, with a hamburger icon: a sheet as wide as the screen that also has
// the links of the header.
export default function ProfileMenu({ user, onSignOut, signingOut = false }) {
    const { open, toggle, close, menuRef, buttonRef } = useMenu();
    const name = [user.firstName, user.lastName].filter(Boolean).join(" ");

    return(
        <div ref={menuRef} className="sm:relative">
            <button
                ref={buttonRef}
                type="button"
                onClick={toggle}
                aria-expanded={open}
                className="flex cursor-pointer items-center gap-2.5 rounded-md border border-white/40 py-1.5 pl-1.5 pr-3 text-sm font-semibold hover:bg-white/10 max-sm:-mr-2 max-sm:min-h-11 max-sm:border-transparent max-sm:pr-2"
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
                <MenuIcon open={open} className="sm:hidden"/>
            </button>

            {/* Dims the page behind the sheet. A tap on it closes the menu, as it does anywhere outside. */}
            {open && <div aria-hidden="true" onClick={close} className="menu-fade absolute inset-x-0 top-full z-10 h-dvh bg-[#0A0E1C]/60 sm:hidden"/>}
            {open && (
                <div className="menu-sheet on-light absolute top-full right-0 z-10 max-h-[calc(100dvh-6rem)] overflow-x-hidden overflow-y-auto bg-white text-[#1C2333] shadow-lg max-sm:left-0 sm:mt-2 sm:w-72 sm:rounded-lg sm:border sm:border-[#E3DDD3]">
                    <div className="border-b border-[#E3DDD3] px-6 py-4 sm:px-4 sm:py-3">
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
                        className="block w-full cursor-pointer border-t border-[#E3DDD3] px-6 py-4 text-left text-base hover:bg-[#F7F3EC] sm:px-4 sm:py-2.5 sm:text-sm disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {signingOut ? "Signing out..." : "Sign out"}
                    </button>
                </div>
            )}
        </div>
    );
}
