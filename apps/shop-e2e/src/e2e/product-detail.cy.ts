describe('shop: opens product detail', () => {
  beforeEach(() => cy.visit('/'));

  it('opens product detail', () => {
    cy.get('[data-testid=product-p1]').click();
    cy.get('[data-testid=detail-name]').should('have.text', 'Wireless Headphones');
    cy.get('[data-testid=detail-price]').should('have.text', '$129.99');
  });
});
