describe('admin: filters to active users', () => {
  beforeEach(() => cy.visit('/'));

  it('filters to active users', () => {
    cy.get('[data-testid=only-active]').check();
    cy.get('[data-testid^=user-row-]').should('have.length', 6);
  });
});
