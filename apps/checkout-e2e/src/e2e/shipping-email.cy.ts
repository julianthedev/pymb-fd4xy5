describe('checkout: rejects a bad email', () => {
  beforeEach(() => cy.visit('/'));

  it('rejects a bad email', () => {
    cy.get('[data-testid=to-shipping]').click();
    cy.get('[data-testid=ship-name]').type('Ava Chen');
    cy.get('[data-testid=ship-email]').type('nope');
    cy.get('[data-testid=ship-address]').type('1 Main St');
    cy.get('[data-testid=place-order]').click();
    cy.get('[data-testid=err-email]').should('be.visible');
    cy.get('[data-testid=err-name]').should('not.exist');
  });
});
