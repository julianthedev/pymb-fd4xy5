describe('checkout: places an order', () => {
  beforeEach(() => cy.visit('/'));

  it('places an order', () => {
    cy.get('[data-testid=to-shipping]').click();
    cy.get('[data-testid=ship-name]').type('Ava Chen');
    cy.get('[data-testid=ship-email]').type('ava@example.com');
    cy.get('[data-testid=ship-address]').type('1 Main St');
    cy.get('[data-testid=place-order]').click();
    cy.get('[data-testid=confirmation]').should('contain', 'Order confirmed');
    cy.get('[data-testid=order-total]').should('have.text', '$190.06');
  });
});
