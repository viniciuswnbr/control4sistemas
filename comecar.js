(function () {
  'use strict';

  var SUPABASE_URL = 'https://eyinimyrycqaafupkaaa.supabase.co';
  var SUPABASE_ANON_KEY =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5aW5pbXlyeWNxYWFmdXBrYWFhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUzOTEzNjAsImV4cCI6MjExMDk2NzM2MH0.s8hXWZ7FEg8CF0gccz9_txft-2nui1bEX_NPosdHaZ4';
  var WA_PHONE = '5512988600746';

  var currentStep = 1;
  var totalSteps = 5;

  var form = document.getElementById('typeform-wizard');
  var progressBar = document.getElementById('progress-bar');
  var stepIndicator = document.getElementById('step-indicator');
  var prevBtn = document.getElementById('prev-step-btn');
  var nextBtn = document.getElementById('next-step-btn');
  var submitBtn = document.getElementById('submit-wizard-btn');
  var errorEl = document.getElementById('wizard-error');
  var controlsEl = document.getElementById('wizard-controls');
  var successEl = document.getElementById('wizard-success');
  var manualWaLink = document.getElementById('manual-wa-link');

  var companyInput = document.getElementById('tf-company');
  var cityInput = document.getElementById('tf-city');
  var needInput = document.getElementById('tf-need');
  var revenueInput = document.getElementById('tf-revenue');
  var whatsappInput = document.getElementById('tf-whatsapp');

  function showError(msg) {
    if (!errorEl) return;
    if (!msg) {
      errorEl.classList.add('hidden');
      errorEl.textContent = '';
    } else {
      errorEl.textContent = msg;
      errorEl.classList.remove('hidden');
    }
  }

  function renderStep() {
    document.querySelectorAll('.wizard-step').forEach(function (el) {
      var stepNum = parseInt(el.getAttribute('data-step'), 10);
      el.classList.toggle('hidden', stepNum !== currentStep);
    });

    var pct = Math.round((currentStep / totalSteps) * 100);
    if (progressBar) progressBar.style.width = pct + '%';
    if (stepIndicator) stepIndicator.textContent = 'Passo ' + currentStep + ' de ' + totalSteps;

    if (prevBtn) prevBtn.classList.toggle('hidden', currentStep === 1);
    if (nextBtn) nextBtn.classList.toggle('hidden', currentStep === totalSteps);
    if (submitBtn) submitBtn.classList.toggle('hidden', currentStep !== totalSteps);

    showError('');

    var activeStep = document.querySelector('.wizard-step[data-step="' + currentStep + '"]');
    if (activeStep) {
      var input = activeStep.querySelector('input[type="text"], input[type="tel"]');
      if (input) setTimeout(function () { input.focus(); }, 60);
    }
  }

  function validateStep(step) {
    if (step === 1 && !(companyInput && companyInput.value.trim())) {
      showError('Informe o nome da sua empresa ou projeto.');
      return false;
    }
    if (step === 2 && !(cityInput && cityInput.value.trim())) {
      showError('Informe sua cidade ou região.');
      return false;
    }
    if (step === 3 && !(needInput && needInput.value.trim())) {
      showError('Selecione uma das opções acima.');
      return false;
    }
    if (step === 4 && !(revenueInput && revenueInput.value.trim())) {
      showError('Selecione seu momento atual.');
      return false;
    }
    if (step === 5) {
      var digits = (whatsappInput && whatsappInput.value.replace(/\D/g, '')) || '';
      if (digits.length < 10) {
        showError('Informe um WhatsApp válido com DDD.');
        return false;
      }
    }
    return true;
  }

  function goNext() {
    if (!validateStep(currentStep)) return;
    if (currentStep < totalSteps) {
      currentStep += 1;
      renderStep();
    }
  }

  function goPrev() {
    if (currentStep > 1) {
      currentStep -= 1;
      renderStep();
    }
  }

  document.querySelectorAll('.need-card').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.need-card').forEach(function (b) {
        b.classList.remove('border-sky-400', 'bg-sky-500/15');
      });
      btn.classList.add('border-sky-400', 'bg-sky-500/15');
      if (needInput) needInput.value = btn.getAttribute('data-need') || '';
      setTimeout(goNext, 180);
    });
  });

  document.querySelectorAll('.rev-card').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.rev-card').forEach(function (b) {
        b.classList.remove('border-emerald-400', 'bg-emerald-500/15');
      });
      btn.classList.add('border-emerald-400', 'bg-emerald-500/15');
      if (revenueInput) revenueInput.value = btn.getAttribute('data-rev') || '';
      setTimeout(goNext, 180);
    });
  });

  if (nextBtn) nextBtn.addEventListener('click', goNext);
  if (prevBtn) prevBtn.addEventListener('click', goPrev);

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && !successEl.classList.contains('hidden') === false) {
      ev.preventDefault();
      if (currentStep < totalSteps) {
        goNext();
      } else if (form) {
        form.dispatchEvent(new Event('submit', { cancelable: true }));
      }
    }
  });

  function saveLeadToSupabase(payload) {
    return fetch(SUPABASE_URL + '/rest/v1/ct4_leads', {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(payload)
    }).catch(function () {
      return null;
    });
  }

  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!validateStep(5)) return;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';
      }

      var data = {
        company_name: companyInput.value.trim(),
        city: cityInput.value.trim(),
        need_type: needInput.value.trim(),
        revenue_stage: revenueInput.value.trim(),
        whatsapp: whatsappInput.value.trim(),
        source: 'comecar'
      };

      var waText = [
        'Olá! Acabei de preencher o onboarding no site da Control 4 Sistemas:',
        '',
        '🏢 *Empresa:* ' + data.company_name,
        '📍 *Cidade:* ' + data.city,
        '🎯 *Objetivo:* ' + data.need_type,
        '📊 *Momento:* ' + data.revenue_stage,
        '📱 *Meu WhatsApp:* ' + data.whatsapp
      ].join('\n');

      var waUrl = 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(waText);

      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          event_category: 'typeform_onboarding',
          event_label: data.need_type
        });
      }

      saveLeadToSupabase(data).finally(function () {
        form.classList.add('hidden');
        if (controlsEl) controlsEl.classList.add('hidden');
        if (manualWaLink) manualWaLink.href = waUrl;
        if (successEl) successEl.classList.remove('hidden');
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      });
    });
  }

  // Pré-seleciona via query param (?tipo=vitrine)
  var urlParams = new URLSearchParams(location.search);
  var preType = urlParams.get('tipo');
  if (preType) {
    var map = {
      vitrine: 'Vitrine Express WhatsApp',
      site: 'Site Profissional',
      sistema: 'Sistema Sob Medida',
      parceria: 'Parceria'
    };
    if (map[preType] && needInput) {
      needInput.value = map[preType];
    }
  }

  renderStep();
})();
