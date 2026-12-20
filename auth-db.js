(function () {
  'use strict';

  const CLOUD_CFG_KEY = 'ecc.supabase.cfg.v1';
  const SUPABASE_CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';

  let sbClient = null;
  let currentUser = null;
  let syncStatus = 'LOCAL'; // LOCAL | SYNCING | SYNCED | ERROR | OFFLINE
  let lastSyncAt = null;
  let pushTimer = null;
  let onStateApplyCallback = null;
  let onSnapshotCallback = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isValidSupabaseUrl(url) {
    try {
      const u = new URL(url);
      return u.protocol === 'https:' && (u.hostname.endsWith('.supabase.co') || u.hostname.endsWith('.supabase.in'));
    } catch (_) {
      return false;
    }
  }

  function getConfig() {
    const fileCfg = window.ECC_CONFIG || {};
    let localCfg = {};
    try { localCfg = JSON.parse(localStorage.getItem(CLOUD_CFG_KEY) || '{}') || {}; } catch (_) {}
    const url = (localCfg.url || fileCfg.SUPABASE_URL || '').trim();
    const anonKey = (localCfg.anonKey || fileCfg.SUPABASE_ANON_KEY || '').trim();
    const configured = Boolean(isValidSupabaseUrl(url) && anonKey.length >= 20);
    return { url, anonKey, configured, fromLocal: Boolean(localCfg.url) };
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (window.supabase && typeof window.supabase.createClient === 'function') {
        resolve();
        return;
      }
      const existing = document.querySelector(`script[data-sb-sdk="1"]`);
      if (existing) {
        existing.addEventListener('load', resolve);
        existing.addEventListener('error', reject);
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.defer = true;
      s.dataset.sbSdk = '1';
      s.onload = resolve;
      s.onerror = () => reject(new Error('Не удалось загрузить Supabase SDK'));
      document.head.appendChild(s);
    });
  }

  function updateHeaderBtn() {
    const btn = document.getElementById('authTriggerBtn');
    if (!btn) return;
    if (currentUser) {
      const meta = currentUser.user_metadata || {};
      const handle = meta.user_name || meta.preferred_username || (currentUser.email || '').split('@')[0] || 'user';
      const dot = syncStatus === 'SYNCING' ? '↻' : (syncStatus === 'SYNCED' ? '●' : '!');
      btn.textContent = `[ ${dot} ${handle.slice(0, 14)} ]`;
      btn.classList.add('is-authed');
      btn.title = `Аккаунт: ${handle} · Статус БД: ${syncStatus}`;
    } else {
      const cfg = getConfig();
      btn.textContent = cfg.configured ? '[ ВОЙТИ ]' : '[ АККАУНТ ]';
      btn.classList.remove('is-authed');
      btn.title = cfg.configured ? 'Войти через Google / GitHub / Discord' : 'Облачная БД и вход через Google / GitHub';
    }
  }

  function sanitizeArray(arr, maxLen = 2000) {
    if (!Array.isArray(arr)) return [];
    return Array.from(new Set(arr.filter((x) => typeof x === 'string' && x.length <= 128))).slice(0, maxLen);
  }

  function sanitizeNotes(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
    const out = {};
    Object.keys(obj).slice(0, 500).forEach((k) => {
      if (k.length <= 128 && typeof obj[k] === 'string') {
        out[k] = obj[k].slice(0, 8000);
      }
    });
    return out;
  }

  function sanitizeActivity(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
    const out = {};
    Object.keys(obj).slice(0, 1000).forEach((k) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
        const v = Number(obj[k]);
        if (Number.isFinite(v) && v > 0) out[k] = Math.min(500, Math.floor(v));
      }
    });
    return out;
  }

  function mergeSnapshots(local, remote) {
    const union = (a, b) => Array.from(new Set([...sanitizeArray(a), ...sanitizeArray(b)]));
    const notes = { ...sanitizeNotes(remote.user_notes), ...sanitizeNotes(local.user_notes) };
    const act = {};
    const la = sanitizeActivity(local.activity);
    const ra = sanitizeActivity(remote.activity);
    new Set([...Object.keys(la), ...Object.keys(ra)]).forEach((k) => {
      act[k] = Math.max(la[k] || 0, ra[k] || 0);
    });
    return {
      solved: union(local.solved, remote.solved),
      bookmarks: union(local.bookmarks, remote.bookmarks),
      user_notes: notes,
      roadmap: union(local.roadmap, remote.roadmap),
      courses_done: union(local.courses_done, remote.courses_done),
      external_solved: union(local.external_solved, remote.external_solved),
      activity: act,
      cards_known: union(local.cards_known, remote.cards_known),
      quiz_best: Math.max(0, Math.min(1000, Math.max(Number(local.quiz_best) || 0, Number(remote.quiz_best) || 0)))
    };
  }

  async function pullAndMerge() {
    if (!sbClient || !currentUser || !onSnapshotCallback || !onStateApplyCallback) return;
    syncStatus = 'SYNCING';
    updateHeaderBtn();
    try {
      const { data: remote, error } = await sbClient
        .from('user_progress')
        .select('*')
        .eq('user_id', currentUser.id)
        .maybeSingle();
      if (error) throw error;

      const local = onSnapshotCallback();
      const merged = remote ? mergeSnapshots(local, remote) : mergeSnapshots(local, {});
      onStateApplyCallback(merged);

      await pushNow(merged);
    } catch (err) {
      syncStatus = 'ERROR';
      updateHeaderBtn();
      console.warn('[ECC Sync pull error]', err);
    }
  }

  async function pushNow(explicitSnapshot) {
    if (!sbClient || !currentUser || !onSnapshotCallback) return;
    syncStatus = 'SYNCING';
    updateHeaderBtn();
    try {
      const snap = explicitSnapshot || onSnapshotCallback();
      const meta = currentUser.user_metadata || {};
      const displayName = String(meta.user_name || meta.preferred_username || meta.full_name || '').slice(0, 64);

      const { error } = await sbClient.from('user_progress').upsert({
        user_id: currentUser.id,
        display_name: displayName,
        solved: sanitizeArray(snap.solved),
        bookmarks: sanitizeArray(snap.bookmarks),
        user_notes: sanitizeNotes(snap.user_notes),
        roadmap: sanitizeArray(snap.roadmap),
        courses_done: sanitizeArray(snap.courses_done),
        external_solved: sanitizeArray(snap.external_solved),
        activity: sanitizeActivity(snap.activity),
        cards_known: sanitizeArray(snap.cards_known),
        quiz_best: Math.max(0, Math.min(1000, Number(snap.quiz_best) || 0))
      }, { onConflict: 'user_id' });

      if (error) throw error;
      syncStatus = 'SYNCED';
      lastSyncAt = new Date().toLocaleTimeString('ru-RU');
      updateHeaderBtn();
    } catch (err) {
      syncStatus = 'ERROR';
      updateHeaderBtn();
      console.warn('[ECC Sync push error]', err);
    }
  }

  function scheduleSync() {
    if (!sbClient || !currentUser) return;
    syncStatus = 'SYNCING';
    updateHeaderBtn();
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => { pushNow(); }, 1100);
  }

  async function initClient() {
    const cfg = getConfig();
    if (!cfg.configured) {
      sbClient = null;
      currentUser = null;
      syncStatus = 'LOCAL';
      updateHeaderBtn();
      return false;
    }
    try {
      await loadScript(SUPABASE_CDN);
      sbClient = window.supabase.createClient(cfg.url, cfg.anonKey, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
          flowType: 'pkce' // Most secure OAuth flow for SPAs
        }
      });

      const { data } = await sbClient.auth.getSession();
      currentUser = data && data.session ? data.session.user : null;
      updateHeaderBtn();

      sbClient.auth.onAuthStateChange((_event, session) => {
        const prevId = currentUser ? currentUser.id : null;
        currentUser = session ? session.user : null;
        updateHeaderBtn();
        if (currentUser && currentUser.id !== prevId) {
          pullAndMerge();
        }
      });

      if (currentUser) {
        pullAndMerge();
      }
      return true;
    } catch (err) {
      syncStatus = 'OFFLINE';
      updateHeaderBtn();
      console.warn('[ECC Auth init]', err);
      return false;
    }
  }

  async function signInOAuth(provider, msgEl) {
    if (!sbClient) return;
    const redirectTo = window.location.origin + window.location.pathname;
    if (msgEl) msgEl.textContent = `[ Переход на ${provider}... ]`;
    const { error } = await sbClient.auth.signInWithOAuth({
      provider,
      options: { redirectTo }
    });
    if (error && msgEl) {
      msgEl.textContent = `[ Ошибка: ${error.message} ]`;
    }
  }

  async function signInEmailMagic(email, msgEl) {
    if (!sbClient) return;
    const clean = String(email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      if (msgEl) msgEl.textContent = '[ Введите корректный email ]';
      return;
    }
    const redirectTo = window.location.origin + window.location.pathname;
    const { error } = await sbClient.auth.signInWithOtp({
      email: clean,
      options: { emailRedirectTo: redirectTo }
    });
    if (msgEl) {
      msgEl.textContent = error
        ? `[ Ошибка: ${error.message} ]`
        : '[ Ссылка для входа отправлена на почту! ]';
    }
  }

  async function signOut() {
    if (sbClient) await sbClient.auth.signOut();
    currentUser = null;
    syncStatus = 'LOCAL';
    updateHeaderBtn();
  }

  async function deleteCloudData(msgEl) {
    if (!sbClient || !currentUser) return;
    const { error } = await sbClient.from('user_progress').delete().eq('user_id', currentUser.id);
    if (msgEl) {
      msgEl.textContent = error
        ? `[ Ошибка удаления: ${error.message} ]`
        : '[ Все ваши облачные данные удалены из БД ]';
    }
  }

  /* ========================================================================
     Auth & Cloud Database Modal
     ======================================================================== */
  function openModal() {
    let overlay = document.getElementById('authModalOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'authModalOverlay';
      overlay.className = 'cmd-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Аккаунт и облачная синхронизация');
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
      });
      document.body.appendChild(overlay);
    }
    overlay.hidden = false;
    renderModalBody(overlay);
  }

  function closeModal() {
    const overlay = document.getElementById('authModalOverlay');
    if (overlay) overlay.hidden = true;
  }

  function renderModalBody(overlay) {
    const cfg = getConfig();
    const meta = (currentUser && currentUser.user_metadata) || {};
    const displayName = meta.full_name || meta.user_name || meta.preferred_username || (currentUser ? currentUser.email : '');

    overlay.innerHTML = `
      <div class="cmd-box auth-modal-box">
        <div class="cmd-head">
          <span class="mono" style="color:var(--heading); font-weight:700;">AUTH // АККАУНТ И БД (SUPABASE)</span>
          <button type="button" id="authCloseBtn" class="btn btn-sm">ESC</button>
        </div>
        <div class="auth-modal-body">
          ${currentUser ? `
            <div class="complexity-line">
              <div><strong>ПОЛЬЗОВАТЕЛЬ:</strong> ${escapeHtml(displayName)}</div>
              <div style="font-size:0.78rem; color:var(--muted); margin-top:0.2rem;">
                Статус: ${escapeHtml(syncStatus)} ${lastSyncAt ? `· Обновлено: ${escapeHtml(lastSyncAt)}` : ''} · Защита: PKCE + RLS
              </div>
            </div>
            <div class="search-row" style="margin-top:0.85rem;">
              <button type="button" id="authSyncNowBtn" class="btn btn-primary btn-sm">[ ↻ СИНХРОНИЗИРОВАТЬ ]</button>
              <button type="button" id="authLogoutBtn" class="btn btn-sm">[ ВЫЙТИ ]</button>
              <button type="button" id="authDeleteBtn" class="btn btn-sm">[ УДАЛИТЬ МОИ ДАННЫЕ В БД ]</button>
            </div>
            <div id="authStatusMsg" class="mono" style="font-size:0.8rem; margin-top:0.75rem; color:var(--text);"></div>
          ` : cfg.configured ? `
            <p style="font-size:0.9rem; margin-bottom:0.85rem;">
              Войдите через OAuth (PKCE), чтобы автоматически сохранять решённые задачи, курсы, заметки, XP и активность в PostgreSQL.
            </p>
            <div class="auth-providers">
              <button type="button" class="btn btn-primary js-oauth-btn" data-provider="google">[ G ] Войти через Google</button>
              <button type="button" class="btn js-oauth-btn" data-provider="github">[ GH ] Войти через GitHub</button>
              <button type="button" class="btn js-oauth-btn" data-provider="discord">[ DC ] Войти через Discord</button>
            </div>
            <div class="auth-divider mono">ИЛИ ВХОД БЕЗ ПАРОЛЯ ПО EMAIL</div>
            <div class="search-row">
              <input type="email" id="authEmailInput" class="tool-input" placeholder="you@example.com" style="flex:1;">
              <button type="button" id="authEmailBtn" class="btn btn-sm">[ ОТПРАВИТЬ ССЫЛКУ ]</button>
            </div>
            <div id="authStatusMsg" class="mono" style="font-size:0.8rem; margin-top:0.75rem; color:var(--text);"></div>
          ` : `
            <div class="complexity-line">
              <strong>[ LOCAL MODE ]</strong> Сейчас весь прогресс надёжно сохраняется в <code>localStorage</code> браузера.
            </div>
            <p style="font-size:0.88rem;">
              Облачная база <strong>PostgreSQL + Google / GitHub / Discord OAuth</strong> полностью встроена и защищена
              (<strong>PKCE + RLS + лимиты размера JSON + запрет анонимного доступа</strong>).
            </p>
            <ol style="font-size:0.85rem; margin-bottom:0.9rem;">
              <li>Создайте бесплатный проект на <code>supabase.com</code> (до 50 000 пользователей).</li>
              <li>В <strong>SQL Editor</strong> выполните готовый защищённый файл <code>supabase/schema.sql</code> из репозитория.</li>
              <li>В <strong>Authentication → Providers</strong> включите <strong>Google</strong> / <strong>GitHub</strong> / <strong>Discord</strong>.</li>
              <li>Вставьте публичные <code>Project URL</code> и <code>anon key</code> ниже (или в <code>config.js</code>):</li>
            </ol>
            <div class="tool-field" style="margin-bottom:0.55rem;">
              <span>Supabase Project URL (https://xxxx.supabase.co)</span>
              <input type="url" id="sbUrlInput" class="tool-input" placeholder="https://xxxxxxxxxxxx.supabase.co">
            </div>
            <div class="tool-field" style="margin-bottom:0.75rem;">
              <span>Supabase anon public key (НЕ service_role!)</span>
              <input type="text" id="sbKeyInput" class="tool-input" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6...">
            </div>
            <div class="search-row">
              <button type="button" id="sbSaveCfgBtn" class="btn btn-primary btn-sm">[ ПОДКЛЮЧИТЬ БД ]</button>
              <a href="supabase/schema.sql" target="_blank" rel="noopener noreferrer" class="btn btn-sm">[ ОТКРЫТЬ SCHEMA.SQL ]</a>
            </div>
            <div id="authStatusMsg" class="mono" style="font-size:0.8rem; margin-top:0.75rem; color:var(--text);"></div>
          `}

          ${cfg.fromLocal ? `
            <div style="margin-top:0.9rem; padding-top:0.65rem; border-top:1px solid var(--border); display:flex; justify-content:space-between; align-items:center;">
              <span class="mono" style="font-size:0.74rem; color:var(--muted);">БД подключена локально в этом браузере</span>
              <button type="button" id="sbClearCfgBtn" class="btn btn-sm">[ СБРОСИТЬ КЛЮЧИ ]</button>
            </div>
          ` : ''}

          <div class="auth-sec-foot mono">
            SECURITY: PKCE OAuth · Row Level Security · No service_role in client · XSS-escaped · Strict CSP
          </div>
        </div>
      </div>
    `;

    overlay.querySelector('#authCloseBtn').addEventListener('click', closeModal);
    const msgEl = overlay.querySelector('#authStatusMsg');

    overlay.querySelectorAll('.js-oauth-btn').forEach((b) => {
      b.addEventListener('click', () => signInOAuth(b.dataset.provider, msgEl));
    });

    const emailBtn = overlay.querySelector('#authEmailBtn');
    if (emailBtn) {
      emailBtn.addEventListener('click', () => {
        signInEmailMagic(overlay.querySelector('#authEmailInput').value, msgEl);
      });
    }

    const syncNowBtn = overlay.querySelector('#authSyncNowBtn');
    if (syncNowBtn) {
      syncNowBtn.addEventListener('click', async () => {
        if (msgEl) msgEl.textContent = '[ Синхронизация... ]';
        await pullAndMerge();
        renderModalBody(overlay);
      });
    }

    const logoutBtn = overlay.querySelector('#authLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        await signOut();
        renderModalBody(overlay);
      });
    }

    const delBtn = overlay.querySelector('#authDeleteBtn');
    if (delBtn) {
      delBtn.addEventListener('click', () => deleteCloudData(msgEl));
    }

    const saveCfgBtn = overlay.querySelector('#sbSaveCfgBtn');
    if (saveCfgBtn) {
      saveCfgBtn.addEventListener('click', async () => {
        const url = overlay.querySelector('#sbUrlInput').value.trim();
        const anonKey = overlay.querySelector('#sbKeyInput').value.trim();
        if (!isValidSupabaseUrl(url)) {
          if (msgEl) msgEl.textContent = '[ Ошибка: URL должен быть https://*.supabase.co ]';
          return;
        }
        if (anonKey.length < 20) {
          if (msgEl) msgEl.textContent = '[ Ошибка: слишком короткий anon key ]';
          return;
        }
        // Guard: prevent accidental paste of service_role JWT
        if (anonKey.split('.').length === 3) {
          try {
            const payload = JSON.parse(atob(anonKey.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            if (payload && payload.role === 'service_role') {
              if (msgEl) msgEl.textContent = '[ ЗАБЛОКИРОВАНО: нельзя вставлять service_role ключ во фронтенд! Используйте только anon public key. ]';
              return;
            }
          } catch (_) {}
        }
        localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify({ url, anonKey }));
        if (msgEl) msgEl.textContent = '[ Подключение к Supabase... ]';
        await initClient();
        renderModalBody(overlay);
      });
    }

    const clearCfgBtn = overlay.querySelector('#sbClearCfgBtn');
    if (clearCfgBtn) {
      clearCfgBtn.addEventListener('click', async () => {
        await signOut();
        localStorage.removeItem(CLOUD_CFG_KEY);
        sbClient = null;
        updateHeaderBtn();
        renderModalBody(overlay);
      });
    }
  }

  window.CP_AUTH = {
    init({ getSnapshot, applySnapshot }) {
      onSnapshotCallback = getSnapshot;
      onStateApplyCallback = applySnapshot;
      const trigger = document.getElementById('authTriggerBtn');
      if (trigger) trigger.addEventListener('click', openModal);
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
      });
      initClient();
    },
    scheduleSync,
    openModal,
    isAuthenticated: () => Boolean(currentUser),
    getStatus: () => ({ status: syncStatus, user: currentUser, configured: getConfig().configured })
  };
})();
