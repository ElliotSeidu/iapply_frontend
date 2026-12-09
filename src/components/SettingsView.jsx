import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    User,
    Lock,
    Trash2,
    Sun,
    Moon,
    Monitor,
    LogOut,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Mail,
    ShieldCheck,
} from "lucide-react";
import {
    changePasswordSchema,
    deleteAccountSchema,
    googleDeleteAccountSchema,
    profileSchema,
} from "../schemas/auth";
import { FormField, inputClass } from "./ui/FormField";
import { useAuth } from "../context/AuthContext";
import {
    changePassword,
    deleteAccount,
    getErrorMessage,
    requestAccountDeletionCode,
    updateProfile,
} from "../lib/api";

export const SettingsView = ({
    isDarkMode,
    onToggleDarkMode,
    themePreference,
    onSetTheme,
    onLogout,
    onOpenLegal,
}) => {
    // themePreference: "light" | "dark" | null (follow system). Falls back to the two-state toggle.
    const themeChoice = onSetTheme ? (themePreference ?? null) : isDarkMode ? "dark" : "light";
    const chooseTheme = (value) => {
        if (onSetTheme) onSetTheme(value);
        else if ((value === "dark") !== isDarkMode) onToggleDarkMode?.();
    };
    const { user, setUser, logout, login } = useAuth();
    const [profileSuccess, setProfileSuccess] = useState(false);
    const [profileError, setProfileError] = useState(null);
    const [passwordSuccess, setPasswordSuccess] = useState(false);
    const [passwordError, setPasswordError] = useState(null);
    const [deleteError, setDeleteError] = useState(null);
    const [deleteCodeSending, setDeleteCodeSending] = useState(false);
    const [deleteCodeSentMsg, setDeleteCodeSentMsg] = useState(null);

    const profileForm = useForm({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            first_name: user?.first_name ?? "",
            last_name: user?.last_name ?? "",
        },
    });
    const resetProfileForm = profileForm.reset;

    React.useEffect(() => {
        resetProfileForm({
            first_name: user?.first_name ?? "",
            last_name: user?.last_name ?? "",
        });
    }, [resetProfileForm, user?.first_name, user?.last_name]);

    const passwordForm = useForm({
        resolver: zodResolver(changePasswordSchema),
    });

    // Google-only accounts have no password to confirm with — the server
    // accepts deletion based on the authenticated session alone for them.
    const isGoogleOnly = user?.has_password === false;
    const deleteForm = useForm({
        resolver: zodResolver(
            isGoogleOnly ? googleDeleteAccountSchema : deleteAccountSchema
        ),
    });

    const onProfileSubmit = profileForm.handleSubmit(async (values) => {
        setProfileError(null);
        setProfileSuccess(false);
        try {
            const updated = await updateProfile(values);
            setUser(updated);
            setProfileSuccess(true);
        } catch (err) {
            setProfileError(
                getErrorMessage(err, "Could not update your profile.")
            );
        }
    });

    const onPasswordSubmit = passwordForm.handleSubmit(async (values) => {
        setPasswordError(null);
        setPasswordSuccess(false);
        try {
            await changePassword(values);
            passwordForm.reset();
            // The server revokes every refresh token of the account on a password change,
            // including this session's. Sign in again with the new password so this device
            // stays signed in instead of being logged out the next time the access token expires.
            try {
                await login(user.email, values.new_password);
                setPasswordSuccess(true);
            } catch {
                setPasswordError(
                    "Your password was updated, but we could not keep you signed in. Please sign in again."
                );
                await logout({ revoke: false });
            }
        } catch (err) {
            setPasswordError(
                getErrorMessage(
                    err,
                    "Could not change your password. Check your current password."
                )
            );
        }
    });

    React.useEffect(() => {
        if (!profileSuccess) return;
        const timer = setTimeout(() => setProfileSuccess(false), 3000);
        return () => clearTimeout(timer);
    }, [profileSuccess]);

    React.useEffect(() => {
        if (!passwordSuccess) return;
        const timer = setTimeout(() => setPasswordSuccess(false), 3000);
        return () => clearTimeout(timer);
    }, [passwordSuccess]);

    const handleRequestDeleteCode = async () => {
        setDeleteError(null);
        setDeleteCodeSentMsg(null);
        setDeleteCodeSending(true);
        try {
            const data = await requestAccountDeletionCode();
            setDeleteCodeSentMsg(
                data?.message ||
                    "Verification code sent to your email. Enter it below within 10 minutes."
            );
        } catch (err) {
            setDeleteError(
                getErrorMessage(
                    err,
                    "Could not send a verification code. Please try again."
                )
            );
        } finally {
            setDeleteCodeSending(false);
        }
    };

    const onDeleteSubmit = deleteForm.handleSubmit(async (values) => {
        setDeleteError(null);
        try {
            const payload = isGoogleOnly
                ? { code: (values.code || "").trim() }
                : { password: values.password ?? "" };
            await deleteAccount(payload);
            await logout({ revoke: false });
        } catch (err) {
            setDeleteError(
                getErrorMessage(
                    err,
                    isGoogleOnly
                        ? "Could not delete your account. Check your code and try again."
                        : "Could not delete your account. Check your password."
                )
            );
        }
    });

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <h1 className="font-display text-(length:--text-title) font-extrabold text-on-surface">
                Settings
            </h1>
            {/* Account Profile */}
            <section className="card p-5 sm:p-6">
                <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-8 h-8 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center">
                        <User className="w-4 h-4 text-accent" />
                    </div>
                    <div>
                        <h2 className="font-bold text-base text-on-surface">
                            Profile Details
                        </h2>
                        <p className="text-xs text-on-surface-variant">
                            Update your public candidate name
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-on-surface-variant mb-4 bg-surface-container-low rounded-xl px-3.5 py-2.5 border border-outline-variant/20">
                    <Mail className="w-4 h-4 text-accent shrink-0" />
                    <span className="font-semibold text-on-surface">
                        {user?.email}
                    </span>
                    <span className="text-outline text-xs">
                        (verified email address)
                    </span>
                </div>

                <form
                    onSubmit={onProfileSubmit}
                    className="space-y-4"
                    noValidate
                >
                    {profileError && (
                        <div role="alert" className="p-3 bg-error-container text-on-error-container rounded-xl text-sm flex items-center gap-2 animate-shake">
                            <AlertCircle className="w-4 h-4 shrink-0" />{" "}
                            {profileError}
                        </div>
                    )}

                    {profileSuccess && (
                        <div role="status" className="p-3 bg-secondary-container text-on-secondary-container rounded-xl text-sm flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />{" "}
                            Profile updated successfully.
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FormField
                            label="First Name"
                            required
                            error={
                                profileForm.formState.errors.first_name?.message
                            }
                        >
                            <input
                                className={inputClass(
                                    !!profileForm.formState.errors.first_name,
                                    false
                                )}
                                {...profileForm.register("first_name")}
                            />
                        </FormField>
                        <FormField
                            label="Last Name"
                            required
                            error={
                                profileForm.formState.errors.last_name?.message
                            }
                        >
                            <input
                                className={inputClass(
                                    !!profileForm.formState.errors.last_name,
                                    false
                                )}
                                {...profileForm.register("last_name")}
                            />
                        </FormField>
                    </div>

                    <button
                        type="submit"
                        disabled={profileForm.formState.isSubmitting}
                        className="btn btn-primary"
                    >
                        {profileForm.formState.isSubmitting && (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        )}
                        Save Profile Changes
                    </button>
                </form>
            </section>

            {/* Preferences */}
            <section className="card p-5 sm:p-6" aria-labelledby="appearance-h">
                <h2 id="appearance-h" className="font-bold text-base text-on-surface mb-1">
                    Display &amp; Appearance
                </h2>
                <p className="text-sm text-on-surface-variant mb-4">
                    Match your device, or pick a theme. Your choice is remembered on this device.
                </p>

                <fieldset>
                    <legend className="sr-only">Theme</legend>
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { id: "system", value: null, label: "System", Icon: Monitor },
                            { id: "light", value: "light", label: "Light", Icon: Sun },
                            { id: "dark", value: "dark", label: "Dark", Icon: Moon },
                        ].map(({ id, value, label, Icon }) => {
                            const selected = themeChoice === value;
                            return (
                                <label
                                    key={id}
                                    className={`relative flex flex-col items-center justify-center gap-1.5 min-h-20 rounded-xl border-2 text-sm font-semibold cursor-pointer transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus) ${selected ? "border-primary bg-primary-container text-on-primary-container" : "border-outline-variant text-on-surface-variant hover:bg-surface-container"}`}
                                >
                                    <input
                                        type="radio"
                                        name="theme"
                                        value={id}
                                        checked={selected}
                                        onChange={() => chooseTheme(value)}
                                        className="sr-only"
                                    />
                                    <Icon className="w-5 h-5" aria-hidden="true" />
                                    {label}
                                    {selected && <CheckCircle2 className="w-4 h-4 absolute top-1.5 inset-e-1.5" aria-hidden="true" />}
                                </label>
                            );
                        })}
                    </div>
                </fieldset>
            </section>

            {/* Hidden until a scheduler actually sends the email (see backend DEPLOYMENT.md). */}
            {import.meta.env.VITE_WEEKLY_SUMMARY === "true" && (
                <WeeklySummarySetting user={user} setUser={setUser} />
            )}

            {/* Security & Password */}
            <section className="card p-5 sm:p-6">
                <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-8 h-8 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center">
                        <Lock className="w-4 h-4 text-accent" />
                    </div>
                    <div>
                        <h2 className="font-bold text-base text-on-surface">
                            Security &amp; Password
                        </h2>
                        <p className="text-xs text-on-surface-variant">
                            Update your account authentication credentials
                        </p>
                    </div>
                </div>

                {user?.has_password === false ? (
                    <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/20 text-sm text-on-surface-variant leading-relaxed">
                        <p className="font-semibold text-on-surface mb-1">No password set</p>
                        <p>
                            Your account was created with Google Sign-In. To set a password,
                            sign out and use the{" "}
                            <strong>Forgot Password</strong> link on the sign-in screen.
                        </p>
                    </div>
                ) : (
                <form
                    onSubmit={onPasswordSubmit}
                    className="space-y-4"
                    noValidate
                >
                    {passwordError && (
                        <div role="alert" className="p-3 bg-error-container text-on-error-container rounded-xl text-sm flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />{" "}
                            {passwordError}
                        </div>
                    )}
                    {passwordSuccess && (
                        <div role="status" className="p-3 bg-secondary-container text-on-secondary-container rounded-xl text-sm flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />{" "}
                            Password changed successfully.
                        </div>
                    )}
                    <FormField
                        label="Current Password"
                        required
                        error={
                            passwordForm.formState.errors.old_password?.message
                        }
                    >
                        <input
                            type="password"
                            autoComplete="current-password"
                            className={inputClass(
                                !!passwordForm.formState.errors.old_password,
                                false
                            )}
                            {...passwordForm.register("old_password")}
                        />
                    </FormField>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FormField
                            label="New Password"
                            required
                            error={
                                passwordForm.formState.errors.new_password
                                    ?.message
                            }
                        >
                            <input
                                type="password"
                                autoComplete="new-password"
                                className={inputClass(
                                    !!passwordForm.formState.errors
                                        .new_password,
                                    false
                                )}
                                {...passwordForm.register("new_password")}
                            />
                        </FormField>
                        <FormField
                            label="Confirm New Password"
                            required
                            error={
                                passwordForm.formState.errors.new_password2
                                    ?.message
                            }
                        >
                            <input
                                type="password"
                                autoComplete="new-password"
                                className={inputClass(
                                    !!passwordForm.formState.errors
                                        .new_password2,
                                    false
                                )}
                                {...passwordForm.register("new_password2")}
                            />
                        </FormField>
                    </div>
                    <button
                        type="submit"
                        disabled={passwordForm.formState.isSubmitting}
                        className="btn btn-primary"
                    >
                        {passwordForm.formState.isSubmitting && (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        )}
                        Update Password
                    </button>
                </form>
                )}

                <div className="mt-6 pt-4 border-t border-outline-variant/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={onLogout}
                        className="flex items-center gap-2 text-xs font-bold text-error hover:underline cursor-pointer"
                    >
                        <LogOut className="w-4 h-4" /> Sign out of this session
                    </button>

                    {onOpenLegal && (
                        <button
                            type="button"
                            onClick={() => onOpenLegal("privacy")}
                            className="flex items-center gap-1.5 text-xs text-on-surface-variant hover:text-accent transition-colors cursor-pointer"
                        >
                            <ShieldCheck className="w-3.5 h-3.5" /> Privacy
                            Policy &amp; Data Rights
                        </button>
                    )}
                </div>
            </section>

            {/* Danger zone */}
            <section className="bg-error-container/20 border border-error/30 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-2">
                    <Trash2 className="w-5 h-5 text-error" />
                    <h2 className="font-bold text-error">Danger Zone</h2>
                </div>
                <p className="text-xs text-on-surface-variant mb-4 leading-relaxed">
                    Deleting your account permanently removes your profile and
                    every application, reminder, and status history you&apos;ve
                    recorded. This operation cannot be undone.
                </p>
                <form
                    onSubmit={onDeleteSubmit}
                    className="space-y-3"
                    noValidate
                >
                    {deleteError && (
                        <div
                            role="alert"
                            className="p-3 bg-error-container text-on-error-container rounded-xl text-sm flex items-center gap-2"
                        >
                            <AlertCircle className="w-4 h-4 shrink-0" />{" "}
                            {deleteError}
                        </div>
                    )}
                    {isGoogleOnly ? (
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-3">
                                <button
                                    type="button"
                                    onClick={handleRequestDeleteCode}
                                    disabled={
                                        deleteCodeSending ||
                                        deleteForm.formState.isSubmitting
                                    }
                                    className="btn btn-ghost"
                                >
                                    {deleteCodeSending ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <Mail className="w-3.5 h-3.5 text-accent" />
                                    )}
                                    {deleteCodeSending
                                        ? "Sending code…"
                                        : "Send Deletion Code"}
                                </button>
                                <span className="text-xs text-on-surface-variant">
                                    We&apos;ll email a 6-digit confirmation code
                                    to {user?.email}.
                                </span>
                            </div>
                            {deleteCodeSentMsg && (
                                <div
                                    role="status"
                                    className="p-3 bg-secondary-container text-on-secondary-container rounded-xl text-sm flex items-center gap-2"
                                >
                                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                                    <span>{deleteCodeSentMsg}</span>
                                </div>
                            )}
                            <FormField
                                label="6-Digit Email Code"
                                required
                                error={deleteForm.formState.errors.code?.message}
                            >
                                <input
                                    id="delete-account-code"
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    autoComplete="one-time-code"
                                    placeholder="123456"
                                    aria-label="6-Digit Email Code"
                                    aria-invalid={
                                        !!deleteForm.formState.errors.code
                                    }
                                    className={inputClass(
                                        !!deleteForm.formState.errors.code,
                                        false
                                    )}
                                    {...deleteForm.register("code")}
                                />
                            </FormField>
                        </div>
                    ) : (
                        <FormField
                            label="Enter your password to confirm deletion"
                            required
                            error={
                                deleteForm.formState.errors.password?.message
                            }
                        >
                            <input
                                type="password"
                                autoComplete="current-password"
                                aria-label="Enter your password to confirm deletion"
                                aria-invalid={
                                    !!deleteForm.formState.errors.password
                                }
                                className={inputClass(
                                    !!deleteForm.formState.errors.password,
                                    false
                                )}
                                {...deleteForm.register("password")}
                            />
                        </FormField>
                    )}
                    <FormField
                        label='Type "DELETE" in capital letters'
                        required
                        error={
                            deleteForm.formState.errors.confirmation?.message
                        }
                    >
                        <input
                            type="text"
                            aria-label='Type "DELETE" in capital letters'
                            aria-invalid={
                                !!deleteForm.formState.errors.confirmation
                            }
                            className={inputClass(
                                !!deleteForm.formState.errors.confirmation,
                                false
                            )}
                            {...deleteForm.register("confirmation")}
                        />
                    </FormField>
                    <button
                        type="submit"
                        disabled={deleteForm.formState.isSubmitting}
                        className="btn btn-danger"
                    >
                        {deleteForm.formState.isSubmitting && (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        )}
                        Permanently Delete My Account
                    </button>
                </form>
            </section>
        </div>
    );
};

