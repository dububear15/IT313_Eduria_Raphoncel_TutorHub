import type { TutorSession } from '@/types/tutoring';

function minutes(time: string) {
  const [hours, mins] = time.split(':').map(Number);
  return hours * 60 + mins;
}

/** Returns the first booked session that overlaps the candidate schedule. */
export function hasConflict(candidate: TutorSession, bookedSessions: TutorSession[]) {
  const candidateStart = minutes(candidate.start_time);
  const candidateEnd = minutes(candidate.end_time);

  return bookedSessions.find((booked) => {
    if (booked.day !== candidate.day) return false;
    const bookedStart = minutes(booked.start_time);
    const bookedEnd = minutes(booked.end_time);
    return candidateStart < bookedEnd && bookedStart < candidateEnd;
  }) ?? null;
}
