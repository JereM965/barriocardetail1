const WHATSAPP_NUMBER = '5491138043042';
const NOTIFICATION_EMAIL = 'TU_EMAIL_AQUI@gmail.com'; // <-- Poné tu Gmail real acá

const SERVICES_DATA = {
  esencial: { name: '01 · Lavado Esencial', priceSmall: 25000, priceLarge: 30000 },
  premium: { name: '02 · Lavado Premium', priceSmall: 55000, priceLarge: 70000 },
  interior: { name: '03 · Detailing Interior', priceSmall: 120000, priceLarge: 160000 },
};

function formatARS(num) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(num);
}

function sendEmailNotification(payload) {
  if (!NOTIFICATION_EMAIL || NOTIFICATION_EMAIL.includes('TU_EMAIL_AQUI')) return;
  fetch(`https://formsubmit.co/ajax/${NOTIFICATION_EMAIL}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: `Nuevo Turno BarrioCar Detail - ${payload.cliente}`,
      _template: 'table',
      ...payload,
    }),
  }).catch(() => {});
}

document.addEventListener('DOMContentLoaded', () => {
  // 1. Menú móvil
  const toggleBtn = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  // 2. Animaciones al hacer scroll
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

  // 3. Selector de tamaño en Servicios
  const sizeButtons = document.querySelectorAll('[data-size-btn]');
  if (sizeButtons.length > 0) {
    sizeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const size = btn.getAttribute('data-size-btn');
        sizeButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        document.querySelectorAll('[data-price-service]').forEach((el) => {
          const srv = SERVICES_DATA[el.getAttribute('data-price-service')];
          if (srv) el.textContent = formatARS(size === 'chico' ? srv.priceSmall : srv.priceLarge);
        });

        document.querySelectorAll('[data-reserve-link]').forEach((el) => {
          const key = el.getAttribute('data-reserve-link');
          el.setAttribute('href', `reservar.html?service=${key}&size=${size}`);
        });
      });
    });
  }

  // 4. Anillo 100% Recomendado (Opiniones)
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

  // 5. Formulario rápido de portada (index.html)
  const quickHeroForm = document.getElementById('quickHeroForm');
  const qDate = document.getElementById('qDate');
  if (qDate) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const iso = tomorrow.toISOString().split('T')[0];
    qDate.min = new Date().toISOString().split('T')[0];
    qDate.value = iso;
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

      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
    });
  }

  // 6. Turnero completo (reservar.html)
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    const params = new URLSearchParams(window.location.search);
    const serviceSelect = document.getElementById('serviceSelect');
    const addonSelect = document.getElementById('addonSelect');
    const sizeSelect = document.getElementById('sizeSelect');
    const modalitySelect = document.getElementById('modalitySelect');
    const addressGroup = document.getElementById('addressGroup');
    const dateInput = document.getElementById('dateInput');
    const summaryPrice = document.getElementById('summaryPrice');
    const slotButtons = document.querySelectorAll('.slot-btn');
    let selectedSlot = '';

    if (params.get('service') && SERVICES_DATA[params.get('service')]) serviceSelect.value = params.get('service');
    if (params.get('size')) sizeSelect.value = params.get('size');

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.min = new Date().toISOString().split('T')[0];
    dateInput.value = tomorrow.toISOString().split('T')[0];

    function updatePrice() {
      const srv = SERVICES_DATA[serviceSelect.value];
      summaryPrice.textContent = formatARS(sizeSelect.value === 'chico' ? srv.priceSmall : srv.priceLarge);
    }

    function refreshBookedSlots() {
      const booked = JSON.parse(localStorage.getItem('bcd_booked_slots') || '[]');
      selectedSlot = '';
      slotButtons.forEach((btn) => {
        const key = `${dateInput.value}_${btn.getAttribute('data-slot')}`;
        btn.classList.remove('selected');
        btn.disabled = booked.includes(key);
      });
    }

    modalitySelect.addEventListener('change', () => {
      const isDom = modalitySelect.value === 'domicilio';
      addressGroup.style.display = isDom ? 'block' : 'none';
      document.getElementById('addressInput').required = isDom;
    });

    serviceSelect.addEventListener('change', updatePrice);
    sizeSelect.addEventListener('change', updatePrice);
    dateInput.addEventListener('change', refreshBookedSlots);

    slotButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        slotButtons.forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedSlot = btn.getAttribute('data-slot');
      });
    });

    updatePrice();
    refreshBookedSlots();

    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!selectedSlot) {
        alert('Seleccioná un horario disponible antes de confirmar.');
        return;
      }

      const srv = SERVICES_DATA[serviceSelect.value];
      const addon = addonSelect.value;
      const sizeLabel = sizeSelect.value === 'chico' ? 'Hatchback / Sedán' : 'SUV / Pickup / 4x4';
      const price = formatARS(sizeSelect.value === 'chico' ? srv.priceSmall : srv.priceLarge);
      const modalityLabel =
        modalitySelect.value === 'domicilio'
          ? `A Domicilio (${document.getElementById('addressInput').value})`
          : 'En Estudio (La Lucila)';
      const vehicle = document.getElementById('vehicleInput').value.trim();
      const clientName = document.getElementById('nameInput').value.trim();
      const clientPhone = document.getElementById('phoneInput').value.trim();
      const notes = document.getElementById('notesInput').value.trim();

      const booked = JSON.parse(localStorage.getItem('bcd_booked_slots') || '[]');
      booked.push(`${dateInput.value}_${selectedSlot}`);
      localStorage.setItem('bcd_booked_slots', JSON.stringify(booked));

      sendEmailNotification({
        cliente: clientName,
        telefono: clientPhone,
        servicio: srv.name,
        adicional: addon,
        modalidad: modalityLabel,
        vehiculo: `${vehicle} (${sizeLabel})`,
        fecha_hora: `${dateInput.value} a las ${selectedSlot} hs`,
        total_estimado: price,
        notas: notes || 'Sin notas',
      });

      const msg =
        `Hola BarrioCar Detail! Quiero confirmar mi turno:\n` +
        `• *Servicio:* ${srv.name}\n` +
        (addon !== 'Ninguno' ? `• *Adicional:* ${addon}\n` : '') +
        `• *Modalidad:* ${modalityLabel}\n` +
        `• *Vehículo:* ${vehicle} (${sizeLabel})\n` +
        `• *Fecha y Hora:* ${dateInput.value} a las ${selectedSlot} hs\n` +
        `• *Nombre:* ${clientName} (${clientPhone})\n` +
        `• *Total Estimado:* ${price}` +
        (notes ? `\n• *Notas:* ${notes}` : '');

      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
      refreshBookedSlots();
    });
  }

  // 7. Filtro de trabajos realizados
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
});