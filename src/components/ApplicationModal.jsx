import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    X,
    Building2,
    Briefcase,
    Calendar,
    Tag,
    FileText,
    Link2,
    Trash2,
    AlertCircle,
    Loader2,
    Plus,
    CheckCircle2,
    Check,
    Globe,
    DollarSign,
    Pencil,
    ArrowLeft,
} from "lucide-react";
import { applicationSchema } from "../schemas/application";
import { FormField, inputClass } from "./ui/FormField";
import { Dialog } from "./ui/Dialog";
import { STATUS_STYLE } from "./ui/Status";
import { useData } from "../context/DataContext";
import { getErrorMessage } from "../lib/api";
import {
    CHANNEL_LABELS,
    STATUS_LABELS,
    STATUS_ORDER,
    WORK_MODEL_LABELS,
    JOB_TYPE_LABELS,
} from "../types/api";

const blankValues = () => ({
    company_name: "",
    role_title: "",
    channel: "company_site",
    source_detail: "",
    work_model: "",
    job_type: "",
    monthly_salary: "",
    date_applied: new Date().toLocaleDateString("en-CA"),
    resume_version: "",
    notes: "",
});

function DetailRow({ icon: Icon, label, value }) {
    if (!value) return null;
    return (
        <div className="flex items-start gap-3 py-2.5 border-b border-outline-variant last:border-0">
            <div className="w-8 h-8 rounded-lg bg-surface-container grid place-items-center shrink-0">
                <Icon className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
            </div>
            <div className="min-w-0">
                <dt className="text-xs font-semibold text-on-surface-variant">{label}</dt>
                <dd className="text-sm font-medium text-on-surface mt-0.5 break-words">{value}</dd>
            </div>
        </div>
    );
}

/** Pick-a-status chips. Selected = filled + check icon + aria-pressed (not colour alone). */
function StatusPicker({ value, onPick, disabled, legend }) {
    return (
        <fieldset>
            <legend className="text-sm font-semibold text-on-surface-variant mb-2">{legend}</legend>
            <div className="flex flex-wrap gap-2">
                {STATUS_ORDER.map((s) => {
                    const st = STATUS_STYLE[s];
                    const active = value === s;
                    return (
                        <button
                            key={s}
                            type="button"
                            disabled={disabled}
                            aria-pressed={active}
                            onClick={() => onPick(s)}
                            className={`inline-flex items-center gap-1.5 min-h-11 px-3.5 text-sm font-semibold rounded-full border-2 transition-colors disabled:opacity-50 ${st.badge} ${active ? `${st.edge} shadow-xs` : "border-transparent opacity-80 hover:opacity-100"}`}
                        >
                            {active ? (
                                <Check className="w-4 h-4" aria-hidden="true" />
                            ) : (
                                <st.Icon className="w-4 h-4" aria-hidden="true" />
                            )}
                            {STATUS_LABELS[s]}
                        </button>
                    );
                })}
            </div>
        </fieldset>
    );
}

