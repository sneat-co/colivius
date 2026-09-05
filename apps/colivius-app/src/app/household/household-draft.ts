export interface IHouseholdDraft {
  readonly title: string;
  readonly requestID?: string;
}

export function householdCreateRequest(draft: Required<IHouseholdDraft>) {
  return {
    type: 'group' as const,
    groupKind: 'housemates' as const,
    requestID: draft.requestID,
    title: draft.title.trim(),
  };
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

export function clearHouseholdDraft(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // A successful create remains successful if browser storage is unavailable.
  }
}
