import type { SessionListItemDTO } from "@/types/home";

/** Sesi contoh untuk mode stub BE (`app/api/**` masih kosong). */
const stubSessions: SessionListItemDTO[] = [
  {
    id: "stub-session-001",
    targetLang: "en-US",
    level: "intermediate",
    mode: "practice",
    status: "completed",
    currentTurn: 6,
    contentScore: 81,
    languageScore: 76,
    createdAt: "2026-12-11T12:00:00.000Z",
  },
  {
    id: "stub-session-002",
    targetLang: "de-DE",
    level: "beginner",
    mode: "simulation",
    status: "partial",
    currentTurn: 3,
    contentScore: 74,
    languageScore: 70,
    createdAt: "2026-12-10T09:30:00.000Z",
  },
  {
    id: "stub-session-003",
    targetLang: "en-US",
    level: "beginner",
    mode: "practice",
    status: "completed",
    currentTurn: 6,
    contentScore: 68,
    languageScore: 65,
    createdAt: "2026-12-09T14:00:00.000Z",
  },
];

/** Semua sesi stub (referensi, bukan salinan). */
export function listStubSessions(): SessionListItemDTO[] {
  return stubSessions;
}

/** Satu sesi stub berdasarkan id, atau undefined bila tidak ada. */
export function findStubSession(id: string): SessionListItemDTO | undefined {
  return stubSessions.find((s) => s.id === id);
}

/** Hapus sesi stub (dipakai `useDeleteSession`). */
export function removeStubSession(id: string) {
  const index = stubSessions.findIndex((s) => s.id === id);
  if (index >= 0) stubSessions.splice(index, 1);
}
