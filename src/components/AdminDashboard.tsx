import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowDownToLine, LogOut, RefreshCw, Search, Trash2, Users, UserCheck, UserX, CalendarDays } from 'lucide-react';
import { deleteRSVP, getRSVPs, loginAdmin, type RSVPRecord, type RSVPStats } from '../lib/api';

const emptyStats: RSVPStats = { totalResponses: 0, attendingResponses: 0, declinedResponses: 0, confirmedGuests: 0 };

function downloadCSV(rows: RSVPRecord[]) {
  const columns = ['Name', 'Email', 'Attendance', 'Guests', 'Note', 'Submitted'];
  const values = rows.map((row) => [row.name, row.email, row.attendance, row.guests, row.note, new Date(row.createdAt).toLocaleString()]);
  const csv = [columns, ...values]
    .map((line) => line.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'wedding-rsvp-list.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export default function AdminDashboard() {
  const [token, setToken] = useState(() => sessionStorage.getItem('wedding_admin_token') || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rows, setRows] = useState<RSVPRecord[]>([]);
  const [stats, setStats] = useState(emptyStats);
  const [filter, setFilter] = useState<'all' | 'yes' | 'no'>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const signOut = useCallback(() => {
    sessionStorage.removeItem('wedding_admin_token');
    setToken('');
    setRows([]);
    setStats(emptyStats);
  }, []);

  const refresh = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const result = await getRSVPs(token);
      setRows(result.responses);
      setStats(result.stats);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load responses.';
      setError(message);
      if (message.toLowerCase().includes('session') || message.toLowerCase().includes('authentication')) signOut();
    } finally {
      setLoading(false);
    }
  }, [token, signOut]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await loginAdmin(email, password);
      sessionStorage.setItem('wedding_admin_token', result.token);
      setToken(result.token);
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this RSVP response? This cannot be undone.')) return;
    try {
      await deleteRSVP(id, token);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete response.');
    }
  }

  const visibleRows = useMemo(() => rows.filter((row) => {
    const matchesFilter = filter === 'all' || row.attendance === filter;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [row.name, row.email, row.note].some((value) => value.toLowerCase().includes(query));
    return matchesFilter && matchesSearch;
  }), [rows, filter, search]);

  if (!token) {
    return <main className="admin-page"><form className="admin-login" onSubmit={handleLogin}>
      <span className="admin-kicker">PRIVATE AREA</span>
      <h1>Wedding RSVP</h1>
      <p>Sign in to manage your guest responses.</p>
      <label>Admin email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="username" /></label>
      <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" /></label>
      {error && <p className="admin-error">{error}</p>}
      <button className="admin-primary" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
      <a href="/">← Back to invitation</a>
    </form></main>;
  }

  return <main className="admin-page"><div className="admin-shell">
    <header className="admin-header"><div><span className="admin-kicker">PRIVATE DASHBOARD</span><h1>Guest responses</h1><p>Manage and review your wedding RSVPs.</p></div>
      <div className="admin-actions"><button onClick={() => void refresh()}><RefreshCw size={16} /> Refresh</button><button onClick={() => downloadCSV(visibleRows)}><ArrowDownToLine size={16} /> Export CSV</button><button onClick={signOut}><LogOut size={16} /> Sign out</button></div>
    </header>
    {error && <p className="admin-error">{error}</p>}
    <section className="admin-stats">
      <article><Users /><span>Total responses</span><strong>{stats.totalResponses}</strong></article>
      <article><UserCheck /><span>Accepts</span><strong>{stats.attendingResponses}</strong></article>
      <article><UserX /><span>Declines</span><strong>{stats.declinedResponses}</strong></article>
      <article><CalendarDays /><span>Confirmed guests</span><strong>{stats.confirmedGuests}</strong></article>
    </section>
    <section className="admin-table-card"><div className="admin-table-heading"><div><h2>Guest list</h2><p>{visibleRows.length} response{visibleRows.length === 1 ? '' : 's'}</p></div>
      <div className="admin-filters"><label className="admin-search"><Search size={16} /><input placeholder="Search guests…" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <select value={filter} onChange={(event) => setFilter(event.target.value as 'all' | 'yes' | 'no')}><option value="all">All responses</option><option value="yes">Attending</option><option value="no">Declined</option></select></div>
    </div>
    {loading ? <p className="admin-empty">Loading responses…</p> : visibleRows.length === 0 ? <p className="admin-empty">No RSVP responses found yet.</p> :
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Guest</th><th>Attendance</th><th>Guests</th><th>Note</th><th>Submitted</th><th /></tr></thead><tbody>
        {visibleRows.map((row) => <tr key={row._id}><td><strong>{row.name}</strong><small>{row.email || 'No email provided'}</small></td><td><span className={`attendance-badge ${row.attendance}`}>{row.attendance === 'yes' ? 'Attending' : 'Declined'}</span></td><td>{row.guests}</td><td className="admin-note">{row.note || '—'}</td><td>{new Date(row.createdAt).toLocaleDateString()}</td><td><button className="admin-delete" aria-label={`Delete ${row.name}`} onClick={() => void handleDelete(row._id)}><Trash2 size={16} /></button></td></tr>)}
      </tbody></table></div>}
    </section>
    <a className="admin-back" href="/">← View invitation website</a>
  </div></main>;
}
