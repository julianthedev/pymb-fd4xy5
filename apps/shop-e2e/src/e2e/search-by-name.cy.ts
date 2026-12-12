describe('shop: searches by name', () => {
  beforeEach(() => cy.visit('/'));

  it('searches by name', () => {
    cy.get('[data-testid=search]').type('lamp');
    cy.get('[data-testid^=product-p]').should('have.length', 1);
    cy.get('[data-testid=product-p4]').should('contain', 'Desk Lamp');
  });
});
