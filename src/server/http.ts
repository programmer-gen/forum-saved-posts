import { NextResponse } from "next/server";
import { HttpError } from "./auth";
import { ZodError } from "zod";

export function handleError(err: unknown) {
  if (err instanceof HttpError)
    return NextResponse.json({ error: err.code }, { status: err.status });
  if (err instanceof ZodError)
    return NextResponse.json({ error: "INVALID_INPUT", details: err.issues }, { status: 400 });
  console.error(err);
  return NextResponse.json({ error: "INTERNAL" }, { status: 500 });
}
