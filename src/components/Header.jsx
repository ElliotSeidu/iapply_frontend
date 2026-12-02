import React, { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import {
    Bell,
    Search,
    LogIn,
    LogOut,
    User,
    ChevronDown,
    Sun,
    Moon,
    X,
} from "lucide-react";
import { Menu } from "./ui/Menu";

function initials(user) {
    if (!user) return "?";
    const a = user.first_name?.[0] ?? "";
    const b = user.last_name?.[0] ?? "";
    return (a + b).toUpperCase() || user.email[0]?.toUpperCase() || "?";
}

export const NAV_ITEMS = [
    { id: "dashboard", label: "Dashboard" },
    { id: "board", label: "Board" },
    { id: "applications", label: "Applications" },
    { id: "analytics", label: "Analytics" },
    { id: "settings", label: "Settings" },
];

function SearchField({ value, onChange, id, autoFocus }) {
    return (
        <div role="search" aria-label="Search applications" className="relative block w-full">
            <label htmlFor={id} className="sr-only">
                Search applications
            </label>
            <Search
                aria-hidden="true"
                className="w-4 h-4 absolute inset-s-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
            />
            <input
                id={id}
                type="search"
                value={value}
                autoFocus={autoFocus}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Search applications, companies…"
                autoComplete="off"
                enterKeyHint="search"
                className="w-full min-h-11 ps-10 pe-10 text-base bg-surface-container-low border border-outline-variant rounded-full text-on-surface placeholder:text-on-surface-variant/80 [&::-webkit-search-cancel-button]:hidden"
            />
            {value && (
                <button
                    type="button"
                    onClick={() => onChange("")}
                    aria-label="Clear search"
                    className="absolute inset-e-1 top-1/2 -translate-y-1/2 grid place-items-center w-9 h-9 rounded-full text-on-surface-variant hover:bg-surface-container-high"
                >
                    <X className="w-4 h-4" aria-hidden="true" />
                </button>
            )}
        </div>
    );
}

export const Header = ({
    onWarmView,
    activeTab,
    setActiveTab,
    user,
    onOpenAuth,
    onLogout,
    onOpenNotifications,
    unreadCount,
    searchQuery,
    setSearchQuery,
    isDarkMode,
    onToggleDarkMode,
}) => {
    const [searchOpen, setSearchOpen] = useState(false);

    const goSearch = (value) => {
        setSearchQuery(value);
        if (value && (activeTab === "settings" || activeTab === "analytics")) {
            setActiveTab("applications");
        }
    };

    const iconBtn =
        "relative grid place-items-center w-11 h-11 rounded-full text-on-surface-variant hover:text-accent hover:bg-surface-container-high transition-colors";

    return (
        <header className="sticky top-0 z-40 bg-surface-container-lowest/90 backdrop-blur-md border-b border-outline-variant">
            <div className="w-full max-w-[90rem] mx-auto px-4 md:px-10 pt-[env(safe-area-inset-top)]">
                <div className="flex items-center justify-between min-h-16 gap-3">
                    <div className="flex items-center gap-6 min-w-0">
                        <Link
                            to={user ? "/dashboard" : "/"}
                            viewTransition
                            className="font-display text-2xl md:text-3xl font-extrabold text-accent tracking-tight shrink-0 min-h-11 inline-flex items-center"
                            aria-label="iApply home"
                        >
                            iApply
                        </Link>

                        {user && (
                            <div className="hidden md:block w-80 lg:w-96">
                                <SearchField
                                    id="search-desktop"
                                    value={searchQuery}
                                    onChange={goSearch}
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-1 sm:gap-2">
                        {user && (
                            <button
                                type="button"
                                className={`${iconBtn} md:hidden`}
                                onClick={() => setSearchOpen((v) => !v)}
                                aria-label={searchOpen ? "Close search" : "Search"}
                                aria-expanded={searchOpen}
                                aria-controls="mobile-search"
                            >
                                <Search className="w-5 h-5" aria-hidden="true" />
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={onToggleDarkMode}
                            className={iconBtn}
                            aria-label={
                                isDarkMode ? "Switch to light theme" : "Switch to dark theme"
                            }
                        >
                            {isDarkMode ? (
                                <Sun className="w-5 h-5" aria-hidden="true" />
                            ) : (
                                <Moon className="w-5 h-5" aria-hidden="true" />
                            )}
                        </button>

                        {user && (
                            <button
                                type="button"
                                onClick={onOpenNotifications}
                                className={iconBtn}
                                aria-label={
                                    unreadCount > 0
                                        ? `Notifications, ${unreadCount > 99 ? "99+" : unreadCount} need attention`
                                        : "Notifications"
                                }
                            >
                                <Bell className="w-5 h-5" aria-hidden="true" />
                                {unreadCount > 0 && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute top-1.5 inset-e-1 min-w-4.5 h-4.5 px-1 grid place-items-center text-[0.6875rem] leading-none font-bold bg-error text-on-error rounded-full ring-2 ring-surface-container-lowest"
                                    >
                                        {unreadCount > 99 ? "99+" : unreadCount}
                                    </span>
                                )}
                            </button>
                        )}

                        {user && (
                            <Menu
                                label="Account"
                                trigger={(p) => (
                                    <button
                                        type="button"
                                        {...p}
                                        className="flex items-center gap-1.5 min-h-11 ps-1 pe-1.5 rounded-full hover:bg-surface-container-high transition-colors"
                                    >
                                        <span className="sr-only">Account menu</span>
                                        <span
                                            aria-hidden="true"
                                            className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container grid place-items-center font-bold text-sm border-2 border-primary-fixed"
                                        >
                                            {initials(user)}
                                        </span>
                                        <ChevronDown
                                            className="w-4 h-4 text-on-surface-variant hidden md:block"
                                            aria-hidden="true"
                                        />
                                    </button>
                                )}
                            >
                                {({ close }) => (
                                    <>
                                        <div className="px-3 py-2.5 border-b border-outline-variant mb-1">
                                            <p className="font-semibold text-sm text-on-surface truncate">
                                                {user.first_name} {user.last_name}
                                            </p>
                                            <p className="text-xs text-on-surface-variant truncate">
                                                {user.email}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            role="menuitem"
                                            className="menu-item"
                                            onClick={() => {
                                                setActiveTab("settings");
                                                close();
                                            }}
                                        >
                                            <User className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
                                            Profile &amp; security
                                        </button>
                                        <button
                                            type="button"
                                            role="menuitem"
                                            className="menu-item danger"
                                            onClick={() => {
                                                onLogout();
                                                close();
                                            }}
                                        >
                                            <LogOut className="w-4 h-4" aria-hidden="true" />
                                            Sign out
                                        </button>
                                    </>
                                )}
                            </Menu>
                        )}

                        {!user && (
                            <button
                                type="button"
                                onClick={onOpenAuth}
                                className="btn btn-tonal"
                            >
                                <LogIn className="w-4 h-4" aria-hidden="true" /> Sign in
                            </button>
                        )}
                    </div>
                </div>

                {user && searchOpen && (
                    <div id="mobile-search" className="md:hidden pb-3 animate-fade-in">
                        <SearchField
                            id="search-mobile"
                            value={searchQuery}
                            onChange={goSearch}
                            autoFocus
                        />
                    </div>
                )}

                {user && (
                    <nav
                        aria-label="Primary"
                        className="hidden md:flex items-center justify-center gap-8 border-t border-outline-variant"
                    >
                        {NAV_ITEMS.map((item) => (
                            <NavLink
                                key={item.id}
                                to={`/${item.id}`}
                                viewTransition
                                onPointerEnter={() => onWarmView?.(item.id)}
                                onFocus={() => onWarmView?.(item.id)}
                                className="relative flex items-center min-h-12 text-sm font-semibold text-on-surface-variant hover:text-accent aria-[current=page]:text-accent aria-[current=page]:after:content-[''] aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:bottom-0 aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-accent aria-[current=page]:after:rounded-full"
                            >
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>
                )}
            </div>
        </header>
    );
};
