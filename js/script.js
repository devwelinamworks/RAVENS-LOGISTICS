/* =========================================================
   TrotroLink — script.js
   All interactive logic for the site lives here. Each block
   guards on the presence of its elements, so this single file
   can be safely included on every page.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------------------
     1. Mobile navigation toggle
  ----------------------------------------------------- */
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close the menu whenever a link is chosen (mobile UX nicety)
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* -----------------------------------------------------
     2. Sticky header shrink-on-scroll
  ----------------------------------------------------- */
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    });
  }

  /* -----------------------------------------------------
     3. Theme toggle (light / dark) — persisted per visitor
  ----------------------------------------------------- */
  const themeToggle = document.querySelector('.theme-toggle');
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('trotrolink-theme');
  if (savedTheme === 'dark') {
    root.setAttribute('data-theme', 'dark');
    if (themeToggle) themeToggle.textContent = '☀';
  }
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = root.getAttribute('data-theme') === 'dark';
      if (isDark) {
        root.removeAttribute('data-theme');
        localStorage.setItem('trotrolink-theme', 'light');
        themeToggle.textContent = '☾';
      } else {
        root.setAttribute('data-theme', 'dark');
        localStorage.setItem('trotrolink-theme', 'dark');
        themeToggle.textContent = '☀';
      }
    });
  }

  /* -----------------------------------------------------
     4. Home page — animated route line + moving vehicle
  ----------------------------------------------------- */
  const routeSvg = document.querySelector('.route-map');
  if (routeSvg) {
    const progressPath = routeSvg.querySelector('.route-progress-path');
    const vehicle = routeSvg.querySelector('#route-vehicle');
    const replayBtn = document.querySelector('#route-replay');

    const runJourney = () => {
      if (progressPath) {
        progressPath.classList.remove('animate');
        void progressPath.getBoundingClientRect(); // force reflow to restart animation
        progressPath.classList.add('animate');
      }
      if (vehicle) {
        vehicle.style.animation = 'none';
        void vehicle.getBoundingClientRect();
        vehicle.style.animation = 'travel 3.6s ease-in-out forwards';
      }
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runJourney();
          observer.disconnect();
        }
      });
    }, { threshold: 0.4 });
    observer.observe(routeSvg);

    if (replayBtn) {
      replayBtn.addEventListener('click', runJourney);
    }
  }

  /* -----------------------------------------------------
     5. Home page — animated stat counters
  ----------------------------------------------------- */
  const statNums = document.querySelectorAll('.stat-num[data-target]');
  if (statNums.length) {
    const countUp = (el) => {
      const target = parseInt(el.dataset.target, 10);
      const duration = 1400;
      const start = performance.now();
      const suffix = el.dataset.suffix || '';

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target).toLocaleString() + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          countUp(entry.target);
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    statNums.forEach(el => statsObserver.observe(el));
  }

  /* -----------------------------------------------------
     6. Home page — testimonial carousel
  ----------------------------------------------------- */
  const carousel = document.querySelector('.testimonial-carousel');
  if (carousel) {
    const slides = Array.from(carousel.querySelectorAll('.testimonial-slide'));
    const dots = Array.from(carousel.querySelectorAll('.carousel-dot'));
    let current = 0;
    let timer;

    const showSlide = (index) => {
      slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === index));
      current = index;
    };

    const nextSlide = () => showSlide((current + 1) % slides.length);

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        showSlide(i);
        resetTimer();
      });
    });

    const prevBtn = carousel.querySelector('.carousel-prev');
    const nextBtn = carousel.querySelector('.carousel-next');
    if (prevBtn) prevBtn.addEventListener('click', () => { showSlide((current - 1 + slides.length) % slides.length); resetTimer(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); resetTimer(); });

    function resetTimer() {
      clearInterval(timer);
      timer = setInterval(nextSlide, 6000);
    }
    resetTimer();
  }

  /* -----------------------------------------------------
     7. Boarding chime — play the station announcement audio
  ----------------------------------------------------- */
  const chimeBtn = document.querySelector('#chime-play');
  const chimeAudio = document.querySelector('#boarding-chime');
  if (chimeBtn && chimeAudio) {
    chimeBtn.addEventListener('click', () => {
      chimeAudio.currentTime = 0;
      chimeAudio.play();
    });
  }

  /* -----------------------------------------------------
     8. FAQ accordion (About / Contact pages)
  ----------------------------------------------------- */
  document.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';

      // Close any sibling panels in the same accordion group for a clean, single-open UX
      const group = trigger.closest('.accordion');
      if (group) {
        group.querySelectorAll('.accordion-trigger').forEach(t => {
          if (t !== trigger) {
            t.setAttribute('aria-expanded', 'false');
            const p = document.getElementById(t.getAttribute('aria-controls'));
            if (p) p.style.maxHeight = null;
          }
        });
      }

      trigger.setAttribute('aria-expanded', String(!isOpen));
      panel.style.maxHeight = isOpen ? null : panel.scrollHeight + 'px';
    });
  });

  /* -----------------------------------------------------
     9. Shared helper — inline field validation feedback
  ----------------------------------------------------- */
  function attachLiveValidation(form) {
    form.querySelectorAll('input, select, textarea').forEach(field => {
      field.addEventListener('blur', () => {
        field.dataset.touched = 'true';
        showFieldError(field);
      });
      field.addEventListener('input', () => {
        if (field.dataset.touched === 'true') showFieldError(field);
      });
    });
  }

  function showFieldError(field) {
    const errorEl = field.closest('.form-field')?.querySelector('.field-error');
    if (!errorEl) return;
    if (!field.checkValidity()) {
      errorEl.textContent = field.validationMessage;
    } else {
      errorEl.textContent = '';
    }
  }

  function validateForm(form) {
    let valid = true;
    form.querySelectorAll('input, select, textarea').forEach(field => {
      field.dataset.touched = 'true';
      showFieldError(field);
      if (!field.checkValidity()) valid = false;
    });
    return valid;
  }

  function generateCode(prefix) {
    const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    const stamp = Date.now().toString().slice(-4);
    return `${prefix}-${rand}${stamp}`;
  }

  /* -----------------------------------------------------
     10. Booking page — fare calculator + dynamic passengers
  ----------------------------------------------------- */
  const bookingForm = document.querySelector('#booking-form');
  if (bookingForm) {
    attachLiveValidation(bookingForm);

    // Distance in km between hub cities — used to derive base fare
    const routeDistances = {
      'accra-kumasi': 250,
      'accra-tamale': 630,
      'accra-cape-coast': 145,
      'accra-takoradi': 230,
      'kumasi-tamale': 390,
      'kumasi-cape-coast': 320,
      'accra-ho': 165,
      'accra-sunyani': 380
    };

    const originSelect = document.querySelector('#origin');
    const destSelect = document.querySelector('#destination');
    const tripTypeRadios = document.querySelectorAll('input[name="trip-type"]');
    const seatClassRadios = document.querySelectorAll('input[name="seat-class"]');
    const passengerCountInput = document.querySelector('#passenger-count');
    const passengerList = document.querySelector('#passenger-list');
    const addPassengerBtn = document.querySelector('#add-passenger');
    const fareAmountEl = document.querySelector('#fare-amount');
    const fareBreakdownEl = document.querySelector('#fare-breakdown');

    const seatMultiplier = { economy: 1, business: 1.6, vip: 2.2 };
    const ratePerKm = 0.85; // GHS per km, base economy rate

    function routeKey() {
      const o = originSelect.value, d = destSelect.value;
      if (!o || !d || o === d) return null;
      return [o, d].sort().join('-');
    }

    function getSeatClass() {
      const checked = Array.from(seatClassRadios).find(r => r.checked);
      return checked ? checked.value : 'economy';
    }

    function calculateFare() {
      const key = routeKey();
      const distance = key ? (routeDistances[key] || 200) : 0;
      const seatClass = getSeatClass();
      const isRoundTrip = Array.from(tripTypeRadios).find(r => r.checked)?.value === 'round-trip';
      const passengers = Math.max(1, parseInt(passengerCountInput.value, 10) || 1);

      let base = distance * ratePerKm * seatMultiplier[seatClass];
      if (isRoundTrip) base *= 1.9; // round trip discount vs 2x
      const total = base * passengers;

      if (fareAmountEl) {
        fareAmountEl.textContent = distance ? `GHS ${total.toFixed(2)}` : 'Select a route';
      }
      if (fareBreakdownEl) {
        fareBreakdownEl.textContent = distance
          ? `${distance} km · ${seatClass} class · ${passengers} passenger${passengers > 1 ? 's' : ''} · ${isRoundTrip ? 'round trip' : 'one way'}`
          : 'Choose departure and destination to see your fare';
      }
      return total;
    }

    [originSelect, destSelect, passengerCountInput].forEach(el => {
      if (el) el.addEventListener('change', calculateFare);
      if (el) el.addEventListener('input', calculateFare);
    });
    tripTypeRadios.forEach(r => r.addEventListener('change', calculateFare));
    seatClassRadios.forEach(r => r.addEventListener('change', calculateFare));

    // Dynamically add / remove passenger detail rows
    let passengerIndex = 1;
    function addPassengerRow() {
      passengerIndex += 1;
      const row = document.createElement('div');
      row.className = 'passenger-row';
      row.innerHTML = `
        <div class="form-field">
          <label for="pax-name-${passengerIndex}">Passenger ${passengerIndex} full name</label>
          <input type="text" id="pax-name-${passengerIndex}" name="pax-name-${passengerIndex}" required minlength="2" placeholder="e.g. Ama Owusu">
        </div>
        <div class="form-field">
          <label for="pax-age-${passengerIndex}">Age</label>
          <input type="number" id="pax-age-${passengerIndex}" name="pax-age-${passengerIndex}" min="1" max="120" required>
        </div>
        <button type="button" class="remove-passenger">Remove</button>
      `;
      passengerList.appendChild(row);
      row.querySelector('.remove-passenger').addEventListener('click', () => {
        row.remove();
        syncPassengerCount();
      });
      syncPassengerCount();
    }

    function syncPassengerCount() {
      const total = passengerList.querySelectorAll('.passenger-row').length + 1; // +1 for the primary booker
      passengerCountInput.value = total;
      calculateFare();
    }

    if (addPassengerBtn) {
      addPassengerBtn.addEventListener('click', addPassengerRow);
    }

    calculateFare();

    // Submission — build a confirmation without leaving the page
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm(bookingForm)) return;
      if (!routeKey()) {
        alert('Please choose a departure city and a different destination city.');
        return;
      }

      const total = calculateFare();
      const code = generateCode('TRL');
      const box = document.querySelector('#booking-confirmation');
      const nameField = document.querySelector('#full-name');

      box.innerHTML = `
        <p><strong>Booking confirmed for ${nameField.value}.</strong></p>
        <p>Ticket reference: <span class="confirmation-code">${code}</span></p>
        <p>Total fare: <strong>GHS ${total.toFixed(2)}</strong> — a copy has been sent to ${document.querySelector('#email').value}.</p>
      `;
      box.classList.add('is-visible');
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  /* -----------------------------------------------------
     11. Delivery page — cost calculator + tracking log
  ----------------------------------------------------- */
  const deliveryForm = document.querySelector('#delivery-form');
  if (deliveryForm) {
    attachLiveValidation(deliveryForm);

    const distanceSelect = document.querySelector('#delivery-distance');
    const weightRange = document.querySelector('#package-weight');
    const weightValueEl = document.querySelector('#weight-value');
    const packageTypeRadios = document.querySelectorAll('input[name="package-type"]');
    const speedRadios = document.querySelectorAll('input[name="delivery-speed"]');
    const costAmountEl = document.querySelector('#cost-amount');
    const costBreakdownEl = document.querySelector('#cost-breakdown');
    const trackingList = document.querySelector('#tracking-list');

    const typeMultiplier = { document: 0.8, parcel: 1, fragile: 1.4 };
    const speedMultiplier = { standard: 1, express: 1.7 };
    const baseRate = 3.2; // GHS per km

    function updateWeightDisplay() {
      if (weightValueEl) weightValueEl.textContent = `${weightRange.value} kg`;
    }

    function getChecked(radios) {
      return Array.from(radios).find(r => r.checked)?.value;
    }

    function calculateCost() {
      const distance = parseFloat(distanceSelect.value) || 0;
      const weight = parseFloat(weightRange.value) || 1;
      const type = getChecked(packageTypeRadios) || 'parcel';
      const speed = getChecked(speedRadios) || 'standard';

      const cost = (distance * baseRate + weight * 4) * typeMultiplier[type] * speedMultiplier[speed];

      if (costAmountEl) {
        costAmountEl.textContent = distance ? `GHS ${cost.toFixed(2)}` : 'Select a distance band';
      }
      if (costBreakdownEl) {
        costBreakdownEl.textContent = distance
          ? `${distance} km · ${weight} kg · ${type} · ${speed} delivery`
          : 'Choose a distance band to estimate your delivery cost';
      }
      return cost;
    }

    if (weightRange) {
      weightRange.addEventListener('input', () => { updateWeightDisplay(); calculateCost(); });
      updateWeightDisplay();
    }
    if (distanceSelect) distanceSelect.addEventListener('change', calculateCost);
    packageTypeRadios.forEach(r => r.addEventListener('change', calculateCost));
    speedRadios.forEach(r => r.addEventListener('change', calculateCost));

    calculateCost();

    deliveryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm(deliveryForm)) return;
      if (!distanceSelect.value) {
        alert('Please select a distance band for the delivery.');
        return;
      }

      const cost = calculateCost();
      const code = generateCode('SHP');
      const receiver = document.querySelector('#receiver-name').value;

      const item = document.createElement('li');
      item.innerHTML = `<span>${code} &rarr; ${receiver}</span><span class="mono">GHS ${cost.toFixed(2)}</span>`;
      trackingList.prepend(item);

      const box = document.querySelector('#delivery-confirmation');
      box.innerHTML = `
        <p><strong>Shipment booked.</strong> Tracking code: <span class="confirmation-code">${code}</span></p>
        <p>Estimated cost: <strong>GHS ${cost.toFixed(2)}</strong>. Our nearest agent will contact you to arrange pickup.</p>
      `;
      box.classList.add('is-visible');
      deliveryForm.reset();
      updateWeightDisplay();
      calculateCost();
    });
  }

  /* -----------------------------------------------------
     12. Contact page — form validation, char counter, FAQ
  ----------------------------------------------------- */
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    attachLiveValidation(contactForm);

    const messageField = document.querySelector('#message');
    const charCount = document.querySelector('#char-count');
    const maxChars = 400;

    if (messageField && charCount) {
      messageField.addEventListener('input', () => {
        const used = messageField.value.length;
        charCount.textContent = `${used} / ${maxChars}`;
        charCount.style.color = used > maxChars ? 'var(--clay)' : '';
      });
    }

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm(contactForm)) return;

      const box = document.querySelector('#contact-confirmation');
      const name = document.querySelector('#contact-name').value;
      box.innerHTML = `<p><strong>Thanks, ${name}.</strong> Your message has reached our support desk — expect a reply within one business day.</p>`;
      box.classList.add('is-visible');
      contactForm.reset();
      if (charCount) charCount.textContent = `0 / ${maxChars}`;
    });
  }

  /* -----------------------------------------------------
     13. City guide data — shared between the Explore page
         and the booking-page "discover your destination" teaser
  ----------------------------------------------------- */
  const cityGuide = {
    accra: {
      name: 'Accra', region: 'Greater Accra Region',
      tagline: 'The coastal capital — beach clubs, colonial forts and the country\u2019s busiest craft markets.',
      hotels: [
        { title: 'Labadi Shore Hotel', text: 'Beachfront rooms a short walk from Labadi Beach\u2019s Sunday drumming circles.' },
        { title: 'Osu Palm Suites', text: 'Boutique stay in Osu, footsteps from Oxford Street\u2019s restaurants and nightlife.' },
        { title: 'Ridge Garden Lodge', text: 'Quiet, leafy option near the embassies, popular with business travellers.' }
      ],
      nature: [
        { title: 'Labadi Beach', text: 'The city\u2019s liveliest shoreline, especially at sunset.' },
        { title: 'Aburi Botanical Gardens', text: 'A cool hillside escape 40 minutes north, ideal for a half-day trip.' },
        { title: 'Sakumono Lagoon', text: 'A quiet wetland popular with local birdwatchers.' }
      ],
      food: [
        { title: 'Kelewele stalls, Osu', text: 'Spiced fried plantain, best bought hot off the pan in the evening.' },
        { title: 'Chop bar jollof', text: 'Smoky party-style jollof rice, a Accra institution around Makola.' },
        { title: 'Chorkor grilled tilapia', text: 'Fresh tilapia grilled over coals, served with a pepper sauce.' }
      ],
      culture: { title: 'Kente & Adinkra at the Arts Centre', text: 'Oxford Street and the Arts Centre market are the place to find woven kente stoles, indigo adinkra-stamped scarves, and Ga drumming performances on weekend evenings.' }
    },
    kumasi: {
      name: 'Kumasi', region: 'Ashanti Region',
      tagline: 'The Ashanti heartland — royal history, working kente looms and a crater lake nearby.',
      hotels: [
        { title: 'Golden Stool Inn', text: 'Central Adum location, walking distance from Kejetia Market.' },
        { title: 'Adum Heritage Hotel', text: 'Mid-range comfort near the cultural centre and Manhyia Palace.' },
        { title: 'Lake Bosomtwe Retreat', text: 'Lakeside cabins about an hour outside the city.' }
      ],
      nature: [
        { title: 'Lake Bosomtwe', text: 'Ghana\u2019s only natural lake, formed in a meteorite crater.' },
        { title: 'Kumasi Zoo & Botanical Gardens', text: 'A green pocket in the city centre, good for a family morning.' },
        { title: 'Bobiri Forest Reserve', text: 'A butterfly sanctuary and guided forest trail near Kubease.' }
      ],
      food: [
        { title: 'Fufu with light soup', text: 'The Ashanti staple, best found in the stalls around Kejetia.' },
        { title: 'Kumasi-style waakye', text: 'Rice and beans with all the trimmings, a breakfast-to-lunch favourite.' },
        { title: 'Roasted plantain & groundnut', text: 'A classic roadside snack pairing.' }
      ],
      culture: { title: 'Kente weaving at Bonwire', text: 'Watch kente cloth woven on wooden looms in Bonwire village, see royal regalia at Manhyia Palace, and pick up hand-stamped adinkra cloth at Ntonso.' }
    },
    tamale: {
      name: 'Tamale', region: 'Northern Region',
      tagline: 'The northern gateway — savannah, safari drives and smock-weaving workshops.',
      hotels: [
        { title: 'Savanna Gate Inn', text: 'Comfortable central base for exploring the northern region.' },
        { title: 'Dagbon Courtyard Hotel', text: 'Traditional courtyard architecture, close to the central market.' },
        { title: 'Mole Trailhead Lodge', text: 'The best jumping-off point for early safari drives at Mole.' }
      ],
      nature: [
        { title: 'Mole National Park', text: 'Ghana\u2019s largest wildlife park — elephants, antelope and walking safaris.' },
        { title: 'Tamale Zoo', text: 'A smaller, easy-access wildlife stop within the city.' },
        { title: 'Shea butter cooperative farms', text: 'Visit a women-run cooperative and see shea butter made by hand.' }
      ],
      food: [
        { title: 'Tuo Zaafi with ayoyo soup', text: 'A northern staple of soft dumpling and leafy green soup.' },
        { title: 'Guinea fowl light soup', text: 'A regional specialty, often served at family gatherings.' },
        { title: 'Koose', text: 'Fried bean cakes, a popular street breakfast.' }
      ],
      culture: { title: 'Smock (Fugu) weaving', text: 'Watch northern smocks woven on narrow-strip looms, and look for hand-loomed cotton at the central market — the ceremonial batakari is worn at durbar festivals.' }
    },
    'cape-coast': {
      name: 'Cape Coast', region: 'Central Region',
      tagline: 'Coastal heritage — a canopy walkway inland, castles and beaches along the shore.',
      hotels: [
        { title: 'Fort View Hotel', text: 'Sea-facing rooms overlooking the historic coastline.' },
        { title: 'Cape Breeze Guesthouse', text: 'A relaxed, family-run guesthouse near the town centre.' },
        { title: 'Elmina Bay Lodge', text: 'Quiet fishing-harbour views a short drive west.' }
      ],
      nature: [
        { title: 'Kakum National Park', text: 'A rainforest canopy walkway suspended high above the forest floor.' },
        { title: 'Cape Coast Castle coastline', text: 'Dramatic Atlantic views along the old fort walls.' },
        { title: 'Brenu Beach', text: 'A quieter stretch of sand outside the town centre.' }
      ],
      food: [
        { title: 'Fante kenkey & fried fish', text: 'Fermented corn dough served with fish and fiery shito.' },
        { title: 'Crab light soup', text: 'A coastal specialty using the day\u2019s catch.' },
        { title: 'Coconut bread', text: 'A soft, lightly sweet loaf sold at roadside bakeries.' }
      ],
      culture: { title: 'Fante weave & Asafo flags', text: 'Fante kente patterns differ from the Ashanti weave; look for beadwork stalls near the castle and colourful Asafo flags that narrate local history.' }
    },
    takoradi: {
      name: 'Takoradi', region: 'Western Region',
      tagline: 'The twin port city — surf beaches, river estuaries and coastal artisan crafts.',
      hotels: [
        { title: 'Harbourfront Hotel', text: 'Views over the working port, close to Market Circle.' },
        { title: 'Sekondi Palm Suites', text: 'A calmer base in neighbouring Sekondi.' },
        { title: 'Butre Coastline Cabins', text: 'Simple beachfront cabins near the surf at Busua.' }
      ],
      nature: [
        { title: 'Busua Beach', text: 'The region\u2019s best-known surf spot, with lessons available locally.' },
        { title: 'Fort Metal Cross area', text: 'A scenic coastal walk past a 17th-century fort.' },
        { title: 'Ankobra River estuary', text: 'Boat rides through mangroves toward the river mouth.' }
      ],
      food: [
        { title: 'Banku with grilled tilapia', text: 'A Market Circle favourite, best eaten fresh off the grill.' },
        { title: 'Shito paste stalls', text: 'Smoky, spicy pepper sauce sold by the jar.' },
        { title: 'Palm wine tasting, Butre', text: 'Freshly tapped palm wine straight from local farms.' }
      ],
      culture: { title: 'Nzema beadwork & raffia weaving', text: 'Coastal artisans sell handmade Nzema beadwork, woven raffia hats, and indigo tie-dye cloth along the harbour markets.' }
    },
    ho: {
      name: 'Ho', region: 'Volta Region',
      tagline: 'The Volta hills — waterfalls, a monkey sanctuary and Ewe weaving traditions.',
      hotels: [
        { title: 'Hillside Volta Lodge', text: 'Cool hillside rooms with views toward Mount Gemi.' },
        { title: 'Ho Garden Hotel', text: 'A central, garden-set option for exploring the town.' },
        { title: 'Tafi Atome Eco-Cabins', text: 'Rustic cabins beside the monkey sanctuary forest.' }
      ],
      nature: [
        { title: 'Wli Waterfalls', text: 'West Africa\u2019s tallest waterfall, reached by a forest trail.' },
        { title: 'Tafi Atome Monkey Sanctuary', text: 'A community-run reserve protecting mona monkeys.' },
        { title: 'Mount Gemi', text: 'A steep but rewarding hike with sweeping valley views.' }
      ],
      food: [
        { title: 'Akple with okro soup', text: 'A classic Ewe pairing of corn dumpling and okro stew.' },
        { title: 'Abolo', text: 'A soft, slightly sweet fermented corn bread.' },
        { title: 'Palm nut soup with smoked fish', text: 'Rich and smoky, a Volta region favourite.' }
      ],
      culture: { title: 'Kete cloth & Agbadza dance', text: 'Ewe weavers produce Kete cloth in patterns distinct from Ashanti kente; look out for Agbamevor woven strips and evening Agbadza drumming and dance performances.' }
    },
    sunyani: {
      name: 'Sunyani', region: 'Bono Region',
      tagline: 'Cashew country — river viewpoints, pottery villages and a quieter pace of travel.',
      hotels: [
        { title: 'Bono Highlands Hotel', text: 'A comfortable base in the regional capital.' },
        { title: 'Sunyani Garden Inn', text: 'Simple, central rooms close to the market.' },
        { title: 'Techiman Market Stopover Lodge', text: 'Handy for travellers passing through on market day.' }
      ],
      nature: [
        { title: 'Bui National Park', text: 'A remote park along the Black Volta, home to hippos and antelope.' },
        { title: 'Black Volta river viewpoints', text: 'Scenic stops along the river on the drive north.' },
        { title: 'Fiema Monkey Sanctuary', text: 'A community-protected forest near Techiman.' }
      ],
      food: [
        { title: 'Ampesi with garden egg stew', text: 'Boiled plantain or yam served with a rich stew.' },
        { title: 'Tuo Zaafi (Bono style)', text: 'A regional variation on the northern staple.' },
        { title: 'Fresh cashew snacks', text: 'The Bono region is Ghana\u2019s major cashew-growing area.' }
      ],
      culture: { title: 'Pottery villages & handwoven smocks', text: 'Visit pottery-making villages near Sunyani and pick up handwoven cotton smocks — the region sits near the historic roots of adinkra cloth-making.' }
    }
  };

  const categoryMeta = {
    hotels: { label: 'Hotels', icon: '🏨', badgeClass: '' },
    nature: { label: 'Nature', icon: '🌿', badgeClass: 'green' },
    food: { label: 'Food', icon: '🍲', badgeClass: 'clay' }
  };

  /* -----------------------------------------------------
     14. Explore page — render the city guide, remember the
         visitor's last-viewed city for this browsing session
  ----------------------------------------------------- */
  const guideRoot = document.querySelector('#city-guide');
  if (guideRoot) {
    const chips = document.querySelectorAll('.city-chip');
    const heroNameEl = document.querySelector('#guide-city-name');
    const heroRegionEl = document.querySelector('#guide-region');
    const heroTaglineEl = document.querySelector('#guide-tagline');
    const hotelsGrid = document.querySelector('#guide-hotels');
    const natureGrid = document.querySelector('#guide-nature');
    const foodGrid = document.querySelector('#guide-food');
    const cultureBlock = document.querySelector('#guide-culture');

    function buildPostcards(items) {
      return items.map(item => `
        <div class="postcard">
          <h4>${item.title}</h4>
          <p>${item.text}</p>
        </div>
      `).join('');
    }

    function renderCity(slug) {
      const city = cityGuide[slug];
      if (!city) return;

      heroNameEl.textContent = city.name;
      heroRegionEl.textContent = city.region;
      heroTaglineEl.textContent = city.tagline;
      hotelsGrid.innerHTML = buildPostcards(city.hotels);
      natureGrid.innerHTML = buildPostcards(city.nature);
      foodGrid.innerHTML = buildPostcards(city.food);
      cultureBlock.innerHTML = `
        <div class="postcard">
          <h4>${city.culture.title}</h4>
          <p>${city.culture.text}</p>
        </div>
      `;

      chips.forEach(chip => chip.classList.toggle('is-active', chip.dataset.city === slug));

      // Remember the choice for the rest of this browsing session only —
      // it resets once the tab or browser is closed.
      sessionStorage.setItem('trotrolink-last-city', slug);
    }

    chips.forEach(chip => {
      chip.addEventListener('click', () => renderCity(chip.dataset.city));
    });

    // Resolve the starting city: URL hash (deep link from booking page) >
    // last city viewed this session > default to Accra.
    const hashCity = window.location.hash.replace('#', '');
    const sessionCity = sessionStorage.getItem('trotrolink-last-city');
    const startCity = cityGuide[hashCity] ? hashCity : (cityGuide[sessionCity] ? sessionCity : 'accra');
    renderCity(startCity);
  }

  /* -----------------------------------------------------
     15. Booking page — "discover your destination" teaser,
         pulled from the same city guide data above
  ----------------------------------------------------- */
  const destinationTeaser = document.querySelector('#destination-teaser');
  if (destinationTeaser) {
    const destSelectForTeaser = document.querySelector('#destination');
    destSelectForTeaser.addEventListener('change', () => {
      const slug = destSelectForTeaser.value;
      const city = cityGuide[slug];
      if (city) {
        destinationTeaser.innerHTML = `✨ Heading to ${city.name}? <a href="discover.html#${slug}">See hotels, nature spots, food and culture there →</a>`;
        destinationTeaser.classList.add('is-visible');
      } else {
        destinationTeaser.classList.remove('is-visible');
      }
    });
  }

  // Newsletter — quick inline email validation as the visitor types
  const newsletterForm = document.querySelector('#newsletter-form');
  if (newsletterForm) {
    const emailInput = newsletterForm.querySelector('input[type="email"]');
    const feedback = newsletterForm.querySelector('.field-error');

    emailInput.addEventListener('keyup', () => {
      if (emailInput.value.length === 0) {
        feedback.textContent = '';
      } else if (!emailInput.checkValidity()) {
        feedback.textContent = 'That doesn\u2019t look like a valid email yet.';
      } else {
        feedback.textContent = '';
      }
    });

    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!emailInput.checkValidity()) {
        feedback.textContent = 'Please enter a valid email address.';
        return;
      }
      const btn = newsletterForm.querySelector('button');
      btn.textContent = 'Subscribed ✓';
      btn.disabled = true;
      emailInput.disabled = true;
    });
  }

});
