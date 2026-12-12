describe('account: shows order totals', () => {
  beforeEach(() => cy.visit('/'));

  it('shows order totals', () => {
    cy.get('[data-testid=account-tab-orders]').click();
    cy.get('[data-testid=history-o3]').should('contain', '$129.99');
  });
});
