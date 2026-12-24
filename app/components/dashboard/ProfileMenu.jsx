import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import Icon from "../Icon";
import { ADMIN_PAGES, isAdmin } from "../../utils/userDisplay";

function initials(user) {
    const letters = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`;
    return (letters || user.email[0]).toUpperCase();
}

export default function ProfileMenu({ user, onSignOut, signingOut = false }) {
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);
    const buttonRef = useRef(null);

    // Close on a click outside the menu or on Escape.
    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event) => {
            if (!menuRef.current?.contains(event.target)) setOpen(false);
        };
        const onKeyDown = (event) => {
            if (event.key === "Escape") {
                setOpen(false);
                buttonRef.current?.focus();
            }
        };

        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    const name = [user.firstName, user.lastName].filter(Boolean).join(" ");

    return(
        <div ref={menuRef} className="relative">
            <button
                ref={buttonRef}
                type="button"
                onClick={() => setOpen(!open)}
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
                <Icon name={open ? "expand_less" : "expand_more"} size={18}/>
            </button>

            {open && (
                <div className="on-light absolute right-0 top-full z-10 mt-2 w-64 overflow-hidden rounded-lg border border-[#E3DDD3] bg-white text-[#1C2333] shadow-lg">
                    <div className="border-b border-[#E3DDD3] px-4 py-3">
                        {name && <p className="text-sm font-semibold">{name}</p>}
                        <p className="break-all text-[13px] text-[#5A6072]">{user.email}</p>
                    </div>
                    {isAdmin(user) && ADMIN_PAGES.map(({ to, label }) => (
                        <Link
                            key={to}
                            to={to}
                            onClick={() => setOpen(false)}
                            className="block px-4 py-2.5 text-sm hover:bg-[#F7F3EC]"
                        >
                            {label}
                        </Link>
                    ))}
                    <Link
                        to="/settings"
                        onClick={() => setOpen(false)}
                        className="block px-4 py-2.5 text-sm hover:bg-[#F7F3EC]"
                    >
                        Settings
                    </Link>
                    <button
                        type="button"
                        onClick={onSignOut}
                        disabled={signingOut}
                        className="block w-full cursor-pointer border-t border-[#E3DDD3] px-4 py-2.5 text-left text-sm hover:bg-[#F7F3EC] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {signingOut ? "Signing out..." : "Sign out"}
                    </button>
                </div>
            )}
        </div>
    );
}
