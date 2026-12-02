import React, { useEffect, useRef, useState } from "react";
import {
    LayoutDashboard,
    Kanban,
    FileText,
    BarChart3,
    Settings as SettingsIcon,
    Plus,
    AlertCircle,
} from "lucide-react";
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
    NavLink,
    useLocation,
    useNavigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { DataProvider, useData } from "./context/DataContext";
import { Header } from "./components/Header";
import { AuthModal } from "./components/AuthModal";
import { ApplicationModal } from "./components/ApplicationModal";
import { NotificationDrawer } from "./components/NotificationDrawer";
import { LandingPage } from "./components/LandingPage";
import { Footer } from "./components/Footer";
import { LegalModal } from "./components/LegalModal";
import { LogoutConfirmModal } from "./components/LogoutConfirmModal";
import ScrollToTop from "./components/ScrollToTop";
import { useTheme } from "./lib/theme";
import { WifiOff } from "lucide-react";

// Code-split heavy views to keep the initial bundle small.
const loaders = {
    dashboard: () => import("./components/DashboardView"),
    board: () => import("./components/BoardView"),
    applications: () => import("./components/ApplicationsView"),
    analytics: () => import("./components/AnalyticsView"),
    settings: () => import("./components/SettingsView"),
};
const DashboardView = React.lazy(() => loaders.dashboard().then((m) => ({ default: m.DashboardView })));
const BoardView = React.lazy(() => loaders.board().then((m) => ({ default: m.BoardView })));
const ApplicationsView = React.lazy(() => loaders.applications().then((m) => ({ default: m.ApplicationsView })));
const AnalyticsView = React.lazy(() => loaders.analytics().then((m) => ({ default: m.AnalyticsView })));
const SettingsView = React.lazy(() => loaders.settings().then((m) => ({ default: m.SettingsView })));

const warmView = (id) => loaders[id]?.();

const PAGE_TITLES = {
    dashboard: "Dashboard",
    board: "Board",
    applications: "Applications",
    analytics: "Analytics",
    settings: "Settings",
};

const MOBILE_NAV = [
    ["dashboard", LayoutDashboard, "Home"],
    ["board", Kanban, "Board"],
    ["applications", FileText, "List"],
    ["analytics", BarChart3, "Stats"],
    ["settings", SettingsIcon, "Settings"],
];

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError() {
        return { hasError: true };
    }
    componentDidCatch(error, errorInfo) {
        console.error("UI Error Caught by Boundary:", error, errorInfo);
    }
    render() {
        if (this.state.hasError) {
            return (
                <main className="min-h-dvh grid place-items-center bg-surface p-4">
                    <div role="alert" className="card text-center p-8 max-w-md w-full">
                        <AlertCircle className="w-12 h-12 text-error mx-auto mb-4" aria-hidden="true" />
                        <h1 className="text-xl font-bold text-on-surface mb-2">Something went wrong</h1>
                        <p className="text-sm text-on-surface-variant mb-6">
                            An unexpected error stopped the app. Your data is safe on the server.
                        </p>
                        <button type="button" onClick={() => window.location.reload()} className="btn btn-primary">
                            Reload iApply
                        </button>
                    </div>
                </main>
            );
        }
        return this.props.children;
    }
}

function isInstalledApp() {
    return (
        window.matchMedia?.("(display-mode: standalone)").matches ||
        window.navigator.standalone === true ||
        document.referrer.startsWith("android-app://")
    );
}

function useOnline() {
    const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
    useEffect(() => {
        const up = () => setOnline(true);
        const down = () => setOnline(false);
        window.addEventListener("online", up);
        window.addEventListener("offline", down);
        return () => {
            window.removeEventListener("online", up);
            window.removeEventListener("offline", down);
        };
    }, []);
    return online;
}

function ViewSkeleton() {
    return (
        <div role="status" aria-live="polite" className="space-y-4">
            <span className="sr-only">Loading…</span>
            <div className="skeleton h-24" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="skeleton h-28" />
                ))}
            </div>
            <div className="skeleton h-64" />
        </div>
    );
}

