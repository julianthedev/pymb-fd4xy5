describe('account: cancels an edit', () => {
  beforeEach(() => cy.visit('/'));

  it('cancels an edit', () => {
    cy.get('[data-testid=edit-profile]').click();
    cy.get('[data-testid=edit-name]').clear().type('Someone Else');
    cy.get('[data-testid=cancel-edit]').click();
    cy.get('[data-testid=profile-name]').should('have.text', 'Ava Chen');
  });
});
