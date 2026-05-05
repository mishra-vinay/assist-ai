import {
  Bot,
  Check,
  Database,
  Edit3,
  Loader2,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  UsersRound,
  X
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from '../lib/api.js';

const emptyForm = {
  question: '',
  answer: '',
  category: 'General',
  tags: '',
  is_active: true
};

function formatDate(value) {
  if (!value) return 'Not available';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

export default function AdminPanel({ navigate }) {
  const [tokenReady, setTokenReady] = useState(Boolean(getToken()));
  const [admin, setAdmin] = useState(null);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [dashboard, setDashboard] = useState(null);
  const [knowledge, setKnowledge] = useState([]);
  const [leads, setLeads] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const activeCount = useMemo(
    () => knowledge.filter((item) => Number(item.is_active) === 1).length,
    [knowledge]
  );

  async function loadAdminData() {
    setLoading(true);
    setError('');

    try {
      const [me, dashboardData, knowledgeData, leadData] = await Promise.all([
        api.me(),
        api.dashboard(),
        api.listKnowledge(),
        api.listLeads()
      ]);

      setAdmin(me.admin);
      setDashboard(dashboardData);
      setKnowledge(knowledgeData.items);
      setLeads(leadData.leads);
      setTokenReady(true);
    } catch (requestError) {
      setError(requestError.message);
      setToken(null);
      setTokenReady(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (getToken()) {
      loadAdminData();
    }
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await api.login(loginForm);
      setToken(data.token);
      setAdmin(data.admin);
      setTokenReady(true);
      await loadAdminData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    setToken(null);
    setTokenReady(false);
    setAdmin(null);
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm({
      question: item.question,
      answer: item.answer,
      category: item.category || 'General',
      tags: item.tags || '',
      is_active: Number(item.is_active) === 1
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      ...form,
      is_active: form.is_active ? 1 : 0
    };

    try {
      if (editingId) {
        await api.updateKnowledge(editingId, payload);
      } else {
        await api.createKnowledge(payload);
      }

      resetForm();
      await loadAdminData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    const shouldDelete = window.confirm(`Delete "${item.question}"?`);
    if (!shouldDelete) return;

    setError('');
    try {
      await api.deleteKnowledge(item.id);
      await loadAdminData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleStatusChange(leadId, status) {
    try {
      await api.updateLeadStatus(leadId, status);
      setLeads((current) =>
        current.map((lead) => (lead.id === leadId ? { ...lead, status } : lead))
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (!tokenReady) {
    return (
      <main className="admin-login-page">
        <section className="login-panel">
          <button className="brand-button admin-brand" type="button" onClick={() => navigate('/')}>
            <Bot size={22} />
            <span>AssistFlow AI</span>
          </button>
          <h1>Admin Knowledge Panel</h1>
          <p>Sign in to manage chatbot answers and review captured leads.</p>

          <form className="login-form" onSubmit={handleLogin}>
            <label>
              Email
              <input
                type="email"
                value={loginForm.email}
                onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })}
                placeholder="admin@example.com"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={loginForm.password}
                onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })}
                placeholder="Enter password"
                required
              />
            </label>
            {error && <p className="form-error">{error}</p>}
            <button className="primary-button full" type="submit" disabled={loading}>
              {loading ? <Loader2 size={18} className="spin" /> : <Check size={18} />}
              Sign In
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <aside className="admin-sidebar">
        <button className="brand-button admin-brand" type="button" onClick={() => navigate('/')}>
          <Bot size={22} />
          <span>AssistFlow AI</span>
        </button>
        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#knowledge">Knowledge</a>
          <a href="#leads">Leads</a>
        </nav>
        <button className="ghost-button sidebar-action" type="button" onClick={handleLogout}>
          <LogOut size={17} />
          Logout
        </button>
      </aside>

      <section className="admin-content">
        <header className="admin-header" id="dashboard">
          <div>
            <p className="eyebrow">Signed in as {admin?.name || 'Admin'}</p>
            <h1>Admin Knowledge Panel</h1>
          </div>
          <button className="secondary-button" type="button" onClick={loadAdminData} disabled={loading}>
            {loading ? <Loader2 size={18} className="spin" /> : <RefreshCw size={18} />}
            Refresh
          </button>
        </header>

        {error && <p className="form-error wide">{error}</p>}

        <section className="metric-grid">
          <article className="metric-card">
            <Database size={22} />
            <span>Total FAQs</span>
            <strong>{dashboard?.totals?.faqs ?? activeCount}</strong>
          </article>
          <article className="metric-card">
            <UsersRound size={22} />
            <span>Total Leads</span>
            <strong>{dashboard?.totals?.leads ?? leads.length}</strong>
          </article>
          <article className="metric-card">
            <Mail size={22} />
            <span>Chat Sessions</span>
            <strong>{dashboard?.totals?.sessions ?? 0}</strong>
          </article>
        </section>

        <section className="admin-grid">
          <form className="knowledge-form" onSubmit={handleSave} id="knowledge">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">{editingId ? 'Edit item' : 'New FAQ'}</p>
                <h2>{editingId ? 'Update knowledge' : 'Add knowledge'}</h2>
              </div>
              {editingId && (
                <button className="icon-button" type="button" onClick={resetForm} title="Cancel edit">
                  <X size={18} />
                </button>
              )}
            </div>

            <label>
              Question
              <input
                value={form.question}
                onChange={(event) => setForm({ ...form, question: event.target.value })}
                placeholder="What services do you offer?"
                required
              />
            </label>
            <label>
              Answer
              <textarea
                value={form.answer}
                onChange={(event) => setForm({ ...form, answer: event.target.value })}
                placeholder="Write the answer visitors should receive."
                rows="6"
                required
              />
            </label>
            <div className="form-row">
              <label>
                Category
                <input
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                  placeholder="Pricing"
                />
              </label>
              <label>
                Tags
                <input
                  value={form.tags}
                  onChange={(event) => setForm({ ...form, tags: event.target.value })}
                  placeholder="pricing, quote, demo"
                />
              </label>
            </div>
            <label className="toggle-row">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(event) => setForm({ ...form, is_active: event.target.checked })}
              />
              Active in chatbot
            </label>
            <button className="primary-button full" type="submit" disabled={saving}>
              {saving ? <Loader2 size={18} className="spin" /> : <Save size={18} />}
              {editingId ? 'Save Changes' : 'Add FAQ'}
            </button>
          </form>

          <section className="knowledge-list">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">{knowledge.length} saved items</p>
                <h2>Knowledge Base</h2>
              </div>
            </div>
            <div className="table-list">
              {knowledge.map((item) => (
                <article className="knowledge-item" key={item.id}>
                  <div>
                    <span className="status-pill">{item.category || 'General'}</span>
                    <h3>{item.question}</h3>
                    <p>{item.answer}</p>
                    <small>{Number(item.is_active) === 1 ? 'Active' : 'Inactive'}</small>
                  </div>
                  <div className="row-actions">
                    <button
                      className="icon-button"
                      type="button"
                      title="Edit FAQ"
                      onClick={() => startEdit(item)}
                    >
                      <Edit3 size={17} />
                    </button>
                    <button
                      className="icon-button danger"
                      type="button"
                      title="Delete FAQ"
                      onClick={() => handleDelete(item)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </section>

        <section className="lead-section" id="leads">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">{leads.length} recent records</p>
              <h2>Captured Leads</h2>
            </div>
          </div>
          <div className="lead-table">
            <div className="lead-row heading">
              <span>Name</span>
              <span>Contact</span>
              <span>Requirement</span>
              <span>Status</span>
            </div>
            {leads.map((lead) => (
              <div className="lead-row" key={lead.id}>
                <span>
                  <strong>{lead.name}</strong>
                  <small>{formatDate(lead.created_at)}</small>
                </span>
                <span>
                  <a href={`mailto:${lead.email}`}>{lead.email}</a>
                  <small>{lead.phone}</small>
                </span>
                <span>{lead.message}</span>
                <span>
                  <select
                    value={lead.status}
                    onChange={(event) => handleStatusChange(lead.id, event.target.value)}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="closed">Closed</option>
                  </select>
                </span>
              </div>
            ))}
            {leads.length === 0 && <p className="empty-state">No leads captured yet.</p>}
          </div>
        </section>
      </section>
    </main>
  );
}
