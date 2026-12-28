import type { TutorSession } from '@/types/tutoring';

function minutes(time: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const mins = Number(match[2]);
  if (hours > 23 || mins > 59) return null;
  return hours * 60 + mins;
}

/** Returns the first booked session that overlaps the candidate schedule. */
export function hasConflict(candidate: TutorSession, bookedSessions: TutorSession[]) {
  const candidateStart = minutes(candidate.start_time);
  const candidateEnd = minutes(candidate.end_time);
  if (candidateStart === null || candidateEnd === null || candidateStart >= candidateEnd) return null;

  return bookedSessions.find((booked) => {
    if (booked.day !== candidate.day) return false;
    const bookedStart = minutes(booked.start_time);
    const bookedEnd = minutes(booked.end_time);
    if (bookedStart === null || bookedEnd === null || bookedStart >= bookedEnd) return false;
    return candidateStart < bookedEnd && bookedStart < candidateEnd;
  }) ?? null;
}
