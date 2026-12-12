describe('admin: counts roles', () => {
  beforeEach(() => cy.visit('/'));

  it('counts roles', () => {
    cy.get('[data-testid=count-admin]').should('have.text', '2');
    cy.get('[data-testid=count-editor]').should('have.text', '3');
    cy.get('[data-testid=count-viewer]').should('have.text', '3');
  });
});
