describe('shop: shows the catalog', () => {
  beforeEach(() => cy.visit('/'));

  it('shows the catalog', () => {
    cy.get('[data-testid=shop-title]').should('have.text', 'Shop');
    cy.get('[data-testid^=product-p]').should('have.length', 12);
  });
});
