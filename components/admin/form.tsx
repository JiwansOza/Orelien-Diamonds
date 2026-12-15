"use client";

import { startTransition, useActionState, type FormEvent, type ReactNode } from "react";

export type AdminFormState = { error?: string };
type Action = (state: AdminFormState, form: FormData) => Promise<AdminFormState>;

export function AdminForm({ action, children, submit, className }: {
  action: Action; children: ReactNode; submit: string; className?: string;
}) {
  const [state, dispatch, pending] = useActionState(action, {});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const values = new FormData(event.currentTarget);
    startTransition(() => dispatch(values));
  }

  return (
    <form className={className} action={dispatch} onSubmit={handleSubmit}>
      {children}
      {state.error && <p className="admin-error" role="alert">{state.error}</p>}
      <button type="submit" className="outline-button filled-button" disabled={pending}>{pending ? "Please wait…" : submit}</button>
    </form>
  );
}
