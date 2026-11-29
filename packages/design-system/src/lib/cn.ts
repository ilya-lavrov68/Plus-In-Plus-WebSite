import { clsx, type ClassValue } from "clsx";

/**
 * Склейка классов. Пустые и ложные значения отбрасываются, поэтому условные
 * модификаторы можно писать в разметке без `? :` с пустой строкой.
 */
export function cn(...values: ClassValue[]): string {
  return clsx(values);
}
