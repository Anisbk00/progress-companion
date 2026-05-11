// Shared types and helpers for food data generation
import { randomUUID } from "crypto";

export interface RawFood {
  name: string;
  name_en: string;
  name_fr: string;
  category: string;
  origin: string;
  cal: number;
  pro: number;
  carb: number;
  fat: number;
  serving: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
  aliases?: string[];
  brand?: string;
  verified?: boolean;
}

export const NOW = "2026-03-06T12:00:00.000Z";

export function uuid(): string {
  return randomUUID();
}

// Tuple format: [name, name_en, name_fr, category, origin, cal, pro, carb, fat, serving, {fiber?, sugar?, sodium?, aliases?}]
export type FoodTuple = [string, string, string, string, string, number, number, number, number, number, Record<string, unknown>?];

export function parseFood(t: FoodTuple): RawFood {
  const opts = t[10] || {};
  return {
    name: t[0],
    name_en: t[1],
    name_fr: t[2],
    category: t[3],
    origin: t[4],
    cal: t[5],
    pro: t[6],
    carb: t[7],
    fat: t[8],
    serving: t[9],
    fiber: (opts.fiber as number) ?? 0,
    sugar: (opts.sugar as number) ?? 0,
    sodium: (opts.sodium as number) ?? 0,
    aliases: (opts.aliases as string[]) || [],
    brand: (opts.brand as string) || "",
    verified: (opts.verified as boolean) ?? false,
  };
}
