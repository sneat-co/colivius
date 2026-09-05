import { loadHouseholdDraft, saveHouseholdDraft } from './household-draft';

describe('household draft', () => {
  beforeEach(() => sessionStorage.clear());

  it('survives the sign-in navigation round trip', () => {
    saveHouseholdDraft({ title: '12 Oak Street' });
    expect(loadHouseholdDraft()).toEqual({ title: '12 Oak Street' });
  });
});
