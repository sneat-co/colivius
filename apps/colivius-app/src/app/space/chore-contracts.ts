import type { IResponsibilityOccurrence, IScheduledResponsibilitySpec } from '@sneat/extension-calendarius-contract';
import type { IContactWithBrief } from '@sneat/extension-contactus-contract';
import type { IApplyListTemplateResult } from '@sneat/extension-listus-contract';
import { listShortID } from '@sneat/extension-listus-runtime';

export function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function localMidnightInstant(date: Date): string {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).toISOString();
}

const weekdays: readonly IScheduledResponsibilitySpec['weekday'][] = [
  'su', 'mo', 'tu', 'we', 'th', 'fr', 'sa',
];

export function weekdayForLocalDate(value: string): IScheduledResponsibilitySpec['weekday'] {
  const [year, month, day] = value.split('-').map(Number);
  return weekdays[new Date(year, month - 1, day).getDay()];
}

export function nextLocalDateForWeekday(
  value: string,
  weekday: IScheduledResponsibilitySpec['weekday'],
): string {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const distance = (weekdays.indexOf(weekday) - date.getDay() + 7) % 7;
  date.setDate(date.getDate() + distance);
  return localDateString(date);
}

export function responsibilityOccurrenceIdentity(
  spaceID: string,
  ref: IResponsibilityOccurrence['ref'],
): string {
  return `${spaceID}:${ref.happeningID}:${ref.date}:${ref.slotID}`;
}

export function destinationListRoute(result: IApplyListTemplateResult): string {
  return `list/${result.listType}/${listShortID(result.destinationListID, result.listType)}`;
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

export function householdMemberTitle(
  contact?: IContactWithBrief,
  currentUserID?: string,
): string {
  if (!contact) return 'Former housemate';
  if (currentUserID && contact.brief.userID === currentUserID) return 'You';
  const name = [contact.brief.names?.firstName, contact.brief.names?.lastName]
    .filter(Boolean)
    .join(' ');
  if (name) return name;
  const title = contact.brief.title?.trim();
  return title && !title.includes('@') ? title : 'Housemate';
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
