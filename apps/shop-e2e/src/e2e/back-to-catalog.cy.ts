describe('shop: returns to the catalog', () => {
  beforeEach(() => cy.visit('/'));

  it('returns to the catalog', () => {
    cy.get('[data-testid=product-p3]').click();
    cy.get('[data-testid=back]').click();
    cy.get('[data-testid=result-count]').should('have.text', '12 products');
  });
});
