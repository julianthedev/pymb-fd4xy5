describe('admin: shows order status', () => {
  beforeEach(() => cy.visit('/'));

  it('shows order status', () => {
    cy.get('[data-testid=admin-tab-orders]').click();
    cy.get('[data-testid=order-row-o1]').should('contain', 'delivered');
  });
});
