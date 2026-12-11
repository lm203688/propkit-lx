/* PropKit business module: proposals CRUD + Gemini AI generation + dual soft limits.
   Factory module contract: MODULE = { id, title, order, init(ctx), render(el) }.
   ctx.db / ctx.gemini / ctx.settings / ctx.limit are attached by earlier factory modules.
   Manual-entry and AI-generation limits are soft (localStorage, resettable by clearing storage). */
import { makeLimit } from './limit.js';

const STATUSES = ['draft', 'sent', 'accepted', 'rejected'];

export const MODULE = {
  id: 'proposals',
  title: 'Proposals',
  order: 70,
  async init(ctx) {
    const api = makeProposals(ctx.config, ctx);
    ctx.proposals = api;
    return api;
  },
  render(el) { el.__api.render(el); }
};

export function makeProposals(config, ctx) {
  const cfg = config || {};
  const manualLimit = makeLimit({ prefix: cfg.limitPrefix || 'propkit_manual_', max: cfg.manualMax || 10 });
  const aiLimit = (ctx && ctx.limit) || makeLimit({ prefix: 'propkit_ai_', max: 20 });
  let editingId = null;

  function statusLabel(s) { s = s || 'draft'; return s.charAt(0).toUpperCase() + s.slice(1); }
  function money(v) { return '$' + (Number(v) || 0).toFixed(2); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function nowIso() { return new Date().toISOString(); }

  async function list() {
    const rows = await ctx.db.getAll('proposals');
    return rows.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  }

  async function add(rec) {
    if (!ctx.pro.isPro() && !manualLimit.canUse()) {
      return { ok: false, error: 'Manual-entry limit reached for this month (up to ' + manualLimit.max + '). Pro removes the limit.' };
    }
    rec = Object.assign({ source: 'manual', status: 'draft', createdAt: nowIso(), updatedAt: nowIso() }, rec);
    const id = await ctx.db.add('proposals', rec);
    manualLimit.recordUsage();
    return { ok: true, id };
  }

  async function update(id, changes) {
    changes.updatedAt = nowIso();
    return ctx.db.update('proposals', id, changes);
  }

  async function remove(id) { return ctx.db.remove('proposals', id); }

  async function generate(text, opts) {
    opts = opts || {};
    if (!ctx.pro.isPro() && !aiLimit.canUse()) {
      return { ok: false, error: 'AI generation limit reached for this month (up to ' + aiLimit.max + '). Pro removes the limit.' };
    }
    const key = (ctx.settings && ctx.settings.getKey()) || '';
    const r = await ctx.gemini.extract(text, { apiKey: key, mock: !!opts.mock, provider: 'gemini' });
    if (!r.ok) return r;
    aiLimit.recordUsage();
    return r;
  }

  async function testKey() {
    return (ctx.settings && ctx.settings.getKey())
      ? ctx.gemini.testConnection(ctx.settings.getKey())
      : { ok: false, message: 'No key. Add your Gemini key in Settings.' };
  }

  function render(el) {
    el.innerHTML =
      '<div class="panel narrow">' +
        '<h2>Proposals</h2>' +
        '<div class="row between"><p class="muted small" data-x="limits"></p>' +
        '<button class="ghost" data-x="upgrade">Upgrade to Pro ($24)</button></div>' +
      '</div>' +
      '<div class="panel narrow add-form">' +
        '<h3 data-x="formTitle">New proposal</h3>' +
        '<label><span>Project title</span><input data-x="title" placeholder="Website redesign" /></label>' +
        '<div class="grid2">' +
          '<label><span>Client</span><input data-x="client" placeholder="Acme Corp" /></label>' +
          '<label><span>Amount (USD)</span><input data-x="amount" type="number" min="0" step="0.01" placeholder="1200" /></label>' +
        '</div>' +
        '<label><span>Status</span><select data-x="status">' +
          STATUSES.map((s) => '<option value="' + s + '">' + statusLabel(s) + '</option>').join('') +
        '</select></label>' +
        '<label><span>Body / scope</span><textarea data-x="body" rows="4" placeholder="What you will deliver..."></textarea></label>' +
        '<div class="row"><button class="primary" data-x="save">Save proposal</button>' +
        '<button class="ghost" data-x="cancel" hidden>Cancel edit</button></div>' +
        '<p class="muted small" data-x="formNote"></p>' +
      '</div>' +
      '<div class="panel narrow add-form">' +
        '<h3>Generate with AI</h3>' +
        '<label><span>Describe the project</span><textarea data-x="aiText" rows="3" placeholder="Redesign the marketing site for a small consulting firm; 6 pages, responsive, CMS."></textarea></label>' +
        '<div class="row"><button class="primary" data-x="gen">Generate</button>' +
        '<button class="ghost" data-x="test">Test key</button>' +
        '<label class="inline"><input data-x="mock" type="checkbox" /> Mock (offline test)</label></div>' +
        '<p class="muted small" data-x="aiStatus">Bring your own key (Settings). Requests go directly to Gemini; we are not in the middle.</p>' +
      '</div>' +
      '<div class="panel narrow"><h3>Proposal list</h3><div data-x="list"></div></div>';

    const q = (x) => el.querySelector('[data-x="' + x + '"]');
    const upgradeBtn = el.querySelector('[data-x="upgrade"]');
    if (upgradeBtn) upgradeBtn.addEventListener('click', () => ctx.pro && ctx.pro.openCheckout());
    const refresh = () => { renderLimits(); renderList(); };
    const renderLimits = () => {
      q('limits').textContent = 'Free limits this month — manual: ' + manualLimit.remaining() + '/' + manualLimit.max +
        ' · AI: ' + aiLimit.remaining() + '/' + aiLimit.max + '.';
    };
    const clearForm = () => {
      q('title').value = ''; q('client').value = ''; q('amount').value = ''; q('body').value = '';
      q('status').value = 'draft'; q('formTitle').textContent = 'New proposal'; q('cancel').hidden = true;
      q('formNote').textContent = ''; editingId = null;
    };
    const fillForm = (r) => {
      q('title').value = r.title || ''; q('client').value = r.client || ''; q('amount').value = r.amount || '';
      q('status').value = r.status || 'draft'; q('body').value = r.body || '';
    };
    const save = async () => {
      const rec = {
        title: q('title').value.trim(), client: q('client').value.trim(),
        amount: Number(q('amount').value) || 0, status: q('status').value, body: q('body').value.trim()
      };
      if (!rec.title) { q('formNote').textContent = 'Enter a project title.'; return; }
      if (editingId != null) { await update(editingId, rec); q('formNote').textContent = 'Updated.'; }
      else {
        const r = await add(rec);
        if (!r.ok) { q('formNote').textContent = r.error; return; }
        q('formNote').textContent = 'Saved.';
      }
      clearForm(); refresh();
    };
    const renderList = async () => {
      const rows = await list();
      const box = q('list');
      if (!rows.length) { box.innerHTML = '<p class="empty">No proposals yet. Add one above or generate with AI.</p>'; return; }
      box.innerHTML = '<div class="table-wrap"><table class="mini"><thead><tr>' +
        '<th>Title</th><th>Client</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>' +
        rows.map((r) => '<tr><td>' + esc(r.title) + '</td><td>' + esc(r.client || '—') + '</td><td>' + money(r.amount) +
          '</td><td>' + statusLabel(r.status) + '</td><td><button class="btn-inline" data-edit="' + r.id + '">Edit</button>' +
          '<button class="btn-inline danger" data-del="' + r.id + '">Delete</button></td></tr>').join('') +
        '</tbody></table></div>';
      box.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', async () => {
        const r = await ctx.db.get('proposals', Number(b.dataset.edit));
        if (!r) return;
        editingId = Number(b.dataset.edit); fillForm(r);
        q('formTitle').textContent = 'Edit proposal #' + r.id; q('cancel').hidden = false;
        el.scrollIntoView({ behavior: 'smooth' });
      }));
      box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!confirm('Delete this proposal?')) return;
        await remove(Number(b.dataset.del)); refresh();
      }));
    };

    q('save').addEventListener('click', save);
    q('cancel').addEventListener('click', () => { clearForm(); });
    q('gen').addEventListener('click', async () => {
      const text = q('aiText').value.trim();
      if (!text) { q('aiStatus').textContent = 'Describe the project first.'; return; }
      const mock = q('mock').checked;
      q('aiStatus').textContent = mock ? 'Generating (mock)...' : 'Generating…';
      const r = await generate(text, { mock });
      if (!r.ok) { q('aiStatus').textContent = r.error; return; }
      const d = r.data || {};
      q('title').value = d.title || q('title').value;
      q('client').value = d.client || q('client').value;
      q('amount').value = d.amount != null ? d.amount : q('amount').value;
      q('body').value = d.body || q('body').value;
      q('formTitle').textContent = 'New proposal (from AI) — review and save';
      q('aiStatus').textContent = 'Generated. Review the form, edit if needed, then Save.';
      q('aiText').value = '';
      renderLimits();
    });
    q('test').addEventListener('click', async () => {
      q('aiStatus').textContent = 'Testing…';
      const r = await testKey();
      q('aiStatus').textContent = r.message;
    });
    refresh();
  }

  return { list, add, update, remove, generate, testKey, render, limits: { manual: manualLimit, ai: aiLimit } };
}
