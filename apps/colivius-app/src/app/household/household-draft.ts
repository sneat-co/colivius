export interface IHouseholdDraft {
  readonly title: string;
}
const KEY = 'colivius_household_draft';

export function loadHouseholdDraft(): IHouseholdDraft | undefined {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as IHouseholdDraft) : undefined;
  } catch {
    return undefined;
  }
}

export function saveHouseholdDraft(draft: IHouseholdDraft): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // The form remains usable in memory if browser storage is unavailable.
  }
}
