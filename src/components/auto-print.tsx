"use client";

import { useEffect } from "react";

// Opens the browser print dialog once the print view has rendered.
// Users pick "Save as PDF" — no PDF library needed.
export function AutoPrint() {
  useEffect(() => {
    const t = setTimeout(() => window.print(), 400); // let images/fonts settle
    return () => clearTimeout(t);
  }, []);
  return null;
}
