describe('checkout: applies a valid coupon', () => {
  beforeEach(() => cy.visit('/'));

  it('applies a valid coupon', () => {
    cy.get('[data-testid=coupon]').type('save10');
    cy.get('[data-testid=apply-coupon]').click();
    cy.get('[data-testid=coupon-msg]').should('have.text', 'Coupon applied');
    cy.get('[data-testid=discount]').should('have.text', '-$17.60');
    cy.get('[data-testid=total]').should('have.text', '$171.05');
  });
});
