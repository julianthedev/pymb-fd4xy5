describe('admin: searches by name', () => {
  beforeEach(() => cy.visit('/'));

  it('searches by name', () => {
    cy.get('[data-testid=user-search]').type('ava');
    cy.get('[data-testid^=user-row-]').should('have.length', 1);
    cy.get('[data-testid=user-row-u1]').should('contain', 'Ava Chen');
  });
});
