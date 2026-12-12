describe('checkout: computes the subtotal', () => {
  beforeEach(() => cy.visit('/'));

  it('computes the subtotal', () => {
    cy.get('[data-testid=subtotal]').should('have.text', '$175.98');
  });
});
