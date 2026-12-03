import { Fragment, type ReactNode, createElement } from "react";
import type { Locale } from "./config";
import { en } from "./messages/en";
import { id } from "./messages/id";

type Leaves<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

/** Every translation key, e.g. "print.upload.title". */
export type MessageKey = Leaves<typeof en>;
export type Vars = Record<string, string | number>;

const DICTS = { en, id } as const;

function lookup(dict: unknown, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split(".")) {
    if (node && typeof node === "object" && part in node) node = (node as Record<string, unknown>)[part];
    else return undefined;
  }
  return typeof node === "string" ? node : undefined;
}

export function interpolate(text: string, vars?: Vars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}

/** Plain-string translation. Falls back to English, then to the key itself. */
export function translate(locale: Locale, key: MessageKey | string, vars?: Vars): string {
  const text = lookup(DICTS[locale], key) ?? lookup(DICTS.en, key) ?? key;
  return interpolate(text, vars);
}

/** True if the key exists (used for optional translations, e.g. server error codes). */
export function hasMessage(locale: Locale, key: string): boolean {
  return lookup(DICTS[locale], key) !== undefined;
}

/**
 * Rich translation: **bold**, _italic_ and {placeholders} that may be React nodes (links, buttons).
 * Works in server and client components.
 */
export function translateRich(locale: Locale, key: MessageKey, nodes: Record<string, ReactNode> = {}): ReactNode {
  const text = lookup(DICTS[locale], key) ?? lookup(DICTS.en, key) ?? key;
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|_(.+?)_|\{(\w+)\}/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] !== undefined) out.push(createElement("strong", { key: i++ }, m[1]));
    else if (m[2] !== undefined) out.push(createElement("em", { key: i++ }, m[2]));
    else out.push(createElement(Fragment, { key: i++ }, m[3] in nodes ? nodes[m[3]] : m[0]));
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return createElement(Fragment, null, ...out);
}

export interface Translator {
  locale: Locale;
  t: (key: MessageKey, vars?: Vars) => string;
  rich: (key: MessageKey, nodes?: Record<string, ReactNode>) => ReactNode;
  /** "1 copy" / "2 copies" (keys ending in .one / .other). */
  plural: (key: string, n: number, vars?: Vars) => string;
}

export function makeTranslator(locale: Locale): Translator {
  return {
    locale,
    t: (key, vars) => translate(locale, key, vars),
    rich: (key, nodes) => translateRich(locale, key, nodes),
    plural: (key, n, vars) => translate(locale, `${key}.${n === 1 ? "one" : "other"}`, { n, ...vars }),
  };
}
