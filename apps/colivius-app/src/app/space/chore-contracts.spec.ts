import type { IScheduledResponsibilitySpec } from '@sneat/extension-calendarius-contract';
import {
  activeHouseholdMembers,
  assignmentSummary,
  localDateString,
  localMidnightInstant,
  nextLocalDateForWeekday,
  responsibilityOccurrenceIdentity,
  weekdayForLocalDate,
} from './chore-contracts';

describe('Colivius chore policy', () => {
  it('offers only active user-backed household members', () => {
    const contacts = [
      { id: 'alice', brief: { title: 'Alice', type: 'person', userID: 'u1', roles: ['member'] } },
      { id: 'invited', brief: { title: 'Invited', type: 'person', roles: ['member'] } },
      { id: 'cleaner', brief: { title: 'Cleaner', type: 'person', userID: 'u2', roles: ['service'] } },
      { id: 'supplier', brief: { title: 'Supplier', type: 'company', userID: 'u3', roles: ['member'] } },
    ] as const;
    expect(activeHouseholdMembers(contacts, ['u1', 'u2', 'u3']).map(({ id }) => id)).toEqual(['alice']);
  });

  it('preserves the selected order in the rotating turn preview', () => {
    const spec: IScheduledResponsibilitySpec = {
      title: 'Bathroom',
      timeZone: 'Europe/Dublin',
      firstDate: '2026-09-05',
      weekday: 'sa',
      startTime: '10:00',
      assignment: { mode: 'rotating', rosterContactIDs: ['alice', 'bob', 'charlie'] },
    };
    expect(assignmentSummary(spec, (id) => id[0].toUpperCase() + id.slice(1)))
      .toBe('Rotates: Alice → Bob → Charlie → …');
  });

  it('formats a household-local date without a UTC day shift', () => {
    const date = new Date(2026, 8, 5, 23, 30);
    expect(localDateString(date)).toBe('2026-09-05');
  });

  it('sends a household-local day boundary as an RFC3339 instant', () => {
    const instant = localMidnightInstant(new Date(2026, 8, 5, 23, 30));
    expect(instant).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    expect(new Date(instant).toISOString()).toBe(instant);
  });

  it('keeps completion retries unique across household and chore occurrences', () => {
    expect(responsibilityOccurrenceIdentity('house-1', {
      happeningID: 'bathroom', date: '2026-09-09', slotID: 'weekly', start: '09:00', end: '10:00',
    })).toBe('house-1:bathroom:2026-09-09:weekly');
    expect(responsibilityOccurrenceIdentity('house-1', {
      happeningID: 'bins', date: '2026-09-09', slotID: 'weekly', start: '09:00', end: '10:00',
    })).not.toBe('house-1:bathroom:2026-09-09:weekly');
  });

  it('keeps a non-Saturday starting date aligned with its recurrence weekday', () => {
    expect(weekdayForLocalDate('2026-09-07')).toBe('mo');
    expect(nextLocalDateForWeekday('2026-09-07', 'sa')).toBe('2026-09-12');
    expect(nextLocalDateForWeekday('2026-09-07', 'mo')).toBe('2026-09-07');
  });
});
