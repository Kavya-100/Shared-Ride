import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateFarePerPerson,
  filterAndMatchRides,
  isWithinDepartureWindow,
  toIsoWithTimezone,
  validateCampusEmail,
  validateCreateRideInput,
} from './rideLogic';
import type { Ride } from '../types/ride';

test('toIsoWithTimezone formats local date and time into ISO 8601 with timezone', () => {
  const iso = toIsoWithTimezone('2026-12-15', '09:30');
  assert.match(iso, /^2026-12-15T09:30:00([+-]\d{2}:\d{2}|Z)$/);
  assert.equal(Number.isNaN(Date.parse(iso)), false);
});

test('toIsoWithTimezone rejects invalid calendar dates', () => {
  assert.throws(() => toIsoWithTimezone('2026-02-30', '10:00'));
  assert.throws(() => toIsoWithTimezone('invalid', '10:00'));
});

test('calculateFarePerPerson divides estimated total fare by creator plus available seats', () => {
  // 3 open seats + 1 creator = 4 travelers total => 600 / 4 = 150
  assert.equal(calculateFarePerPerson(600, 3), 150);
  // 2 open seats + 1 creator = 3 travelers total => 450 / 3 = 150
  assert.equal(calculateFarePerPerson(450, 2), 150);
  assert.equal(calculateFarePerPerson(0, 3), 0);
});

test('isWithinDepartureWindow enforces exact 30-minute boundary', () => {
  const target = '2026-12-15T10:00:00+05:30';

  assert.deepEqual(isWithinDepartureWindow('2026-12-15T10:00:00+05:30', target), {
    matches: true,
    deltaMinutes: 0,
  });

  assert.deepEqual(isWithinDepartureWindow('2026-12-15T09:30:00+05:30', target), {
    matches: true,
    deltaMinutes: -30,
  });

  assert.deepEqual(isWithinDepartureWindow('2026-12-15T10:30:00+05:30', target), {
    matches: true,
    deltaMinutes: 30,
  });

  const outside = isWithinDepartureWindow('2026-12-15T10:31:00+05:30', target);
  assert.equal(outside.matches, false);
  assert.equal(outside.deltaMinutes, 31);
});

test('filterAndMatchRides filters by route and sorts closest departure time first', () => {
  const rides: Ride[] = [
    {
      rideId: 'r1',
      pickup: 'KIIT Campus',
      destination: 'Biju Patnaik International Airport',
      departureTime: '2026-12-15T10:25:00+05:30',
      availableSeats: 2,
      estimatedFare: 450,
    },
    {
      rideId: 'r2',
      pickup: 'KIIT Campus',
      destination: 'Biju Patnaik International Airport',
      departureTime: '2026-12-15T09:50:00+05:30',
      availableSeats: 3,
      estimatedFare: 600,
    },
    {
      rideId: 'r3',
      pickup: 'KIIT Campus',
      destination: 'Bhubaneswar Railway Station',
      departureTime: '2026-12-15T10:00:00+05:30',
      availableSeats: 3,
      estimatedFare: 400,
    },
    {
      rideId: 'r4',
      pickup: 'KIIT Campus',
      destination: 'Biju Patnaik International Airport',
      departureTime: '2026-12-15T11:15:00+05:30',
      availableSeats: 1,
      estimatedFare: 500,
    },
  ];

  const results = filterAndMatchRides(rides, {
    pickup: 'KIIT',
    destination: 'Airport',
    departureTime: '2026-12-15T10:00:00+05:30',
  });

  assert.equal(results.length, 2);
  // r2 (-10 min) is closer to 10:00 than r1 (+25 min)
  assert.equal(results[0].ride.rideId, 'r2');
  assert.equal(results[0].deltaMinutes, -10);
  assert.equal(results[0].matchLabel, '10 min earlier');
  assert.equal(results[0].farePerPerson, 150);

  assert.equal(results[1].ride.rideId, 'r1');
  assert.equal(results[1].deltaMinutes, 25);
  assert.equal(results[1].matchLabel, '25 min later');
});

test('validateCreateRideInput rejects invalid seat counts, fares, and identical endpoints', () => {
  const errors = validateCreateRideInput({
    pickup: 'KIIT Campus',
    destination: 'KIIT Campus',
    departureDate: '2026-12-15',
    departureTime: '08:00',
    availableSeats: '7',
    estimatedFare: '0',
  });

  assert.ok(errors.destination);
  assert.ok(errors.availableSeats);
  assert.ok(errors.estimatedFare);

  const validErrors = validateCreateRideInput({
    pickup: 'KIIT Campus',
    destination: 'Bhubaneswar Railway Station',
    departureDate: '2026-12-15',
    departureTime: '08:00',
    availableSeats: '3',
    estimatedFare: '400',
  });

  assert.deepEqual(validErrors, {});
});

test('validateCampusEmail accepts university domains and rejects consumer domains', () => {
  assert.equal(validateCampusEmail('24051559@kiit.ac.in').valid, true);
  assert.equal(validateCampusEmail('faculty@university.edu').valid, true);
  assert.equal(validateCampusEmail('student@gmail.com').valid, false);
});
