"use client";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { FieldErrorsContext } from "@/components/ui/Field";
import type { FormState } from "@/app/actions";

/**
 * Wraps a server action in a form. Field errors reach <Field name="..."> through context.
 * `onSuccess` runs after a successful save (e.g. to close a dialog); `onCancel` adds a Cancel button.
 */
export function ActionForm({ action, submitLabel, children, className, onSuccess, onCancel }: {
  action: (state: FormState, fd: FormData) => Promise<FormState>;
  submitLabel: string;
  children: ReactNode;
  className?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;
  useEffect(() => {
    if (!state.ok) return;
    ref.current?.reset();
    onSuccessRef.current?.();
  }, [state]);
  return (
    <form ref={ref} action={formAction} className={className ?? "grid gap-3"}>
      <FieldErrorsContext.Provider value={state.fieldErrors ?? {}}>{children}</FieldErrorsContext.Provider>
      {state.error && <p role="alert" className="col-span-full text-sm text-rose-600">{state.error}</p>}
      {state.ok && <p role="status" className="col-span-full text-sm text-emerald-700">Saved.</p>}
      <div className="col-span-full flex items-center gap-2">
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : submitLabel}</Button>
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel} disabled={pending}>Cancel</Button>}
      </div>
    </form>
  );
}
