describe('checkout: validates the shipping form', () => {
  beforeEach(() => cy.visit('/'));

  it('validates the shipping form', () => {
    cy.get('[data-testid=to-shipping]').click();
    cy.get('[data-testid=place-order]').click();
    cy.get('[data-testid=err-name]').should('be.visible');
    cy.get('[data-testid=err-email]').should('be.visible');
    cy.get('[data-testid=err-address]').should('be.visible');
  });
});