export const ApplicationModal = ({
    isOpen,
    onClose,
    applicationToEdit,
    initialStatus = "applied",
}) => {
    const { addApplication, editApplication, removeApplication, changeStatus } = useData();
    const [serverError, setServerError] = useState(null);
    const [statusUpdating, setStatusUpdating] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [newStatus, setNewStatus] = useState(initialStatus);
    // isEditing: false = read-only overview; true = edit form
    const [isEditing, setIsEditing] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting, touchedFields },
    } = useForm({
        resolver: zodResolver(applicationSchema),
        defaultValues: blankValues(),
    });

    useEffect(() => {
        if (!isOpen) return;

        if (applicationToEdit) {
            reset({
                company_name: applicationToEdit.company_name,
                role_title: applicationToEdit.role_title,
                channel: applicationToEdit.channel,
                source_detail: applicationToEdit.source_detail,
                work_model: applicationToEdit.work_model || "",
                job_type: applicationToEdit.job_type || "",
                monthly_salary: applicationToEdit.monthly_salary || "",
                date_applied: applicationToEdit.date_applied,
                resume_version: applicationToEdit.resume_version,
                notes: applicationToEdit.notes,
            });
            setIsEditing(false);
        } else {
            reset(blankValues());
            setIsEditing(true);
        }
        setServerError(null);
        setConfirmDelete(false);
        setNewStatus(initialStatus);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [applicationToEdit?.id, isOpen, reset, initialStatus]);

    const onSubmit = handleSubmit(async (values) => {
        setServerError(null);
        try {
            if (applicationToEdit) {
                await editApplication(applicationToEdit.id, values);
            } else {
                const created = await addApplication(values);
                if (newStatus !== "applied") {
                    await changeStatus(created.id, newStatus);
                }
            }
            onClose();
        } catch (err) {
            setServerError(getErrorMessage(err, "Could not save this application."));
        }
    });

    const handleStatusChange = async (status) => {
        if (!applicationToEdit) return;
        setStatusUpdating(true);
        setServerError(null);
        try {
            await changeStatus(applicationToEdit.id, status);
        } catch (err) {
            setServerError(getErrorMessage(err, "Could not update status."));
        } finally {
            setStatusUpdating(false);
        }
    };

    const handleDelete = async () => {
        if (!applicationToEdit) return;
        try {
            await removeApplication(applicationToEdit.id);
            onClose();
        } catch (err) {
            setServerError(getErrorMessage(err, "Could not delete this application."));
        }
    };

    const isValid = (field) => touchedFields[field] && !errors[field];

    const errorBanner = serverError && (
        <div
            role="alert"
            className="p-3 bg-error-container text-on-error-container rounded-xl text-sm font-medium flex items-start gap-2"
        >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{serverError}</span>
        </div>
    );

    const deleteControls = (
        <>
            {confirmDelete ? (
                <div className="flex gap-2 animate-fade-in" role="group" aria-label="Confirm deletion">
                    <button type="button" onClick={handleDelete} className="btn btn-danger">
                        <Trash2 className="w-4 h-4" aria-hidden="true" /> Confirm delete
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(false)} className="btn btn-ghost">
                        Keep
                    </button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="btn bg-error-container text-on-error-container hover:bg-error-container/70"
                >
                    <Trash2 className="w-4 h-4" aria-hidden="true" /> Delete
                </button>
            )}
        </>
    );

    // ─── Read-only overview panel ────────────────────────────────────────────
    const renderOverviewPanel = () => (
        <div className="flex flex-col flex-1 min-h-0">
            <div className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-6">
                {errorBanner}

                <StatusPicker
                    legend="Current status"
                    value={applicationToEdit.current_status}
                    disabled={statusUpdating}
                    onPick={handleStatusChange}
                />

                {applicationToEdit.status_events?.length > 0 && (
                    <section aria-labelledby="timeline-h">
                        <h2 id="timeline-h" className="text-sm font-semibold text-on-surface-variant mb-3">
                            Status timeline
                        </h2>
                        <ol className="relative ms-2 border-s-2 border-outline-variant space-y-3">
                            {applicationToEdit.status_events
                                .slice()
                                .reverse()
                                .map((ev) => {
                                    const st = STATUS_STYLE[ev.status] ?? STATUS_STYLE.withdrawn;
                                    return (
                                        <li key={ev.id} className="ps-5 relative">
                                            <span
                                                aria-hidden="true"
                                                className={`absolute -start-2.25 top-0.5 w-4 h-4 rounded-full grid place-items-center ring-4 ring-surface-container-lowest ${st.dot}`}
                                            >
                                                <st.Icon className="w-2.5 h-2.5 text-on-primary" />
                                            </span>
                                            <p className="text-sm font-semibold text-on-surface">
                                                {STATUS_LABELS[ev.status]}
                                            </p>
                                            <p className="text-xs text-on-surface-variant">
                                                <time dateTime={ev.occurred_at}>
                                                    {new Date(ev.occurred_at).toLocaleDateString()}
                                                </time>
                                            </p>
                                        </li>
                                    );
                                })}
                        </ol>
                    </section>
                )}

                <section aria-labelledby="details-h">
                    <h2 id="details-h" className="text-sm font-semibold text-on-surface-variant mb-1">
                        Application details
                    </h2>
                    <dl>
                        <DetailRow icon={Building2} label="Company" value={applicationToEdit.company_name} />
                        <DetailRow icon={Briefcase} label="Role" value={applicationToEdit.role_title} />
                        <DetailRow icon={Calendar} label="Date applied" value={applicationToEdit.date_applied} />
                        <DetailRow icon={Tag} label="Applied via" value={CHANNEL_LABELS[applicationToEdit.channel]} />
                        <DetailRow icon={Globe} label="Work model" value={applicationToEdit.work_model ? WORK_MODEL_LABELS[applicationToEdit.work_model] : null} />
                        <DetailRow icon={Briefcase} label="Job type" value={applicationToEdit.job_type ? JOB_TYPE_LABELS[applicationToEdit.job_type] : null} />
                        <DetailRow icon={DollarSign} label="Monthly salary" value={applicationToEdit.monthly_salary ? `$${Number(applicationToEdit.monthly_salary).toLocaleString()}` : null} />
                        <DetailRow icon={Link2} label="Source detail" value={applicationToEdit.source_detail} />
                        <DetailRow icon={FileText} label="Resume version" value={applicationToEdit.resume_version} />
                    </dl>
                </section>

                {applicationToEdit.notes && (
                    <section aria-labelledby="notes-h">
                        <h2 id="notes-h" className="text-sm font-semibold text-on-surface-variant mb-2">
                            Notes
                        </h2>
                        <p className="text-sm text-on-surface leading-relaxed whitespace-pre-wrap bg-surface-container-low rounded-xl p-3">
                            {applicationToEdit.notes}
                        </p>
                    </section>
                )}
            </div>

            <div className="bg-surface-container-lowest border-t border-outline-variant px-5 sm:px-6 py-4 flex flex-wrap items-center gap-2 shrink-0">
                <button type="button" onClick={() => setIsEditing(true)} className="btn btn-primary flex-1">
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                    Edit application
                </button>
                {deleteControls}
            </div>
        </div>
    );

    // ─── Edit form panel ─────────────────────────────────────────────────────
    const renderEditFormPanel = () => (
        <form onSubmit={onSubmit} className="flex flex-col flex-1 min-h-0" noValidate>
            <div className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-6">
                {errorBanner}

                {!applicationToEdit ? (
                    <StatusPicker legend="Starting status" value={newStatus} onPick={setNewStatus} />
                ) : (
                    <StatusPicker
                        legend="Current status"
                        value={applicationToEdit.current_status}
                        disabled={statusUpdating}
                        onPick={handleStatusChange}
                    />
                )}

                <fieldset className="space-y-3">
                    <legend className="text-sm font-semibold text-on-surface-variant mb-1">Core details</legend>
                    <div className="grid grid-cols-1 min-[28rem]:grid-cols-2 gap-3">
                        <FormField label="Company" required icon={<Building2 className="w-4 h-4" />} error={errors.company_name?.message} valid={isValid("company_name")}>
                            <input type="text" autoComplete="organization" placeholder="e.g. Vodafone Ghana" className={inputClass(!!errors.company_name, true, isValid("company_name"))} {...register("company_name")} />
                        </FormField>
                        <FormField label="Role title" required icon={<Briefcase className="w-4 h-4" />} error={errors.role_title?.message} valid={isValid("role_title")}>
                            <input type="text" autoComplete="off" placeholder="e.g. Backend Engineer" className={inputClass(!!errors.role_title, true, isValid("role_title"))} {...register("role_title")} />
                        </FormField>
                    </div>
                    <div className="grid grid-cols-1 min-[28rem]:grid-cols-2 gap-3">
                        <FormField label="Applied via" required icon={<Tag className="w-4 h-4" />} error={errors.channel?.message} valid={isValid("channel")}>
                            <select className={inputClass(!!errors.channel, true, isValid("channel"))} {...register("channel")}>
                                {Object.entries(CHANNEL_LABELS).map(([value, label]) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </select>
                        </FormField>
                        <FormField label="Date applied" required icon={<Calendar className="w-4 h-4" />} error={errors.date_applied?.message} valid={isValid("date_applied")}>
                            <input type="date" className={inputClass(!!errors.date_applied, true, isValid("date_applied"))} {...register("date_applied")} />
                        </FormField>
                    </div>
                </fieldset>

                <fieldset className="space-y-3">
                    <legend className="text-sm font-semibold text-on-surface-variant mb-1">Tracking details</legend>
                    <FormField label="Source detail" icon={<Link2 className="w-4 h-4" />} error={errors.source_detail?.message} valid={isValid("source_detail")} hint="Referrer name, job post URL, or event name">
                        <input type="text" autoComplete="off" placeholder="Optional" className={inputClass(!!errors.source_detail, true, isValid("source_detail"))} {...register("source_detail")} />
                    </FormField>

                    <div className="grid grid-cols-1 min-[28rem]:grid-cols-2 gap-3">
                        <FormField label="Work model" icon={<Globe className="w-4 h-4" />} error={errors.work_model?.message} valid={isValid("work_model")}>
                            <select className={inputClass(!!errors.work_model, true, isValid("work_model"))} {...register("work_model")}>
                                <option value="">Select (optional)</option>
                                {Object.entries(WORK_MODEL_LABELS).map(([value, label]) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </select>
                        </FormField>
                        <FormField label="Job type" icon={<Briefcase className="w-4 h-4" />} error={errors.job_type?.message} valid={isValid("job_type")}>
                            <select className={inputClass(!!errors.job_type, true, isValid("job_type"))} {...register("job_type")}>
                                <option value="">Select (optional)</option>
                                {Object.entries(JOB_TYPE_LABELS).map(([value, label]) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </select>
                        </FormField>
                    </div>

                    <FormField label="Monthly salary" icon={<DollarSign className="w-4 h-4" />} error={errors.monthly_salary?.message} valid={isValid("monthly_salary")}>
                        <input type="number" inputMode="decimal" step="0.01" placeholder="Optional" className={inputClass(!!errors.monthly_salary, true, isValid("monthly_salary"))} {...register("monthly_salary")} />
                    </FormField>

                    <FormField label="Resume version" icon={<FileText className="w-4 h-4" />} error={errors.resume_version?.message} valid={isValid("resume_version")}>
                        <input type="text" autoComplete="off" placeholder="e.g. resume_v3_backend.pdf" className={inputClass(!!errors.resume_version, true, isValid("resume_version"))} {...register("resume_version")} />
                    </FormField>

                    <FormField label="Notes" error={errors.notes?.message}>
                        <textarea
                            rows={3}
                            placeholder="Anything worth remembering about this application…"
                            className={`${inputClass(!!errors.notes, false)} field-sizing-content min-h-24 resize-y`}
                            {...register("notes")}
                        />
                    </FormField>
                </fieldset>
            </div>

            <div className="bg-surface-container-lowest border-t border-outline-variant px-5 sm:px-6 py-4 flex flex-wrap items-center gap-2 shrink-0">
                {applicationToEdit && (
                    <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="btn btn-ghost"
                        aria-label="Back to overview"
                    >
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                )}
                <button type="submit" disabled={isSubmitting} className="btn btn-primary flex-1">
                    {isSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    )}
                    {isSubmitting
                        ? applicationToEdit ? "Saving…" : "Adding…"
                        : applicationToEdit ? "Save changes" : "Add application"}
                </button>
                {applicationToEdit && deleteControls}
            </div>
        </form>
    );

    return (
        <Dialog open={isOpen} onClose={onClose} labelledBy="app-modal-title" size="lg">
            <div className="bg-linear-to-r from-[#6d28d9] via-[#5b21b6] to-[#4c1d95] ps-5 pe-3 py-3.5 text-white relative shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white/20 text-white grid place-items-center shrink-0">
                        {applicationToEdit ? (
                            isEditing ? <Pencil className="w-4 h-4" aria-hidden="true" /> : <Briefcase className="w-4 h-4" aria-hidden="true" />
                        ) : (
                            <Plus className="w-4 h-4" aria-hidden="true" />
                        )}
                    </div>
                    <div className="min-w-0 flex-1">
                        <h1 id="app-modal-title" className="text-base font-bold leading-tight text-white truncate">
                            {applicationToEdit
                                ? isEditing ? "Edit Application" : applicationToEdit.company_name
                                : "Add New Application"}
                        </h1>
                        <p className="text-sm text-white/85 truncate">
                            {applicationToEdit
                                ? isEditing ? "Update your application details" : applicationToEdit.role_title
                                : "Track a new job opportunity"}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="grid place-items-center w-11 h-11 rounded-full text-white/90 hover:text-white hover:bg-white/15 transition-colors shrink-0"
                        aria-label="Close"
                    >
                        <X className="w-5 h-5" aria-hidden="true" />
                    </button>
                </div>
            </div>

            <div key={applicationToEdit && !isEditing ? "overview" : "edit"} className="flex flex-col flex-1 min-h-0 animate-fade-in">
                {applicationToEdit && !isEditing ? renderOverviewPanel() : renderEditFormPanel()}
            </div>
        </Dialog>
    );
};
