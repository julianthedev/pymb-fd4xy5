describe('shop: search ignores case', () => {
  beforeEach(() => cy.visit('/'));

  it('search ignores case', () => {
    cy.get('[data-testid=search]').type('TENT');
    cy.get('[data-testid=product-p7]').should('be.visible');
  });
});
