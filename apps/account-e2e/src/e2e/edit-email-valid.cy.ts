describe('account: updates the email', () => {
  beforeEach(() => cy.visit('/'));

  it('updates the email', () => {
    cy.get('[data-testid=edit-profile]').click();
    cy.get('[data-testid=edit-email]').clear().type('ava.chen@example.org');
    cy.get('[data-testid=save-profile]').click();
    cy.get('[data-testid=profile-email]').should('have.text', 'ava.chen@example.org');
  });
});
