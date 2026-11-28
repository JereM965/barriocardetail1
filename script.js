const WHATSAPP_NUMBER = '5491138043042';
const GOOGLE_MAPS_URL =
  'https://www.google.com/maps/place/BarrioCar+Detail/@-34.5009487,-58.4859191,17z/data=!3m1!4b1!4m6!3m5!1s0x95bcb1fafc1e7539:0xdbc09337d23541ec!8m2!3d-34.5009531!4d-58.4833442!16s%2Fg%2F11zddy0r_8?entry=ttu';

const SERVICES_DATA = {
  esencial: {
    id: 'esencial',
    name: '01 · Lavado Esencial',
    duration: 'Mínimo 30 minutos',
    priceSmall: 25000,
    priceLarge: 30000,
  },
  premium: {
    id: 'premium',
    name: '02 · Lavado Premium + Ópticas',
    duration: 'Mínimo 2 horas',
    priceSmall: 55000,
    priceLarge: 70000,
  },
  interior: {
    id: 'interior',
    name: '03 · Detailing Interior + Ópticas',
    duration: 'Mínimo 4 horas',
    priceSmall: 120000,
    priceLarge: 160000,
  },
};

function formatARS(num) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(num);
}

document.addEventListener('DOMContentLoaded', () => {
  // 1. Menú móvil
  const toggleBtn = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // 2. Animaciones al hacer scroll (Reveal)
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
    { threshold: 0.12 }
  );
  reveals.forEach((el) => observer.observe(el));

  // 3. Selector de tamaño en Servicios (servicios.html)
  const sizeButtons = document.querySelectorAll('[data-size-btn]');
  if (sizeButtons.length > 0) {
    sizeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const size = btn.getAttribute('data-size-btn');
        sizeButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        document.querySelectorAll('[data-price-service]').forEach((priceEl) => {
          const srvKey = priceEl.getAttribute('data-price-service');
          const srv = SERVICES_DATA[srvKey];
          if (srv) {
            priceEl.textContent = formatARS(size === 'chico' ? srv.priceSmall : srv.priceLarge);
          }
        });

        document.querySelectorAll('[data-reserve-link]').forEach((linkEl) => {
          const srvKey = linkEl.getAttribute('data-reserve-link');
          linkEl.setAttribute('href', `reservar.html?service=${srvKey}&size=${size}`);
        });
      });
    });
  }

  // 4. Animación circular 100% Recomendado (testimonios.html)
  const percentText = document.getElementById('percentCounter');
  const ringCircle = document.getElementById('progressRing');
  if (percentText && ringCircle) {
    const circumference = 339.29;
    const duration = 1400;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.round(eased * 100);
      percentText.textContent = `${current}%`;
      ringCircle.style.strokeDashoffset = circumference - (current / 100) * circumference;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // 5. Turnero Online (reservar.html)
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    const params = new URLSearchParams(window.location.search);
    const serviceSelect = document.getElementById('serviceSelect');
    const sizeSelect = document.getElementById('sizeSelect');
    const modalitySelect = document.getElementById('modalitySelect');
    const addressGroup = document.getElementById('addressGroup');
    const dateInput = document.getElementById('dateInput');
    const summaryPrice = document.getElementById('summaryPrice');
    const slotButtons = document.querySelectorAll('.slot-btn');
    let selectedSlot = '';

    if (params.get('service') && SERVICES_DATA[params.get('service')]) {
      serviceSelect.value = params.get('service');
    }
    if (params.get('size')) {
      sizeSelect.value = params.get('size');
    }

    // Fecha mínima mañana
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.min = new Date().toISOString().split('T')[0];
    dateInput.value = tomorrow.toISOString().split('T')[0];

    function updatePrice() {
      const srv = SERVICES_DATA[serviceSelect.value];
      const price = sizeSelect.value === 'chico' ? srv.priceSmall : srv.priceLarge;
      summaryPrice.textContent = formatARS(price);
    }

    function refreshBookedSlots() {
      const booked = JSON.parse(localStorage.getItem('bcd_booked_slots') || '[]');
      selectedSlot = '';
      slotButtons.forEach((btn) => {
        const time = btn.getAttribute('data-slot');
        const key = `${dateInput.value}_${time}`;
        btn.classList.remove('selected');
        btn.disabled = booked.includes(key);
      });
    }

    modalitySelect.addEventListener('change', () => {
      addressGroup.style.display = modalitySelect.value === 'domicilio' ? 'block' : 'none';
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
        alert('Por favor seleccioná un horario disponible antes de confirmar.');
        return;
      }

      const srv = SERVICES_DATA[serviceSelect.value];
      const sizeLabel = sizeSelect.value === 'chico' ? 'Hatchback / Sedán' : 'SUV / Pickup / 4x4';
      const price = formatARS(sizeSelect.value === 'chico' ? srv.priceSmall : srv.priceLarge);
      const modalityLabel =
        modalitySelect.value === 'domicilio'
          ? `A Domicilio (${document.getElementById('addressInput').value})`
          : 'En Estudio (La Lucila)';
      const vehicle = document.getElementById('vehicleInput').value;
      const clientName = document.getElementById('nameInput').value;
      const clientPhone = document.getElementById('phoneInput').value;
      const notes = document.getElementById('notesInput').value;

      // Bloquear horario localmente para evitar doble reserva
      const booked = JSON.parse(localStorage.getItem('bcd_booked_slots') || '[]');
      booked.push(`${dateInput.value}_${selectedSlot}`);
      localStorage.setItem('bcd_booked_slots', JSON.stringify(booked));

      const msg =
        `Hola BarrioCar Detail! Quiero confirmar mi turno:\n` +
        `• *Servicio:* ${srv.name}\n` +
        `• *Modalidad:* ${modalityLabel}\n` +
        `• *Vehículo:* ${vehicle} (${sizeLabel})\n` +
        `• *Fecha y Hora:* ${dateInput.value} a las ${selectedSlot} hs\n` +
        `• *Nombre:* ${clientName} (${clientPhone})\n` +
        `• *Total Estimado:* ${price}` +
        (notes ? `\n• *Notas:* ${notes}` : '');

      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
      refreshBookedSlots();
      alert('¡Turno registrado! Te abrimos WhatsApp con el comprobante listo para enviar.');
    });
  }
});
// 7. Filtro de trabajos realizados (trabajos.html)
  const workFilters = document.querySelectorAll('[data-work-filter]');
  const workCards = document.querySelectorAll('[data-work-cat]');
  if (workFilters.length > 0 && workCards.length > 0) {
    workFilters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-work-filter');
        workFilters.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        workCards.forEach((card) => {
          const match = cat === 'todos' || card.getAttribute('data-work-cat') === cat;
          card.style.display = match ? 'flex' : 'none';
        });
      });
    });
  }