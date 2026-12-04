(function () {
  'use strict';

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

    if (idealPriceEl) idealPriceEl.textContent = formatBRL(idealPrice);
    if (netProfitEl) netProfitEl.textContent = formatBRL(netProfit);
    if (feeAmountEl) feeAmountEl.textContent = formatBRL(feeAmount);
    if (totalCostEl) totalCostEl.textContent = formatBRL(totalCost);
    if (markupEl) markupEl.textContent = markupPct.toFixed(1).replace('.', ',') + '%';
  }

  [costInput, packInput, feeInput, marginInput].forEach(function (el) {
    if (el) el.addEventListener('input', recalculate);
  });

  recalculate();
})();
