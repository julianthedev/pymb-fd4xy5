describe('checkout: removes a line', () => {
  beforeEach(() => cy.visit('/'));

  it('removes a line', () => {
    cy.get('[data-testid=remove-p10]').click();
    cy.get('[data-testid^=line-p]').should('have.length', 2);
    cy.get('[data-testid=subtotal]').should('have.text', '$153.99');
  });
});
