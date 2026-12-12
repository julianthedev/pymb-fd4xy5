describe('checkout: never goes below one', () => {
  beforeEach(() => cy.visit('/'));

  it('never goes below one', () => {
    cy.get('[data-testid=dec-p1]').click();
    cy.get('[data-testid=qty-p1]').should('have.text', '1');
  });
});
