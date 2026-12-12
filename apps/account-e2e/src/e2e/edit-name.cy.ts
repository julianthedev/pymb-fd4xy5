describe('account: edits the name', () => {
  beforeEach(() => cy.visit('/'));

  it('edits the name', () => {
    cy.get('[data-testid=edit-profile]').click();
    cy.get('[data-testid=edit-name]').clear().type('Ava Zhang');
    cy.get('[data-testid=save-profile]').click();
    cy.get('[data-testid=profile-name]').should('have.text', 'Ava Zhang');
    cy.get('[data-testid=avatar]').should('have.text', 'AZ');
    cy.get('[data-testid=saved-msg]').should('be.visible');
  });
});
