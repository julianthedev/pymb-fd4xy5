describe('account: rejects a bad email', () => {
  beforeEach(() => cy.visit('/'));

  it('rejects a bad email', () => {
    cy.get('[data-testid=edit-profile]').click();
    cy.get('[data-testid=edit-email]').clear().type('bad');
    cy.get('[data-testid=save-profile]').click();
    cy.get('[data-testid=err-email]').should('be.visible');
    cy.get('[data-testid=edit-name]').should('be.visible');
  });
});
