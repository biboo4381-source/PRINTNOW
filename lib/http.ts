import { NextResponse } from "next/server";
import { isAppError } from "./errors";
import { localeFromRequest } from "./i18n/config";
import { localizeErrorResponse } from "./i18n/server-errors";

export function jsonError(code: string, message: string, status: number, details?: Record<string, unknown>) {
  return NextResponse.json({ error: { code, message, ...(details ?? {}) } }, { status, headers: { "Cache-Control": "no-store" } });
}

/** Wraps a route handler: AppErrors become clean JSON; anything else becomes a generic 500. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    let res: Response;
    try {
      res = await fn(...args);
    } catch (err) {
      if (isAppError(err)) res = jsonError(err.code, err.message, err.status, err.details);
      else {
        console.error("[printnow] unhandled error", err);
        res = jsonError("INTERNAL_ERROR", "Something went wrong on our side. Please try again.", 500);
      }
    }
    // Error messages follow the visitor's language (cookie / kiosk header / browser language).
    const request = args[0];
    if (!res.ok && request instanceof Request) res = await localizeErrorResponse(res, localeFromRequest(request));
    return res;
  };
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function noStore(data: unknown, init?: ResponseInit) {
  return NextResponse.json(data, { ...init, headers: { "Cache-Control": "no-store", ...(init?.headers ?? {}) } });
}

export const ORDER_COOKIE_PREFIX = "pn_o_";
export const orderCookieName = (orderId: string) => `${ORDER_COOKIE_PREFIX}${orderId.replace(/-/g, "")}`;
