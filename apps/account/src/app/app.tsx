import { useState } from 'react';
import { Avatar, Badge, Button, Price, Tabs, TextInput } from '@org/ui';
import { getUser, ordersForUser } from '@org/data-access';
import { formatDate, isEmail } from '@org/utils';

const me = getUser('u1') ?? { id: 'u1', name: 'Unknown', email: '' };

export function App() {
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState({ name: me.name, email: me.email });
  const [draft, setDraft] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [saved, setSaved] = useState(false);
  const [prefs, setPrefs] = useState({ newsletter: true, sms: false });

  const save = () => {
    if (!isEmail(draft.email)) {
      setError('Enter a valid email');
      return;
    }
    setProfile(draft);
    setEditing(false);
    setError(undefined);
    setSaved(true);
  };

  return (
    <main>
      <h1>My account</h1>
      <Tabs testId="account-tab" tabs={['profile', 'orders', 'preferences']} active={tab} onChange={setTab} />
      {tab === 'profile' && (
        <section>
          <Avatar name={profile.name} testId="avatar" />
          {editing ? (
            <div>
              <TextInput label="Name" testId="edit-name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
              <TextInput label="Email" testId="edit-email" value={draft.email} onChange={(v) => setDraft({ ...draft, email: v })} error={error} />
              <Button testId="save-profile" onClick={save}>Save</Button>{' '}
              <Button testId="cancel-edit" variant="secondary" onClick={() => { setDraft(profile); setEditing(false); setError(undefined); }}>Cancel</Button>
            </div>
          ) : (
            <div>
              <h2 data-testid="profile-name">{profile.name}</h2>
              <p data-testid="profile-email">{profile.email}</p>
              <Button testId="edit-profile" onClick={() => { setDraft(profile); setEditing(true); setSaved(false); }}>Edit</Button>
              {saved && <p data-testid="saved-msg">Profile saved</p>}
            </div>
          )}
        </section>
      )}
      {tab === 'orders' && (
        <table>
          <tbody>
            {ordersForUser(me.id).map((o) => (
              <tr key={o.id} data-testid={`history-${o.id}`}>
                <td>{formatDate(o.placedAt)}</td>
                <td><Price cents={o.totalCents} /></td>
                <td><Badge>{o.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {tab === 'preferences' && (
        <section>
          <label><input type="checkbox" data-testid="pref-newsletter" checked={prefs.newsletter} onChange={(e) => setPrefs({ ...prefs, newsletter: e.target.checked })} /> Newsletter</label>
          <label><input type="checkbox" data-testid="pref-sms" checked={prefs.sms} onChange={(e) => setPrefs({ ...prefs, sms: e.target.checked })} /> SMS alerts</label>
          <p data-testid="pref-summary">Newsletter {prefs.newsletter ? 'on' : 'off'}, SMS {prefs.sms ? 'on' : 'off'}</p>
        </section>
      )}
    </main>
  );
}

export default App;
// touch: 2026-12-19T14:17:56.709Z
