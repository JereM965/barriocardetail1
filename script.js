const WHATSAPP_NUMBER = '5491138043042';
const NOTIFICATION_EMAIL = '09095ad2e1e65c9c24e106a482ffc164';
const SUPABASE_URL = 'https://nmntrreegerfrayhpuln.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Y1hWo2RCu8MLdQHgl-cFTg_ZExCECP2'; // <-- Pegá tu Publishable key de Supabase acá

const SERVICES_DATA = {
  esencial: {
    name: '01 · Lavado Esencial',
    isFrom: false,
    sizeLabels: {
      cat1: 'Hatchback o sedán',
      cat2: 'SUV compacta o mediana',
      cat3: 'Pickup o SUV grande',
    },
    prices: { cat1: 30000, cat2: 38000, cat3: 45000 },
  },
  premium: {
    name: '02 · Lavado Premium',
    isFrom: false,
    sizeLabels: {
      cat1: 'Hatchback o sedán',
      cat2: 'SUV compacta o mediana',
      cat3: 'Pickup o SUV grande',
    },
    prices: { cat1: 55000, cat2: 68000, cat3: 78000 },
  },
  interior: {
    name: '03 · Detailing Interior',
    isFrom: true,
    sizeLabels: {
      cat1: 'Auto de dos filas',
      cat2: 'SUV o pickup de dos filas',
      cat3: 'Vehículo de tres filas',
    },
    prices: { cat1: 140000, cat2: 155000, cat3: 175000 },
  },
  opticas: {
    name: 'Pulido de Ópticas Delanteras',
    isFrom: true,
    sizeLabels: {
      cat1: 'Una óptica (desde $35.000)',
      cat2: 'El par de ópticas (desde $60.000)',
      cat3: 'Combo Auto: Premium + 2 ópticas (desde $110.000)',
    },
    prices: { cat1: 35000, cat2: 60000, cat3: 110000 },
  },
};

function formatARS(num, isFrom = false) {
  const formatted = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(num);
  return isFrom ? `Desde ${formatted}` : formatted;
}

function sendEmailNotification(payload) {
  if (!NOTIFICATION_EMAIL || NOTIFICATION_EMAIL.includes('TU_EMAIL_AQUI')) return;
  fetch(`https://formsubmit.co/ajax/${NOTIFICATION_EMAIL}`, {
    method: 'POST',
    keepalive: true,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      _subject: `Nuevo Turno BarrioCar Detail - ${payload.cliente}`,
      _template: 'table',
      _captcha: 'false',
      ...payload,
    }),
  }).catch((err) => console.error('Error enviando mail:', err));
}

