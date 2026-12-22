/* ============================================================================
 * SKT Online Admin — Event Delegation & Boot
 * ============================================================================ */

function ensureGlobalInputs() {
  if (!document.getElementById('global-multi-file')) {
    const m = document.createElement('input');
    m.type = 'file';
    m.id = 'global-multi-file';
    m.accept = 'image/*';
    m.multiple = true;
    m.style.display = 'none';
    document.body.appendChild(m);
  }
  if (!document.getElementById('global-single-file')) {
    const s = document.createElement('input');
    s.type = 'file';
    s.id = 'global-single-file';
    s.accept = 'image/*';
    s.style.display = 'none';
    document.body.appendChild(s);
  }
}

let pendingGalleryField = '';
let pendingSingleIds: { inp: string; pv: string } = { inp: '', pv: '' };

function refreshCollectionListDom() {
  const box = document.getElementById('collection-cards-box');
  if (box) box.innerHTML = collectionCardsHtml(state.tab);
}

function refreshEnquiryListDom() {
  const box = document.getElementById('enquiry-list-box');
  if (box) box.innerHTML = enquiryCardsHtml();
}

function captureVisibleSettingsForm(): void {
  if (state.tab !== 'settings') return;
  const f = document.querySelector('form[data-form="settings"]') as HTMLFormElement | null;
  if (!f) return;
  try { applySettingsFormToState(f.getAttribute('data-sub') || state.settingsSub, f); } catch { /* keep other settings safe */ }
}

function refreshSettingsDirtyBadge() {
  const text = (typeof settingsStatusText === 'function') ? settingsStatusText() : 'Press Save Settings Live to publish your changes';
  document.querySelectorAll('[data-settings-dirty-badge]').forEach((el) => { el.textContent = text; });
}

function readRoomsRawFromDom(): any[] {
  const rows = Array.prototype.slice.call(document.querySelectorAll('[data-room-row]')) as HTMLElement[];
  return rows.map((row) => ({
    name: String((row.querySelector('[name="room_name"]') as HTMLInputElement)?.value || ''),
    price: String((row.querySelector('[name="room_price"]') as HTMLInputElement)?.value || ''),
    occupancy: String((row.querySelector('[name="room_occ"]') as HTMLInputElement)?.value || '')
  }));
}

function readItineraryRawFromDom(): any[] {
  const rows = Array.prototype.slice.call(document.querySelectorAll('[data-it-row]')) as HTMLElement[];
  return rows.map((row) => ({
    title: String((row.querySelector('[name="it_title"]') as HTMLInputElement)?.value || ''),
    stay: String((row.querySelector('[name="it_stay"]') as HTMLInputElement)?.value || ''),
    meals: String((row.querySelector('[name="it_meals"]') as HTMLInputElement)?.value || ''),
    description: String((row.querySelector('[name="it_desc"]') as HTMLTextAreaElement)?.value || '')
  }));
}

