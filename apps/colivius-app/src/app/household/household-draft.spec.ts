import {
  householdCreateRequest,
  loadHouseholdDraft,
  saveHouseholdDraft,
} from './household-draft';

describe('household draft', () => {
  beforeEach(() => sessionStorage.clear());

  it('survives the sign-in navigation round trip', () => {
    saveHouseholdDraft({ title: '12 Oak Street', requestID: 'request-1' });
    expect(loadHouseholdDraft()).toEqual({
      title: '12 Oak Street',
      requestID: 'request-1',
    });
  });

  it('creates an idempotent housemates group request', () => {
    expect(
      householdCreateRequest({ title: '  12 Oak Street ', requestID: 'request-1' }),
    ).toEqual({
      type: 'group',
      groupKind: 'housemates',
      requestID: 'request-1',
      title: '12 Oak Street',
    });
  });
});
