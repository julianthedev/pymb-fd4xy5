describe('admin: deactivates a user', () => {
  beforeEach(() => cy.visit('/'));

  it('deactivates a user', () => {
    cy.get('[data-testid=toggle-u1]').click();
    cy.get('[data-testid=status-u1]').should('have.text', 'Inactive');
    cy.get('[data-testid=stat-active]').should('have.text', '5');
  });
});