document.addEventListener('click', async (ev) => {
  const target = ev.target as HTMLElement | null;
  if (!target) return;
  const el = target.closest('[data-action]') as HTMLElement | null;
  if (!el) return;
  const action = String(el.getAttribute('data-action') || '');

  if (action === 'modal-backdrop') {
    if (ev.target === el) closeModal();
    return;
  }

  ev.preventDefault();

  switch (action) {
    case 'nav': {
      captureVisibleSettingsForm();
      state.tab = (el.getAttribute('data-tab') as TabId) || 'overview';
      state.search = '';
      state.listFilter = 'all';
      state.catFilter = 'all';
      state.mobileNavOpen = false;
      try { window.history.replaceState(null, '', '#' + state.tab); } catch { /* ignore */ }
      if (state.tab === 'enquiries' || state.tab === 'overview') loadEnquiries(true);
      renderDashboard();
      window.scrollTo(0, 0);
      break;
    }
    case 'goto-settings': {
      captureVisibleSettingsForm();
      state.tab = 'settings';
      state.settingsSub = el.getAttribute('data-sub') || 'brand';
      state.mobileNavOpen = false;
      renderDashboard();
      window.scrollTo(0, 0);
      break;
    }
    case 'open-mobile-nav':
    case 'close-mobile-nav': {
      state.mobileNavOpen = action === 'open-mobile-nav';
      const sb = document.querySelector('.sidebar');
      const bd = document.querySelector('.side-backdrop');
      if (sb) sb.classList.toggle('mobile-open', state.mobileNavOpen);
      if (bd) bd.classList.toggle('show', state.mobileNavOpen);
      break;
    }
    case 'logout': {
      confirmAction('Sign Out?', 'You can sign back in anytime with your admin email and password.', 'Sign Out', () => { logout(true); }, false);
      break;
    }
    case 'auth-mode': {
      state.authMode = (el.getAttribute('data-mode') as 'login' | 'forgot') || 'login';
      state.loginError = '';
      state.recoveryNotice = '';
      render();
      break;
    }
    case 'toggle-pw': {
      const inp = document.getElementById('login-password') as HTMLInputElement | null;
      if (inp) {
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        el.textContent = show ? 'Hide password' : 'Show password';
      }
      break;
    }
    case 'close-modal':
      closeModal();
      break;
    case 'run-confirm': {
      const cb = state.confirmCb;
      state.confirmCb = null;
      closeModal();
      if (cb) cb();
      break;
    }

    /* Content CRUD */
    case 'add-item':
      openEditor(el.getAttribute('data-col') || 'packages', -1);
      break;
    case 'edit-item':
      openEditor(el.getAttribute('data-col') || 'packages', Number(el.getAttribute('data-index') || 0));
      break;
    case 'quick-toggle': {
      const col = el.getAttribute('data-col') || '';
      const idx = Number(el.getAttribute('data-index') || 0);
      const field = el.getAttribute('data-field') || 'enabled';
      const item = state.content[col] && state.content[col][idx];
      if (!item) break;
      const prev = !!item[field];
      item[field] = !prev;
      refreshCollectionListDom();
      const ok = await persistContent(`${itemDisplayTitle(item)}: ${field === 'enabled' ? (item[field] ? 'now visible on site' : 'now hidden from site') : (item[field] ? 'featured' : 'removed from featured')}.`);
      if (!ok) {
        item[field] = prev;
        refreshCollectionListDom();
      }
      break;
    }
    case 'delete-item': {
      const col = el.getAttribute('data-col') || '';
      const idx = Number(el.getAttribute('data-index') || 0);
      const item = state.content[col] && state.content[col][idx];
      if (!item) break;
      confirmAction(`Delete "${itemDisplayTitle(item)}"?`, `This removes it from your website. You can add a new one later, or untick "Show on site" instead of deleting if you just want to hide it temporarily.`, 'Yes, Delete', async () => {
        const backup = state.content[col].slice();
        state.content[col].splice(idx, 1);
        renderMainOnly();
        const ok = await persistContent(`${itemDisplayTitle(item)} deleted from your website.`);
        if (!ok) { state.content[col] = backup; renderMainOnly(); }
      });
      break;
    }

    /* Enquiries */
    case 'enquiry-filter':
      state.enquiryFilter = el.getAttribute('data-filter') || 'all';
      renderMainOnly();
      break;
    case 'refresh-enquiries':
      await loadEnquiries(false);
      break;
    case 'save-note': {
      const id = el.getAttribute('data-id') || '';
      const ta = document.getElementById('note-' + id) as HTMLTextAreaElement | null;
      if (!ta) break;
      const val = ta.value.trim();
      el.textContent = 'Saving…';
      const res = await sbRest(`skt_enquiries?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ notes: val }) });
      if (!res.ok) {
        pushToast(await apiErrorText(res, 'Could not save note.'), 'err');
        el.textContent = 'Save Note';
      } else {
        const local = state.enquiries.find((x) => x.id === id);
        if (local) local.notes = val;
        pushToast('Private note saved.', 'ok');
        el.textContent = 'Save Note';
      }
      break;
    }
    case 'delete-enquiry': {
      const id = el.getAttribute('data-id') || '';
      confirmAction('Delete this enquiry?', 'The guest enquiry record and notes will be permanently removed from your database.', 'Delete Enquiry', async () => {
        const res = await sbRest(`skt_enquiries?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (!res.ok) {
          pushToast(await apiErrorText(res, 'Could not delete enquiry.'), 'err');
          return;
        }
        state.enquiries = state.enquiries.filter((x) => x.id !== id);
        renderMainOnly();
        pushToast('Enquiry deleted.', 'ok');
      });
      break;
    }

    /* Settings */
    case 'settings-sub':
      captureVisibleSettingsForm();
      state.settingsSub = el.getAttribute('data-sub') || 'brand';
      renderMainOnly();
      break;
    case 'add-hero-slide': {
      const list = readHeroSlidesFromDom();
      list.push({ id: `slide-${Date.now()}`, image: '', location: '', caption: '' });
      const box = document.getElementById('hero-slides-box');
      if (box) box.innerHTML = heroSlidesRowsHtml(list);
      break;
    }
    case 'remove-hero-slide': {
      const idx = Number(el.getAttribute('data-index') || 0);
      const list = readHeroSlidesFromDom();
      list.splice(idx, 1);
      const box = document.getElementById('hero-slides-box');
      if (box) box.innerHTML = heroSlidesRowsHtml(list);
      break;
    }

    /* Images in modal editor */
    case 'pick-multi-upload': {
      pendingGalleryField = el.getAttribute('data-field') || 'images';
      const inp = document.getElementById('global-multi-file') as HTMLInputElement | null;
      if (inp) inp.click();
      break;
    }
    case 'add-image-url': {
      if (!state.editing) break;
      const field = el.getAttribute('data-field') || 'images';
      const urlInp = document.getElementById('gallery-url-' + field) as HTMLInputElement | null;
      const u = (urlInp?.value || '').trim();
      if (!u) { pushToast('Paste an image link first.', 'info'); break; }
      if (!state.editing.imgs[field]) state.editing.imgs[field] = [];
      state.editing.imgs[field].push(u);
      refreshEditorGalleryDom(field);
      break;
    }
    case 'remove-image': {
      if (!state.editing) break;
      const field = el.getAttribute('data-field') || 'images';
      const idx = Number(el.getAttribute('data-index') || 0);
      (state.editing.imgs[field] || []).splice(idx, 1);
      refreshEditorGalleryDom(field);
      break;
    }
    case 'make-main-image': {
      if (!state.editing) break;
      const field = el.getAttribute('data-field') || 'images';
      const idx = Number(el.getAttribute('data-index') || 0);
      const arr = state.editing.imgs[field] || [];
      if (idx > 0 && idx < arr.length) {
        const [picked] = arr.splice(idx, 1);
        arr.unshift(picked);
      }
      refreshEditorGalleryDom(field);
      break;
    }
    case 'upload-single-for': {
      pendingSingleIds = {
        inp: el.getAttribute('data-inp-id') || '',
        pv: el.getAttribute('data-pv-id') || ''
      };
      const inp = document.getElementById('global-single-file') as HTMLInputElement | null;
      if (inp) inp.click();
      break;
    }

    /* Itinerary & Rooms */
    case 'add-itinerary-day': {
      const list = readItineraryRawFromDom();
      list.push({ title: '', description: '', meals: '', stay: '' });
      const box = document.getElementById('itinerary-list-box');
      if (box) box.innerHTML = itineraryRowsHtml(list);
      break;
    }
    case 'remove-itinerary': {
      const idx = Number(el.getAttribute('data-index') || 0);
      const list = readItineraryRawFromDom();
      list.splice(idx, 1);
      const box = document.getElementById('itinerary-list-box');
      if (box) box.innerHTML = itineraryRowsHtml(list);
      break;
    }
    case 'move-itinerary': {
      const idx = Number(el.getAttribute('data-index') || 0);
      const dir = Number(el.getAttribute('data-dir') || '-1');
      const list = readItineraryRawFromDom();
      const to = idx + dir;
      if (to < 0 || to >= list.length) break;
      const tmp = list[idx];
      list[idx] = list[to];
      list[to] = tmp;
      const box = document.getElementById('itinerary-list-box');
      if (box) box.innerHTML = itineraryRowsHtml(list);
      break;
    }
    case 'add-room-type': {
      const list = readRoomsRawFromDom();
      list.push({ name: '', price: '', occupancy: '2 Adults' });
      const box = document.getElementById('roomcat-list-box');
      if (box) box.innerHTML = roomCatRowsHtml(list);
      break;
    }
    case 'remove-room': {
      const idx = Number(el.getAttribute('data-index') || 0);
      const list = readRoomsRawFromDom();
      list.splice(idx, 1);
      const box = document.getElementById('roomcat-list-box');
      if (box) box.innerHTML = roomCatRowsHtml(list);
      break;
    }
    case 'add-blog-section': {
      const list = readBlogSectionsRawFromDom();
      list.push({ heading: '', paragraphsText: '', image: '' });
      const box = document.getElementById('blog-sections-box');
      if (box) box.innerHTML = blogSectionsRowsHtml(list);
      break;
    }
    case 'remove-blog-section': {
      const idx = Number(el.getAttribute('data-index') || 0);
      const list = readBlogSectionsRawFromDom();
      list.splice(idx, 1);
      const box = document.getElementById('blog-sections-box');
      if (box) box.innerHTML = blogSectionsRowsHtml(list);
      break;
    }
    case 'move-blog-section': {
      const idx = Number(el.getAttribute('data-index') || 0);
      const dir = Number(el.getAttribute('data-dir') || '-1');
      const list = readBlogSectionsRawFromDom();
      const to = idx + dir;
      if (to < 0 || to >= list.length) break;
      const tmp = list[idx];
      list[idx] = list[to];
      list[to] = tmp;
      const box = document.getElementById('blog-sections-box');
      if (box) box.innerHTML = blogSectionsRowsHtml(list);
      break;
    }
    case 'add-blog-faq': {
      const list = readBlogFaqsRawFromDom();
      list.push({ q: '', a: '' });
      const box = document.getElementById('blog-faqs-box');
      if (box) box.innerHTML = blogFaqsRowsHtml(list);
      break;
    }
    case 'remove-blog-faq': {
      const idx = Number(el.getAttribute('data-index') || 0);
      const list = readBlogFaqsRawFromDom();
      list.splice(idx, 1);
      const box = document.getElementById('blog-faqs-box');
      if (box) box.innerHTML = blogFaqsRowsHtml(list);
      break;
    }

    /* Backup / Security */
    case 'download-backup': {
      const payload = JSON.stringify(state.content, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = URL.createObjectURL(blob);
      a.download = `sameer-kashmiri-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      pushToast('Backup file downloaded to your device.', 'ok');
      break;
    }
    case 'restore-backup': {
      const inp = document.getElementById('restore-file-input') as HTMLInputElement | null;
      if (inp) inp.click();
      break;
    }
    case 'copy-sql': {
      const pre = document.getElementById('admin-add-sql');
      if (pre && navigator.clipboard) {
        try { await navigator.clipboard.writeText(pre.textContent || ''); pushToast('SQL copied to clipboard.', 'ok'); } catch { pushToast('Select and copy the SQL manually.', 'info'); }
      }
      break;
    }
    default:
      break;
  }
});

document.addEventListener('input', (ev) => {
  const el = ev.target as HTMLInputElement | null;
  if (!el) return;

  if (typeof el.closest === 'function' && el.closest('form[data-form="settings"]')) {
    state.settingsDirty = true;
    refreshSettingsDirtyBadge();
  }

  if (el.id === 'list-search') {
    state.search = el.value;
    refreshCollectionListDom();
    return;
  }
  if (el.id === 'enq-search') {
    state.search = el.value;
    refreshEnquiryListDom();
    return;
  }
  if (el.classList.contains('color-swatch') && el.nextElementSibling) {
    (el.nextElementSibling as HTMLInputElement).value = el.value;
    return;
  }
  const pvId = el.getAttribute('data-pv-id');
  if (pvId) {
    const pv = document.getElementById(pvId) as HTMLImageElement | null;
    if (pv) {
      const v = el.value.trim();
      if (v) { pv.src = imgUrl(v); pv.style.display = 'block'; }
      else pv.style.display = 'none';
    }
  }
});

document.addEventListener('change', async (ev) => {
  const el = ev.target as HTMLElement | null;
  if (!el) return;

  if (el.tagName === 'SELECT' && el.hasAttribute('data-enq-id')) {
    const sel = el as HTMLSelectElement;
    const id = sel.getAttribute('data-enq-id') || '';
    await updateEnquiryStatus(id, sel.value);
    refreshEnquiryListDom();
    return;
  }

  if (el.id === 'auto-refresh-toggle') {
    state.autoRefresh = (el as HTMLInputElement).checked;
    return;
  }

  if (el.id === 'list-cat-select') {
    state.catFilter = (el as HTMLSelectElement).value;
    refreshCollectionListDom();
    return;
  }

  if (el.id === 'global-multi-file') {
    const inp = el as HTMLInputElement;
    const files = inp.files;
    const field = pendingGalleryField || 'images';
    inp.value = '';
    if (!files || !files.length || !state.editing) return;
    await uploadFilesList(files, (urls) => {
      if (!state.editing) return;
      if (!state.editing.imgs[field]) state.editing.imgs[field] = [];
      state.editing.imgs[field].push(...urls);
      refreshEditorGalleryDom(field);
    }, document.getElementById('gallery-status'));
    return;
  }

  if (el.id === 'global-single-file') {
    const inp = el as HTMLInputElement;
    const files = inp.files;
    inp.value = '';
    if (!files || !files.length) return;
    const ids = pendingSingleIds;
    const targetInp = document.getElementById(ids.inp) as HTMLInputElement | null;
    if (!targetInp) return;
    const btn = targetInp.parentElement ? (targetInp.parentElement.querySelector('button') as HTMLButtonElement | null) : null;
    const prevLabel = btn ? btn.innerHTML : '';
    if (btn) btn.textContent = 'Uploading…';
    try {
      const url = await uploadImage(files[0]);
      targetInp.value = url;
      const pv = document.getElementById(ids.pv) as HTMLImageElement | null;
      if (pv) { pv.src = url; pv.style.display = 'block'; }
      pushToast('Photo uploaded! Press Save to publish.', 'ok');
    } catch (e: any) {
      pushToast(e.message || 'Upload failed.', 'err');
    } finally {
      if (btn) btn.innerHTML = prevLabel;
    }
    return;
  }

  if (el.id === 'restore-file-input') {
    const inp = el as HTMLInputElement;
    const file = inp.files && inp.files[0];
    inp.value = '';
    if (!file) return;
    try {
      const txt = await file.text();
      const parsed = JSON.parse(txt);
      if (!parsed || typeof parsed !== 'object' || !parsed.settings || !Array.isArray(parsed.packages)) {
        pushToast('This file does not look like a valid website backup JSON.', 'err');
        return;
      }
      confirmAction('Restore Website Backup?', `This replaces your website's current packages, destinations, hotels, vehicles, testimonials, FAQs, blog posts and settings with the backup from "${file.name}".`, 'Yes, Restore Backup', async () => {
        state.content = normalizeContent(parsed);
        const ok = await persistContent('Backup restored! Your live website updates within ~15 seconds.');
        if (ok) renderMainOnly();
      }, false);
    } catch {
      pushToast('Could not read that file — please select a .json backup file.', 'err');
    }
  }
});

