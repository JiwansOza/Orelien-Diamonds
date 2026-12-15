"use client";

import { useEffect, useRef } from "react";

export function SetupToken() {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!window.location.hash || !input.current) return;
    input.current.value = window.location.hash.slice(1);
    window.history.replaceState(null, "", window.location.pathname);
  }, []);
  return <label>Setup code<input name="token" ref={input} type="password" autoComplete="off" required /></label>;
}
