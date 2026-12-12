describe('shop: sorts by price ascending', () => {
  beforeEach(() => cy.visit('/'));

  it('sorts by price ascending', () => {
    cy.get('[data-testid=sort]').select('asc');
    cy.get('[data-testid^=product-p]').first().should('contain', '$12.00');
  });
});
