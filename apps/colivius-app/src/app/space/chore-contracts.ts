import type { IResponsibilityOccurrence, IScheduledResponsibilitySpec } from '@sneat/extension-calendarius-contract';
import type { IContactWithBrief } from '@sneat/extension-contactus-contract';

export function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function localMidnightInstant(date: Date): string {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).toISOString();
}

export function responsibilityOccurrenceIdentity(
  spaceID: string,
  ref: IResponsibilityOccurrence['ref'],
): string {
  return `${spaceID}:${ref.happeningID}:${ref.date}:${ref.slotID}`;
}

export function activeHouseholdMembers<T extends IContactWithBrief>(
  contacts: readonly T[],
  activeUserIDs: readonly string[],
): readonly T[] {
  const active = new Set(activeUserIDs);
  return contacts.filter(
    (contact) =>
      contact.brief.type === 'person' &&
      !!contact.brief.userID &&
      active.has(contact.brief.userID) &&
      contact.brief.roles?.includes('member'),
  );
}

export function assignmentSummary(
  spec: IScheduledResponsibilitySpec,
  titleByID: (contactID: string) => string,
): string {
  const names = spec.assignment.rosterContactIDs.map(titleByID);
  return spec.assignment.mode === 'rotating'
    ? `Rotates: ${names.join(' → ')} → …`
    : `Assigned to ${names[0] ?? 'a housemate'}`;
}
