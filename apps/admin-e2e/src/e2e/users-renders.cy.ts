describe('admin: lists users', () => {
  beforeEach(() => cy.visit('/'));

  it('lists users', () => {
    cy.get('[data-testid^=user-row-]').should('have.length', 8);
  });
});
