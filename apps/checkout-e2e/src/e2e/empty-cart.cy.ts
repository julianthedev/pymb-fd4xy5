describe('checkout: handles an empty cart', () => {
  beforeEach(() => cy.visit('/'));

  it('handles an empty cart', () => {
    ['p1', 'p5', 'p10'].forEach((id) => cy.get(`[data-testid=remove-${id}]`).click());
    cy.get('[data-testid=empty-cart]').should('be.visible');
    cy.get('[data-testid=to-shipping]').should('be.disabled');
  });
});
