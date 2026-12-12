describe('admin: shows user stats', () => {
  beforeEach(() => cy.visit('/'));

  it('shows user stats', () => {
    cy.get('[data-testid=stat-total]').should('have.text', '8');
    cy.get('[data-testid=stat-active]').should('have.text', '6');
  });
});
