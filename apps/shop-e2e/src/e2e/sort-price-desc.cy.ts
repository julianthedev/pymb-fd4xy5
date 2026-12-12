describe('shop: sorts by price descending', () => {
  beforeEach(() => cy.visit('/'));

  it('sorts by price descending', () => {
    cy.get('[data-testid=sort]').select('desc');
    cy.get('[data-testid^=product-p]').first().should('contain', '$249.00');
  });
});
