describe('account: lists my orders', () => {
  beforeEach(() => cy.visit('/'));

  it('lists my orders', () => {
    cy.get('[data-testid=account-tab-orders]').click();
    cy.get('[data-testid^=history-]').should('have.length', 3);
  });
});
