import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    X,
    Mail,
    Lock,
    User,
    ShieldCheck,
    Eye,
    EyeOff,
    AlertCircle,
    Loader2,
    KeyRound,
    ArrowRight,
    CheckCircle2,
} from "lucide-react";
import {
    loginSchema,
    passwordResetRequestSchema,
    passwordResetSchema,
    registerSchema,
} from "../schemas/auth";
import { getPasswordStrength } from "../utils/validation";
import { FormField, inputClass } from "./ui/FormField";
import {
    GoogleSignInButton,
    isGoogleSignInEnabled,
} from "./GoogleSignInButton";
import { useAuth } from "../context/AuthContext";
import {
    confirmPasswordReset,
    getErrorMessage,
    requestPasswordReset,
    verifyRegisterRequest,
} from "../lib/api";
import { setAccessToken, setRefreshToken } from "../lib/tokenStore";
import { Dialog } from "./ui/Dialog";

// ─── Password strength bar (4 segments) ─────────────────────────────────────
function StrengthBar({ score }) {
    const segments = 4;
    const filled = Math.ceil((score / 100) * segments);
    const colors = ["bg-error", "bg-tertiary", "bg-tertiary", "bg-secondary"];
    return (
        <div className="flex gap-1">
            {Array.from({
                length: segments,
            }).map((_, i) => (
                <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i < filled ? colors[Math.min(filled - 1, colors.length - 1)] : "bg-outline-variant/30"}`}
                />
            ))}
        </div>
    );
}

// ─── Requirement row ──────────────────────────────────────────────────────────
function Req({ met, label }) {
    return (
        <span
            className={`flex items-center gap-1 text-xs ${met ? "text-secondary" : "text-outline"}`}
        >
            {met ? (
                <CheckCircle2 className="w-3 h-3" />
            ) : (
                <span className="w-3 h-3 flex items-center justify-center text-xs">
                    ○
                </span>
            )}
            {label}
        </span>
    );
}

// ─── Brand panel (left side on wider modal) ───────────────────────────────────
// Flat solid brand surface: --primary fill with --on-primary text (AA in both themes).
function BrandPanel() {
    return (
        <div className="hidden sm:flex flex-col justify-between p-8 w-56 shrink-0 bg-primary text-on-primary">
            <div>
                <div className="flex items-center gap-2 mb-6">
                    <ShieldCheck className="w-6 h-6" aria-hidden="true" />
                    <span className="font-display text-2xl font-extrabold">iApply</span>
                </div>
                <p className="text-sm leading-relaxed">
                    A free place to keep track of every application, interview and offer.
                </p>
            </div>
            <ul className="space-y-3 text-sm">
                {["Private to your account", "Email-verified sign-up", "Free to use"].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        {t}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export const AuthModal = ({ isOpen, onClose, hideClose = false }) => {
    const {
        login,
        loginWithGoogle,
        register: registerUser,
        refreshUser,
    } = useAuth();
    const [awaitingVerification, setAwaitingVerification] = useState(false);
    const [verificationEmail, setVerificationEmail] = useState(null);
    const [verificationCode, setVerificationCode] = useState("");
    const [mode, setMode] = useState("login");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [serverError, setServerError] = useState(null);
    const [serverSuccess, setServerSuccess] = useState(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const verifyingRef = useRef(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [resetStep, setResetStep] = useState(null);
    const [resetEmail, setResetEmail] = useState("");
    const [resetCode, setResetCode] = useState("");

    const loginForm = useForm({
        resolver: zodResolver(loginSchema),
        mode: "onBlur",
    });

    const registerForm = useForm({
        resolver: zodResolver(registerSchema),
        mode: "onBlur",
    });

    const resetRequestForm = useForm({
        resolver: zodResolver(passwordResetRequestSchema),
        mode: "onBlur",
    });

    const resetPasswordForm = useForm({
        resolver: zodResolver(passwordResetSchema),
        mode: "onBlur",
    });

    const watchedPassword = registerForm.watch("password") || "";
    const passwordStrength = getPasswordStrength(watchedPassword);

    const switchMode = (next) => {
        setMode(next);
        setResetStep(null);
        setResetCode("");
        setServerError(null);
        setServerSuccess(null);
        loginForm.clearErrors();
        registerForm.clearErrors();
        resetRequestForm.clearErrors();
        resetPasswordForm.clearErrors();
    };

    const startPasswordReset = () => {
        setServerError(null);
        setServerSuccess(null);
        setResetStep("request");
        resetRequestForm.reset({ email: loginForm.getValues("email") || "" });
    };

    const onResetRequestSubmit = resetRequestForm.handleSubmit(
        async (values) => {
            setServerError(null);
            setServerSuccess(null);
            try {
                await requestPasswordReset(values.email);
                setResetEmail(values.email.trim().toLowerCase());
                setResetStep("code");
            } catch (err) {
                setServerError(
                    getErrorMessage(
                        err,
                        "Could not send a reset code. Please try again."
                    )
                );
            }
        }
    );

    const onResetCodeSubmit = () => {
        if (resetCode.length < 6) {
            setServerError("Enter the 6-digit code from your email.");
            return;
        }
        setServerError(null);
        setResetStep("password");
    };

    const onResetPasswordSubmit = resetPasswordForm.handleSubmit(
        async (values) => {
            setServerError(null);
            try {
                await confirmPasswordReset({
                    email: resetEmail,
                    code: resetCode,
                    password: values.password,
                    password2: values.password2,
                });
                loginForm.setValue("email", resetEmail, {
                    shouldValidate: true,
                });
                resetPasswordForm.reset();
                setResetCode("");
                setResetStep(null);
                setServerError(null);
                setServerSuccess(
                    "Password updated. Sign in with your new password."
                );
            } catch (err) {
                setServerError(
                    getErrorMessage(
                        err,
                        "Could not reset your password. Please try again."
                    )
                );
            }
        }
    );

    const handleGoogleCredential = async (credential) => {
        setServerError(null);
        setServerSuccess(null);
        setGoogleLoading(true);
        try {
            await loginWithGoogle(credential);
            loginForm.reset();
            registerForm.reset();
            onClose();
        } catch (err) {
            setServerError(
                getErrorMessage(
                    err,
                    "Could not sign in with Google. Please try again."
                )
            );
        } finally {
            setGoogleLoading(false);
        }
    };

    const onLoginSubmit = loginForm.handleSubmit(async (values) => {
        setServerError(null);
        setServerSuccess(null);
        try {
            await login(values.email, values.password);
            onClose();
            loginForm.reset();
        } catch (err) {
            setServerError(getErrorMessage(err, "Invalid email or password."));
        }
    });

    const onRegisterSubmit = registerForm.handleSubmit(async (values) => {
        setServerError(null);
        setServerSuccess(null);
        try {
            await registerUser(values);
            setVerificationEmail(values.email);
            setAwaitingVerification(true);
        } catch (err) {
            setServerError(
                getErrorMessage(
                    err,
                    "Could not create your account. Please try again."
                )
            );
        }
    });

    // Mail a fresh code. The register endpoint replaces any pending code for the email, so this
    // simply repeats the registration request with the values already entered.
    const [resendState, setResendState] = useState("idle"); // idle | sending | sent
    const onResendCode = async () => {
        if (resendState === "sending") return;
        setServerError(null);
        setResendState("sending");
        try {
            await registerUser(registerForm.getValues());
            setVerificationCode("");
            setResendState("sent");
            setTimeout(() => setResendState("idle"), 30000);
        } catch (err) {
            setResendState("idle");
            setServerError(
                getErrorMessage(err, "Could not send a new code. Please try again in a moment.")
            );
        }
    };

    const onVerifySubmit = async () => {
        if (!verificationEmail || verifyingRef.current || isVerifying) return;
        verifyingRef.current = true;
        setServerError(null);
        setServerSuccess(null);
        setIsVerifying(true);
        try {
            const data = await verifyRegisterRequest({
                email: verificationEmail,
                code: verificationCode,
            });
            if (data.access) setAccessToken(data.access);
            if (data.refresh) setRefreshToken(data.refresh);
            await refreshUser();
            setAwaitingVerification(false);
            setVerificationEmail(null);
            setVerificationCode("");
            registerForm.reset();
            onClose();
        } catch (err) {
            setServerError(
                getErrorMessage(
                    err,
                    "Verification failed. Please check the code and try again."
                )
            );
        } finally {
            verifyingRef.current = false;
            setIsVerifying(false);
        }
    };

    const isSubmitting =
        resetStep === "request"
            ? resetRequestForm.formState.isSubmitting
            : resetStep === "password"
              ? resetPasswordForm.formState.isSubmitting
              : mode === "login"
                ? loginForm.formState.isSubmitting
                : registerForm.formState.isSubmitting;

    // Helper: is field touched + dirty + no error
    const lf = loginForm.formState;
    const rf = registerForm.formState;
    const loginValid = {
        email: lf.touchedFields.email && !lf.errors.email,
        password: lf.touchedFields.password && !lf.errors.password,
    };

    const regValid = {
        first_name: rf.touchedFields.first_name && !rf.errors.first_name,
        last_name: rf.touchedFields.last_name && !rf.errors.last_name,
        email: rf.touchedFields.email && !rf.errors.email,
        password:
            rf.touchedFields.password &&
            !rf.errors.password &&
            watchedPassword.length > 0,
        password2: rf.touchedFields.password2 && !rf.errors.password2,
    };

    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            labelledBy="auth-title"
            dismissible={!hideClose}
            className="auth-dialog"
        >
            <h1 id="auth-title" className="sr-only">
                {resetStep
                    ? "Reset your password"
                    : awaitingVerification
                      ? "Verify your email"
                      : mode === "login"
                        ? "Sign in to iApply"
                        : "Create your iApply account"}
            </h1>
            <div className="relative flex flex-1 min-h-0">
                {/* Brand panel */}
                <BrandPanel />

                {/* Main panel */}
                <div className="flex flex-col flex-1 min-w-0 min-h-0">
                    {/* Mobile-only header strip */}
                    <div className="sm:hidden relative px-5 py-4 shrink-0 bg-primary text-on-primary">
                        {!hideClose && (
                            <button
                                type="button"
                                onClick={onClose}
                                className="absolute top-1 inset-e-1 z-10 grid place-items-center w-11 h-11 rounded-full hover:bg-black/15 transition-colors"
                                aria-label="Close"
                            >
                                <X className="w-4 h-4" aria-hidden="true" />
                            </button>
                        )}
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                            <span className="font-display text-xl font-extrabold">iApply</span>
                        </div>
                        <p className="text-sm mt-0.5">
                            {mode === "login"
                                ? "Sign in to your pipeline"
                                : "Create your free account"}
                        </p>
                    </div>

                    {/* Tab switcher */}
                    <div className="flex border-b border-outline-variant/30 bg-surface-container-low shrink-0">
                        {["login", "register"].map((m) => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => switchMode(m)}
                                aria-pressed={mode === m}
                                className={`flex-1 min-h-12 py-3 text-sm font-semibold transition-colors border-b-2 ${mode === m ? "border-primary text-accent bg-surface-container-lowest" : "border-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container"}`}
                            >
                                {m === "login" ? "Sign In" : "Create Account"}
                            </button>
                        ))}
                        {!hideClose && (
                            <button
                                type="button"
                                onClick={onClose}
                                className="hidden sm:grid place-items-center w-12 shrink-0 text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
                                aria-label="Close"
                            >
                                <X className="w-4 h-4" aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    {/* ── SIGN IN FORM ──────────────────────────────────────────────────── */}
                    {mode === "login" && resetStep === "request" ? (
                        <form
                            onSubmit={onResetRequestSubmit}
                            className="p-6 space-y-4 overflow-y-auto flex-1"
                            noValidate
                        >
                            <div className="mb-2">
                                <h2 className="text-base font-bold text-on-surface">
                                    Reset your password
                                </h2>
                                <p className="text-xs text-on-surface-variant mt-0.5">
                                    Enter your email and we will send you a
                                    reset code.
                                </p>
                            </div>
                            {serverError && (
                                <div role="alert" className="p-3 bg-error-container text-on-error-container rounded-xl text-sm font-medium flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                    <span>{serverError}</span>
                                </div>
                            )}
                            <FormField
                                label="Email Address"
                                required
                                icon={<Mail className="w-4 h-4" />}
                                error={
                                    resetRequestForm.formState.errors.email
                                        ?.message
                                }
                            >
                                <input
                                    type="email"
                                    autoComplete="email"
                                    placeholder="alex@example.com"
                                    className={inputClass(
                                        !!resetRequestForm.formState.errors
                                            .email,
                                        true
                                    )}
                                    {...resetRequestForm.register("email")}
                                />
                            </FormField>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="btn btn-primary w-full"
                            >
                                {isSubmitting ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Mail className="w-4 h-4" />
                                )}
                                {isSubmitting
                                    ? "Sending code…"
                                    : "Send reset code"}
                            </button>
                            <button
                                type="button"
                                onClick={() => setResetStep(null)}
                                className="btn btn-ghost w-full"
                            >
                                Back to sign in
                            </button>
                        </form>
                    ) : mode === "login" && resetStep === "code" ? (
                        <div className="p-6 space-y-5 overflow-y-auto flex-1">
                            <div className="flex flex-col items-center text-center gap-3 pt-2">
                                <div className="w-14 h-14 rounded-2xl bg-primary-container text-on-primary-container flex items-center justify-center shadow-sm">
                                    <KeyRound className="w-7 h-7" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-on-surface">
                                        Check your inbox
                                    </h2>
                                    <p className="text-xs text-on-surface-variant mt-1 max-w-[260px] mx-auto leading-relaxed">
                                        Enter the 6-digit code sent to{" "}
                                        <span className="font-semibold text-on-surface">
                                            {resetEmail}
                                        </span>
                                        .
                                    </p>
                                </div>
                            </div>
                            <FormField
                                label="Reset Code"
                                required
                                icon={<Mail className="w-4 h-4" />}
                                error={undefined}
                            >
                                <input
                                    type="text"
                                    name="reset-code"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    pattern="[0-9]{6}"
                                    enterKeyHint="done"
                                    maxLength={6}
                                    placeholder="123456"
                                    className={`${inputClass(false)} text-center tracking-[0.3em] text-lg font-bold`}
                                    value={resetCode}
                                    onChange={(e) =>
                                        setResetCode(
                                            e.target.value.replace(/\D/g, "")
                                        )
                                    }
                                />
                            </FormField>
                            {serverError && (
                                <div role="alert" className="p-3 bg-error-container text-on-error-container rounded-xl text-sm font-medium flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                    <span>{serverError}</span>
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={onResetCodeSubmit}
                                disabled={resetCode.length < 6}
                                className="btn btn-primary w-full"
                            >
                                <CheckCircle2 className="w-4 h-4" />
                                Verify code
                            </button>
                            <button
                                type="button"
                                onClick={() => setResetStep("request")}
                                className="btn btn-ghost w-full"
                            >
                                Request a new code
                            </button>
                        </div>
                    ) : mode === "login" && resetStep === "password" ? (
                        <form
                            onSubmit={onResetPasswordSubmit}
                            className="p-6 space-y-4 overflow-y-auto flex-1"
                            noValidate
                        >
                            <div className="mb-2">
                                <h2 className="text-base font-bold text-on-surface">
                                    Choose a new password
                                </h2>
                                <p className="text-xs text-on-surface-variant mt-0.5">
                                    Create your new password, then sign in
                                    again.
                                </p>
                            </div>
                            {serverError && (
                                <div role="alert" className="p-3 bg-error-container text-on-error-container rounded-xl text-sm font-medium flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                    <span>{serverError}</span>
                                </div>
                            )}
                            <FormField
                                label="New Password"
                                required
                                icon={<Lock className="w-4 h-4" />}
                                error={
                                    resetPasswordForm.formState.errors.password
                                        ?.message
                                }
                            >
                                <input
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="new-password"
                                    placeholder="••••••••••••"
                                    className={inputClass(
                                        !!resetPasswordForm.formState.errors
                                            .password,
                                        true
                                    )}
                                    {...resetPasswordForm.register("password")}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="pw-toggle"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-4 h-4" />
                                    ) : (
                                        <Eye className="w-4 h-4" />
                                    )}
                                </button>
                            </FormField>
                            <FormField
                                label="Confirm New Password"
                                required
                                icon={<Lock className="w-4 h-4" />}
                                error={
                                    resetPasswordForm.formState.errors.password2
                                        ?.message
                                }
                            >
                                <input
                                    type={showConfirm ? "text" : "password"}
                                    autoComplete="new-password"
                                    placeholder="••••••••••••"
                                    className={inputClass(
                                        !!resetPasswordForm.formState.errors
                                            .password2,
                                        true
                                    )}
                                    {...resetPasswordForm.register("password2")}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirm((v) => !v)}
                                    className="pw-toggle"
                                    aria-label={
                                        showConfirm
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showConfirm ? (
                                        <EyeOff className="w-4 h-4" />
                                    ) : (
                                        <Eye className="w-4 h-4" />
                                    )}
                                </button>
                            </FormField>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="btn btn-primary w-full"
                            >
                                {isSubmitting ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <ArrowRight className="w-4 h-4" />
                                )}
                                {isSubmitting
                                    ? "Updating password…"
                                    : "Update password"}
                            </button>
                        </form>
                    ) : mode === "login" ? (
                        <form
                            onSubmit={onLoginSubmit}
                            className="p-6 space-y-4 overflow-y-auto flex-1"
                            noValidate
                        >
                            <div className="mb-2">
                                <h2 className="text-base font-bold text-on-surface">
                                    Welcome back
                                </h2>
                                <p className="text-xs text-on-surface-variant mt-0.5">
                                    Sign in to access your application pipeline.
                                </p>
                            </div>

                            {serverSuccess && (
                                <div role="status" className="p-3 bg-secondary-container text-on-secondary-container rounded-xl text-sm font-medium flex items-start gap-2">
                                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                                    <span>{serverSuccess}</span>
                                </div>
                            )}

                            {serverError && (
                                <div role="alert" className="p-3 bg-error-container text-on-error-container rounded-xl text-sm font-medium flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                    <span>{serverError}</span>
                                </div>
                            )}

                            <FormField
                                label="Email Address"
                                required
                                icon={<Mail className="w-4 h-4" />}
                                error={lf.errors.email?.message}
                                valid={loginValid.email}
                            >
                                <input
                                    type="email"
                                    autoComplete="email"
                                    placeholder="alex@example.com"
                                    className={inputClass(
                                        !!lf.errors.email,
                                        true,
                                        loginValid.email
                                    )}
                                    {...loginForm.register("email")}
                                />
                            </FormField>

                            <FormField
                                label="Password"
                                required
                                icon={<Lock className="w-4 h-4" />}
                                error={lf.errors.password?.message}
                                valid={loginValid.password}
                            >
                                <input
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="current-password"
                                    placeholder="••••••••••••"
                                    className={inputClass(
                                        !!lf.errors.password,
                                        true,
                                        loginValid.password
                                    )}
                                    {...loginForm.register("password")}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="pw-toggle"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-4 h-4" />
                                    ) : (
                                        <Eye className="w-4 h-4" />
                                    )}
                                </button>
                            </FormField>

                            <button
                                type="submit"
                                disabled={isSubmitting || googleLoading}
                                className="btn btn-primary w-full"
                            >
                                {isSubmitting ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <ArrowRight className="w-4 h-4" />
                                )}
                                {isSubmitting
                                    ? "Signing in…"
                                    : "Sign In Securely"}
                            </button>

                            {isGoogleSignInEnabled && (
                                <>
                                    <div className="relative flex items-center py-1">
                                        <div className="flex-grow border-t border-outline-variant/40" />
                                        <span className="mx-3 shrink-0 text-xs font-medium uppercase tracking-wider text-on-surface-variant">
                                            or
                                        </span>
                                        <div className="flex-grow border-t border-outline-variant/40" />
                                    </div>
                                    <GoogleSignInButton
                                        mode="login"
                                        disabled={isSubmitting || googleLoading}
                                        onCredential={handleGoogleCredential}
                                        onError={(msg) => setServerError(msg)}
                                    />
                                </>
                            )}

                            <button
                                type="button"
                                onClick={startPasswordReset}
                                className="w-full min-h-11 text-sm text-accent font-semibold hover:underline"
                            >
                                Forgot your password?
                            </button>

                            <p className="text-center text-xs text-on-surface-variant pt-1">
                                No account?{" "}
                                <button
                                    type="button"
                                    onClick={() => switchMode("register")}
                                    className="text-accent font-semibold underline underline-offset-2 min-h-11 px-1"
                                >
                                    Create one free
                                </button>
                            </p>
                        </form>
                    ) : !awaitingVerification /* ── CREATE ACCOUNT FORM ─────────────────────────────────────────── */ ? (
                        <form
                            onSubmit={onRegisterSubmit}
                            className="p-6 space-y-4 overflow-y-auto flex-1"
                            noValidate
                        >
                            <div className="mb-2">
                                <h2 className="text-base font-bold text-on-surface">
                                    Create your account
                                </h2>
                                <p className="text-xs text-on-surface-variant mt-0.5">
                                    Free forever. No credit card needed.
                                </p>
                            </div>

                            {serverError && (
                                <div role="alert" className="p-3 bg-error-container text-on-error-container rounded-xl text-sm font-medium flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                    <span>{serverError}</span>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-3">
                                <FormField
                                    label="First Name"
                                    required
                                    icon={<User className="w-4 h-4" />}
                                    error={rf.errors.first_name?.message}
                                    valid={regValid.first_name}
                                >
                                    <input
                                        type="text"
                                        autoComplete="given-name"
                                        placeholder="Alex"
                                        className={inputClass(
                                            !!rf.errors.first_name,
                                            true,
                                            regValid.first_name
                                        )}
                                        {...registerForm.register("first_name")}
                                    />
                                </FormField>
                                <FormField
                                    label="Last Name"
                                    required
                                    error={rf.errors.last_name?.message}
                                    valid={regValid.last_name}
                                >
                                    <input
                                        type="text"
                                        autoComplete="family-name"
                                        placeholder="Rivers"
                                        className={inputClass(
                                            !!rf.errors.last_name,
                                            false,
                                            regValid.last_name
                                        )}
                                        {...registerForm.register("last_name")}
                                    />
                                </FormField>
                            </div>

                            <FormField
                                label="Email Address"
                                required
                                icon={<Mail className="w-4 h-4" />}
                                error={rf.errors.email?.message}
                                valid={regValid.email}
                            >
                                <input
                                    type="email"
                                    autoComplete="email"
                                    placeholder="alex@example.com"
                                    className={inputClass(
                                        !!rf.errors.email,
                                        true,
                                        regValid.email
                                    )}
                                    {...registerForm.register("email")}
                                />
                            </FormField>

                            {/* Password + strength */}
                            <div className="space-y-2">
                                <FormField
                                    label="Password"
                                    required
                                    icon={<Lock className="w-4 h-4" />}
                                    error={rf.errors.password?.message}
                                    valid={regValid.password}
                                >
                                    <input
                                        type={
                                            showPassword ? "text" : "password"
                                        }
                                        autoComplete="new-password"
                                        placeholder="••••••••••••"
                                        className={inputClass(
                                            !!rf.errors.password,
                                            true,
                                            regValid.password
                                        )}
                                        {...registerForm.register("password")}
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword((v) => !v)
                                        }
                                        className="pw-toggle"
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                </FormField>

                                {watchedPassword.length > 0 && (
                                    <div className="px-1 space-y-2">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-on-surface-variant font-medium">
                                                Strength
                                            </span>
                                            <span
                                                className="font-bold"
                                                style={{
                                                    color: passwordStrength.color,
                                                }}
                                            >
                                                {passwordStrength.label}
                                            </span>
                                        </div>
                                        <StrengthBar
                                            score={passwordStrength.score}
                                        />
                                        <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-0.5">
                                            <Req
                                                met={
                                                    passwordStrength.hasMinLength
                                                }
                                                label="8+ characters"
                                            />
                                            <Req
                                                met={
                                                    passwordStrength.hasUppercase
                                                }
                                                label="Uppercase letter"
                                            />
                                            <Req
                                                met={passwordStrength.hasNumber}
                                                label="Number"
                                            />
                                            <Req
                                                met={
                                                    passwordStrength.hasSpecialChar
                                                }
                                                label="Special symbol"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <FormField
                                label="Confirm Password"
                                required
                                icon={<Lock className="w-4 h-4" />}
                                error={rf.errors.password2?.message}
                                valid={regValid.password2}
                            >
                                <input
                                    type={showConfirm ? "text" : "password"}
                                    autoComplete="new-password"
                                    placeholder="••••••••••••"
                                    className={inputClass(
                                        !!rf.errors.password2,
                                        true,
                                        regValid.password2
                                    )}
                                    {...registerForm.register("password2")}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirm((v) => !v)}
                                    className="pw-toggle"
                                    aria-label={
                                        showConfirm
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showConfirm ? (
                                        <EyeOff className="w-4 h-4" />
                                    ) : (
                                        <Eye className="w-4 h-4" />
                                    )}
                                </button>
                            </FormField>

                            <p className="text-xs text-on-surface-variant leading-snug">
                                By creating an account you agree to keep your
                                credentials confidential. iApply never shares
                                your application data with third parties.
                            </p>

                            <button
                                type="submit"
                                disabled={isSubmitting || googleLoading}
                                className="btn btn-primary w-full"
                            >
                                {isSubmitting ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <ArrowRight className="w-4 h-4" />
                                )}
                                {isSubmitting
                                    ? "Creating account…"
                                    : "Create iApply Account"}
                            </button>

                            {isGoogleSignInEnabled && (
                                <>
                                    <div className="relative flex items-center py-1">
                                        <div className="flex-grow border-t border-outline-variant/40" />
                                        <span className="mx-3 shrink-0 text-xs font-medium uppercase tracking-wider text-on-surface-variant">
                                            or
                                        </span>
                                        <div className="flex-grow border-t border-outline-variant/40" />
                                    </div>
                                    <GoogleSignInButton
                                        mode="register"
                                        disabled={isSubmitting || googleLoading}
                                        onCredential={handleGoogleCredential}
                                        onError={(msg) => setServerError(msg)}
                                    />
                                </>
                            )}
                        </form> /* ── EMAIL VERIFICATION STEP ──────────────────────────────────────── */
                    ) : (
                        <div className="p-6 space-y-5 overflow-y-auto flex-1">
                            <div className="flex flex-col items-center text-center gap-3 pt-2">
                                <div className="w-14 h-14 rounded-2xl bg-primary-container text-on-primary-container flex items-center justify-center shadow-sm">
                                    <KeyRound className="w-7 h-7" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-on-surface">
                                        Check your inbox
                                    </h2>
                                    <p className="text-xs text-on-surface-variant mt-1 max-w-[260px] mx-auto leading-relaxed">
                                        We sent a 6-digit code to{" "}
                                        <span className="font-semibold text-on-surface">
                                            {verificationEmail}
                                        </span>
                                        . Enter it below to complete signup.
                                    </p>
                                </div>
                            </div>

                            <FormField
                                label="Verification Code"
                                required
                                icon={<Mail className="w-4 h-4" />}
                                error={undefined}
                            >
                                <input
                                    type="text"
                                    name="verification-code"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    pattern="[0-9]{6}"
                                    enterKeyHint="done"
                                    placeholder="123456"
                                    maxLength={6}
                                    className={`${inputClass(false)} text-center tracking-[0.3em] text-lg font-bold`}
                                    value={verificationCode}
                                    onChange={(e) =>
                                        setVerificationCode(
                                            e.target.value.replace(/\D/g, "")
                                        )
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229 && verificationCode.length === 6) {
                                            e.preventDefault();
                                            onVerifySubmit();
                                        }
                                    }}
                                />
                            </FormField>

                            {serverError && (
                                <div role="alert" className="p-3 bg-error-container text-on-error-container rounded-xl text-sm font-medium flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                    <span>{serverError}</span>
                                </div>
                            )}

                            <div className="flex flex-col gap-2">
                                <button
                                    type="button"
                                    onClick={onVerifySubmit}
                                    disabled={
                                        verificationCode.length < 6 ||
                                        isVerifying
                                    }
                                    className="btn btn-primary w-full"
                                >
                                    {isVerifying ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <CheckCircle2 className="w-4 h-4" />
                                    )}
                                    {isVerifying
                                        ? "Verifying…"
                                        : "Verify & Continue"}
                                </button>
                                <button
                                    type="button"
                                    onClick={onResendCode}
                                    disabled={resendState !== "idle" || isVerifying}
                                    className="btn btn-ghost w-full"
                                >
                                    {resendState === "sending" ? "Sending…" : resendState === "sent" ? "New code sent" : "Send a new code"}
                                </button>
                                <p role="status" className="sr-only">
                                    {resendState === "sent" ? "A new code was sent to your email." : ""}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAwaitingVerification(false);
                                        setVerificationEmail(null);
                                        setServerError(null);
                                    }}
                                    className="btn btn-ghost w-full"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Dialog>
    );
};
