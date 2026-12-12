describe('admin: activates a user', () => {
  beforeEach(() => cy.visit('/'));

  it('activates a user', () => {
    cy.get('[data-testid=toggle-u3]').click();
    cy.get('[data-testid=status-u3]').should('have.text', 'Active');
    cy.get('[data-testid=stat-active]').should('have.text', '7');
  });
});
