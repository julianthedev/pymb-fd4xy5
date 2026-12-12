describe('shop: filters to audio', () => {
  beforeEach(() => cy.visit('/'));

  it('filters to audio', () => {
    cy.get('[data-testid=category-audio]').click();
    cy.get('[data-testid^=product-p]').should('have.length', 3);
  });
});
