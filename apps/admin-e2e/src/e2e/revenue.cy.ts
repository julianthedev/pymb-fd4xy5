describe('admin: shows revenue', () => {
  beforeEach(() => cy.visit('/'));

  it('shows revenue', () => {
    cy.get('[data-testid=admin-tab-orders]').click();
    cy.get('[data-testid=revenue]').should('have.text', '$678.54');
  });
});