document.addEventListener('submit', async (ev) => {
  const form = ev.target as HTMLFormElement | null;
  if (!form || !form.getAttribute('data-form')) return;
  ev.preventDefault();
  const kind = String(form.getAttribute('data-form'));

  const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;

  if (kind === 'login') {
    const fd = new FormData(form);
    const email = String(fd.get('email') || '').trim();
    const password = String(fd.get('password') || '');
    state.lastLoginEmail = email;
    state.loginError = '';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Signing in…'; }
    try {
      await loginWithPassword(email, password);
      state.loadingInitial = true;
      await fetchAndInitContent();
      state.loadingInitial = false;
      state.tab = 'overview';
      render();
      loadEnquiries(true);
    } catch (e: any) {
      state.loadingInitial = false;
      state.loginError = e.message || 'Sign in failed. Please check your details.';
      render();
    }
    return;
  }

  if (kind === 'forgot') {
    const fd = new FormData(form);
    const email = String(fd.get('email') || '').trim();
    if (!email) return;
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
    try {
      const res = await fetch(`${CONFIG.url}/auth/v1/recover`, {
        method: 'POST',
        headers: headersPublic({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email })
      });
      if (!res.ok) {
        state.recoveryNotice = 'Supabase could not accept a reset request for that email right now. Please use the guaranteed steps above (Supabase Dashboard → Authentication → Users → click your user → update password).';
      } else {
        state.recoveryNotice = `Recovery request sent to Supabase for ${email}. Honest note: free Supabase projects often do NOT deliver reset emails to inboxes. If no email arrives within 2 minutes, please use the guaranteed Supabase Dashboard → Authentication → Users steps above instead — no email is needed there.`;
      }
      state.authMode = 'forgot';
      render();
    } catch {
      state.recoveryNotice = 'Network error while contacting login server. Please check your internet and try again.';
      render();
    }
    return;
  }

  if (kind === 'recovery') {
    const fd = new FormData(form);
    const pw = String(fd.get('password') || '');
    const cf = String(fd.get('confirm') || '');
    if (pw.length < 8) { pushToast('Password must be at least 8 characters.', 'err'); return; }
    if (pw !== cf) { pushToast('Both passwords do not match.', 'err'); return; }
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Saving…'; }
    try {
      await changePassword(pw);
      state.isAdmin = await checkAdminMembership();
      if (state.isAdmin) {
        await fetchAndInitContent();
        state.authMode = 'login';
        state.tab = 'overview';
        render();
        pushToast('Password updated and you are now signed in!', 'ok');
        loadEnquiries(true);
      } else {
        await logout(false);
        state.authMode = 'login';
        state.loginError = 'Password saved, but this email is not on the admin allowlist.';
        render();
      }
    } catch (e: any) {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Save New Password'; }
      pushToast(e.message || 'Could not update password.', 'err');
    }
    return;
  }

  if (kind === 'item-editor') {
    await readEditorForm(form);
    return;
  }

  if (kind === 'settings') {
    const sub = form.getAttribute('data-sub') || state.settingsSub;
    state.settingsSaveError = '';
    try {
      await saveSettingsForm(sub, form);
    } catch (e: any) {
      state.settingsSaveError = (e && e.message) ? String(e.message) : 'Could not save settings. Please check your internet and press Save Settings Live again.';
      pushToast(state.settingsSaveError, 'err');
    }
    if (state.tab === 'settings') renderMainOnly();
    return;
  }

  if (kind === 'change-password') {
    const fd = new FormData(form);
    const pw = String(fd.get('newpw') || '');
    const cf = String(fd.get('confirmpw') || '');
    if (pw.length < 8) { pushToast('Please use at least 8 characters for your password.', 'err'); return; }
    if (pw !== cf) { pushToast('Password and confirmation do not match.', 'err'); return; }
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Updating…'; }
    try {
      await changePassword(pw);
      form.reset();
      pushToast('Your password has been changed successfully! Use it next time you sign in.', 'ok');
    } catch (e: any) {
      pushToast(e.message || 'Could not change password.', 'err');
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Update Password'; }
    }
  }
});

