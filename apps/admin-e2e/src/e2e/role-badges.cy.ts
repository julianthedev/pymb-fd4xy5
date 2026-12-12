describe('admin: shows role badges', () => {
  beforeEach(() => cy.visit('/'));

  it('shows role badges', () => {
    cy.get('[data-testid=role-u1]').should('have.text', 'admin');
    cy.get('[data-testid=role-u2]').should('have.text', 'editor');
  });
});
