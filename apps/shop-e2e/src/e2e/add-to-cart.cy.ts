describe('shop: adds items to the cart', () => {
  beforeEach(() => cy.visit('/'));

  it('adds items to the cart', () => {
    cy.get('[data-testid=product-p1]').click();
    cy.get('[data-testid=add-to-cart]').click().click();
    cy.get('[data-testid=cart-count]').should('have.text', '2');
  });
});
