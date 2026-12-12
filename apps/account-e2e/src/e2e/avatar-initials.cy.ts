describe('account: shows initials', () => {
  beforeEach(() => cy.visit('/'));

  it('shows initials', () => {
    cy.get('[data-testid=avatar]').should('have.text', 'AC');
  });
});
