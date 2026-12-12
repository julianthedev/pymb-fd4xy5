describe('account: toggles preferences', () => {
  beforeEach(() => cy.visit('/'));

  it('toggles preferences', () => {
    cy.get('[data-testid=account-tab-preferences]').click();
    cy.get('[data-testid=pref-newsletter]').uncheck();
    cy.get('[data-testid=pref-sms]').check();
    cy.get('[data-testid=pref-summary]').should('have.text', 'Newsletter off, SMS on');
  });
});
