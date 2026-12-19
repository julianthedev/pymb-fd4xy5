export type Role = 'admin' | 'editor' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  joined: string;
}

export const USERS: User[] = [
  { id: 'u1', name: 'Ava Chen', email: 'ava@example.com', role: 'admin', active: true, joined: '2024-03-11' },
  { id: 'u2', name: 'Liam Patel', email: 'liam@example.com', role: 'editor', active: true, joined: '2024-06-02' },
  { id: 'u3', name: 'Noah Kim', email: 'noah@example.com', role: 'viewer', active: false, joined: '2024-08-19' },
  { id: 'u4', name: 'Mia Lopez', email: 'mia@example.com', role: 'editor', active: true, joined: '2025-01-07' },
  { id: 'u5', name: 'Ethan Brooks', email: 'ethan@example.com', role: 'viewer', active: true, joined: '2025-02-23' },
  { id: 'u6', name: 'Zoe Nguyen', email: 'zoe@example.com', role: 'admin', active: true, joined: '2025-05-30' },
  { id: 'u7', name: 'Lucas Meyer', email: 'lucas@example.com', role: 'viewer', active: false, joined: '2025-09-14' },
  { id: 'u8', name: 'Emma Davis', email: 'emma@example.com', role: 'editor', active: true, joined: '2026-01-02' },
];

export function filterUsers(list: User[], query: string, onlyActive: boolean): User[] {
  const q = query.trim().toLowerCase();
  return list.filter(
    (u) =>
      (!onlyActive || u.active) &&
      (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)),
  );
}

export function countByRole(list: User[]): Record<Role, number> {
  const counts: Record<Role, number> = { admin: 0, editor: 0, viewer: 0 };
  for (const u of list) counts[u.role]++;
  return counts;
}

export function getUser(id: string): User | undefined {
  return USERS.find((u) => u.id === id);
}
// touch: 2026-12-19T05:25:03.686Z
