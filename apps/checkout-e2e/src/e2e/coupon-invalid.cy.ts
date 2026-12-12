describe('checkout: rejects an invalid coupon', () => {
  beforeEach(() => cy.visit('/'));

  it('rejects an invalid coupon', () => {
    cy.get('[data-testid=coupon]').type('BOGUS');
    cy.get('[data-testid=apply-coupon]').click();
    cy.get('[data-testid=coupon-msg]').should('have.text', 'Invalid coupon');
    cy.get('[data-testid=total]').should('have.text', '$190.06');
  });
});
