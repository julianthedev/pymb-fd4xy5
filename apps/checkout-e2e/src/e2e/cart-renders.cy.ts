describe('checkout: shows cart lines', () => {
  beforeEach(() => cy.visit('/'));

  it('shows cart lines', () => {
    cy.get('[data-testid^=line-p]').should('have.length', 3);
  });
});
