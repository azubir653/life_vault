import { NextResponse } from "next/server";
import { ValidationError } from "@/lib/columns";

// Wrap a route handler so ValidationError → 400 and unknown errors → 500.
export async function handle<T>(fn: () => Promise<T>) {
  try {
    return NextResponse.json(await fn());
  } catch (err) {
    if (err instanceof ValidationError)
      return NextResponse.json({ error: err.message }, { status: 400 });
    console.error(err);
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}

export function isSection(v: unknown): v is "personal" | "family" {
  return v === "personal" || v === "family";
}
