"use client";

import type { ReactNode } from "react";
import { SubmitButton } from "@/components/submit-button";

export function ConfirmSubmit({
  message,
  className = "btn btn-danger btn-sm",
  children,
}: {
  message: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <SubmitButton
      type="submit"
      className={className}
      pendingLabel="Deleting…"
      onClick={(event) => {
        if (!window.confirm(message)) {
          event.preventDefault();
        }
      }}
    >
      {children}
    </SubmitButton>
  );
}
