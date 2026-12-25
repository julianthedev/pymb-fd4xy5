import { useMemo, useState } from 'react';
import { Badge, Button, Price, Tabs, TextInput } from '@org/ui';
import { countByRole, filterUsers, ORDERS, revenue, USERS, type User } from '@org/data-access';

export function App() {
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState<User[]>(USERS);
  const [query, setQuery] = useState('');
  const [onlyActive, setOnlyActive] = useState(false);
  const visible = useMemo(() => filterUsers(users, query, onlyActive), [users, query, onlyActive]);
  const roles = countByRole(users);

  const toggle = (id: string) => setUsers(users.map((u) => (u.id === id ? { ...u, active: !u.active } : u)));

  return (
    <main>
      <h1>Admin</h1>
      <Tabs testId="admin-tab" tabs={['users', 'orders']} active={tab} onChange={setTab} />
      {tab === 'users' ? (
        <section>
          <p>
            Total <strong data-testid="stat-total">{users.length}</strong> · Active{' '}
            <strong data-testid="stat-active">{users.filter((u) => u.active).length}</strong>
          </p>
          <p>
            Admins <span data-testid="count-admin">{roles.admin}</span> · Editors <span data-testid="count-editor">{roles.editor}</span> · Viewers{' '}
            <span data-testid="count-viewer">{roles.viewer}</span>
          </p>
          <TextInput label="Search users" testId="user-search" value={query} onChange={setQuery} />
          <label>
            <input type="checkbox" data-testid="only-active" checked={onlyActive} onChange={(e) => setOnlyActive(e.target.checked)} /> Only active
          </label>
          <table>
            <tbody>
              {visible.map((u) => (
                <tr key={u.id} data-testid={`user-row-${u.id}`}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><Badge testId={`role-${u.id}`}>{u.role}</Badge></td>
                  <td data-testid={`status-${u.id}`}>{u.active ? 'Active' : 'Inactive'}</td>
                  <td>
                    <Button testId={`toggle-${u.id}`} variant="secondary" onClick={() => toggle(u.id)}>
                      {u.active ? 'Deactivate' : 'Activate'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <section>
          <p>
            Revenue <Price cents={revenue(ORDERS)} testId="revenue" />
          </p>
          <table>
            <tbody>
              {ORDERS.map((o) => (
                <tr key={o.id} data-testid={`order-row-${o.id}`}>
                  <td>{o.id}</td>
                  <td><Price cents={o.totalCents} /></td>
                  <td><Badge tone={o.status === 'delivered' ? 'ok' : 'muted'}>{o.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}

export default App;
// touch: 2026-12-25T06:29:24.532Z
