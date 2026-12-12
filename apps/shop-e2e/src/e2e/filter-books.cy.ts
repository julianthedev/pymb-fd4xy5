describe('shop: filters to books', () => {
  beforeEach(() => cy.visit('/'));

  it('filters to books', () => {
    cy.get('[data-testid=category-books]').click();
    cy.get('[data-testid^=product-p]').should('have.length', 3);
    cy.get('[data-testid=product-p12]').should('contain', 'Night Sky Atlas');
  });
});
