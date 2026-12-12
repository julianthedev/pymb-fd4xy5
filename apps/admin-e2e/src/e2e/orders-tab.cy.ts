describe('admin: lists orders', () => {
  beforeEach(() => cy.visit('/'));

  it('lists orders', () => {
    cy.get('[data-testid=admin-tab-orders]').click();
    cy.get('[data-testid^=order-row-]').should('have.length', 6);
  });
});
