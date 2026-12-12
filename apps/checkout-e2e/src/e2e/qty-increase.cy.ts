describe('checkout: increases quantity', () => {
  beforeEach(() => cy.visit('/'));

  it('increases quantity', () => {
    cy.get('[data-testid=inc-p5]').click();
    cy.get('[data-testid=qty-p5]').should('have.text', '3');
    cy.get('[data-testid=line-total-p5]').should('have.text', '$36.00');
  });
});