document.addEventListener('DOMContentLoaded', () => {
  // 1. Pantalla de apertura cinematográfica (Intro)
  const introSplash = document.getElementById('introSplash');
  if (introSplash) {
    setTimeout(() => {
      introSplash.classList.add('hide');
    }, 1550);
  }

  // 2. Menú lateral izquierdo (☰) global en TODAS las páginas
  const topNavbar = document.querySelector('header.navbar .nav-inner');
  if (topNavbar && !document.getElementById('sideDrawer')) {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const menuItems = [
      { href: 'index.html', label: 'Inicio' },
      { href: 'servicios.html', label: 'Servicios y Tarifas' },
      { href: 'adicionales.html', label: 'Adicionales & Correcciones' },
      { href: 'trabajos.html', label: 'Trabajos Realizados' },
      { href: 'faq.html', label: 'Preguntas Frecuentes' },
      { href: 'testimonios.html', label: 'Opiniones de Clientes' },
      { href: 'nosotros.html', label: 'Nosotros · Estudio' },
      { href: 'reservar.html', label: 'Reservar Turno' },
    ];

    const linksHTML = menuItems
      .map(
        (item) =>
          `<a href="${item.href}" class="${currentPage === item.href ? 'active' : ''}"><span>${item.label}</span><span>→</span></a>`
      )
      .join('');

    const drawerHTML = `
      <div class="side-drawer-backdrop" id="drawerBackdrop"></div>
      <aside class="side-drawer" id="sideDrawer" aria-label="Menú principal">
        <div>
          <div class="side-drawer-header">
            <div class="logo-row">
              <svg viewBox="0 0 260 46" fill="none" style="width: 48px;">
                <path d="M14 35 C42 33, 66 24, 92 14 C118 4, 154 4, 184 14 C208 22, 228 28, 248 33 C224 31, 202 25, 178 17 C150 8, 120 8, 94 18 C68 28, 42 34, 14 35 Z" fill="#ffffff" />
              </svg>
              <div>
                <div class="logo-main" style="font-size: 16px !important;">BARRIOCAR</div>
                <div class="logo-sub" style="font-size: 9px !important;">Detail Studio</div>
              </div>
            </div>
            <button type="button" class="side-drawer-close" id="closeDrawerBtn" aria-label="Cerrar menú">✕</button>
          </div>
          <nav class="side-drawer-links">${linksHTML}</nav>
        </div>
        <div style="padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.1);">
          <a href="https://wa.me/5491138043042" target="_blank" class="btn-pill-blue" style="width: 100%; text-align: center; display: block;">
            WhatsApp · 11 3804-3042
          </a>
        </div>
      </aside>
    `;
    document.body.insertAdjacentHTML('afterbegin', drawerHTML);

    const brandLogo = topNavbar.querySelector('.brand-logo');
    if (brandLogo) {
      const leftGroup = document.createElement('div');
      leftGroup.className = 'nav-left-group';
      leftGroup.innerHTML = `<button type="button" class="menu-drawer-btn" id="openDrawerBtn" aria-label="Abrir menú">☰</button>`;
      brandLogo.parentNode.insertBefore(leftGroup, brandLogo);
      leftGroup.appendChild(brandLogo);
    }

    if (!topNavbar.querySelector('.btn-pill-blue')) {
      topNavbar.insertAdjacentHTML(
        'beforeend',
        `<a href="reservar.html" class="btn-pill-blue" style="padding: 10px 20px; font-size: 13px;">Reservar Turno</a>`
      );
    }
  }

  const sideDrawer = document.getElementById('sideDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const openDrawerBtn = document.getElementById('openDrawerBtn');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');

  function toggleDrawer(open) {
    if (!sideDrawer || !drawerBackdrop) return;
    sideDrawer.classList.toggle('open', open);
    drawerBackdrop.classList.toggle('open', open);
  }
  if (openDrawerBtn) openDrawerBtn.addEventListener('click', () => toggleDrawer(true));
  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', () => toggleDrawer(false));
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => toggleDrawer(false));

  // 3. Animaciones al hacer scroll
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  reveals.forEach((el) => observer.observe(el));

  // 4. Acordeón de Preguntas Frecuentes (faq.html)
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (item) item.classList.toggle('open');
    });
  });

  // 5. Selector de categoría en Servicios (3 categorías)
  const sizeButtons = document.querySelectorAll('[data-size-btn]');
  if (sizeButtons.length > 0) {
    sizeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const size = btn.getAttribute('data-size-btn');
        sizeButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        document.querySelectorAll('[data-price-service]').forEach((el) => {
          const key = el.getAttribute('data-price-service');
          const srv = SERVICES_DATA[key];
          if (srv && srv.prices[size]) {
            el.textContent = formatARS(srv.prices[size], srv.isFrom);
          }
        });

        document.querySelectorAll('[data-size-caption]').forEach((el) => {
          const key = el.getAttribute('data-size-caption');
          const srv = SERVICES_DATA[key];
          if (srv && srv.sizeLabels[size]) {
            el.textContent = srv.sizeLabels[size];
          }
        });

        document.querySelectorAll('[data-reserve-link]').forEach((el) => {
          const key = el.getAttribute('data-reserve-link');
          el.setAttribute('href', `reservar.html?service=${key}&size=${size}`);
        });
      });
    });
  }

  // 6. Anillo 100% Recomendado (Opiniones)
  const percentText = document.getElementById('percentCounter');
  const ringCircle = document.getElementById('progressRing');
  if (percentText && ringCircle) {
    const circumference = 339.29;
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / 1400, 1);
      const current = Math.round((1 - Math.pow(1 - progress, 3)) * 100);
      percentText.textContent = `${current}%`;
      ringCircle.style.strokeDashoffset = circumference - (current / 100) * circumference;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // 7. Formulario rápido de portada (index.html)
  const quickHeroForm = document.getElementById('quickHeroForm');
  const qDate = document.getElementById('qDate');
  if (qDate) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    qDate.min = new Date().toISOString().split('T')[0];
    qDate.value = tomorrow.toISOString().split('T')[0];
  }
  if (quickHeroForm) {
    quickHeroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('qName').value.trim();
      const service = document.getElementById('qService').value;
      const phone = document.getElementById('qPhone').value.trim();
      const date = document.getElementById('qDate').value;
      const modality = document.getElementById('qModality').value;

      sendEmailNotification({
        cliente: name,
        telefono: phone,
        servicio: service,
        modalidad: modality,
        fecha_hora: date,
        origen: 'Portada Web',
      });

      const msg =
        `Hola BarrioCar Detail! Quiero agendar un turno desde la web:\n` +
        `• *Nombre:* ${name}\n` +
        `• *Servicio:* ${service}\n` +
        `• *Modalidad:* ${modality}\n` +
        `• *Fecha:* ${date}\n` +
        `• *Teléfono:* ${phone}`;

      setTimeout(() => {
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
      }, 250);
    });
  }

  // 8. Turnero oficial completo (reservar.html) con Calendario Lunes a Domingo (08:00 - 21:00)
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    const params = new URLSearchParams(window.location.search);
    const serviceSelect = document.getElementById('serviceSelect');
    const addonSelect = document.getElementById('addonSelect');
    const sizeSelect = document.getElementById('sizeSelect');
    const modalitySelect = document.getElementById('modalitySelect');
    const addressGroup = document.getElementById('addressGroup');
    const dateInput = document.getElementById('dateInput');
    const selectedDateLabel = document.getElementById('selectedDateLabel');
    const summaryPrice = document.getElementById('summaryPrice');
    const slotButtons = document.querySelectorAll('.slot-btn');
    const totalSlotsPerDay = slotButtons.length;

    const calMonthTitle = document.getElementById('calMonthTitle');
    const calDaysGrid = document.getElementById('calDaysGrid');
    const prevMonthBtn = document.getElementById('prevMonthBtn');
    const nextMonthBtn = document.getElementById('nextMonthBtn');

    let selectedSlot = '';
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let viewYear = tomorrow.getFullYear();
    let viewMonth = tomorrow.getMonth();
    let selectedDateISO = tomorrow.toISOString().split('T')[0];
    dateInput.value = selectedDateISO;

    if (params.get('service') && SERVICES_DATA[params.get('service')]) {
      serviceSelect.value = params.get('service');
    }
    if (params.get('size') && ['cat1', 'cat2', 'cat3'].includes(params.get('size'))) {
      sizeSelect.value = params.get('size');
    }

    async function fetchAllBookedSlots() {
      const localBooked = JSON.parse(localStorage.getItem('bcd_booked_slots') || '[]');
      if (!SUPABASE_URL.startsWith('http') || SUPABASE_ANON_KEY.includes('PEGÁ_TU')) return localBooked;
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/turnos_ocupados?select=fecha,hora`, {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          },
        });
        const rows = await res.json();
        const cloudBooked = rows.map((r) => `${r.fecha}_${r.hora}`);
        return Array.from(new Set([...localBooked, ...cloudBooked]));
      } catch {
        return localBooked;
      }
    }

    async function saveBookedSlot(fecha, hora, cliente, servicio) {
      const local = JSON.parse(localStorage.getItem('bcd_booked_slots') || '[]');
      const key = `${fecha}_${hora}`;
      if (!local.includes(key)) {
        local.push(key);
        localStorage.setItem('bcd_booked_slots', JSON.stringify(local));
      }
      if (!SUPABASE_URL.startsWith('http') || SUPABASE_ANON_KEY.includes('PEGÁ_TU')) return;
      await fetch(`${SUPABASE_URL}/rest/v1/turnos_ocupados`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ fecha, hora, cliente, servicio }),
      }).catch(() => {});
    }

    function syncSizeOptions() {
      const srv = SERVICES_DATA[serviceSelect.value];
      if (!srv) return;
      Array.from(sizeSelect.options).forEach((opt) => {
        if (srv.sizeLabels[opt.value]) opt.textContent = srv.sizeLabels[opt.value];
      });
    }

    function updatePrice() {
      syncSizeOptions();
      const srv = SERVICES_DATA[serviceSelect.value];
      const base = srv.prices[sizeSelect.value] || srv.prices.cat1;
      const addonOpt = addonSelect.options[addonSelect.selectedIndex];
      const addonExtra = Number(addonOpt.getAttribute('data-extra') || 0);
      const total = base + addonExtra;
      const hasDesde = srv.isFrom || addonOpt.textContent.includes('desde') || addonOpt.textContent.includes('cotizar');
      summaryPrice.textContent = formatARS(total, hasDesde);
    }

    async function renderCalendarAndSlots() {
      const allBooked = await fetchAllBookedSlots();

      const countByDate = {};
      allBooked.forEach((item) => {
        const [d] = item.split('_');
        countByDate[d] = (countByDate[d] || 0) + 1;
      });

      const monthDate = new Date(viewYear, viewMonth, 1);
      calMonthTitle.textContent = monthDate.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });

      calDaysGrid.innerHTML = '';
      const firstWeekday = (monthDate.getDay() + 6) % 7;
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      for (let i = 0; i < firstWeekday; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'cal-day empty';
        calDaysGrid.appendChild(emptyCell);
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const cellDate = new Date(viewYear, viewMonth, day);
        const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isPast = cellDate < today;
        const bookedCount = countByDate[iso] || 0;
        const isDayFull = bookedCount >= totalSlotsPerDay;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cal-day' + (iso === selectedDateISO ? ' selected' : '');
        btn.disabled = isPast || isDayFull;

        let tag = '';
        if (isDayFull) tag = '<span class="cal-day-tag">Completo</span>';
        else if (!isPast && bookedCount > 0) tag = `<span class="cal-day-tag" style="color:#60a5fa;">${totalSlotsPerDay - bookedCount} lib.</span>`;

        btn.innerHTML = `<span>${day}</span>${tag}`;

        if (!btn.disabled) {
          btn.addEventListener('click', () => {
            selectedDateISO = iso;
            dateInput.value = iso;
            renderCalendarAndSlots();
          });
        }

        calDaysGrid.appendChild(btn);
      }

      const [y, m, d] = selectedDateISO.split('-');
      selectedDateLabel.textContent = `Fecha: ${d}/${m}/${y}`;
      selectedSlot = '';

      slotButtons.forEach((btn) => {
        const slotTime = btn.getAttribute('data-slot');
        const key = `${selectedDateISO}_${slotTime}`;
        const isTaken = allBooked.includes(key);
        btn.classList.remove('selected');
        btn.disabled = isTaken;
        btn.textContent = isTaken ? `${slotTime} · Ocupado` : `${slotTime} hs`;
      });
    }

    prevMonthBtn.addEventListener('click', () => {
      viewMonth--;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear--;
      }
      renderCalendarAndSlots();
    });

    nextMonthBtn.addEventListener('click', () => {
      viewMonth++;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear++;
      }
      renderCalendarAndSlots();
    });

    modalitySelect.addEventListener('change', () => {
      const isDom = modalitySelect.value === 'domicilio';
      addressGroup.style.display = isDom ? 'block' : 'none';
      document.getElementById('addressInput').required = isDom;
    });

    serviceSelect.addEventListener('change', updatePrice);
    sizeSelect.addEventListener('change', updatePrice);
    addonSelect.addEventListener('change', updatePrice);

    slotButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        slotButtons.forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedSlot = btn.getAttribute('data-slot');
      });
    });

    updatePrice();
    renderCalendarAndSlots();

    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!selectedSlot) {
        alert('Seleccioná un horario disponible antes de confirmar.');
        return;
      }

      const srv = SERVICES_DATA[serviceSelect.value];
      const addonText = addonSelect.options[addonSelect.selectedIndex].text;
      const sizeLabel = srv.sizeLabels[sizeSelect.value];
      const price = summaryPrice.textContent;
      const modalityLabel =
        modalitySelect.value === 'domicilio'
          ? `A Domicilio (${document.getElementById('addressInput').value})`
          : 'En Estudio (La Lucila)';
      const vehicle = document.getElementById('vehicleInput').value.trim();
      const clientName = document.getElementById('nameInput').value.trim();
      const clientPhone = document.getElementById('phoneInput').value.trim();
      const notes = document.getElementById('notesInput').value.trim();

      await saveBookedSlot(selectedDateISO, selectedSlot, clientName, srv.name);

      sendEmailNotification({
        cliente: clientName,
        telefono: clientPhone,
        servicio: srv.name,
        adicional: addonText,
        modalidad: modalityLabel,
        vehiculo: `${vehicle} (${sizeLabel})`,
        fecha_hora: `${selectedDateISO} a las ${selectedSlot} hs`,
        total_estimado: price,
        notas: notes || 'Sin notas',
      });

      const msg =
        `Hola BarrioCar Detail! Quiero confirmar mi turno:\n` +
        `• *Servicio:* ${srv.name}\n` +
        (addonSelect.value !== 'ninguno' ? `• *Adicional / Extra:* ${addonText}\n` : '') +
        `• *Modalidad:* ${modalityLabel}\n` +
        `• *Vehículo:* ${vehicle} (${sizeLabel})\n` +
        `• *Fecha y Hora:* ${selectedDateISO} a las ${selectedSlot} hs\n` +
        `• *Nombre:* ${clientName} (${clientPhone})\n` +
        `• *Total Estimado:* ${price}` +
        (notes ? `\n• *Notas:* ${notes}` : '');

      setTimeout(() => {
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
      }, 250);

      await renderCalendarAndSlots();
    });
  }

  // 9. Filtro de trabajos realizados
  const workFilters = document.querySelectorAll('[data-work-filter]');
  const workCards = document.querySelectorAll('[data-work-cat]');
  if (workFilters.length > 0 && workCards.length > 0) {
    workFilters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-work-filter');
        workFilters.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        workCards.forEach((card) => {
          card.style.display = cat === 'todos' || card.getAttribute('data-work-cat') === cat ? 'flex' : 'none';
        });
      });
    });
  }
  // Contador independiente de 10 minutos para reservar turno
document.addEventListener('DOMContentLoaded', () => {
  const banner = document.getElementById('holdTimerBanner');
  const slotText = document.getElementById('holdSlotText');
  const clock = document.getElementById('holdTimerClock');
  const fill = document.getElementById('holdTimerFill');
  const form = document.getElementById('bookingForm');
  const dateField = document.getElementById('dateInput');

  if (!banner || !clock || !fill) return;

  const TOTAL_SECONDS = 600; // 10 minutos exactos
  let timerId = null;
  let remaining = TOTAL_SECONDS;

  function resetTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    banner.style.display = 'none';
    banner.classList.remove('urgent');
  }

  function startTenMinuteHold(slotLabel) {
    resetTimer();
    const rawDate = dateField && dateField.value ? dateField.value.split('-').reverse().join('/') : '';
    if (slotText) slotText.textContent = rawDate ? `${rawDate} · ${slotLabel}` : slotLabel;

    remaining = TOTAL_SECONDS;
    clock.textContent = '10:00';
    fill.style.width = '100%';
    banner.style.display = 'block';

    timerId = setInterval(() => {
      remaining--;
      const m = String(Math.floor(remaining / 60)).padStart(2, '0');
      const s = String(remaining % 60).padStart(2, '0');
      clock.textContent = `${m}:${s}`;
      fill.style.width = `${(remaining / TOTAL_SECONDS) * 100}%`;

      if (remaining <= 60) banner.classList.add('urgent');

      if (remaining <= 0) {
        resetTimer();
        alert('Se cumplieron los 10 minutos para confirmar tu turno. Volvé a elegir un horario disponible.');
        window.location.href = 'reservar.html';
      }
    }, 1000);
  }

  document.querySelectorAll('.slot-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!btn.disabled) startTenMinuteHold(btn.textContent.trim());
    });
  });

  if (form) {
    form.addEventListener('submit', () => resetTimer());
  }
});
});