const { distanceInMeters } = require('../src/utils/distance');

describe('distanceInMeters', () => {
  test('returns zero for the same coordinates', () => {
    expect(distanceInMeters(8.4542, 124.6319, 8.4542, 124.6319)).toBeCloseTo(0, 5);
  });

  test('calculates a short campus distance in meters', () => {
    expect(distanceInMeters(8.4542, 124.6319, 8.4549, 124.6325)).toBeGreaterThan(50);
    expect(distanceInMeters(8.4542, 124.6319, 8.4549, 124.6325)).toBeLessThan(200);
  });

  test('recognizes a location beyond the 200-meter check-in radius', () => {
    expect(distanceInMeters(8.4542, 124.6319, 8.457, 124.635)).toBeGreaterThan(200);
  });

  test('returns a finite distance for antipodal coordinates', () => {
    expect(Number.isFinite(distanceInMeters(90, 0, -90, 0))).toBe(true);
  });
});
