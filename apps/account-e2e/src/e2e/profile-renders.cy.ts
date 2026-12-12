describe('account: shows the profile', () => {
  beforeEach(() => cy.visit('/'));

  it('shows the profile', () => {
    cy.get('[data-testid=profile-name]').should('have.text', 'Ava Chen');
    cy.get('[data-testid=profile-email]').should('have.text', 'ava@example.com');
  });
});