function AppShell() {
    const { user, isAuthenticated, isInitializing, logout } = useAuth();
    const { applications, reminders, error } = useData();
    const location = useLocation();
    const navigate = useNavigate();
    const activeTab = location.pathname.split("/")[1] || "dashboard";
    const mainRef = useRef(null);
    const online = useOnline();

    const [searchQuery, setSearchQuery] = useState("");
    const { isDark, toggle: toggleTheme, pref: themePref, setTheme } = useTheme();
    const isStandalone = isInstalledApp();
    const [authModalOpen, setAuthModalOpen] = useState(isStandalone);
    const [notificationDrawerOpen, setNotificationDrawerOpen] = useState(false);
    const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
    const [applicationModalOpen, setApplicationModalOpen] = useState(false);
    const [editingApplication, setEditingApplication] = useState(null);
    const [modalInitialStatus, setModalInitialStatus] = useState("applied");
    const [legalModalOpen, setLegalModalOpen] = useState(false);
    const [legalModalTab, setLegalModalTab] = useState("privacy");
    const [announcement, setAnnouncement] = useState("");
    const [slowBoot, setSlowBoot] = useState(false);

    // A sleeping free-tier API can take about a minute to answer the first request: say so.
    useEffect(() => {
        if (!isInitializing) {
            setSlowBoot(false);
            return undefined;
        }
        const t = setTimeout(() => setSlowBoot(true), 5000);
        return () => clearTimeout(t);
    }, [isInitializing]);

    useEffect(() => {
        if (!isAuthenticated) {
            setSearchQuery("");
            setEditingApplication(null);
            setApplicationModalOpen(false);
            setNotificationDrawerOpen(false);
        }
    }, [isAuthenticated]);

    // Warm the lazy view chunks once the app is idle so tab switches never show a blank.
    useEffect(() => {
        if (!isAuthenticated) return undefined;
        // Analytics (charts) is the heavy chunk: it is fetched on nav intent instead (see warmView).
        const warm = () =>
            ["dashboard", "board", "applications", "settings"].forEach((id) => loaders[id]());
        const id = window.requestIdleCallback ? window.requestIdleCallback(warm) : setTimeout(warm, 1500);
        return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id));
    }, [isAuthenticated]);

    // Announce route changes to assistive tech and keep the tab title meaningful.
    const firstRoute = useRef(true);
    useEffect(() => {
        if (!isAuthenticated) {
            document.title = "iApply – Free Job Application Tracker";
            return;
        }
        const name = PAGE_TITLES[activeTab];
        if (!name) return;
        document.title = `${name} – iApply`;
        if (firstRoute.current) {
            firstRoute.current = false;
            return;
        }
        setAnnouncement(`${name} page`);
    }, [activeTab, isAuthenticated]);

    const handleOpenLegal = (tab = "privacy") => {
        setLegalModalTab(tab);
        setLegalModalOpen(true);
    };
    const handleOpenAddModal = (initialStatus = "applied") => {
        setEditingApplication(null);
        setModalInitialStatus(initialStatus);
        setApplicationModalOpen(true);
    };
    const handleSelectApplicationToView = (app) => {
        setEditingApplication(app);
        setApplicationModalOpen(true);
    };
    const go = (tab) => navigate(`/${tab}`, { viewTransition: true });

    // The dialog must follow the live record (status picker, timeline) after a status change,
    // not the snapshot that was clicked.
    const liveEditingApplication = editingApplication
        ? (applications.find((a) => a.id === editingApplication.id) ?? editingApplication)
        : null;

    const unreadCount =
        applications.filter((a) => a.is_stale).length +
        reminders.filter(
            (r) =>
                !r.is_done &&
                new Date(r.remind_at).getTime() <= Date.now() + 1000 * 60 * 60 * 24 * 7
        ).length;

    if (isInitializing) {
        return (
            <div role="status" aria-live="polite" className="min-h-dvh grid place-items-center bg-surface">
                <span className="sr-only">Loading iApply…</span>
                <div className="text-center px-6">
                    <div className="font-display text-4xl font-extrabold text-accent" aria-hidden="true">
                        iApply
                    </div>
                    {slowBoot && (
                        <p className="mt-4 text-sm text-on-surface-variant max-w-xs">
                            Starting the server. After a quiet period this can take up to a minute.
                        </p>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-surface text-on-surface min-h-dvh flex flex-col font-sans selection:bg-primary-fixed selection:text-on-primary-fixed-variant">
            <a href="#main" className="skip-link">
                Skip to main content
            </a>
            <Header
                onWarmView={warmView}
                activeTab={activeTab}
                setActiveTab={go}
                user={user}
                onOpenAuth={() => setAuthModalOpen(true)}
                onLogout={() => setLogoutConfirmOpen(true)}
                onOpenNotifications={() => setNotificationDrawerOpen(true)}
                unreadCount={unreadCount}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                isDarkMode={isDark}
                onToggleDarkMode={toggleTheme}
            />

            <div role="status" aria-live="polite" className="sr-only">
                {announcement}
            </div>

            {!online && (
                <div
                    role="status"
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-tertiary-container text-on-tertiary-container text-sm font-semibold"
                >
                    <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                    You're offline. Your data isn't stored on this device, so reconnect to load or save changes.
                </div>
            )}

            <main
                id="main"
                ref={mainRef}
                tabIndex={-1}
                className={`flex-1 w-full outline-none ${isAuthenticated ? "max-w-[90rem] mx-auto px-4 md:px-10 py-5 md:py-8 pb-[calc(var(--bottom-nav-h)+var(--safe-b)+5.5rem)] md:pb-28" : ""}`}
            >
                {!isAuthenticated ? (
                    isStandalone ? null : (
                        <LandingPage
                            onOpenAuth={() => setAuthModalOpen(true)}
                            onOpenLegal={handleOpenLegal}
                        />
                    )
                ) : (
                    <>
                        {error && (
                            <div
                                role="alert"
                                className="mb-4 p-3 bg-error-container text-on-error-container rounded-xl text-sm font-medium animate-fade-in"
                            >
                                {error}
                            </div>
                        )}
                        <React.Suspense fallback={<ViewSkeleton />}>
                            <Routes location={location}>
                                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                                <Route
                                    path="/dashboard"
                                    element={
                                        <div className="page">
                                            <DashboardView
                                                onSelectApplication={handleSelectApplicationToView}
                                                onOpenAddModal={() => handleOpenAddModal("applied")}
                                                onNavigateTab={go}
                                                searchQuery={searchQuery}
                                            />
                                        </div>
                                    }
                                />
                                <Route
                                    path="/board"
                                    element={
                                        <div className="page">
                                            <BoardView
                                                onSelectApplication={handleSelectApplicationToView}
                                                onOpenAddModal={handleOpenAddModal}
                                                searchQuery={searchQuery}
                                            />
                                        </div>
                                    }
                                />
                                <Route
                                    path="/applications"
                                    element={
                                        <div className="page">
                                            <ApplicationsView
                                                onSelectApplication={handleSelectApplicationToView}
                                                onOpenAddModal={() => handleOpenAddModal("applied")}
                                                searchQuery={searchQuery}
                                                setSearchQuery={setSearchQuery}
                                            />
                                        </div>
                                    }
                                />
                                <Route
                                    path="/analytics"
                                    element={
                                        <div className="page">
                                            <AnalyticsView />
                                        </div>
                                    }
                                />
                                <Route
                                    path="/settings"
                                    element={
                                        <div className="page">
                                            <SettingsView
                                                isDarkMode={isDark}
                                                onToggleDarkMode={toggleTheme}
                                                themePreference={themePref}
                                                onSetTheme={setTheme}
                                                onLogout={() => setLogoutConfirmOpen(true)}
                                                onOpenLegal={handleOpenLegal}
                                            />
                                        </div>
                                    }
                                />
                                <Route
                                    path="*"
                                    element={
                                        <div className="page flex flex-col items-center justify-center py-20 text-center">
                                            <div className="w-16 h-16 rounded-2xl bg-surface-container grid place-items-center mb-4">
                                                <AlertCircle className="w-8 h-8 text-on-surface-variant" aria-hidden="true" />
                                            </div>
                                            <h1 className="text-2xl font-bold text-on-surface mb-2">Page not found</h1>
                                            <p className="text-on-surface-variant mb-6 max-w-sm">
                                                The page you're looking for doesn't exist or has moved.
                                            </p>
                                            <button type="button" onClick={() => go("dashboard")} className="btn btn-primary">
                                                Back to dashboard
                                            </button>
                                        </div>
                                    }
                                />
                            </Routes>
                        </React.Suspense>
                    </>
                )}
            </main>

            {!isAuthenticated && !isStandalone && <Footer onOpenLegal={handleOpenLegal} />}

            {isAuthenticated && (
                <>
                    <nav aria-label="Mobile" className="bottom-nav">
                        {MOBILE_NAV.map(([id, Icon, label]) => (
                            <NavLink
                                key={id}
                                to={`/${id}`}
                                viewTransition
                                onPointerEnter={() => warmView(id)}
                                onTouchStart={() => warmView(id)}
                                onFocus={() => warmView(id)}
                            >
                                <Icon className="w-5 h-5" aria-hidden="true" />
                                <span>{label}</span>
                            </NavLink>
                        ))}
                    </nav>

                    <button
                        type="button"
                        onClick={() => handleOpenAddModal("applied")}
                        className="fab"
                        title="Add New Job Application"
                        aria-label="Add new job application"
                    >
                        <Plus className="w-7 h-7" aria-hidden="true" />
                    </button>
                </>
            )}

            <AuthModal
                isOpen={authModalOpen || (isStandalone && !isAuthenticated)}
                onClose={() => {
                    if (!isStandalone) {
                        setAuthModalOpen(false);
                    }
                }}
                hideClose={isStandalone && !isAuthenticated}
            />
            <ApplicationModal
                isOpen={applicationModalOpen}
                onClose={() => setApplicationModalOpen(false)}
                applicationToEdit={liveEditingApplication}
                initialStatus={modalInitialStatus}
            />
            <NotificationDrawer
                isOpen={notificationDrawerOpen}
                onClose={() => setNotificationDrawerOpen(false)}
                onSelectApplication={(app) => {
                    setNotificationDrawerOpen(false);
                    handleSelectApplicationToView(app);
                }}
            />
            <LegalModal
                isOpen={legalModalOpen}
                onClose={() => setLegalModalOpen(false)}
                initialTab={legalModalTab}
            />
            <LogoutConfirmModal
                isOpen={logoutConfirmOpen}
                onClose={() => setLogoutConfirmOpen(false)}
                onConfirm={() => {
                    logout();
                    setLogoutConfirmOpen(false);
                    setAuthModalOpen(true);
                }}
            />
        </div>
    );
}

export default function App() {
    return (
        <ErrorBoundary>
            <Router>
                <ScrollToTop />
                <AuthProvider>
                    <DataProvider>
                        <AppShell />
                    </DataProvider>
                </AuthProvider>
            </Router>
        </ErrorBoundary>
    );
}