/* ------------------------------ Recovery Link Hash ------------------------------ */

async function handleRecoveryHash(): Promise<boolean> {
  const hash = window.location.hash || '';
  if (hash.indexOf('access_token=') === -1) return false;
  const clean = hash.replace(/^#/, '');
  const params = new URLSearchParams(clean);
  const token = params.get('access_token') || '';
  const refresh = params.get('refresh_token') || '';
  const type = params.get('type') || '';
  if (!token) return false;

  try { window.history.replaceState({}, document.title, window.location.pathname + window.location.search); } catch { /* ignore */ }

  const res = await fetch(`${CONFIG.url}/auth/v1/user`, {
    headers: { apikey: CONFIG.anonKey, Authorization: `Bearer ${token}` }
  }).catch(() => null);
  const user = res && res.ok ? await res.json() : null;
  if (!user || !user.id) return false;

  const s: SessionData = {
    access_token: token,
    refresh_token: refresh,
    expires_at: Math.floor(Date.now() / 1000) + Number(params.get('expires_in') || 3600),
    user: { id: user.id, email: user.email }
  };
  persistSession(s);
  state.session = s;
  state.user = user;

  if (type === 'recovery') {
    state.authMode = 'recovery';
    return true;
  }
  state.isAdmin = await checkAdminMembership();
  if (state.isAdmin) {
    await fetchAndInitContent();
    state.authMode = 'login';
  }
  return true;
}

/* ----------------------------------- Boot ----------------------------------- */

async function init() {
  try {
    const h = String(window.location.hash || '').replace('#', '') as TabId;
    if (TABS.some((t) => t.id === h)) state.tab = h;
  } catch { /* ignore */ }
  state.booting = true;
  render();
  if (!IS_CONFIGURED) {
    state.booting = false;
    render();
    return;
  }

  try {
    const handledHash = await handleRecoveryHash();
    if (handledHash && state.authMode === 'recovery') {
      state.booting = false;
      render();
      return;
    }
    if (!state.user) {
      const saved = loadSavedSession();
      if (saved) {
        persistSession(saved);
        state.session = saved;
        state.user = saved.user;
        const nowSec = Math.floor(Date.now() / 1000);
        if (nowSec >= (saved.expires_at || 0) - 60) {
          await refreshSession();
        }
        if (state.session) {
          state.isAdmin = await checkAdminMembership();
          if (state.isAdmin) {
            await fetchAndInitContent();
          } else {
            await logout(false);
            state.loginError = 'Your session is not linked to an admin account. Please sign in with the owner account.';
          }
        }
      }
    }

    if (state.isAdmin) {
      // Enquiries load in background after first paint
      setTimeout(() => loadEnquiries(true), 300);
    }
  } catch (e: any) {
    state.loginError = e && e.message ? e.message : 'Could not connect to the database right now. Please check your internet.';
  } finally {
    state.booting = false;
    render();
  }
}

init();
