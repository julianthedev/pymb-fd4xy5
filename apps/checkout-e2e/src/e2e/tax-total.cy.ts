describe('checkout: computes tax and total', () => {
  beforeEach(() => cy.visit('/'));

  it('computes tax and total', () => {
    cy.get('[data-testid=tax]').should('have.text', '$14.08');
    cy.get('[data-testid=total]').should('have.text', '$190.06');
  });
});
