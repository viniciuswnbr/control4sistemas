(() => {
  'use strict';

  const STORAGE_KEY = 'aec_demo_state_v1_1';
  const SCHEMA_VERSION = '1.1';

  const CITIES = ['Taubaté', 'Pindamonhangaba', 'São José dos Campos'];
  const AVAILABILITIES = ['Manhã', 'Tarde', 'Noite', 'Fins de semana'];
  const TIME_SLOTS = ['08:00', '10:00', '14:00', '16:00', '18:00', '19:30'];
  const PCD_ADAPTATIONS = [
    'Acelerador e Freio Manual',
    'Pomo Giratório no Volante',
    'Inversão de Pedais (Acelerador à Esquerda)',
    'Embreagem Automatizada',
    'Prolongador de Pedais'
  ];

  function createSeedState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      students: [
        {
          id: 'stu-1',
          name: 'Lucas Mendes',
          cpf: '384.219.448-10',
          phone: '(12) 99142-3301',
          city: 'Taubaté'
        }
      ],
      instructors: [
        {
          id: 'inst-1',
          name: 'Carlos Eduardo Silva',
          cpf: '291.440.118-22',
          phone: '(12) 98810-4421',
          city: 'Taubaté',
          neighborhood: 'Centro / Independência',
          cnh: '04928173645',
          credentialFile: 'credencial_detran_carlos_2026.pdf',
          status: 'approved',
          correctionReason: '',
          avatarColor: '#2563EB',
          pricePerLesson: 95,
          availability: ['Manhã', 'Tarde', 'Fins de semana'],
          speaksLibras: true,
          librasNote: 'Certificação PROLIBRAS • Atendimento completo em Libras',
          bio: 'Instrutor credenciado há 8 anos com foco em direção inclusiva (PcD e Libras) e perda de medo no trânsito.',
          vehicleRegistered: true,
          vehicle: {
            model: 'Hyundai HB20 1.0',
            year: 2023,
            color: 'Prata',
            plate: 'BRA2E19',
            transmission: 'Automático',
            dualPedal: true,
            docsOk: true,
            insuranceOk: true,
            adaptedPcd: true,
            adaptations: [
              'Acelerador e Freio Manual',
              'Pomo Giratório no Volante',
              'Embreagem Automatizada'
            ]
          },
          reviews: [
            {
              id: 'rev-1',
              studentName: 'Beatriz Almeida',
              rating: 5,
              comment: 'Excelente didática! Perdi o medo da baliza logo na segunda aula.',
              date: '18/11/2026'
            },
            {
              id: 'rev-2',
              studentName: 'Gabriel Santos',
              rating: 5,
              comment: 'Atendimento impecável em Libras e carro adaptado muito bem regulado.',
              date: '10/11/2026'
            }
          ]
        },
        {
          id: 'inst-2',
          name: 'Fernanda Albuquerque',
          cpf: '355.812.904-05',
          phone: '(12) 99732-1190',
          city: 'São José dos Campos',
          neighborhood: 'Jardim Aquarius',
          cnh: '06182930471',
          credentialFile: 'credencial_detran_fernanda_2026.pdf',
          status: 'approved',
          correctionReason: '',
          avatarColor: '#0F172A',
          pricePerLesson: 110,
          availability: ['Manhã', 'Tarde', 'Noite'],
          speaksLibras: true,
          librasNote: 'Fluente em Libras • 5 anos de experiência com alunos surdos',
          bio: 'Especialista em atendimento em Libras, câmbio automático e preparação tranquila para exame prático.',
          vehicleRegistered: true,
          vehicle: {
            model: 'Toyota Yaris Hatch 1.5',
            year: 2024,
            color: 'Branco',
            plate: 'SJC4G82',
            transmission: 'Automático',
            dualPedal: true,
            docsOk: true,
            insuranceOk: true,
            adaptedPcd: false,
            adaptations: []
          },
          reviews: [
            {
              id: 'rev-3',
              studentName: 'Juliana Ferreira',
              rating: 5,
              comment: 'Comunicação direta em Libras fez toda a diferença nas minhas aulas!',
              date: '22/11/2026'
            }
          ]
        },
        {
          id: 'inst-3',
          name: 'Rafael Nogueira',
          cpf: '412.603.771-88',
          phone: '(12) 98114-7750',
          city: 'Pindamonhangaba',
          neighborhood: 'Centro',
          cnh: '03819284756',
          credentialFile: 'credencial_detran_rafael_2026.pdf',
          status: 'approved',
          correctionReason: '',
          avatarColor: '#16A34A',
          pricePerLesson: 85,
          availability: ['Tarde', 'Noite', 'Fins de semana'],
          speaksLibras: false,
          librasNote: '',
          bio: 'Instrutor especializado em aulas com veículo adaptado PcD e retomada de confiança ao volante.',
          vehicleRegistered: true,
          vehicle: {
            model: 'Chevrolet Onix 1.0',
            year: 2022,
            color: 'Azul',
            plate: 'PND9A11',
            transmission: 'Automático',
            dualPedal: true,
            docsOk: true,
            insuranceOk: true,
            adaptedPcd: true,
            adaptations: [
              'Inversão de Pedais (Acelerador à Esquerda)',
              'Prolongador de Pedais'
            ]
          },
          reviews: [
            {
              id: 'rev-4',
              studentName: 'Matheus Oliveira',
              rating: 5,
              comment: 'Carro adaptado perfeito para minha necessidade e instrutor muito paciente.',
              date: '14/11/2026'
            }
          ]
        },
        {
          id: 'inst-5',
          name: 'Patrícia Moura',
          cpf: '310.742.665-40',
          phone: '(12) 99201-5543',
          city: 'São José dos Campos',
          neighborhood: 'Vila Ema',
          cnh: '05519283740',
          credentialFile: 'credencial_detran_patricia_2026.pdf',
          status: 'approved',
          correctionReason: '',
          avatarColor: '#0284C7',
          pricePerLesson: 75,
          availability: ['Manhã', 'Tarde'],
          speaksLibras: false,
          librasNote: '',
          bio: 'Didática paciente para primeira habilitação em câmbio manual e treinos de baliza.',
          vehicleRegistered: true,
          vehicle: {
            model: 'Volkswagen Polo 1.0',
            year: 2023,
            color: 'Preto',
            plate: 'SJC8D44',
            transmission: 'Manual',
            dualPedal: true,
            docsOk: true,
            insuranceOk: true,
            adaptedPcd: false,
            adaptations: []
          },
          reviews: [
            {
              id: 'rev-5',
              studentName: 'Camila Rocha',
              rating: 4,
              comment: 'Ótimo custo-benefício e aulas muito bem estruturadas.',
              date: '19/11/2026'
            }
          ]
        },
        {
          id: 'inst-4',
          name: 'Mariana Costa',
          cpf: '398.120.554-19',
          phone: '(12) 99605-8832',
          city: 'Taubaté',
          neighborhood: 'Vila São Geraldo',
          cnh: '07741298301',
          credentialFile: 'credencial_detran_mariana_2026.pdf',
          status: 'pending',
          correctionReason: '',
          avatarColor: '#7C3AED',
          pricePerLesson: 90,
          availability: ['Manhã', 'Tarde'],
          speaksLibras: true,
          librasNote: 'Curso intermediário de Libras para aulas práticas',
          bio: 'Instrutora credenciada com foco em direção urbana e atendimento inclusivo.',
          vehicleRegistered: false,
          vehicle: null,
          reviews: []
        }
      ],
      lessons: [
        {
          id: 'les-1',
          studentId: 'stu-1',
          studentName: 'Lucas Mendes',
          instructorId: 'inst-1',
          date: getRelativeDate(1),
          time: '14:00',
          packageLabel: 'Pacote 5 Aulas (10% OFF)',
          lessonsCount: 5,
          totalPrice: 382.5,
          paymentMethod: 'Pix',
          status: 'confirmed',
          instructorFeedback: null,
          studentRating: null
        },
        {
          id: 'les-2',
          studentId: 'stu-1',
          studentName: 'Lucas Mendes',
          instructorId: 'inst-2',
          date: getRelativeDate(-2),
          time: '10:00',
          packageLabel: 'Aula Avulsa (1 aula)',
          lessonsCount: 1,
          totalPrice: 110,
          paymentMethod: 'Cartão de Crédito',
          status: 'completed',
          instructorFeedback: {
            baliza: 4,
            clutch: 5,
            traffic: 4,
            notes: 'Ótimo controle de direção e atenção aos retrovisores. Na próxima aula vamos treinar baliza em vaga apertada.',
            updatedAt: '28/11/2026'
          },
          studentRating: null
        }
      ],
      ui: {
        journey: 'home',
        homeAuthMode: 'login',
        homeRegisterRole: 'student',
        studentTab: 'search',
        instructorTab: 'onboarding',
        adminTab: 'pending',
        activeStudentId: 'stu-1',
        activeInstructorId: 'inst-4',
        filters: {
          city: 'Todas',
          priceRange: 'Todas',
          transmission: 'Todos',
          availability: 'Todas',
          adaptedPcd: false,
          libras: false
        }
      }
    };
  }

  function getRelativeDate(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  function getUpcomingDates() {
    return [1, 2, 3, 4, 5].map((offset) => getRelativeDate(offset));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createSeedState();
      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        parsed.schemaVersion !== SCHEMA_VERSION ||
        !Array.isArray(parsed.instructors) ||
        !Array.isArray(parsed.students)
      ) {
        return createSeedState();
      }
      return parsed;
    } catch {
      return createSeedState();
    }
  }

  let state = loadState();
  let modalState = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatBRL(value) {
    return Number(value || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'AE';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getInstructorRating(instructor) {
    const reviews = instructor.reviews || [];
    if (reviews.length === 0) return { avg: 5.0, count: 0, isNew: true };
    const sum = reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    return {
      avg: Number((sum / reviews.length).toFixed(1)),
      count: reviews.length,
      isNew: false
    };
  }

  function getActiveStudent() {
    return state.students.find((s) => s.id === state.ui.activeStudentId) || state.students[0];
  }

  function getActiveInstructor() {
    return state.instructors.find((i) => i.id === state.ui.activeInstructorId) || state.instructors[0];
  }

  function showToast(message, type = 'info') {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'success' ? 'toast--success' : type === 'error' ? 'toast--error' : ''}`;
    toast.textContent = message;
    root.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  function openModal(nextModalState) {
    modalState = nextModalState;
    renderModal();
  }

  function closeModal() {
    modalState = null;
    renderModal();
  }

  function statusBadgeHtml(status) {
    if (status === 'approved') {
      return '<span class="badge badge--green">Credenciado</span>';
    }
    if (status === 'correction_needed') {
      return '<span class="badge badge--red">Correção solicitada</span>';
    }
    return '<span class="badge badge--amber">Em análise</span>';
  }

  function accessibilityBadgesHtml(inst) {
    const badges = [];
    if (inst && inst.vehicle && inst.vehicle.adaptedPcd) {
      badges.push('<span class="badge badge--pcd">♿ Carro Adaptado</span>');
    }
    if (inst && inst.speaksLibras) {
      badges.push('<span class="badge badge--libras">🤟 Libras</span>');
    }
    return badges.join('');
  }

  function vehicleSvgHtml(colorName) {
    const fillMap = {
      Prata: '#94A3B8',
      Branco: '#F8FAFC',
      Azul: '#3B82F6',
      Preto: '#334155',
      Vermelho: '#EF4444'
    };
    const bodyColor = fillMap[colorName] || '#60A5FA';
    return `
      <svg width="108" height="54" viewBox="0 0 120 60" fill="none" aria-hidden="true">
        <path d="M18 36L28 18C30 14 35 12 40 12H76C82 12 87 15 91 20L103 33C108 35 111 39 111 44V47H12V41C12 38 14 36 18 36Z" fill="${bodyColor}" />
        <path d="M34 17H74C78 17 82 19 85 23L92 31H27L34 17Z" fill="#0F172A" fill-opacity="0.75" />
        <circle cx="34" cy="47" r="9" fill="#0F172A" stroke="#CBD5E1" stroke-width="2.5" />
        <circle cx="88" cy="47" r="9" fill="#0F172A" stroke="#CBD5E1" stroke-width="2.5" />
      </svg>
    `;
  }

  /* ==========================================================================
     Renderização Principal
     ========================================================================== */
  function render() {
    const shell = document.getElementById('app-shell');
    if (!shell) return;

    document.querySelectorAll('.demo-pill').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.journey === state.ui.journey);
    });

    shell.classList.toggle('app-shell--wide', state.ui.journey === 'admin');

    if (state.ui.journey === 'home') {
      shell.innerHTML = renderHomeView();
    } else if (state.ui.journey === 'student') {
      shell.innerHTML = renderStudentView();
    } else if (state.ui.journey === 'instructor') {
      shell.innerHTML = renderInstructorView();
    } else if (state.ui.journey === 'admin') {
      shell.innerHTML = renderAdminView();
    }
  }

  /* ==========================================================================
     1. TELA INICIAL (INÍCIO - Aplicativo)
     ========================================================================== */
  function renderHomeView() {
    const mode = state.ui.homeAuthMode;
    const role = state.ui.homeRegisterRole;

    return `
      <header class="app-header">
        <div>
          <h1 class="app-header__title">AutoEscola Connect</h1>
          <p class="app-header__subtitle">INÍCIO • Aplicativo Marketplace</p>
        </div>
        <span class="app-header__badge">Vale do Paraíba</span>
      </header>

      <div class="app-content app-content--no-nav">
        <section class="hero-banner">
          <span class="hero-banner__tag">Marketplace de Aulas Práticas</span>
          <h2 class="hero-banner__title">Conectando alunos a instrutores credenciados</h2>
          <p class="hero-banner__text">
            Agende aulas práticas em veículos com duplo comando, acompanhe sua evolução e pague com segurança.
          </p>
        </section>

        <div class="segmented" role="tablist">
          <button type="button" class="segmented__btn ${mode === 'login' ? 'is-active' : ''}" data-action="set-auth-mode" data-mode="login">
            Entrar (Login)
          </button>
          <button type="button" class="segmented__btn ${mode === 'register' ? 'is-active' : ''}" data-action="set-auth-mode" data-mode="register">
            Novo Cadastro
          </button>
        </div>

        ${mode === 'login' ? renderHomeLoginCard() : renderHomeRegisterCard(role)}
      </div>
    `;
  }

  function renderHomeLoginCard() {
    return `
      <section class="card form-stack">
        <div>
          <h3 class="section-title">Acesso Rápido (Demonstração)</h3>
          <p class="section-desc">Escolha um perfil pronto do fluxograma ou entre com CPF:</p>
        </div>

        <button type="button" class="btn btn--primary btn--full" data-action="quick-login" data-journey="student" data-id="stu-1">
          Entrar como Aluno (Lucas Mendes)
        </button>

        <button type="button" class="btn btn--navy btn--full" data-action="quick-login" data-journey="instructor" data-id="inst-4">
          Entrar como Instrutor Novo (Mariana • Em análise)
        </button>

        <button type="button" class="btn btn--outline btn--full" data-action="quick-login" data-journey="instructor" data-id="inst-1">
          Entrar como Instrutor Ativo (Carlos Eduardo)
        </button>

        <button type="button" class="btn btn--outline btn--full" data-action="quick-login" data-journey="admin">
          Acessar Painel Admin (Credenciamento)
        </button>

        <div class="divider"></div>

        <form id="login-form" class="form-stack">
          <div class="field">
            <label class="field__label" for="login-cpf">Ou entrar por CPF</label>
            <input id="login-cpf" name="cpf" class="input" type="text" placeholder="Ex.: 384.219.448-10" />
          </div>
          <button type="submit" class="btn btn--ghost btn--full">Buscar conta por CPF</button>
        </form>
      </section>
    `;
  }

  function renderHomeRegisterCard(role) {
    return `
      <section class="card form-stack">
        <div>
          <h3 class="section-title">Tipo de Usuário</h3>
          <p class="section-desc">Selecione como deseja se cadastrar na plataforma:</p>
        </div>

        <div class="role-grid">
          <button type="button" class="role-card ${role === 'student' ? 'is-active' : ''}" data-action="set-register-role" data-role="student">
            <div class="role-card__icon">🎓</div>
            <div class="role-card__title">Sou Aluno</div>
            <div class="role-card__desc">Quero buscar instrutores e agendar aulas práticas</div>
          </button>
          <button type="button" class="role-card ${role === 'instructor' ? 'is-active' : ''}" data-action="set-register-role" data-role="instructor">
            <div class="role-card__icon">🚘</div>
            <div class="role-card__title">Sou Instrutor</div>
            <div class="role-card__desc">Quero enviar CNH, credencial e publicar veículo</div>
          </button>
        </div>

        <form id="home-register-form" class="form-stack">
          <div class="field">
            <label class="field__label" for="reg-name">Nome completo</label>
            <input id="reg-name" name="name" class="input" type="text" required placeholder="Ex.: João Pedro Ferreira" />
          </div>

          <div class="form-row">
            <div class="field">
              <label class="field__label" for="reg-cpf">CPF</label>
              <input id="reg-cpf" name="cpf" class="input" type="text" required placeholder="000.000.000-00" />
            </div>
            <div class="field">
              <label class="field__label" for="reg-phone">Telefone / WhatsApp</label>
              <input id="reg-phone" name="phone" class="input" type="text" required placeholder="(12) 99999-0000" />
            </div>
          </div>

          <div class="field">
            <label class="field__label" for="reg-city">Cidade</label>
            <select id="reg-city" name="city" class="select">
              ${CITIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>

          ${
            role === 'instructor'
              ? `
            <div class="field">
              <label class="field__label" for="reg-cnh">Número da CNH (Categoria B+)</label>
              <input id="reg-cnh" name="cnh" class="input mono" type="text" required placeholder="Ex.: 08291044312" />
            </div>
            <div class="field">
              <label class="field__label" for="reg-doc">Comprovante de Credenciamento (Simulado)</label>
              <input id="reg-doc" name="credentialFile" class="input" type="text" value="comprovante_credenciamento_detran.pdf" required />
            </div>
            <label class="check-item">
              <input type="checkbox" name="speaksLibras" data-toggle-panel="reg-libras-panel" />
              <span><strong>🤟 Falo Libras</strong> (Língua Brasileira de Sinais)</span>
            </label>
            <div id="reg-libras-panel" class="sub-panel is-hidden">
              <div class="field">
                <label class="field__label" for="reg-libras-note">Certificação ou observação em Libras (opcional)</label>
                <input id="reg-libras-note" name="librasNote" class="input" type="text" placeholder="Ex.: PROLIBRAS, fluente ou atendimento básico" />
              </div>
            </div>
          `
              : ''
          }

          <button type="submit" class="btn btn--primary btn--full">
            ${role === 'student' ? 'Concluir Cadastro e Buscar Instrutores' : 'Enviar Documentação para Análise'}
          </button>
        </form>
      </section>
    `;
  }

  /* ==========================================================================
     2. JORNADA DO ALUNO
     ========================================================================== */
  function renderStudentView() {
    const student = getActiveStudent();
    const myLessons = state.lessons.filter((l) => l.studentId === student.id);
    const tab = state.ui.studentTab;

    return `
      <header class="app-header">
        <div>
          <h1 class="app-header__title">Olá, ${escapeHtml(student.name.split(' ')[0])}</h1>
          <p class="app-header__subtitle">${escapeHtml(student.city)} • Jornada do Aluno</p>
        </div>
        <span class="app-header__badge">Aluno</span>
      </header>

      <div class="app-content">
        ${tab === 'search' ? renderStudentSearchTab() : ''}
        ${tab === 'lessons' ? renderStudentLessonsTab(myLessons) : ''}
        ${tab === 'profile' ? renderStudentProfileTab(student) : ''}
      </div>

      <nav class="bottom-nav" aria-label="Navegação do Aluno">
        <button type="button" class="bottom-nav__item ${tab === 'search' ? 'is-active' : ''}" data-action="student-tab" data-tab="search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <span>Buscar</span>
        </button>
        <button type="button" class="bottom-nav__item ${tab === 'lessons' ? 'is-active' : ''}" data-action="student-tab" data-tab="lessons">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          <span>Minhas Aulas</span>
          ${myLessons.length > 0 ? `<span class="nav-badge">${myLessons.length}</span>` : ''}
        </button>
        <button type="button" class="bottom-nav__item ${tab === 'profile' ? 'is-active' : ''}" data-action="student-tab" data-tab="profile">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          <span>Perfil</span>
        </button>
      </nav>
    `;
  }

  function getFilteredInstructors() {
    const f = state.ui.filters;
    return state.instructors.filter((inst) => {
      if (inst.status !== 'approved' || !inst.vehicleRegistered || !inst.vehicle) return false;
      if (f.city !== 'Todas' && inst.city !== f.city) return false;
      if (f.transmission !== 'Todos' && inst.vehicle.transmission !== f.transmission) return false;
      if (f.availability !== 'Todas' && !(inst.availability || []).includes(f.availability)) return false;
      if (f.priceRange === 'ate80' && inst.pricePerLesson > 80) return false;
      if (f.priceRange === '80a100' && (inst.pricePerLesson < 80 || inst.pricePerLesson > 100)) return false;
      if (f.priceRange === 'acima100' && inst.pricePerLesson <= 100) return false;
      if (f.adaptedPcd && !inst.vehicle.adaptedPcd) return false;
      if (f.libras && !inst.speaksLibras) return false;
      return true;
    });
  }

  function renderStudentSearchTab() {
    const f = state.ui.filters;
    const list = getFilteredInstructors();

    return `
      <section class="card filters-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h2 class="section-title">Encontrar Instrutor</h2>
          <span class="badge badge--blue">${list.length} disponíveis</span>
        </div>

        <div class="a11y-filters">
          <span class="a11y-filters__label">Acessibilidade & Inclusão</span>
          <div class="a11y-toggle-row">
            <button
              type="button"
              class="a11y-toggle a11y-toggle--pcd ${f.adaptedPcd ? 'is-active' : ''}"
              data-action="toggle-a11y-filter"
              data-key="adaptedPcd"
              aria-pressed="${f.adaptedPcd ? 'true' : 'false'}"
            >
              ♿ Carro Adaptado (PcD)
            </button>
            <button
              type="button"
              class="a11y-toggle a11y-toggle--libras ${f.libras ? 'is-active' : ''}"
              data-action="toggle-a11y-filter"
              data-key="libras"
              aria-pressed="${f.libras ? 'true' : 'false'}"
            >
              🤟 Atendimento em Libras
            </button>
          </div>
        </div>

        <div class="filters-grid">
          <div class="field">
            <label class="field__label" for="flt-city">Cidade</label>
            <select id="flt-city" class="select" data-filter="city">
              <option value="Todas" ${f.city === 'Todas' ? 'selected' : ''}>Todas as cidades</option>
              ${CITIES.map((c) => `<option value="${escapeHtml(c)}" ${f.city === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>

          <div class="field">
            <label class="field__label" for="flt-trans">Câmbio</label>
            <select id="flt-trans" class="select" data-filter="transmission">
              <option value="Todos" ${f.transmission === 'Todos' ? 'selected' : ''}>Todos</option>
              <option value="Manual" ${f.transmission === 'Manual' ? 'selected' : ''}>Manual</option>
              <option value="Automático" ${f.transmission === 'Automático' ? 'selected' : ''}>Automático</option>
            </select>
          </div>

          <div class="field">
            <label class="field__label" for="flt-price">Faixa de preço</label>
            <select id="flt-price" class="select" data-filter="priceRange">
              <option value="Todas" ${f.priceRange === 'Todas' ? 'selected' : ''}>Qualquer valor</option>
              <option value="ate80" ${f.priceRange === 'ate80' ? 'selected' : ''}>Até R$ 80/aula</option>
              <option value="80a100" ${f.priceRange === '80a100' ? 'selected' : ''}>R$ 80 a R$ 100</option>
              <option value="acima100" ${f.priceRange === 'acima100' ? 'selected' : ''}>Acima de R$ 100</option>
            </select>
          </div>

          <div class="field">
            <label class="field__label" for="flt-avail">Disponibilidade</label>
            <select id="flt-avail" class="select" data-filter="availability">
              <option value="Todas" ${f.availability === 'Todas' ? 'selected' : ''}>Qualquer turno</option>
              ${AVAILABILITIES.map((a) => `<option value="${escapeHtml(a)}" ${f.availability === a ? 'selected' : ''}>${escapeHtml(a)}</option>`).join('')}
            </select>
          </div>
        </div>
      </section>

      ${
        list.length === 0
          ? `<div class="card empty-state">Nenhum instrutor encontrado com esses filtros. Tente ampliar a cidade, o turno ou os filtros de acessibilidade.</div>`
          : list.map(renderInstructorCard).join('')
      }
    `;
  }

  function renderInstructorCard(inst) {
    const rating = getInstructorRating(inst);
    const a11yBadges = accessibilityBadgesHtml(inst);
    return `
      <article class="card instructor-card">
        <div class="instructor-card__top">
          <div class="avatar" style="background:${escapeHtml(inst.avatarColor || '#2563EB')}">
            ${escapeHtml(getInitials(inst.name))}
          </div>
          <div class="instructor-card__meta">
            <h3 class="instructor-card__name">
              ${escapeHtml(inst.name)}
              <span class="badge badge--green">✓ Verificado</span>
            </h3>
            <p class="instructor-card__sub">
              ${escapeHtml(inst.city)} • ★ ${rating.avg.toFixed(1)} (${rating.count} ${rating.count === 1 ? 'avaliação' : 'avaliações'})
            </p>
          </div>
          <div class="instructor-card__price">
            <div class="price-value">${formatBRL(inst.pricePerLesson)}</div>
            <div class="price-unit">por aula</div>
          </div>
        </div>

        <div class="vehicle-strip">
          <span>🚘 <strong>${escapeHtml(inst.vehicle.model)}</strong> (${escapeHtml(inst.vehicle.year)})</span>
          <span class="badge badge--navy">${escapeHtml(inst.vehicle.transmission)}</span>
        </div>

        ${a11yBadges ? `<div class="tag-row">${a11yBadges}</div>` : ''}

        <div class="tag-row">
          ${(inst.availability || []).map((a) => `<span class="badge badge--blue">${escapeHtml(a)}</span>`).join('')}
        </div>

        <button type="button" class="btn btn--primary btn--full" data-action="open-instructor-detail" data-id="${escapeHtml(inst.id)}">
          Ver Perfil, Veículo e Agendar
        </button>
      </article>
    `;
  }

  function renderStudentLessonsTab(myLessons) {
    if (myLessons.length === 0) {
      return `
        <div class="card empty-state">
          Você ainda não possui aulas agendadas.<br/><br/>
          <button type="button" class="btn btn--primary" data-action="student-tab" data-tab="search">Buscar Instrutores</button>
        </div>
      `;
    }

    return myLessons
      .slice()
      .reverse()
      .map((lesson) => {
        const inst = state.instructors.find((i) => i.id === lesson.instructorId);
        const instName = inst ? inst.name : 'Instrutor';
        const vehicleText = inst && inst.vehicle ? `${inst.vehicle.model} • ${inst.vehicle.transmission}` : '';
        const isCompleted = lesson.status === 'completed';

        return `
          <article class="card form-stack">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
              <div>
                <h3 class="section-title">${escapeHtml(instName)}</h3>
                <p class="section-desc">${escapeHtml(vehicleText)}</p>
              </div>
              ${
                isCompleted
                  ? '<span class="badge badge--green">Concluída</span>'
                  : '<span class="badge badge--blue">Confirmada</span>'
              }
            </div>

            <div class="vehicle-strip">
              <span>📅 ${escapeHtml(lesson.date)} às ${escapeHtml(lesson.time)}</span>
              <strong>${formatBRL(lesson.totalPrice)}</strong>
            </div>

            <div style="font-size:12.5px;color:var(--text-muted);">
              ${escapeHtml(lesson.packageLabel)} • Pagamento via ${escapeHtml(lesson.paymentMethod)}
            </div>

            ${
              !isCompleted
                ? `
              <button type="button" class="btn btn--success btn--full" data-action="complete-lesson" data-id="${escapeHtml(lesson.id)}">
                Simular Conclusão da Aula Prática
              </button>
            `
                : renderStudentPostLessonBlock(lesson)
            }
          </article>
        `;
      })
      .join('');
  }

  function renderStudentPostLessonBlock(lesson) {
    const fb = lesson.instructorFeedback;
    const feedbackHtml = fb
      ? `
        <div class="card card--highlight form-stack" style="padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:13px;color:var(--navy);">Feedback de Evolução do Instrutor</strong>
            <span class="badge badge--green">Registrado</span>
          </div>
          <div class="metrics-grid">
            <div class="metric-pill">
              <div class="metric-pill__label">Baliza</div>
              <div class="metric-pill__val">${fb.baliza}/5</div>
            </div>
            <div class="metric-pill">
              <div class="metric-pill__label">Embreagem</div>
              <div class="metric-pill__val">${fb.clutch}/5</div>
            </div>
            <div class="metric-pill">
              <div class="metric-pill__label">Trânsito</div>
              <div class="metric-pill__val">${fb.traffic}/5</div>
            </div>
          </div>
          <p style="margin:0;font-size:12.5px;color:var(--text-muted);line-height:1.45;">
            "${escapeHtml(fb.notes)}"
          </p>
        </div>
      `
      : `
        <div class="vehicle-strip" style="background:var(--amber-soft);border-color:#FDE68A;color:#92400E;">
          <span>⏳ Aguardando feedback do instrutor (acesse a Jornada do Instrutor para registrar).</span>
        </div>
      `;

    const ratingHtml = lesson.studentRating
      ? `
        <div class="vehicle-strip" style="background:var(--green-soft);border-color:#BBF7D0;">
          <span>Sua avaliação: <strong>${'★'.repeat(lesson.studentRating.rating)} (${lesson.studentRating.rating}/5)</strong></span>
          <span style="font-size:12px;color:var(--text-muted);">${escapeHtml(lesson.studentRating.comment)}</span>
        </div>
      `
      : `
        <button type="button" class="btn btn--primary btn--full" data-action="open-rate-modal" data-id="${escapeHtml(lesson.id)}">
          ★ Avaliar Instrutor
        </button>
      `;

    return `${feedbackHtml}${ratingHtml}`;
  }

  function renderStudentProfileTab(student) {
    return `
      <section class="card form-stack">
        <div>
          <h2 class="section-title">Meu Cadastro (Aluno)</h2>
          <p class="section-desc">Mantenha seus dados e cidade atualizados para encontrar instrutores próximos.</p>
        </div>

        <form id="student-profile-form" class="form-stack">
          <div class="field">
            <label class="field__label" for="stu-name">Nome completo</label>
            <input id="stu-name" name="name" class="input" type="text" value="${escapeHtml(student.name)}" required />
          </div>
          <div class="form-row">
            <div class="field">
              <label class="field__label" for="stu-cpf">CPF</label>
              <input id="stu-cpf" name="cpf" class="input" type="text" value="${escapeHtml(student.cpf)}" required />
            </div>
            <div class="field">
              <label class="field__label" for="stu-phone">Telefone</label>
              <input id="stu-phone" name="phone" class="input" type="text" value="${escapeHtml(student.phone)}" required />
            </div>
          </div>
          <div class="field">
            <label class="field__label" for="stu-city">Cidade</label>
            <select id="stu-city" name="city" class="select">
              ${CITIES.map((c) => `<option value="${escapeHtml(c)}" ${student.city === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <button type="submit" class="btn btn--primary btn--full">Salvar Alterações</button>
        </form>
      </section>
    `;
  }

  /* ==========================================================================
     3. JORNADA DO INSTRUTOR
     ========================================================================== */
  function renderInstructorView() {
    const inst = getActiveInstructor();
    const tab = state.ui.instructorTab;
    const instLessons = state.lessons.filter((l) => l.instructorId === inst.id);

    return `
      <header class="app-header">
        <div>
          <h1 class="app-header__title">${escapeHtml(inst.name)}</h1>
          <p class="app-header__subtitle">Jornada do Instrutor • ${escapeHtml(inst.city)}</p>
        </div>
        ${statusBadgeHtml(inst.status)}
      </header>

      <div class="app-content">
        <section class="card" style="padding:10px 12px;">
          <div class="field">
            <label class="field__label" for="inst-switcher">Visualizar como instrutor (Demo):</label>
            <select id="inst-switcher" class="select" data-action="switch-instructor">
              ${state.instructors
                .map(
                  (i) =>
                    `<option value="${escapeHtml(i.id)}" ${i.id === inst.id ? 'selected' : ''}>${escapeHtml(i.name)} (${
                      i.status === 'approved' ? 'Credenciado' : i.status === 'correction_needed' ? 'Correção' : 'Em análise'
                    })</option>`
                )
                .join('')}
            </select>
          </div>
        </section>

        ${tab === 'onboarding' ? renderInstructorOnboardingTab(inst) : ''}
        ${tab === 'vehicle' ? renderInstructorVehicleTab(inst) : ''}
        ${tab === 'lessons' ? renderInstructorLessonsTab(inst, instLessons) : ''}
      </div>

      <nav class="bottom-nav" aria-label="Navegação do Instrutor">
        <button type="button" class="bottom-nav__item ${tab === 'onboarding' ? 'is-active' : ''}" data-action="instructor-tab" data-tab="onboarding">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>
          <span>1. Credenciamento</span>
        </button>
        <button type="button" class="bottom-nav__item ${tab === 'vehicle' ? 'is-active' : ''}" data-action="instructor-tab" data-tab="vehicle">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14v-5l-2-5H7L5 12v5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>
          <span>2. Veículo</span>
        </button>
        <button type="button" class="bottom-nav__item ${tab === 'lessons' ? 'is-active' : ''}" data-action="instructor-tab" data-tab="lessons">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          <span>3. Pós-Aula</span>
          ${instLessons.length > 0 ? `<span class="nav-badge">${instLessons.length}</span>` : ''}
        </button>
      </nav>
    `;
  }

  function renderInstructorOnboardingTab(inst) {
    return `
      ${
        inst.status === 'correction_needed'
          ? `
        <div class="payment-alert">
          <strong>Correção solicitada pelo Admin:</strong><br/>
          ${escapeHtml(inst.correctionReason || 'Verifique os documentos enviados e reenvie.')}
        </div>
      `
          : ''
      }

      ${
        inst.status === 'pending'
          ? `
        <div class="card card--highlight">
          <strong style="font-size:13.5px;color:var(--navy);">Status: Em análise pelo Admin</strong>
          <p class="section-desc">
            Seus documentos foram enviados. Acesse <strong>3. Painel Admin</strong> na barra superior para aprovar ou solicitar correção.
          </p>
        </div>
      `
          : ''
      }

      ${
        inst.status === 'approved'
          ? `
        <div class="card" style="background:var(--green-soft);border-color:#BBF7D0;">
          <strong style="font-size:13.5px;color:var(--green);">✓ Credenciamento Aprovado!</strong>
          <p class="section-desc" style="color:#166534;">
            Você já pode acessar a aba <strong>2. Veículo</strong> para cadastrar seu carro e publicar seu perfil na vitrine do Aluno.
          </p>
        </div>
      `
          : ''
      }

      <section class="card form-stack">
        <h2 class="section-title">Etapa 1 — Cadastro & Credenciamento</h2>
        <form id="instructor-onboarding-form" class="form-stack">
          <div class="field">
            <label class="field__label" for="inst-name">Nome completo</label>
            <input id="inst-name" name="name" class="input" type="text" value="${escapeHtml(inst.name)}" required />
          </div>
          <div class="form-row">
            <div class="field">
              <label class="field__label" for="inst-cpf">CPF</label>
              <input id="inst-cpf" name="cpf" class="input" type="text" value="${escapeHtml(inst.cpf)}" required />
            </div>
            <div class="field">
              <label class="field__label" for="inst-phone">Telefone</label>
              <input id="inst-phone" name="phone" class="input" type="text" value="${escapeHtml(inst.phone)}" required />
            </div>
          </div>
          <div class="form-row">
            <div class="field">
              <label class="field__label" for="inst-city">Cidade</label>
              <select id="inst-city" name="city" class="select">
                ${CITIES.map((c) => `<option value="${escapeHtml(c)}" ${inst.city === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label class="field__label" for="inst-cnh">Número da CNH</label>
              <input id="inst-cnh" name="cnh" class="input mono" type="text" value="${escapeHtml(inst.cnh)}" required />
            </div>
          </div>
          <div class="field">
            <label class="field__label" for="inst-file">Comprovante de Credenciamento (Upload simulado)</label>
            <input id="inst-file" name="credentialFile" class="input" type="text" value="${escapeHtml(inst.credentialFile)}" required />
          </div>
          <div class="field">
            <label class="field__label">Acessibilidade no Atendimento</label>
            <label class="check-item">
              <input type="checkbox" name="speaksLibras" data-toggle-panel="inst-libras-panel" ${inst.speaksLibras ? 'checked' : ''} />
              <span><strong>🤟 Falo Libras</strong> (Língua Brasileira de Sinais)</span>
            </label>
            <div id="inst-libras-panel" class="sub-panel ${inst.speaksLibras ? '' : 'is-hidden'}">
              <div class="field">
                <label class="field__label" for="inst-libras-note">Certificação ou observação em Libras (opcional)</label>
                <input
                  id="inst-libras-note"
                  name="librasNote"
                  class="input"
                  type="text"
                  value="${escapeHtml(inst.librasNote || '')}"
                  placeholder="Ex.: Certificação PROLIBRAS ou fluência no atendimento"
                />
              </div>
            </div>
          </div>
          <button type="submit" class="btn btn--primary btn--full">
            ${inst.status === 'correction_needed' ? 'Reenviar Documentos para Análise' : 'Salvar / Atualizar Dados'}
          </button>
        </form>
      </section>
    `;
  }

  function renderInstructorVehicleTab(inst) {
    if (inst.status !== 'approved') {
      return `
        <section class="card empty-state">
          <div style="font-size:32px;margin-bottom:8px;">🔒</div>
          <h3 class="section-title">Cadastro de Veículo Bloqueado</h3>
          <p class="section-desc">
            A Etapa 2 é liberada automaticamente após o <strong>Admin aprovar seu credenciamento</strong> na fila de análise.
          </p>
        </section>
      `;
    }

    const v = inst.vehicle || {
      model: '',
      year: 2024,
      color: 'Prata',
      plate: '',
      transmission: 'Manual',
      dualPedal: false,
      docsOk: false,
      insuranceOk: false,
      adaptedPcd: false,
      adaptations: []
    };

    return `
      <section class="card form-stack">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h2 class="section-title">Etapa 2 — Cadastro do Veículo</h2>
          ${
            inst.vehicleRegistered
              ? '<span class="badge badge--green">Publicado na Vitrine</span>'
              : '<span class="badge badge--amber">Não publicado</span>'
          }
        </div>

        <form id="instructor-vehicle-form" class="form-stack">
          <div class="field">
            <label class="field__label" for="veh-model">Modelo do Veículo</label>
            <input id="veh-model" name="model" class="input" type="text" value="${escapeHtml(v.model)}" placeholder="Ex.: Volkswagen Polo 1.0" required />
          </div>

          <div class="form-row">
            <div class="field">
              <label class="field__label" for="veh-year">Ano</label>
              <input id="veh-year" name="year" class="input" type="number" min="2015" max="2027" value="${escapeHtml(v.year)}" required />
            </div>
            <div class="field">
              <label class="field__label" for="veh-trans">Tipo de Câmbio</label>
              <select id="veh-trans" name="transmission" class="select">
                <option value="Manual" ${v.transmission === 'Manual' ? 'selected' : ''}>Manual</option>
                <option value="Automático" ${v.transmission === 'Automático' ? 'selected' : ''}>Automático</option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="field">
              <label class="field__label" for="veh-color">Cor</label>
              <select id="veh-color" name="color" class="select">
                ${['Prata', 'Branco', 'Azul', 'Preto', 'Vermelho']
                  .map((c) => `<option value="${c}" ${v.color === c ? 'selected' : ''}>${c}</option>`)
                  .join('')}
              </select>
            </div>
            <div class="field">
              <label class="field__label" for="veh-price">Valor por aula (R$)</label>
              <input id="veh-price" name="pricePerLesson" class="input" type="number" min="40" max="300" value="${escapeHtml(inst.pricePerLesson || 90)}" required />
            </div>
          </div>

          <div class="field">
            <label class="field__label">Disponibilidade de Turnos</label>
            <div class="tag-row">
              ${AVAILABILITIES.map(
                (a) => `
                <label class="check-item" style="padding:7px 10px;">
                  <input type="checkbox" name="availability" value="${escapeHtml(a)}" ${(inst.availability || []).includes(a) ? 'checked' : ''} />
                  <span>${escapeHtml(a)}</span>
                </label>
              `
              ).join('')}
            </div>
          </div>

          <div class="field">
            <label class="field__label">Checklist de Equipamentos Obrigatórios</label>
            <div class="form-stack">
              <label class="check-item">
                <input type="checkbox" name="dualPedal" ${v.dualPedal ? 'checked' : ''} required />
                <span>Duplo comando / pedal auxiliar instalado e revisado</span>
              </label>
              <label class="check-item">
                <input type="checkbox" name="docsOk" ${v.docsOk ? 'checked' : ''} required />
                <span>Documentação (CRLV) e licenciamento em dia</span>
              </label>
              <label class="check-item">
                <input type="checkbox" name="insuranceOk" ${v.insuranceOk ? 'checked' : ''} required />
                <span>Seguro ativo para aulas práticas de direção</span>
              </label>
            </div>
          </div>

          <div class="field">
            <label class="field__label">Acessibilidade do Veículo (PcD)</label>
            <label class="check-item">
              <input type="checkbox" name="adaptedPcd" data-toggle-panel="veh-pcd-panel" ${v.adaptedPcd ? 'checked' : ''} />
              <span><strong>♿ Veículo Adaptado (PcD)</strong></span>
            </label>
            <div id="veh-pcd-panel" class="sub-panel ${v.adaptedPcd ? '' : 'is-hidden'}">
              <span class="field__label">Adaptações instaladas no veículo:</span>
              <div class="form-stack">
                ${PCD_ADAPTATIONS.map(
                  (item) => `
                  <label class="check-item" style="padding:8px 10px;">
                    <input type="checkbox" name="adaptations" value="${escapeHtml(item)}" ${(v.adaptations || []).includes(item) ? 'checked' : ''} />
                    <span>${escapeHtml(item)}</span>
                  </label>
                `
                ).join('')}
              </div>
            </div>
          </div>

          <button type="submit" class="btn btn--success btn--full">
            Salvar e Publicar Perfil na Vitrine do Aluno
          </button>
        </form>
      </section>
    `;
  }

  function renderInstructorLessonsTab(inst, instLessons) {
    if (instLessons.length === 0) {
      return `
        <section class="card empty-state">
          Nenhuma aula agendada para <strong>${escapeHtml(inst.name)}</strong> ainda.<br/>
          Quando um aluno contratar uma aula na Jornada do Aluno, ela aparecerá aqui.
        </section>
      `;
    }

    return instLessons
      .slice()
      .reverse()
      .map((lesson) => {
        const isCompleted = lesson.status === 'completed';
        const fb = lesson.instructorFeedback;
        return `
          <article class="card form-stack">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
              <div>
                <h3 class="section-title">Aluno: ${escapeHtml(lesson.studentName)}</h3>
                <p class="section-desc">📅 ${escapeHtml(lesson.date)} às ${escapeHtml(lesson.time)} • ${escapeHtml(lesson.packageLabel)}</p>
              </div>
              ${
                isCompleted
                  ? '<span class="badge badge--green">Concluída</span>'
                  : '<span class="badge badge--blue">Confirmada</span>'
              }
            </div>

            ${
              !isCompleted
                ? `
              <button type="button" class="btn btn--outline btn--full" data-action="complete-lesson" data-id="${escapeHtml(lesson.id)}">
                Marcar Aula como Concluída
              </button>
            `
                : `
              <button type="button" class="btn btn--primary btn--full" data-action="open-feedback-modal" data-id="${escapeHtml(lesson.id)}">
                ${fb ? 'Editar Feedback do Aluno' : 'Registrar Feedback do Aluno'}
              </button>
              ${
                fb
                  ? `<div style="font-size:12.5px;color:var(--green);font-weight:600;">✓ Feedback enviado ao aluno (Baliza ${fb.baliza}/5 • Embreagem ${fb.clutch}/5 • Trânsito ${fb.traffic}/5)</div>`
                  : ''
              }
            `
            }
          </article>
        `;
      })
      .join('');
  }

  /* ==========================================================================
     4. PAINEL ADMIN (Análise de Documentação)
     ========================================================================== */
  function renderAdminView() {
    const pending = state.instructors.filter((i) => i.status === 'pending');
    const correction = state.instructors.filter((i) => i.status === 'correction_needed');
    const approved = state.instructors.filter((i) => i.status === 'approved');
    const tab = state.ui.adminTab;

    const currentList = tab === 'pending' ? pending : tab === 'correction' ? correction : approved;

    return `
      <header class="app-header">
        <div>
          <h1 class="app-header__title">Painel Admin • Credenciamento</h1>
          <p class="app-header__subtitle">Análise de Documentação e Homologação de Instrutores</p>
        </div>
        <span class="app-header__badge">Backoffice</span>
      </header>

      <div class="app-content app-content--no-nav">
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-card__label">Pendentes de Análise</div>
            <div class="kpi-card__value" style="color:var(--amber);">${pending.length}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-card__label">Correção Solicitada</div>
            <div class="kpi-card__value" style="color:var(--red);">${correction.length}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-card__label">Credenciados Ativos</div>
            <div class="kpi-card__value" style="color:var(--green);">${approved.length}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-card__label">Aulas na Plataforma</div>
            <div class="kpi-card__value">${state.lessons.length}</div>
          </div>
        </div>

        <div class="segmented" style="grid-template-columns:repeat(3,1fr);">
          <button type="button" class="segmented__btn ${tab === 'pending' ? 'is-active' : ''}" data-action="admin-tab" data-tab="pending">
            Pendentes (${pending.length})
          </button>
          <button type="button" class="segmented__btn ${tab === 'correction' ? 'is-active' : ''}" data-action="admin-tab" data-tab="correction">
            Correções (${correction.length})
          </button>
          <button type="button" class="segmented__btn ${tab === 'approved' ? 'is-active' : ''}" data-action="admin-tab" data-tab="approved">
            Credenciados (${approved.length})
          </button>
        </div>

        ${
          currentList.length === 0
            ? `<div class="card empty-state">Nenhum instrutor nesta fila no momento.</div>`
            : `<div class="admin-list">${currentList.map(renderAdminInstructorCard).join('')}</div>`
        }
      </div>
    `;
  }

  function renderAdminInstructorCard(inst) {
    const a11yBadges = accessibilityBadgesHtml(inst);
    const hasAdaptations = inst.vehicle && inst.vehicle.adaptedPcd && (inst.vehicle.adaptations || []).length > 0;
    return `
      <article class="card form-stack">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="avatar" style="width:44px;height:44px;font-size:15px;background:${escapeHtml(inst.avatarColor || '#2563EB')}">
              ${escapeHtml(getInitials(inst.name))}
            </div>
            <div>
              <h3 class="section-title">${escapeHtml(inst.name)}</h3>
              <p class="section-desc">${escapeHtml(inst.city)} • ${escapeHtml(inst.phone)}</p>
            </div>
          </div>
          ${statusBadgeHtml(inst.status)}
        </div>

        <div class="vehicle-strip" style="flex-direction:column;align-items:flex-start;gap:4px;">
          <span><strong>CPF:</strong> <span class="mono">${escapeHtml(inst.cpf)}</span></span>
          <span><strong>CNH:</strong> <span class="mono">${escapeHtml(inst.cnh)}</span></span>
          <span><strong>Comprovante:</strong> 📄 ${escapeHtml(inst.credentialFile)}</span>
        </div>

        ${
          a11yBadges
            ? `
          <div class="a11y-detail-box">
            <div class="tag-row">${a11yBadges}</div>
            ${
              inst.speaksLibras && inst.librasNote
                ? `<div style="font-size:12px;color:var(--text-muted);"><strong>Libras:</strong> ${escapeHtml(inst.librasNote)}</div>`
                : ''
            }
            ${
              hasAdaptations
                ? `<div style="font-size:12px;color:var(--text-muted);"><strong>Adaptações PcD:</strong> ${escapeHtml(inst.vehicle.adaptations.join(' • '))}</div>`
                : ''
            }
          </div>
        `
            : ''
        }

        ${
          inst.status === 'correction_needed' && inst.correctionReason
            ? `<div class="payment-alert"><strong>Motivo enviado:</strong> ${escapeHtml(inst.correctionReason)}</div>`
            : ''
        }

        ${
          inst.status === 'pending'
            ? `
          <div class="form-row">
            <button type="button" class="btn btn--success btn--sm" data-action="admin-approve" data-id="${escapeHtml(inst.id)}">
              ✓ Aprovar Credenciamento
            </button>
            <button type="button" class="btn btn--outline btn--sm" style="color:var(--red);border-color:#FECACA;" data-action="admin-open-correction" data-id="${escapeHtml(inst.id)}">
              Solicitar Correção
            </button>
          </div>
        `
            : inst.status === 'approved'
              ? `
            <div style="font-size:12.5px;color:var(--text-muted);">
              ${
                inst.vehicleRegistered && inst.vehicle
                  ? `🚘 Veículo publicado: <strong>${escapeHtml(inst.vehicle.model)}</strong> (${escapeHtml(inst.vehicle.transmission)})`
                  : '⏳ Aguardando instrutor cadastrar veículo na Etapa 2.'
              }
            </div>
          `
              : ''
        }
      </article>
    `;
  }

  /* ==========================================================================
     MODAIS (Perfil do Instrutor, Contratação/Pagamento, Avaliação, Feedback, Admin)
     ========================================================================== */
  function renderModal() {
    const root = document.getElementById('modal-root');
    if (!root) return;

    if (!modalState) {
      root.classList.remove('is-open');
      root.setAttribute('aria-hidden', 'true');
      root.innerHTML = '';
      return;
    }

    root.classList.add('is-open');
    root.setAttribute('aria-hidden', 'false');

    if (modalState.type === 'instructor-detail') {
      root.innerHTML = renderInstructorDetailModal(modalState);
    } else if (modalState.type === 'rate-instructor') {
      root.innerHTML = renderRateModal(modalState);
    } else if (modalState.type === 'instructor-feedback') {
      root.innerHTML = renderFeedbackModal(modalState);
    } else if (modalState.type === 'admin-correction') {
      root.innerHTML = renderAdminCorrectionModal(modalState);
    }
  }

  function renderInstructorDetailModal(m) {
    const inst = state.instructors.find((i) => i.id === m.instructorId);
    if (!inst) return '';
    const rating = getInstructorRating(inst);
    const dates = getUpcomingDates();
    const unitPrice = inst.pricePerLesson;
    const planOptions = [
      { id: 'single', label: 'Aula Avulsa (1 aula)', count: 1, total: unitPrice, badge: '' },
      { id: 'pack5', label: 'Pacote 5 Aulas (10% OFF)', count: 5, total: unitPrice * 5 * 0.9, badge: '10% OFF' },
      { id: 'pack10', label: 'Pacote 10 Aulas (15% OFF)', count: 10, total: unitPrice * 10 * 0.85, badge: '15% OFF' }
    ];
    const selectedPlan = planOptions.find((p) => p.id === m.planId) || planOptions[0];

    return `
      <div class="modal-card" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>${m.step === 'profile' ? 'Perfil do Instrutor & Veículo' : 'Contratar Aula Prática'}</h3>
          <button type="button" class="modal-close" data-action="close-modal" aria-label="Fechar">×</button>
        </div>

        ${
          m.step === 'profile'
            ? `
          <div class="instructor-card__top">
            <div class="avatar" style="background:${escapeHtml(inst.avatarColor || '#2563EB')}">${escapeHtml(getInitials(inst.name))}</div>
            <div class="instructor-card__meta">
              <h4 class="instructor-card__name">${escapeHtml(inst.name)}</h4>
              <p class="instructor-card__sub">${escapeHtml(inst.city)} • ★ ${rating.avg.toFixed(1)} (${rating.count} avaliações)</p>
            </div>
            <span class="badge badge--green">Credenciamento Verificado</span>
          </div>

          <p style="margin:0;font-size:13px;color:var(--text-muted);line-height:1.45;">${escapeHtml(inst.bio)}</p>

          ${
            accessibilityBadgesHtml(inst)
              ? `
            <div class="a11y-detail-box">
              <div class="tag-row">${accessibilityBadgesHtml(inst)}</div>
              ${
                inst.speaksLibras
                  ? `<div style="font-size:12.5px;color:var(--navy);">🤟 <strong>Atendimento em Libras:</strong> ${escapeHtml(inst.librasNote || 'Comunicação em Língua Brasileira de Sinais disponível.')}</div>`
                  : ''
              }
              ${
                inst.vehicle.adaptedPcd
                  ? `
                <div style="font-size:12.5px;color:var(--navy);">
                  <strong>♿ Adaptações instaladas no veículo:</strong>
                  ${
                    (inst.vehicle.adaptations || []).length > 0
                      ? `<ul class="a11y-detail-list">${inst.vehicle.adaptations.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>`
                      : '<span style="color:var(--text-muted);"> Veículo adaptado para PcD.</span>'
                  }
                </div>
              `
                  : ''
              }
            </div>
          `
              : ''
          }

          <div class="vehicle-showcase">
            <div class="vehicle-showcase__info">
              <h4>${escapeHtml(inst.vehicle.model)} (${escapeHtml(inst.vehicle.year)})</h4>
              <p>Câmbio ${escapeHtml(inst.vehicle.transmission)} • Cor ${escapeHtml(inst.vehicle.color)} • Placa ${escapeHtml(inst.vehicle.plate)}</p>
              <div class="tag-row" style="margin-top:8px;">
                <span class="badge badge--green">✓ Duplo comando</span>
                <span class="badge badge--blue">✓ Docs em dia</span>
                ${inst.vehicle.adaptedPcd ? '<span class="badge badge--pcd">♿ Adaptado PcD</span>' : ''}
              </div>
            </div>
            ${vehicleSvgHtml(inst.vehicle.color)}
          </div>

          <div class="form-stack">
            <strong style="font-size:13px;color:var(--navy);">Avaliações anteriores</strong>
            ${
              inst.reviews.length === 0
                ? '<p class="section-desc">Instrutor recém-credenciado. Seja o primeiro a avaliar!</p>'
                : inst.reviews
                    .slice()
                    .reverse()
                    .map(
                      (r) => `
                  <div class="vehicle-strip" style="flex-direction:column;align-items:flex-start;gap:3px;">
                    <div style="display:flex;justify-content:space-between;width:100%;">
                      <strong>${escapeHtml(r.studentName)}</strong>
                      <span style="color:#D97706;">${'★'.repeat(r.rating)}</span>
                    </div>
                    <span style="color:var(--text-muted);">${escapeHtml(r.comment)}</span>
                  </div>
                `
                    )
                    .join('')
            }
          </div>

          <button type="button" class="btn btn--primary btn--full" data-action="booking-step" data-step="checkout">
            Deseja contratar? Agendar por ${formatBRL(unitPrice)}/aula
          </button>
        `
            : `
          <div class="form-stack">
            <div class="field">
              <label class="field__label">1. Escolha a Data</label>
              <div class="slot-grid">
                ${dates
                  .map(
                    (d) => `
                  <button type="button" class="slot-btn ${m.date === d ? 'is-active' : ''}" data-action="booking-set" data-key="date" data-val="${escapeHtml(d)}">
                    ${escapeHtml(d.slice(0, 5))}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>

            <div class="field">
              <label class="field__label">2. Escolha o Horário</label>
              <div class="slot-grid">
                ${TIME_SLOTS.map(
                  (t) => `
                  <button type="button" class="slot-btn ${m.time === t ? 'is-active' : ''}" data-action="booking-set" data-key="time" data-val="${escapeHtml(t)}">
                    ${escapeHtml(t)}
                  </button>
                `
                ).join('')}
              </div>
            </div>

            <div class="field">
              <label class="field__label">3. Aula Avulsa ou Pacote</label>
              <div class="package-list">
                ${planOptions
                  .map(
                    (p) => `
                  <button type="button" class="package-option ${m.planId === p.id ? 'is-active' : ''}" data-action="booking-set" data-key="planId" data-val="${p.id}">
                    <div>
                      <strong style="font-size:13.5px;color:var(--navy);">${escapeHtml(p.label)}</strong>
                      <div style="font-size:12px;color:var(--text-muted);">${p.count}x aula prática de 50 min</div>
                    </div>
                    <strong style="font-size:14.5px;color:var(--blue);">${formatBRL(p.total)}</strong>
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>

            <div class="payment-box">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:13.5px;color:var(--navy);">4. Pagamento aprovado? (Simulador)</strong>
                <strong style="font-size:16px;color:var(--navy);">${formatBRL(selectedPlan.total)}</strong>
              </div>

              <div class="segmented">
                <button type="button" class="segmented__btn ${m.paymentMethod === 'Pix' ? 'is-active' : ''}" data-action="booking-set" data-key="paymentMethod" data-val="Pix">
                  Pix (Instantâneo)
                </button>
                <button type="button" class="segmented__btn ${m.paymentMethod === 'Cartão de Crédito' ? 'is-active' : ''}" data-action="booking-set" data-key="paymentMethod" data-val="Cartão de Crédito">
                  Cartão de Crédito
                </button>
              </div>

              ${
                m.paymentError
                  ? `<div class="payment-alert">⚠ Pagamento recusado pela operadora. Tente novamente ou altere o método de pagamento.</div>`
                  : ''
              }

              <button type="button" class="btn btn--success btn--full" data-action="simulate-payment-approve">
                ✓ Simular Pagamento Aprovado (${escapeHtml(m.paymentMethod)})
              </button>
              <button type="button" class="btn btn--outline btn--full" style="color:var(--red);border-color:#FECACA;" data-action="simulate-payment-decline">
                ✕ Simular Pagamento Recusado (Tentar novamente)
              </button>
            </div>

            <button type="button" class="btn btn--ghost btn--full" data-action="booking-step" data-step="profile">
              ← Voltar ao Perfil do Instrutor
            </button>
          </div>
        `
        }
      </div>
    `;
  }

  function renderRateModal(m) {
    return `
      <div class="modal-card" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>Avaliar Instrutor</h3>
          <button type="button" class="modal-close" data-action="close-modal" aria-label="Fechar">×</button>
        </div>

        <form id="rate-instructor-form" class="form-stack">
          <div class="field">
            <label class="field__label">Nota da aula</label>
            <div class="star-picker">
              ${[1, 2, 3, 4, 5]
                .map(
                  (n) => `
                <button type="button" class="star-btn ${m.rating >= n ? 'is-active' : ''}" data-action="set-star" data-star="${n}">★</button>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="field">
            <label class="field__label" for="rate-comment">Comentário sobre a aula</label>
            <textarea id="rate-comment" name="comment" class="textarea" required placeholder="Como foi a didática, pontualidade e o veículo?"></textarea>
          </div>

          <button type="submit" class="btn btn--primary btn--full">Enviar Avaliação</button>
        </form>
      </div>
    `;
  }

  function renderFeedbackModal(m) {
    const lesson = state.lessons.find((l) => l.id === m.lessonId);
    const fb = (lesson && lesson.instructorFeedback) || { baliza: 4, clutch: 4, traffic: 4, notes: '' };
    return `
      <div class="modal-card" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>Registrar Feedback do Aluno</h3>
          <button type="button" class="modal-close" data-action="close-modal" aria-label="Fechar">×</button>
        </div>

        <form id="instructor-feedback-form" class="form-stack">
          <div class="form-row">
            <div class="field">
              <label class="field__label" for="fb-baliza">Baliza (1-5)</label>
              <input id="fb-baliza" name="baliza" class="input" type="number" min="1" max="5" value="${fb.baliza}" required />
            </div>
            <div class="field">
              <label class="field__label" for="fb-clutch">Embreagem / Câmbio (1-5)</label>
              <input id="fb-clutch" name="clutch" class="input" type="number" min="1" max="5" value="${fb.clutch}" required />
            </div>
          </div>

          <div class="field">
            <label class="field__label" for="fb-traffic">Trânsito / Direção Defensiva (1-5)</label>
            <input id="fb-traffic" name="traffic" class="input" type="number" min="1" max="5" value="${fb.traffic}" required />
          </div>

          <div class="field">
            <label class="field__label" for="fb-notes">Observações e próximos passos</label>
            <textarea id="fb-notes" name="notes" class="textarea" required placeholder="Descreva a evolução do aluno...">${escapeHtml(fb.notes)}</textarea>
          </div>

          <button type="submit" class="btn btn--success btn--full">Salvar Feedback na Ficha do Aluno</button>
        </form>
      </div>
    `;
  }

  function renderAdminCorrectionModal(m) {
    const inst = state.instructors.find((i) => i.id === m.instructorId);
    return `
      <div class="modal-card" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>Solicitar Correção dos Documentos</h3>
          <button type="button" class="modal-close" data-action="close-modal" aria-label="Fechar">×</button>
        </div>

        <p class="section-desc">Instrutor: <strong>${escapeHtml(inst ? inst.name : '')}</strong></p>

        <form id="admin-correction-form" class="form-stack">
          <div class="field">
            <label class="field__label" for="corr-reason">Motivo da devolução</label>
            <textarea id="corr-reason" name="reason" class="textarea" required placeholder="Ex.: Comprovante de credenciamento ilegível ou vencido. Reenvie o PDF atualizado."></textarea>
          </div>
          <button type="submit" class="btn btn--danger btn--full">Devolver para Correção</button>
        </form>
      </div>
    `;
  }

  /* ==========================================================================
     EVENTOS & AÇÕES
     ========================================================================== */
  document.addEventListener('click', (e) => {
    const journeyBtn = e.target.closest('[data-journey]');
    if (journeyBtn) {
      state.ui.journey = journeyBtn.dataset.journey;
      saveState();
      render();
      return;
    }

    if (e.target.id === 'btn-reset-demo') {
      state = createSeedState();
      modalState = null;
      saveState();
      render();
      renderModal();
      showToast('Demonstração restaurada para os dados iniciais.', 'success');
      return;
    }

    if (e.target.id === 'modal-root') {
      closeModal();
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.dataset.action;

    if (action === 'close-modal') {
      closeModal();
    } else if (action === 'set-auth-mode') {
      state.ui.homeAuthMode = actionEl.dataset.mode;
      saveState();
      render();
    } else if (action === 'set-register-role') {
      state.ui.homeRegisterRole = actionEl.dataset.role;
      saveState();
      render();
    } else if (action === 'quick-login') {
      const targetJourney = actionEl.dataset.journey;
      if (targetJourney === 'student' && actionEl.dataset.id) {
        state.ui.activeStudentId = actionEl.dataset.id;
        state.ui.studentTab = 'search';
      } else if (targetJourney === 'instructor' && actionEl.dataset.id) {
        state.ui.activeInstructorId = actionEl.dataset.id;
        state.ui.instructorTab = 'onboarding';
      }
      state.ui.journey = targetJourney;
      saveState();
      render();
    } else if (action === 'student-tab') {
      state.ui.studentTab = actionEl.dataset.tab;
      saveState();
      render();
    } else if (action === 'instructor-tab') {
      state.ui.instructorTab = actionEl.dataset.tab;
      saveState();
      render();
    } else if (action === 'admin-tab') {
      state.ui.adminTab = actionEl.dataset.tab;
      saveState();
      render();
    } else if (action === 'open-instructor-detail') {
      const dates = getUpcomingDates();
      openModal({
        type: 'instructor-detail',
        instructorId: actionEl.dataset.id,
        step: 'profile',
        date: dates[0],
        time: TIME_SLOTS[0],
        planId: 'single',
        paymentMethod: 'Pix',
        paymentError: false
      });
    } else if (action === 'booking-step') {
      if (modalState) {
        modalState.step = actionEl.dataset.step;
        modalState.paymentError = false;
        renderModal();
      }
    } else if (action === 'booking-set') {
      if (modalState) {
        modalState[actionEl.dataset.key] = actionEl.dataset.val;
        modalState.paymentError = false;
        renderModal();
      }
    } else if (action === 'simulate-payment-decline') {
      if (modalState) {
        modalState.paymentError = true;
        renderModal();
        showToast('Pagamento recusado no simulador.', 'error');
      }
    } else if (action === 'simulate-payment-approve') {
      if (modalState) {
        const inst = state.instructors.find((i) => i.id === modalState.instructorId);
        const student = getActiveStudent();
        if (!inst || !student) return;
        const planMap = {
          single: { label: 'Aula Avulsa (1 aula)', count: 1, total: inst.pricePerLesson },
          pack5: { label: 'Pacote 5 Aulas (10% OFF)', count: 5, total: inst.pricePerLesson * 5 * 0.9 },
          pack10: { label: 'Pacote 10 Aulas (15% OFF)', count: 10, total: inst.pricePerLesson * 10 * 0.85 }
        };
        const plan = planMap[modalState.planId] || planMap.single;
        state.lessons.push({
          id: `les-${Date.now()}`,
          studentId: student.id,
          studentName: student.name,
          instructorId: inst.id,
          date: modalState.date,
          time: modalState.time,
          packageLabel: plan.label,
          lessonsCount: plan.count,
          totalPrice: plan.total,
          paymentMethod: modalState.paymentMethod,
          status: 'confirmed',
          instructorFeedback: null,
          studentRating: null
        });
        state.ui.studentTab = 'lessons';
        saveState();
        closeModal();
        render();
        showToast('Pagamento aprovado! Aula confirmada em Minhas Aulas.', 'success');
      }
    } else if (action === 'complete-lesson') {
      const lesson = state.lessons.find((l) => l.id === actionEl.dataset.id);
      if (lesson) {
        lesson.status = 'completed';
        saveState();
        render();
        showToast('Aula marcada como concluída!', 'success');
      }
    } else if (action === 'open-rate-modal') {
      openModal({
        type: 'rate-instructor',
        lessonId: actionEl.dataset.id,
        rating: 5
      });
    } else if (action === 'set-star') {
      if (modalState) {
        modalState.rating = Number(actionEl.dataset.star);
        renderModal();
      }
    } else if (action === 'open-feedback-modal') {
      openModal({
        type: 'instructor-feedback',
        lessonId: actionEl.dataset.id
      });
    } else if (action === 'admin-approve') {
      const inst = state.instructors.find((i) => i.id === actionEl.dataset.id);
      if (inst) {
        inst.status = 'approved';
        inst.correctionReason = '';
        saveState();
        render();
        showToast(`${inst.name} credenciado! Cadastro de veículo liberado.`, 'success');
      }
    } else if (action === 'admin-open-correction') {
      openModal({
        type: 'admin-correction',
        instructorId: actionEl.dataset.id
      });
    } else if (action === 'toggle-a11y-filter') {
      const key = actionEl.dataset.key;
      if (key === 'adaptedPcd' || key === 'libras') {
        state.ui.filters[key] = !state.ui.filters[key];
        saveState();
        render();
      }
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-filter]')) {
      state.ui.filters[e.target.dataset.filter] = e.target.value;
      saveState();
      render();
    } else if (e.target.matches('[data-action="switch-instructor"]')) {
      state.ui.activeInstructorId = e.target.value;
      saveState();
      render();
    } else if (e.target.matches('[data-toggle-panel]')) {
      const panel = document.getElementById(e.target.dataset.togglePanel);
      if (panel) {
        panel.classList.toggle('is-hidden', !e.target.checked);
      }
    }
  });

  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);

    if (form.id === 'login-form') {
      const cpf = String(fd.get('cpf') || '').trim();
      const stu = state.students.find((s) => s.cpf === cpf);
      if (stu) {
        state.ui.activeStudentId = stu.id;
        state.ui.journey = 'student';
        state.ui.studentTab = 'search';
        saveState();
        render();
        showToast(`Bem-vindo, ${stu.name}!`, 'success');
        return;
      }
      const inst = state.instructors.find((i) => i.cpf === cpf);
      if (inst) {
        state.ui.activeInstructorId = inst.id;
        state.ui.journey = 'instructor';
        state.ui.instructorTab = 'onboarding';
        saveState();
        render();
        showToast(`Bem-vindo, ${inst.name}!`, 'success');
        return;
      }
      showToast('CPF não encontrado. Use os botões de acesso rápido acima.', 'error');
    } else if (form.id === 'home-register-form') {
      const role = state.ui.homeRegisterRole;
      const name = String(fd.get('name') || '').trim();
      const cpf = String(fd.get('cpf') || '').trim();
      const phone = String(fd.get('phone') || '').trim();
      const city = String(fd.get('city') || CITIES[0]);

      if (role === 'student') {
        const newStudent = { id: `stu-${Date.now()}`, name, cpf, phone, city };
        state.students.push(newStudent);
        state.ui.activeStudentId = newStudent.id;
        state.ui.journey = 'student';
        state.ui.studentTab = 'search';
        saveState();
        render();
        showToast('Cadastro de aluno concluído!', 'success');
      } else {
        const speaksLibras = Boolean(fd.get('speaksLibras'));
        const newInst = {
          id: `inst-${Date.now()}`,
          name,
          cpf,
          phone,
          city,
          neighborhood: 'Centro',
          cnh: String(fd.get('cnh') || '').trim(),
          credentialFile: String(fd.get('credentialFile') || 'comprovante_detran.pdf').trim(),
          status: 'pending',
          correctionReason: '',
          avatarColor: '#2563EB',
          pricePerLesson: 90,
          availability: ['Manhã', 'Tarde'],
          speaksLibras,
          librasNote: speaksLibras ? String(fd.get('librasNote') || '').trim() : '',
          bio: 'Instrutor recém-cadastrado pela plataforma AutoEscola Connect.',
          vehicleRegistered: false,
          vehicle: null,
          reviews: []
        };
        state.instructors.push(newInst);
        state.ui.activeInstructorId = newInst.id;
        state.ui.journey = 'instructor';
        state.ui.instructorTab = 'onboarding';
        saveState();
        render();
        showToast('Documentação enviada! Status: Em análise pelo Admin.', 'success');
      }
    } else if (form.id === 'student-profile-form') {
      const student = getActiveStudent();
      student.name = String(fd.get('name') || '').trim();
      student.cpf = String(fd.get('cpf') || '').trim();
      student.phone = String(fd.get('phone') || '').trim();
      student.city = String(fd.get('city') || CITIES[0]);
      saveState();
      render();
      showToast('Perfil do aluno atualizado!', 'success');
    } else if (form.id === 'instructor-onboarding-form') {
      const inst = getActiveInstructor();
      inst.name = String(fd.get('name') || '').trim();
      inst.cpf = String(fd.get('cpf') || '').trim();
      inst.phone = String(fd.get('phone') || '').trim();
      inst.city = String(fd.get('city') || CITIES[0]);
      inst.cnh = String(fd.get('cnh') || '').trim();
      inst.credentialFile = String(fd.get('credentialFile') || '').trim();
      inst.speaksLibras = Boolean(fd.get('speaksLibras'));
      inst.librasNote = inst.speaksLibras ? String(fd.get('librasNote') || '').trim() : '';
      if (inst.status === 'correction_needed') {
        inst.status = 'pending';
        inst.correctionReason = '';
      }
      saveState();
      render();
      showToast('Dados de credenciamento salvos!', 'success');
    } else if (form.id === 'instructor-vehicle-form') {
      const inst = getActiveInstructor();
      const selectedAvail = fd.getAll('availability');
      const adaptedPcd = Boolean(fd.get('adaptedPcd'));
      const adaptations = adaptedPcd ? fd.getAll('adaptations').map(String) : [];
      inst.pricePerLesson = Number(fd.get('pricePerLesson') || 90);
      inst.availability = selectedAvail.length > 0 ? selectedAvail : ['Manhã'];
      inst.vehicle = {
        model: String(fd.get('model') || '').trim(),
        year: Number(fd.get('year') || 2024),
        color: String(fd.get('color') || 'Prata'),
        plate: (inst.vehicle && inst.vehicle.plate) || 'VAL3E26',
        transmission: String(fd.get('transmission') || 'Manual'),
        dualPedal: Boolean(fd.get('dualPedal')),
        docsOk: Boolean(fd.get('docsOk')),
        insuranceOk: Boolean(fd.get('insuranceOk')),
        adaptedPcd,
        adaptations
      };
      inst.vehicleRegistered = true;
      saveState();
      render();
      showToast('Veículo cadastrado e perfil publicado na vitrine do Aluno!', 'success');
    } else if (form.id === 'rate-instructor-form' && modalState) {
      const lesson = state.lessons.find((l) => l.id === modalState.lessonId);
      if (lesson) {
        const inst = state.instructors.find((i) => i.id === lesson.instructorId);
        const comment = String(fd.get('comment') || '').trim();
        const rating = Number(modalState.rating || 5);
        lesson.studentRating = { rating, comment };
        if (inst) {
          inst.reviews.push({
            id: `rev-${Date.now()}`,
            studentName: lesson.studentName,
            rating,
            comment,
            date: getRelativeDate(0)
          });
        }
        saveState();
        closeModal();
        render();
        showToast('Avaliação enviada e nota do instrutor atualizada!', 'success');
      }
    } else if (form.id === 'instructor-feedback-form' && modalState) {
      const lesson = state.lessons.find((l) => l.id === modalState.lessonId);
      if (lesson) {
        lesson.instructorFeedback = {
          baliza: Number(fd.get('baliza') || 4),
          clutch: Number(fd.get('clutch') || 4),
          traffic: Number(fd.get('traffic') || 4),
          notes: String(fd.get('notes') || '').trim(),
          updatedAt: getRelativeDate(0)
        };
        saveState();
        closeModal();
        render();
        showToast('Feedback registrado! Já visível na tela do Aluno.', 'success');
      }
    } else if (form.id === 'admin-correction-form' && modalState) {
      const inst = state.instructors.find((i) => i.id === modalState.instructorId);
      if (inst) {
        inst.status = 'correction_needed';
        inst.correctionReason = String(fd.get('reason') || '').trim();
        saveState();
        closeModal();
        render();
        showToast('Solicitação de correção enviada ao instrutor.', 'info');
      }
    }
  });

  render();
})();
