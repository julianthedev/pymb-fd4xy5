describe('shop: shows an empty state', () => {
  beforeEach(() => cy.visit('/'));

  it('shows an empty state', () => {
    cy.get('[data-testid=search]').type('zzz');
    cy.get('[data-testid=empty]').should('be.visible');
    cy.get('[data-testid=result-count]').should('have.text', '0 products');
  });
});
