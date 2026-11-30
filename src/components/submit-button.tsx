"use client";

import type { ButtonHTMLAttributes } from "react";
import { useFormStatus } from "react-dom";
import { Loader } from "@/components/icons";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  pendingLabel?: string;
};

/**
 * A submit button that disables itself and shows a spinner while its form's
 * server action is running. The label stays in the layout while pending, so
 * the button does not jump in size.
 */
export function SubmitButton({
  children,
  className = "",
  pendingLabel = "Working…",
  disabled,
  ...props
}: Props) {
  const { pending } = useFormStatus();

  return (
    <button
      {...props}
      type={props.type ?? "submit"}
      disabled={pending || disabled}
      aria-busy={pending}
      aria-label={pending ? pendingLabel : props["aria-label"]}
      className={`relative ${className}`}
    >
      <span className={pending ? "invisible" : "contents"}>{children}</span>
      {pending ? (
        <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <Loader width={16} height={16} />
        </span>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {pending ? pendingLabel : ""}
      </span>
    </button>
  );
}
