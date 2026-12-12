describe('account: shows default preferences', () => {
  beforeEach(() => cy.visit('/'));

  it('shows default preferences', () => {
    cy.get('[data-testid=account-tab-preferences]').click();
    cy.get('[data-testid=pref-summary]').should('have.text', 'Newsletter on, SMS off');
  });
});
