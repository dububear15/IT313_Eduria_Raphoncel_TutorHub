const { hasConflict } = require('../src/utils/conflicts');

const session = (overrides = {}) => ({
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz',
  category: 'Programming',
  description: 'Practice session',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Building, Lab 2',
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: '#2563EB',
  ...overrides,
});

describe('hasConflict', () => {
  test('returns null for an empty booking list', () => {
    expect(hasConflict(session(), [])).toBeNull();
  });

  test('detects a partial overlap at the beginning', () => {
    expect(hasConflict(session({ start_time: '15:30' }), [session({ end_time: '16:00' })])).not.toBeNull();
  });

  test('detects a partial overlap at the end', () => {
    expect(hasConflict(session({ end_time: '16:00' }), [session({ start_time: '15:30' })])).not.toBeNull();
  });

  test('detects a session fully inside another session', () => {
    expect(hasConflict(session({ start_time: '15:15', end_time: '15:45' }), [session()])).not.toBeNull();
  });

  test('allows sessions that touch at the end and start time', () => {
    expect(hasConflict(session({ start_time: '16:30' }), [session()])).toBeNull();
  });

  test('ignores a session on a different day', () => {
    expect(hasConflict(session({ day: 'Tue' }), [session()])).toBeNull();
  });

  test('returns the first conflicting session', () => {
    const first = session({ id: 10, subject: 'First conflict' });
    expect(hasConflict(session(), [first, session({ id: 11, subject: 'Second conflict' })])).toEqual(first);
  });

  test('returns null when all booked sessions are outside the time range', () => {
    expect(hasConflict(session(), [session({ start_time: '10:00', end_time: '11:00' }), session({ start_time: '17:00', end_time: '18:00' })])).toBeNull();
  });

  test('ignores malformed or reversed schedules', () => {
    expect(hasConflict(session({ start_time: 'not-a-time', end_time: '16:30' }), [session()])).toBeNull();
    expect(hasConflict(session({ start_time: '16:30', end_time: '15:00' }), [session()])).toBeNull();
  });
});
