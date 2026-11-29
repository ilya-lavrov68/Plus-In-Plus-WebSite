/**
 * Пара букв для строки списка: имя клиента, а если его нет — почта.
 * Так у каждой карточки есть «лицо», как у письма на референсе.
 */
export function entryInitials(name: string, email?: string | null): string {
  const source = name.trim() || (email ?? "").split("@")[0] || "";
  const letters = source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("");
  return letters.toUpperCase() || "PIP";
}
