(function () {
  'use strict';

  var productNameInput = document.getElementById('calc-product-name');
  var costInput = document.getElementById('calc-cost');
  var packInput = document.getElementById('calc-packaging');
  var feeInput = document.getElementById('calc-fee');
  var marginInput = document.getElementById('calc-margin');
  var errorEl = document.getElementById('calc-error');

  var idealPriceEl = document.getElementById('res-ideal-price');
  var netProfitEl = document.getElementById('res-net-profit');
  var feeAmountEl = document.getElementById('res-fee-amount');
  var totalCostEl = document.getElementById('res-total-cost');
  var markupEl = document.getElementById('res-markup');

  var addItemBtn = document.getElementById('calc-add-item-btn');
  var itemsListEl = document.getElementById('calc-items-list');
  var itemsEmptyEl = document.getElementById('calc-items-empty');
  var itemsCountEl = document.getElementById('calc-items-count');
  var exportCatalogBtn = document.getElementById('calc-export-catalog-btn');

  var SESSION_LIST_KEY = 'ct4_calc_session_items';
  var EXPORT_STORAGE_KEY = 'ct4_imported_items';
  var lastIdealPrice = 83.19;
  var sessionItems = [];

  try {
    var savedSession = JSON.parse(sessionStorage.getItem(SESSION_LIST_KEY) || '[]');
    if (Array.isArray(savedSession)) sessionItems = savedSession;
  } catch (_err) {
    sessionItems = [];
  }

  function formatBRL(val) {
    return (Number(val) || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  }

  function recalculate() {
    var cost = Math.max(0, Number(costInput && costInput.value) || 0);
    var pack = Math.max(0, Number(packInput && packInput.value) || 0);
    var feePct = Math.max(0, Number(feeInput && feeInput.value) || 0);
    var marginPct = Math.max(0, Number(marginInput && marginInput.value) || 0);

    var totalCost = cost + pack;
    var denominator = 1 - (feePct + marginPct) / 100;

    if (denominator <= 0.01) {
      if (errorEl) {
        errorEl.textContent = 'A soma da taxa (%) + margem (%) precisa ser menor que 99%.';
        errorEl.classList.remove('hidden');
      }
      if (idealPriceEl) idealPriceEl.textContent = '—';
      if (netProfitEl) netProfitEl.textContent = '—';
      if (feeAmountEl) feeAmountEl.textContent = '—';
      if (totalCostEl) totalCostEl.textContent = formatBRL(totalCost);
      if (markupEl) markupEl.textContent = '—';
      return;
    }

    if (errorEl) errorEl.classList.add('hidden');

    var idealPrice = totalCost / denominator;
    var feeAmount = idealPrice * (feePct / 100);
    var netProfit = idealPrice - totalCost - feeAmount;
    var markupPct = totalCost > 0 ? ((idealPrice / totalCost) - 1) * 100 : 0;

    lastIdealPrice = Math.round(idealPrice * 100) / 100;

    if (idealPriceEl) idealPriceEl.textContent = formatBRL(idealPrice);
    if (netProfitEl) netProfitEl.textContent = formatBRL(netProfit);
    if (feeAmountEl) feeAmountEl.textContent = formatBRL(feeAmount);
    if (totalCostEl) totalCostEl.textContent = formatBRL(totalCost);
    if (markupEl) markupEl.textContent = markupPct.toFixed(1).replace('.', ',') + '%';
  }

  function saveSessionItems() {
    try {
      sessionStorage.setItem(SESSION_LIST_KEY, JSON.stringify(sessionItems));
    } catch (_err) {
      // ignore storage quota errors
    }
  }

  function renderSessionItems() {
    if (!itemsListEl || !itemsEmptyEl || !itemsCountEl) return;
    itemsCountEl.textContent = sessionItems.length + (sessionItems.length === 1 ? ' item' : ' itens');
    if (sessionItems.length === 0) {
      itemsListEl.classList.add('hidden');
      itemsListEl.innerHTML = '';
      itemsEmptyEl.classList.remove('hidden');
      return;
    }

    itemsEmptyEl.classList.add('hidden');
    itemsListEl.classList.remove('hidden');
    itemsListEl.innerHTML = '';

    sessionItems.forEach(function (item, index) {
      var li = document.createElement('li');
      li.className = 'flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs';

      var info = document.createElement('div');
      info.className = 'min-w-0 flex-1';
      var title = document.createElement('strong');
      title.className = 'block text-slate-900 truncate';
      title.textContent = item.nome;
      var price = document.createElement('span');
      price.className = 'font-mono text-emerald-700 font-semibold';
      price.textContent = formatBRL(item.preco_venda);
      info.appendChild(title);
      info.appendChild(price);

      var removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'shrink-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 hover:text-rose-600 hover:border-rose-200 cursor-pointer';
      removeBtn.textContent = 'Remover';
      removeBtn.addEventListener('click', function () {
        sessionItems.splice(index, 1);
        saveSessionItems();
        renderSessionItems();
      });

      li.appendChild(info);
      li.appendChild(removeBtn);
      itemsListEl.appendChild(li);
    });
  }

  if (addItemBtn) {
    addItemBtn.addEventListener('click', function () {
      if (!(lastIdealPrice > 0)) return;
      var rawName = productNameInput ? productNameInput.value.trim() : '';
      var itemName = rawName || ('Produto ' + (sessionItems.length + 1));
      sessionItems.push({
        nome: itemName,
        preco_venda: lastIdealPrice
      });
      saveSessionItems();
      renderSessionItems();
      if (productNameInput) {
        productNameInput.value = '';
        productNameInput.focus();
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'calc_add_catalog_item', { event_category: 'lead_magnet' });
      }
    });
  }

  if (exportCatalogBtn) {
    exportCatalogBtn.addEventListener('click', function () {
      var itemsToExport = sessionItems.slice();
      if (itemsToExport.length === 0 && lastIdealPrice > 0) {
        var currentName = productNameInput ? productNameInput.value.trim() : '';
        itemsToExport.push({
          nome: currentName || 'Produto Principal',
          preco_venda: lastIdealPrice
        });
      }
      try {
        localStorage.setItem(EXPORT_STORAGE_KEY, JSON.stringify(itemsToExport));
      } catch (_err) {
        // ignore storage errors
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'calc_export_to_catalog', {
          event_category: 'lead_magnet',
          value: itemsToExport.length
        });
      }
      if (typeof window.clarity === 'function') {
        window.clarity('event', 'calc_export_to_catalog');
      }
      window.location.href = '/testar?origem=calculadora';
    });
  }

  [costInput, packInput, feeInput, marginInput].forEach(function (el) {
    if (el) el.addEventListener('input', recalculate);
  });

  recalculate();
  renderSessionItems();
})();
