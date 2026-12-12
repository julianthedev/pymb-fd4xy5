describe('shop: shows the result count', () => {
  beforeEach(() => cy.visit('/'));

  it('shows the result count', () => {
    cy.get('[data-testid=result-count]').should('have.text', '12 products');
  });
});
