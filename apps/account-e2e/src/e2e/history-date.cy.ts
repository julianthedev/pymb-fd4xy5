describe('account: formats order dates', () => {
  beforeEach(() => cy.visit('/'));

  it('formats order dates', () => {
    cy.get('[data-testid=account-tab-orders]').click();
    cy.get('[data-testid=history-o1]').should('contain', 'Oct 2, 2026');
  });
});
