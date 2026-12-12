describe('shop: blocks out-of-stock items', () => {
  beforeEach(() => cy.visit('/'));

  it('blocks out-of-stock items', () => {
    cy.get('[data-testid=product-p2]').click();
    cy.get('[data-testid=stock-badge]').should('have.text', 'Out of stock');
    cy.get('[data-testid=add-to-cart]').should('be.disabled');
  });
});
