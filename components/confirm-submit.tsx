"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** Botón de envío con confirmación nativa antes de ejecutar la acción del formulario. */
export function ConfirmSubmit({
  message,
  children,
  variant = "destructive",
}: {
  message: string;
  children: ReactNode;
  variant?: "destructive" | "outline";
}) {
  return (
    <Button
      type="submit"
      variant={variant}
      size="sm"
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </Button>
  );
}
