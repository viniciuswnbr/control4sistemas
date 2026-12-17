(() => {
  const STORAGE_KEY = 'ct4_central_ifood_accounts_v1';
  const ACTIVE_KEY = 'ct4_central_ifood_active_v1';

  const IFOOD_URLS = {
    cupons: 'https://www.ifood.com.br/cupons',
    promocoes: 'https://www.ifood.com.br/inicio',
    entrar: 'https://www.ifood.com.br/entrar'
  };

  const PALETTE = [
    { name: 'Vermelho', hex: '#EA1D2C' },
    { name: 'Roxo', hex: '#7C3AED' },
    { name: 'Âmbar', hex: '#D97706' },
    { name: 'Verde', hex: '#059669' },
    { name: 'Azul', hex: '#2563EB' },
    { name: 'Rosa', hex: '#DB2777' }
  ];

  const DEFAULT_ACCOUNTS = [
    { id: 'acc-eu', name: 'Eu', color: '#EA1D2C', note: 'Conta principal', lastAction: null },
    { id: 'acc-namorada', name: 'Namorada', color: '#7C3AED', note: 'Conta da família', lastAction: null },
    { id: 'acc-filha', name: 'Filha', color: '#D97706', note: 'Conta da família', lastAction: null }
  ];

  const els = {
    list: document.getElementById('accounts-list'),
    count: document.getElementById('accounts-count'),
    btnAddTop: document.getElementById('btn-add-top'),
    btnAddBottom: document.getElementById('btn-add-bottom'),
    btnReset: document.getElementById('btn-reset-defaults'),
    installBanner: document.getElementById('install-banner'),
    installHint: document.getElementById('install-hint'),
    btnInstall: document.getElementById('btn-install'),
    btnDismissInstall: document.getElementById('btn-dismiss-install'),
    modalBackdrop: document.getElementById('modal-backdrop'),
    modalTitle: document.getElementById('modal-title'),
    form: document.getElementById('account-form'),
    fieldId: document.getElementById('field-id'),
    fieldName: document.getElementById('field-name'),
    fieldNote: document.getElementById('field-note'),
    colorPicker: document.getElementById('color-picker'),
    btnDelete: document.getElementById('btn-delete-account'),
    btnCloseModal: document.getElementById('btn-close-modal'),
    btnCancelModal: document.getElementById('btn-cancel-modal')
  };

  let accounts = loadAccounts();
  let activeId = localStorage.getItem(ACTIVE_KEY) || (accounts[0] && accounts[0].id) || null;
  let selectedColor = PALETTE[0].hex;
  let deferredInstallPrompt = null;

  function loadAccounts() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = DEFAULT_ACCOUNTS.map((a) => ({ ...a }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_ACCOUNTS.map((a) => ({ ...a }));
    } catch {
      return DEFAULT_ACCOUNTS.map((a) => ({ ...a }));
    }
  }

  function saveAccounts() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  }

  function setActive(id) {
    activeId = id;
    localStorage.setItem(ACTIVE_KEY, id);
  }

  function formatTime(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }

  function initialLetter(name) {
    return (name || '?').trim().charAt(0).toUpperCase() || '?';
  }

  function recordAccess(id, label) {
    setActive(id);
    const acc = accounts.find((a) => a.id === id);
    if (acc) {
      acc.lastAction = { label, at: new Date().toISOString() };
      saveAccounts();
    }
    render();
  }

  function render() {
    els.count.textContent = `${accounts.length} ${accounts.length === 1 ? 'conta' : 'contas'}`;
    els.list.innerHTML = '';

    accounts.forEach((acc) => {
      const card = document.createElement('article');
      card.className = `account-card${acc.id === activeId ? ' is-active' : ''}`;
      card.style.setProperty('--accent', acc.color || '#EA1D2C');
      card.setAttribute('role', 'listitem');

      const top = document.createElement('div');
      top.className = 'account-top';

      const identity = document.createElement('div');
      identity.className = 'account-identity';

      const avatar = document.createElement('div');
      avatar.className = 'avatar';
      avatar.style.background = acc.color || '#EA1D2C';
      avatar.textContent = initialLetter(acc.name);

      const textWrap = document.createElement('div');
      const nameRow = document.createElement('div');
      nameRow.className = 'account-name-row';

      const nameEl = document.createElement('span');
      nameEl.className = 'account-name';
      nameEl.textContent = acc.name;
      nameRow.appendChild(nameEl);

      if (acc.id === activeId) {
        const tag = document.createElement('span');
        tag.className = 'active-tag';
        tag.textContent = 'Em uso';
        nameRow.appendChild(tag);
      }

      const meta = document.createElement('div');
      meta.className = 'account-meta';
      const parts = [];
      if (acc.note) parts.push(acc.note);
      if (acc.lastAction) {
        parts.push(`Último: ${acc.lastAction.label} (${formatTime(acc.lastAction.at)})`);
      }
      meta.textContent = parts.join(' · ') || 'Toque abaixo para abrir no iFood oficial';

      textWrap.appendChild(nameRow);
      textWrap.appendChild(meta);
      identity.appendChild(avatar);
      identity.appendChild(textWrap);

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-ghost btn-sm';
      editBtn.textContent = 'Editar';
      editBtn.addEventListener('click', () => openModal(acc));

      top.appendChild(identity);
      top.appendChild(editBtn);

      const actions = document.createElement('div');
      actions.className = 'account-actions';

      const buttons = [
        { key: 'cupons', label: 'Cupons', sub: 'Ver cupons', url: IFOOD_URLS.cupons, primary: true },
        { key: 'promocoes', label: 'Promoções', sub: 'Início iFood', url: IFOOD_URLS.promocoes, primary: false },
        { key: 'entrar', label: 'Entrar', sub: 'Trocar conta', url: IFOOD_URLS.entrar, primary: false }
      ];

      buttons.forEach((b) => {
        const a = document.createElement('a');
        a.className = `action-link${b.primary ? ' primary' : ''}`;
        a.href = b.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.innerHTML = `<span>${b.label}</span><small style="opacity:0.78;font-weight:400">${b.sub}</small>`;
        a.addEventListener('click', () => recordAccess(acc.id, b.label));
        actions.appendChild(a);
      });

      card.appendChild(top);
      card.appendChild(actions);
      els.list.appendChild(card);
    });
  }

  function renderColorPicker() {
    els.colorPicker.innerHTML = '';
    PALETTE.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `color-swatch${c.hex === selectedColor ? ' selected' : ''}`;
      btn.style.background = c.hex;
      btn.setAttribute('aria-label', c.name);
      btn.addEventListener('click', () => {
        selectedColor = c.hex;
        renderColorPicker();
      });
      els.colorPicker.appendChild(btn);
    });
  }

  function openModal(acc = null) {
    els.modalTitle.textContent = acc ? 'Editar conta' : 'Nova conta';
    els.fieldId.value = acc ? acc.id : '';
    els.fieldName.value = acc ? acc.name : '';
    els.fieldNote.value = acc ? (acc.note || '') : '';
    selectedColor = acc ? (acc.color || PALETTE[0].hex) : PALETTE[accounts.length % PALETTE.length].hex;
    els.btnDelete.classList.toggle('hidden', !acc || accounts.length <= 1);
    renderColorPicker();
    els.modalBackdrop.classList.remove('hidden');
    els.fieldName.focus();
  }

  function closeModal() {
    els.modalBackdrop.classList.add('hidden');
  }

  els.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = els.fieldName.value.trim();
    if (!name) return;
    const note = els.fieldNote.value.trim();
    const id = els.fieldId.value;

    if (id) {
      const acc = accounts.find((a) => a.id === id);
      if (acc) {
        acc.name = name;
        acc.color = selectedColor;
        acc.note = note;
      }
    } else {
      const newAcc = {
        id: `acc-${Date.now()}`,
        name,
        color: selectedColor,
        note,
        lastAction: null
      };
      accounts.push(newAcc);
      setActive(newAcc.id);
    }

    saveAccounts();
    closeModal();
    render();
  });

  els.btnDelete.addEventListener('click', () => {
    const id = els.fieldId.value;
    if (!id || accounts.length <= 1) return;
    accounts = accounts.filter((a) => a.id !== id);
    if (activeId === id) setActive(accounts[0].id);
    saveAccounts();
    closeModal();
    render();
  });

  els.btnReset.addEventListener('click', () => {
    accounts = DEFAULT_ACCOUNTS.map((a) => ({ ...a }));
    setActive(accounts[0].id);
    saveAccounts();
    render();
  });

  els.btnAddTop.addEventListener('click', () => openModal(null));
  els.btnAddBottom.addEventListener('click', () => openModal(null));
  els.btnCloseModal.addEventListener('click', closeModal);
  els.btnCancelModal.addEventListener('click', closeModal);
  els.modalBackdrop.addEventListener('click', (e) => {
    if (e.target === els.modalBackdrop) closeModal();
  });

  // PWA install handling (Android/Chrome + iOS Safari hint)
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (!isStandalone) {
      els.installBanner.classList.remove('hidden');
    }
  });

  if (isIos && !isStandalone && !localStorage.getItem('ct4_ifood_ios_dismissed')) {
    els.installHint.textContent = 'No Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início".';
    els.btnInstall.classList.add('hidden');
    els.installBanner.classList.remove('hidden');
  }

  els.btnInstall.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    els.installBanner.classList.add('hidden');
  });

  els.btnDismissInstall.addEventListener('click', () => {
    els.installBanner.classList.add('hidden');
    if (isIos) localStorage.setItem('ct4_ifood_ios_dismissed', '1');
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/central-ifood/sw.js', { scope: '/central-ifood/' }).catch(() => {});
    });
  }

  render();
})();