/** Opt-in weekly email of the user's own pipeline. Saved as soon as it changes. */
function WeeklySummarySetting({ user, setUser }) {
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const enabled = Boolean(user?.weekly_summary);

    const toggle = async (next) => {
        setSaving(true);
        setError(null);
        try {
            setUser(await updateProfile({ weekly_summary: next }));
        } catch (err) {
            setError(getErrorMessage(err, "Could not save this setting."));
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="card p-5 sm:p-6" aria-labelledby="summary-h">
            <h2 id="summary-h" className="font-bold text-base text-on-surface mb-1">
                Weekly email summary
            </h2>
            <p className="text-sm text-on-surface-variant mb-4">
                Once a week: your upcoming interviews, reminders due, adverts closing and applications
                with no movement for three weeks. Sent to {user?.email}. Off unless you turn it on.
            </p>
            <label className="flex items-center gap-3 min-h-11 cursor-pointer w-fit">
                <input
                    type="checkbox"
                    checked={enabled}
                    disabled={saving}
                    onChange={(e) => toggle(e.target.checked)}
                    className="w-5 h-5 accent-(--primary)"
                />
                <span className="text-sm font-semibold text-on-surface">Email me a weekly summary</span>
                {saving && <Loader2 className="w-4 h-4 animate-spin text-on-surface-variant" aria-hidden="true" />}
            </label>
            {error && (
                <p role="alert" className="mt-2 text-sm text-error font-medium flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" aria-hidden="true" /> {error}
                </p>
            )}
        </section>
    );
}
