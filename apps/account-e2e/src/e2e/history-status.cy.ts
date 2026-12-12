describe('account: shows order status', () => {
  beforeEach(() => cy.visit('/'));

  it('shows order status', () => {
    cy.get('[data-testid=account-tab-orders]').click();
    cy.get('[data-testid=history-o6]').should('contain', 'processing');
  });
});
