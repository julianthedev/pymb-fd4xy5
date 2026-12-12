describe('admin: searches by email', () => {
  beforeEach(() => cy.visit('/'));

  it('searches by email', () => {
    cy.get('[data-testid=user-search]').type('zoe@');
    cy.get('[data-testid=user-row-u6]').should('be.visible');
  });
});
