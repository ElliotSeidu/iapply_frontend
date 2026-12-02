import React, { Children, cloneElement, isValidElement, useId } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

/**
 * Label + control + message. Wires id / htmlFor, aria-invalid and aria-describedby
 * onto the control so screen readers announce the label and the error (forms +
 * accessible-error-announcement guides). Messages sit in a polite live region.
 */
export const FormField = ({
    label,
    required,
    error,
    valid,
    icon,
    children,
    hint,
}) => {
    const uid = useId();
    const nodes = Children.toArray(children);
    const first = nodes[0];
    const hasAction = nodes.length > 1; // e.g. a show-password button after the input
    const controlId =
        isValidElement(first) && first.props.id ? first.props.id : `f${uid.replace(/:/g, "")}`;
    const msgId = `${controlId}-msg`;
    const describedBy = error || hint ? msgId : undefined;

    const control = nodes.map((node, i) =>
        i === 0 && isValidElement(node)
            ? cloneElement(node, {
                  id: controlId,
                  "aria-invalid": error ? true : undefined,
                  "aria-describedby":
                      [node.props["aria-describedby"], describedBy].filter(Boolean).join(" ") ||
                      undefined,
                  "aria-required": required ? true : undefined,
                  className: hasAction ? `${node.props.className ?? ""} pe-20!` : node.props.className,
              })
            : node
    );

    return (
        <div>
            <label
                htmlFor={controlId}
                className="block text-sm font-semibold text-on-surface-variant mb-1.5"
            >
                {label}
                {required && (
                    <span className="text-error" aria-hidden="true">
                        {" "}
                        *
                    </span>
                )}
            </label>
            <div className="relative">
                {icon && (
                    <div
                        className={`absolute inset-s-3 top-3 pointer-events-none transition-colors ${error ? "text-error" : valid ? "text-secondary" : "text-outline"}`}
                        aria-hidden="true"
                    >
                        {icon}
                    </div>
                )}
                {control}
                {valid && !error && (
                    <CheckCircle2
                        aria-hidden="true"
                        className={`w-4 h-4 absolute top-3.5 text-secondary pointer-events-none ${hasAction ? "inset-e-12" : "inset-e-3"}`}
                    />
                )}
                {error && (
                    <AlertCircle
                        aria-hidden="true"
                        className={`w-4 h-4 absolute top-3.5 text-error pointer-events-none ${hasAction ? "inset-e-12" : "inset-e-3"}`}
                    />
                )}
            </div>
            <div id={msgId} aria-live="polite">
                {error ? (
                    <p className="mt-1.5 text-sm text-error font-medium">{error}</p>
                ) : hint ? (
                    <p className="mt-1.5 text-xs text-on-surface-variant">{hint}</p>
                ) : null}
            </div>
        </div>
    );
};

/**
 * Class string for text inputs. Logical padding so a leading icon works in any
 * writing direction; 16px text avoids iOS zoom-on-focus; touch height >= 44px.
 */
export const inputClass = (hasError, hasIcon = true, valid) =>
    `w-full min-h-11 ${hasIcon ? "ps-10" : "ps-3.5"} pe-10 py-2.5 text-base bg-surface-container-lowest border rounded-xl transition-colors text-on-surface placeholder:text-on-surface-variant/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--focus) ${hasError ? "border-error" : valid ? "border-secondary" : "border-outline hover:border-on-surface-variant"}`;
