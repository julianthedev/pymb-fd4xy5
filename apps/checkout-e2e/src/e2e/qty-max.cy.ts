describe('checkout: caps quantity at ten', () => {
  beforeEach(() => cy.visit('/'));

  it('caps quantity at ten', () => {
    for (let i = 0; i < 12; i++) cy.get('[data-testid=inc-p10]').click();
    cy.get('[data-testid=qty-p10]').should('have.text', '10');
  });
});
