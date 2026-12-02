import React from "react";
import { LogOut, Loader2 } from "lucide-react";
import { Dialog } from "./ui/Dialog";

export const LogoutConfirmModal = ({ isOpen, onClose, onConfirm }) => {
    const [isLoggingOut, setIsLoggingOut] = React.useState(false);

    const handleConfirm = async () => {
        setIsLoggingOut(true);
        try {
            await onConfirm();
        } finally {
            setIsLoggingOut(false);
            onClose();
        }
    };

    return (
        <Dialog open={isOpen} onClose={onClose} labelledBy="logout-title" size="sm" lightDismiss>
            <div className="p-6 text-center space-y-3">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-error-container text-on-error-container grid place-items-center">
                    <LogOut className="w-6 h-6" aria-hidden="true" />
                </div>
                <h1 id="logout-title" className="text-lg font-bold text-on-surface">
                    Sign out of iApply?
                </h1>
                <p className="text-sm text-on-surface-variant">
                    Are you sure you want to end your current session? You will need your
                    email and password to sign back in.
                </p>
            </div>

            <div className="p-4 bg-surface-container-low border-t border-outline-variant flex gap-3">
                <button
                    type="button"
                    onClick={onClose}
                    disabled={isLoggingOut}
                    autoFocus
                    className="btn btn-ghost flex-1"
                >
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={isLoggingOut}
                    className="btn btn-danger flex-1"
                >
                    {isLoggingOut ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                        <LogOut className="w-4 h-4" aria-hidden="true" />
                    )}
                    {isLoggingOut ? "Signing out…" : "Sign Out"}
                </button>
            </div>
        </Dialog>
    );
};
