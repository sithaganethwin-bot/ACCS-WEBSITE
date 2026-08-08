/* ACCS - Main Engine with Complete QR Pass Feature Hide/Show ON/OFF Sync */
document.addEventListener('DOMContentLoaded', () => {
  try { initNavbar(); } catch (e) { console.warn("Navbar init notice:", e); }
  try { initActiveLinks(); } catch (e) { console.warn("Active links notice:", e); }
  try { initFeaturedCountdown(); } catch (e) { console.warn("Countdown notice:", e); }
  try { initDynamicStats(); } catch (e) { console.warn("Stats notice:", e); }
  try { initModals(); } catch (e) { console.warn("Modals notice:", e); }
  try { initAccordions(); } catch (e) { console.warn("Accordions notice:", e); }
  try { initFilters(); } catch (e) { console.warn("Filters notice:", e); }
  try { initSponsorshipCalculator(); } catch (e) { console.warn("Calculator notice:", e); }
  try { initForms(); } catch (e) { console.warn("Forms notice:", e); }
  try { initSecretAdminShortcut(); } catch (e) { console.warn("Admin shortcut notice:", e); }
  try { initQRPassLookup(); } catch (e) { console.warn("QR Pass Lookup notice:", e); }
  try { syncPublicQRPortalVisibility(); } catch (e) { console.warn("QR Portal visibility notice:", e); }
  try { renderDynamicEvents(); } catch (e) { console.warn("Events render notice:", e); }
  try { renderDynamicBoard(); } catch (e) { console.warn("Board render notice:", e); }
  try { renderDynamicAchievements(); } catch (e) { console.warn("Achievements render notice:", e); }
  try { populateRegistrationEventDropdowns(); } catch (e) { console.warn("Dropdown notice:", e); }
});

/* Helper Engine: Generate Pass Code Tallied with Event Name & School Initials */
function generateEventPassCode(eventTitle, schoolName) {
  let prefix = "COMMEX26";
  if (eventTitle) {
    const cleanTitle = eventTitle.toUpperCase();
    if (cleanTitle.includes("QUIZ")) {
      prefix = "QUIZ26";
    } else if (cleanTitle.includes("PITCH") || cleanTitle.includes("VENTURE") || cleanTitle.includes("ENTREPRENEUR")) {
      prefix = "PITCH26";
    } else if (cleanTitle.includes("WORKSHOP") || cleanTitle.includes("FINTECH")) {
      prefix = "WRK26";
    } else {
      const words = cleanTitle.replace(/[^A-Z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 0);
      if (words.length > 0) {
        prefix = words[0].substring(0, 6) + "26";
      }
    }
  }

  let schoolShort = "TEAM";
  if (schoolName) {
    const schoolWords = schoolName.toUpperCase().replace(/[^A-Z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 0);
    if (schoolWords.length >= 2) {
      schoolShort = (schoolWords[0][0] + schoolWords[1][0]).substring(0, 3);
    } else if (schoolWords.length === 1) {
      schoolShort = schoolWords[0].substring(0, 3);
    }
  }

  const randNum = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${schoolShort}-${randNum}`;
}

/* Sync Function: Hide/Show ALL QR Pass Buttons, Nav Links & Modals based on Admin Portal Toggle */
function syncPublicQRPortalVisibility() {
  const isPortalEnabled = localStorage.getItem('accs_qr_portal_enabled') !== 'false';
  const qrTriggers = document.querySelectorAll('[data-modal-target="get-qr-pass-modal"], .qr-portal-feature-element');

  qrTriggers.forEach(el => {
    if (!isPortalEnabled) {
      el.style.display = 'none';
      el.setAttribute('aria-hidden', 'true');
    } else {
      el.style.display = '';
      el.removeAttribute('aria-hidden');
    }
  });
}

/* Navbar scroll & Mobile Menu */
function initNavbar() {
  const nav = document.getElementById('main-nav');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (nav) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        nav.classList.add('glass-nav', 'py-3', 'shadow-md');
        nav.classList.remove('py-5');
      } else {
        nav.classList.remove('glass-nav', 'shadow-md');
        nav.classList.add('py-5');
      }
    });
  }

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      mobileMenu.classList.toggle('hidden');
      mobileMenu.classList.toggle('flex');
    });
  }
}

/* Highlight Active Menu Item */
function initActiveLinks() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('text-maroon-900', 'font-bold', 'border-b-2', 'border-maroon-900');
      link.classList.remove('text-gray-600');
    } else {
      link.classList.remove('text-maroon-900', 'font-bold', 'border-b-2', 'border-maroon-900');
      link.classList.add('text-gray-600');
    }
  });
}

/* 1. Dynamic Featured Live Countdown Banner Timer (CMS Synced) */
let countdownInterval = null;

function initFeaturedCountdown() {
  const daysEl = document.getElementById('count-days');
  const hoursEl = document.getElementById('count-hours');
  const minsEl = document.getElementById('count-mins');
  const secsEl = document.getElementById('count-secs');

  const defaultFeatured = {
    title: "COMMEX '26 National Commerce Day",
    badge: "Flagship Convention",
    subtitle: "October 15, 2026 • Nelum Pokuna Theatre, Colombo",
    targetDate: "2026-10-15T09:00",
    image: "images/commerce_day_banner.jpg",
    description: 'Theme: <strong class="text-maroon-900">"NextGen Economy: AI, ESG, and Youth Entrepreneurship"</strong>. Includes the Inter-School Commerce Quiz Championship, National Business Pitch Competition, and Industry Exhibition.',
    time: "08:30 AM - 04:30 PM",
    venue: "Main Auditorium, Nelum Pokuna Theatre, Colombo",
    prizes: "Rs. 500,000+ Total Cash Prizes & Trophies"
  };

  const featured = JSON.parse(localStorage.getItem('accs_featured_event')) || defaultFeatured;

  // Search matching event in accs_events to get full rich details if available
  const allEvents = JSON.parse(localStorage.getItem('accs_events')) || [];
  const matchedEvent = allEvents.find(e => (featured.title && e.title.toLowerCase().trim() === featured.title.toLowerCase().trim()));

  const finalTitle = featured.title || (matchedEvent ? matchedEvent.title : "COMMEX '26 National Commerce Day");
  const finalBadge = featured.badge || (matchedEvent ? matchedEvent.category : "Flagship Convention");
  const finalSub = featured.subtitle || (matchedEvent ? `${matchedEvent.date} • ${matchedEvent.venue}` : "October 15, 2026 • Nelum Pokuna");
  const finalImg = (featured.image && featured.image !== "images/commerce_day_banner.jpg") ? featured.image : (matchedEvent ? matchedEvent.image : (featured.image || "images/commerce_day_banner.jpg"));
  const finalDesc = (matchedEvent ? matchedEvent.description : featured.description) || "Theme: \"NextGen Economy: AI, ESG, and Youth Entrepreneurship\". Includes national competitions & exhibition.";
  const finalTime = (matchedEvent ? (matchedEvent.time || `${matchedEvent.date} (Full Day)`) : featured.time) || "08:30 AM - 04:30 PM";
  const finalVenue = (matchedEvent ? matchedEvent.venue : featured.venue) || "Main Auditorium, Nelum Pokuna Theatre, Colombo";
  const finalPrizes = (matchedEvent ? (matchedEvent.prizes || "Cash Prizes & Champions Trophies") : featured.prizes) || "Rs. 500,000+ Total Cash Prizes & Trophies";

  const badgeEl = document.getElementById('featured-banner-badge');
  const titleEl = document.getElementById('featured-banner-title');
  const subEl = document.getElementById('featured-banner-subtitle');
  const heroSpotlightTextEl = document.getElementById('hero-spotlight-btn-text');

  if (badgeEl) badgeEl.innerText = finalBadge;
  if (titleEl) titleEl.innerText = finalTitle;
  if (subEl) subEl.innerText = finalSub;
  if (heroSpotlightTextEl) {
    heroSpotlightTextEl.innerText = `${finalTitle} Spotlight`;
  }

  // Sync main showcase banner on events.html as well!
  const evBadgeEl = document.getElementById('events-hero-badge');
  const evTitleEl = document.getElementById('events-hero-title');
  const evSubEl = document.getElementById('events-hero-subtitle');
  const evImgEl = document.getElementById('events-hero-banner-img');
  const evTimeEl = document.getElementById('events-hero-time');
  const evVenueEl = document.getElementById('events-hero-venue');
  const evPrizesEl = document.getElementById('events-hero-prizes');
  const evRegBtn = document.getElementById('events-hero-reg-btn');

  if (evBadgeEl) evBadgeEl.innerText = `${finalBadge} • ${finalSub}`;
  if (evTitleEl) evTitleEl.innerText = finalTitle;
  if (evSubEl) evSubEl.innerHTML = finalDesc;
  if (evImgEl && finalImg) evImgEl.src = finalImg;
  if (evTimeEl) evTimeEl.innerText = finalTime;
  if (evVenueEl) evVenueEl.innerText = finalVenue;
  if (evPrizesEl) evPrizesEl.innerText = finalPrizes;
  if (evRegBtn) evRegBtn.setAttribute('data-target-event', finalTitle);

  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  const targetTime = new Date(featured.targetDate || '2026-10-15T09:00').getTime();

  function updateTimer() {
    const now = new Date().getTime();
    const distance = targetTime - now;

    if (isNaN(distance) || distance < 0) {
      daysEl.innerText = "00";
      hoursEl.innerText = "00";
      minsEl.innerText = "00";
      secsEl.innerText = "00";
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.innerText = days < 10 ? '0' + days : days;
    hoursEl.innerText = hours < 10 ? '0' + hours : hours;
    minsEl.innerText = minutes < 10 ? '0' + minutes : minutes;
    secsEl.innerText = seconds < 10 ? '0' + seconds : seconds;
  }

  updateTimer();
  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = setInterval(updateTimer, 1000);
}

/* 2. Retrieve QR Event Pass & Auto-Polling Status Sync Engine with Admin Portal Toggle Respect */
let publicPollingTimer = null;
let activePublicSchool = null;

function initQRPassLookup() {
  const btn = document.getElementById('lookup-qr-btn');
  const input = document.getElementById('user-passcode-input');
  const cardContainer = document.getElementById('retrieved-qr-pass-card');

  syncPublicQRPortalVisibility();

  if (!btn || !input || !cardContainer) return;

  btn.onclick = (e) => {
    if (e) e.preventDefault();

    const isPortalEnabled = localStorage.getItem('accs_qr_portal_enabled') !== 'false';
    if (!isPortalEnabled) {
      syncPublicQRPortalVisibility();
      return;
    }

    const q = input.value.trim().toLowerCase();
    if (!q) {
      alert("Please enter your Pass Code or Leader Email!");
      return;
    }

    const regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
    const target = regs.find(r => (r.passCode && r.passCode.toLowerCase() === q) || (r.email && r.email.toLowerCase() === q) || (r.school && r.school.toLowerCase().includes(q)));

    if (!target) {
      if (publicPollingTimer) clearInterval(publicPollingTimer);
      cardContainer.innerHTML = `<p class="text-xs text-red-600 text-center font-bold py-3">No registration entry found matching "${q}". Make sure your team has been approved by ACCS Secretariat.</p>`;
      cardContainer.classList.remove('hidden');
      return;
    }

    activePublicSchool = target;
    renderPublicSchoolPassAndPortal(target, cardContainer);

    if (publicPollingTimer) clearInterval(publicPollingTimer);

    publicPollingTimer = setInterval(() => {
      if (localStorage.getItem('accs_qr_portal_enabled') === 'false') {
        syncPublicQRPortalVisibility();
        return;
      }

      const latestRegs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
      const updatedTarget = latestRegs.find(r => r.id === target.id);

      if (updatedTarget) {
        if (!activePublicSchool.isArrived && updatedTarget.isArrived) {
          activePublicSchool = updatedTarget;
          showToast(`🎉 Arrival Verified by ACCS Admin! Participant Form Unlocked for ${updatedTarget.school}!`);
          renderPublicSchoolPassAndPortal(updatedTarget, cardContainer);
        } else if (activePublicSchool.isLocked !== updatedTarget.isLocked || JSON.stringify(activePublicSchool.delegates) !== JSON.stringify(updatedTarget.delegates)) {
          activePublicSchool = updatedTarget;
          renderPublicSchoolPassAndPortal(updatedTarget, cardContainer);
        }
      }
    }, 2500);
  };
}

function lockSchoolRosterSubmission(schoolId) {
  if (!confirm("Are you sure you want to finalize and lock your participant roster? Once locked, further edits require ACCS Secretariat approval.")) return;

  let regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
  regs = regs.map(r => {
    if (r.id === schoolId) {
      return { ...r, isLocked: true };
    }
    return r;
  });

  localStorage.setItem('accs_registrations', JSON.stringify(regs));

  const updatedTarget = regs.find(r => r.id === schoolId);
  activePublicSchool = updatedTarget;
  showToast("🔒 Roster Finalized & Submission Locked Successfully!");

  const cardContainer = document.getElementById('retrieved-qr-pass-card');
  if (cardContainer && updatedTarget) {
    renderPublicSchoolPassAndPortal(updatedTarget, cardContainer);
  }
}

function renderPublicSchoolPassAndPortal(target, cardContainer) {
  const pCode = target.passCode || generateEventPassCode(target.eventTitle, target.school);
  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(pCode)}`;
  const delegates = target.delegates || [];

  cardContainer.innerHTML = `
    <div class="space-y-6">
      <!-- 1. VIP QR Badge Ticket -->
      <div class="bg-gradient-to-b from-maroon-950 to-maroon-900 text-white p-6 rounded-3xl border-2 border-amber-400 text-center shadow-xl">
        <div class="flex items-center justify-center gap-2 mb-3">
          <img src="images/ananda_crest.png" alt="Ananda Crest" class="w-8 h-8 object-contain">
          <span class="font-cinzel text-xs font-bold text-amber-300">ANANDA COMMERCE SOCIETY</span>
        </div>

        <span class="bg-amber-400 text-maroon-950 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase inline-block mb-3">Official Entry Pass Badge</span>

        <img src="${qrApiUrl}" alt="QR Entry Badge" class="w-36 h-36 mx-auto rounded-xl border-2 border-white p-1 bg-white shadow-lg mb-3">

        <h4 class="font-cinzel text-xl font-bold text-white mb-1">${target.school}</h4>
        <p class="text-xs text-amber-200 mb-2">${target.eventTitle || 'COMMEX 2026'}</p>

        <div class="bg-white/10 p-2.5 rounded-xl border border-amber-400/40 text-xs font-mono font-bold text-amber-300 mb-3">
          Official Event Pass Code: ${pCode}
        </div>

        <p class="text-[10px] text-gray-300">Status: <strong class="text-emerald-400">${target.status || 'Approved'}</strong> • Team Leader: ${target.leader}</p>
      </div>

      <!-- 2. Participant Entry Form & Locking Logic -->
      <div class="bg-gray-50 p-6 rounded-3xl border ${target.isLocked ? 'border-amber-400 bg-amber-50/40' : (target.isArrived ? 'border-emerald-400' : 'border-amber-300')} shadow-sm">
        ${!target.isArrived ? `
          <!-- LOCKED WARNING STATE (BEFORE ADMIN SCAN) -->
          <div class="text-center py-4">
            <div class="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-2xl mx-auto mb-3 animate-pulse">
              <i class="ri-lock-2-line"></i>
            </div>
            <h4 class="font-cinzel text-base font-bold text-maroon-900 mb-1">School Participant Portal Locked</h4>
            <p class="text-xs text-gray-600 max-w-sm mx-auto leading-relaxed mb-3">
              Please present your QR Code at the registration desk upon venue arrival. <strong>Once the Secretariat scans your QR badge, this form will automatically unlock on your screen!</strong>
            </p>
            <div class="inline-flex items-center gap-2 text-[10px] text-amber-800 font-bold bg-amber-100 px-3 py-1 rounded-full">
              <i class="ri-loader-4-line animate-spin"></i> Live Waiting for Secretariat Scan...
            </div>
          </div>
        ` : (target.isLocked ? `
          <!-- FINALIZED & LOCKED BY SCHOOL OR ADMIN STATE -->
          <div class="text-center py-4">
            <div class="w-12 h-12 rounded-full bg-amber-500 text-white flex items-center justify-center text-2xl mx-auto mb-3 shadow-md">
              <i class="ri-shield-keyhole-line"></i>
            </div>
            <h4 class="font-cinzel text-lg font-bold text-maroon-900 mb-1">Roster Finalized & Locked</h4>
            <p class="text-xs text-gray-600 max-w-sm mx-auto leading-relaxed mb-4">
              Your participant submission for <strong>${target.school}</strong> has been finalized and locked. If you need to make corrections or add more delegates, please request the ACCS Secretariat Desk to unlock your roster.
            </p>
            <div class="bg-white p-3 rounded-2xl border border-amber-300 text-left">
              <h5 class="font-cinzel text-xs font-bold text-gray-800 mb-2">Final Submitted Delegates (${delegates.length}):</h5>
              <div class="space-y-1.5 max-h-40 overflow-y-auto">
                ${delegates.map((d, i) => `
                  <div class="p-2 rounded-xl bg-gray-50 border border-gray-200 text-xs flex justify-between">
                    <span class="font-bold text-gray-900">${i+1}. ${d.name}</span>
                    <span class="text-[10px] text-gray-500">${d.phone}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        ` : `
          <!-- UNLOCKED FORM STATE POST-ADMIN SCAN -->
          <div>
            <div class="mb-4 text-center sm:text-left">
              <span class="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-3 py-1 rounded-full uppercase inline-block mb-1">
                <i class="ri-checkbox-circle-fill"></i> Arrival Verified at Venue (${target.arrivedAt || 'Checked-in'})
              </span>
              <h4 class="font-cinzel text-lg font-bold text-gray-900">Add Student Participants / Delegates</h4>
              <p class="text-xs text-gray-500">Submit arriving students for <strong>${target.school}</strong> one by one.</p>
            </div>

            <form id="public-add-participant-form" class="space-y-3 mb-6">
              <div>
                <label class="block text-[11px] font-bold text-gray-700 uppercase mb-1">Participant Full Name</label>
                <input id="pub-del-name" type="text" required placeholder="e.g. Sahan Wickramasinghe" class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 text-xs text-gray-900 focus:outline-none focus:border-maroon-900">
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-gray-700 uppercase mb-1">Mobile Phone</label>
                  <input id="pub-del-phone" type="tel" required placeholder="+94 7X XXX XXXX" class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 text-xs text-gray-900 focus:outline-none focus:border-maroon-900">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-gray-700 uppercase mb-1">Email Address</label>
                  <input id="pub-del-email" type="email" required placeholder="participant@email.com" class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 text-xs text-gray-900 focus:outline-none focus:border-maroon-900">
                </div>
              </div>

              <button type="submit" class="gold-glow-btn w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider">
                <i class="ri-user-add-line"></i> Submit Student Participant
              </button>
            </form>

            <div class="mb-5">
              <h5 class="font-cinzel text-xs font-bold text-gray-800 mb-2">Submitted Delegates (${delegates.length})</h5>
              ${delegates.length === 0 ? `
                <p class="text-xs text-gray-500 italic">No participants submitted yet. Use the form above to add students.</p>
              ` : `
                <div class="space-y-2 max-h-48 overflow-y-auto">
                  ${delegates.map((d, i) => `
                    <div class="p-2.5 rounded-xl bg-white border border-gray-200 text-xs flex justify-between items-center">
                      <div>
                        <span class="font-bold text-gray-900 block">${i+1}. ${d.name}</span>
                        <span class="text-[10px] text-gray-500">${d.email} • ${d.phone}</span>
                      </div>
                      <span class="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">Checked-in</span>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>

            <!-- Lock Submission Button -->
            <button onclick="lockSchoolRosterSubmission(${target.id})" class="w-full py-3 rounded-xl bg-maroon-900 hover:bg-maroon-950 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md">
              <i class="ri-lock-2-line"></i> Complete & Finalize Roster (Lock Submission)
            </button>
          </div>
        `)}
      </div>
    </div>
  `;

  cardContainer.classList.remove('hidden');

  const pubForm = document.getElementById('public-add-participant-form');
  if (pubForm) {
    pubForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('pub-del-name').value;
      const phone = document.getElementById('pub-del-phone').value;
      const email = document.getElementById('pub-del-email').value;

      let regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
      regs = regs.map(r => {
        if (r.id === target.id) {
          const delegates = r.delegates || [];
          delegates.push({
            id: Date.now(),
            name,
            phone,
            email,
            checkedInAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          });
          return { ...r, delegates };
        }
        return r;
      });

      localStorage.setItem('accs_registrations', JSON.stringify(regs));

      showToast(`Participant "${name}" submitted successfully!`);
      pubForm.reset();

      const updatedRegs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
      const updatedTarget = updatedRegs.find(r => r.id === target.id);
      renderPublicSchoolPassAndPortal(updatedTarget, cardContainer);
    });
  }
}

/* 3. Populate Event Options into Registration Modal Dropdowns */
function populateRegistrationEventDropdowns() {
  const dropdowns = document.querySelectorAll('.reg-event-select');
  if (dropdowns.length === 0) return;

  const defaultEvents = [
    { id: 1, title: "COMMEX '26 National Commerce Day" },
    { id: 2, title: "All-Island Commerce Quiz Championship" },
    { id: 3, title: "Youth Entrepreneur Venture Pitch" }
  ];

  const events = JSON.parse(localStorage.getItem('accs_events')) || defaultEvents;

  dropdowns.forEach(select => {
    select.innerHTML = events.map(e => `
      <option value="${e.title}">${e.title} (${e.category || 'Event'})</option>
    `).join('');
  });
}

/* 4. 3-Core Home Page Stats Counter with CMS Sync */
function initDynamicStats() {
  const statsSection = document.querySelector('.stats-section');
  if (!statsSection) return;

  const stats = JSON.parse(localStorage.getItem('accs_stats')) || { years: "35", members: "1500", trophies: "28" };

  const yearsEl = document.getElementById('stat-val-years');
  const membersEl = document.getElementById('stat-val-members');
  const trophiesEl = document.getElementById('stat-val-trophies');

  if (yearsEl) yearsEl.setAttribute('data-target', stats.years);
  if (membersEl) membersEl.setAttribute('data-target', stats.members);
  if (trophiesEl) trophiesEl.setAttribute('data-target', stats.trophies);

  const counters = document.querySelectorAll('.counter-val');
  if (counters.length === 0) return;

  let animated = false;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        counters.forEach(counter => {
          const target = +counter.getAttribute('data-target');
          if (isNaN(target)) return;
          const duration = 2000;
          const increment = target / (duration / 16);
          let current = 0;

          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              counter.innerText = target;
              clearInterval(timer);
            } else {
              counter.innerText = Math.ceil(current);
            }
          }, 16);
        });
      }
    });
  }, { threshold: 0.4 });

  observer.observe(statsSection);
}

/* Dynamic Board Members Renderer on About Page */
function renderDynamicBoard() {
  const container = document.getElementById('dynamic-board-container');
  if (!container) return;

  const defaultBoard = [
    { id: 1, name: "Sethum Bandara", role: "President", initials: "SB", image: "images/ananda_crest.png", bio: "Overseeing general management, corporate partnerships, and COMMEX '26 execution." },
    { id: 2, name: "Kaveesha Perera", role: "Vice President", initials: "KP", image: "images/ananda_crest.png", bio: "Managing internal academic programs, inter-school quiz prep, and member relations." },
    { id: 3, name: "Dinuka Jayawardena", role: "Secretary", initials: "DJ", image: "images/ananda_crest.png", bio: "Handling official communications, school invitations, and event scheduling." },
    { id: 4, name: "Thisara De Silva", role: "Treasurer", initials: "TD", image: "images/ananda_crest.png", bio: "Managing society budgets, financial accounting, and sponsorship audits." },
    { id: 5, name: "Pamuka Wickramasinghe", role: "Chief Editor", initials: "PW", image: "images/ananda_crest.png", bio: "Directing the publication of 'COMMERCE' Annual Magazine." },
    { id: 6, name: "Ranidu Fernando", role: "Event Coordinator", initials: "RF", image: "images/ananda_crest.png", bio: "Orchestrating stage logistics, media production, and venue operations." }
  ];

  const board = JSON.parse(localStorage.getItem('accs_board')) || defaultBoard;

  container.innerHTML = board.map(m => `
    <div class="glass-card p-6 rounded-3xl text-center group bg-white">
      <div class="w-24 h-24 mx-auto rounded-full bg-maroon-900 border-2 border-amber-400 overflow-hidden mb-4 group-hover:scale-105 transition-transform shadow-md flex items-center justify-center">
        ${m.image ? `
          <img src="${m.image}" alt="${m.name}" class="w-full h-full object-cover" onerror="this.onerror=null; this.parentElement.innerHTML='<span class=\'font-cinzel font-bold text-2xl text-amber-300\'>${m.initials || 'MB'}</span>';">
        ` : `
          <span class="font-cinzel font-bold text-2xl text-amber-300">${m.initials || 'MB'}</span>
        `}
      </div>
      <h4 class="font-cinzel text-lg font-bold text-gray-900">${m.name}</h4>
      <span class="text-xs text-amber-800 font-bold block mb-3 uppercase tracking-wider">${m.role}</span>
      <p class="text-xs text-gray-600 leading-relaxed mb-4">${m.bio || 'Executive Committee Member'}</p>
    </div>
  `).join('');
}

/* Dynamic Achievements Renderer on Achievements Page */
function renderDynamicAchievements() {
  const container = document.getElementById('dynamic-achievements-container');
  if (!container) return;

  const defaultAchievements = [
    { id: 1, title: "CA Sri Lanka Inter-School Commerce Quiz Shield", badge: "🏆 2025 All-Island Winner", category: "quiz", image: "images/trophy_showcase.jpg", summary: "Secured 1st Place defeating 64 leading island schools in Colombo with maximum scores in financial accounting and macroeconomics.", team: "Team: Sethum B., Kaveesha P.", venue: "BMICH Colombo" },
    { id: 2, title: "Young Entrepreneur Business Plan Arena", badge: "🥇 2024 Champion", category: "pitch", image: "images/hero_bg.jpg", summary: "Awarded Best Sustainable Business Model for student startup 'EcoPack Sri Lanka' presented before top Sri Lankan CEO judges.", team: "Faculty of Management", venue: "Colombo" },
    { id: 3, title: "CIMA Commerce Challenge & Spellmaster", badge: "🏆 2024 All-Island Winner", category: "quiz", image: "images/sponsorship_hero.jpg", summary: "All-Island Overall Championship Shield for financial accounting accuracy & economic analysis hosted by CIMA Sri Lanka.", team: "CIMA Auditorium", venue: "Colombo" },
    { id: 4, title: "National Student Economics Olympiad", badge: "🏅 2023 Gold Medalist", category: "academic", image: "images/commerce_day_banner.jpg", summary: "Clinched Gold Medal in the National Student Economics Olympiad organized in partnership with Sri Lanka Economic Association.", team: "SLEA National Council", venue: "Colombo" },
    { id: 5, title: "National Commerce Exhibition Pavilion", badge: "🎖️ 2023 Grand Prize", category: "academic", image: "images/magazine_cover.jpg", summary: "Awarded Best Inter-School Exhibition Pavilion for interactive stock market & fintech simulation models built by students.", team: "Ministry of Education", venue: "Sri Lanka" },
    { id: 6, title: "Sri Lanka Inter-School Business Case Competition", badge: "🏆 2022 Champion", category: "pitch", image: "images/trophy_showcase.jpg", summary: "First place overall for strategic corporate restructuring proposal presented before senior CEO panellists.", team: "Corporate CEO Forum", venue: "Colombo" }
  ];

  const achs = JSON.parse(localStorage.getItem('accs_achievements')) || defaultAchievements;

  container.innerHTML = achs.map(a => `
    <div class="filter-item glass-card rounded-3xl overflow-hidden bg-white border border-amber-200/80 shadow-md group hover:border-amber-400 transition-all duration-300 flex flex-col" data-category="${a.category || 'quiz'}">
      <div class="relative h-56 overflow-hidden">
        <img src="${a.image || 'images/trophy_showcase.jpg'}" alt="${a.title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onerror="this.src='images/trophy_showcase.jpg'">
        <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
        <span class="absolute top-4 left-4 bg-maroon-900 text-amber-300 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-amber-400/40">
          ${a.badge || '🏆 Winner'}
        </span>
      </div>
      <div class="p-6 flex-1 flex flex-col justify-between">
        <div>
          <h4 class="font-cinzel text-lg font-bold text-gray-900 mb-2 leading-snug">${a.title}</h4>
          <p class="text-xs text-gray-600 leading-relaxed mb-4">
            ${a.summary}
          </p>
        </div>
        <div class="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-amber-800 font-bold">
          <span><i class="ri-user-star-line"></i> ${a.team || 'Ananda College Team'}</span>
          <span class="text-gray-400">${a.venue || 'Sri Lanka'}</span>
        </div>
      </div>
    </div>
  `).join('');

  if (typeof initFilters === 'function') {
    initFilters();
  }
}

/* Dynamic Event Renderer with Universal Registration Triggers */
function renderDynamicEvents() {
  const container = document.getElementById('dynamic-events-container');
  if (!container) return;

  const defaultEvents = [
    {
      id: 1,
      title: "COMMEX '26 National Commerce Day",
      date: "October 15, 2026",
      targetDate: "2026-10-15T09:00",
      venue: "Nelum Pokuna Theatre, Colombo",
      category: "Flagship Convention",
      description: "The grandest annual gathering of commerce students, featuring keynote addresses, national pitch competition, and exhibition.",
      image: "images/commerce_day_banner.jpg"
    },
    {
      id: 2,
      title: "All-Island Commerce Quiz Championship",
      date: "October 15, 2026",
      targetDate: "2026-10-15T09:30",
      venue: "Nelum Pokuna Quiz Arena",
      category: "Quiz Competition",
      description: "Inter-school battle of brains covering Accounting, Economics, Business Studies, and Current Macroeconomic trends.",
      image: "images/trophy_showcase.jpg"
    },
    {
      id: 3,
      title: "Youth Entrepreneur Venture Pitch",
      date: "September 05, 2026",
      targetDate: "2026-09-05T10:00",
      venue: "Ananda College Auditorium",
      category: "Workshop & Pitch",
      description: "Incubating student startup ideas with seed capital grants and mentorship from top Sri Lankan CEOs.",
      image: "images/hero_bg.jpg"
    }
  ];

  const events = JSON.parse(localStorage.getItem('accs_events')) || defaultEvents;

  container.innerHTML = events.map(evt => `
    <div class="glass-card p-6 rounded-3xl border border-amber-200/60 flex flex-col md:flex-row gap-6 items-center bg-white">
      <img src="${evt.image}" alt="${evt.title}" class="w-full md:w-48 h-40 object-cover rounded-2xl border border-amber-300 shadow-md">
      <div class="flex-1">
        <span class="bg-maroon-900 text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase mb-2 inline-block">${evt.category}</span>
        <h3 class="font-cinzel text-xl font-bold text-gray-900 mb-1">${evt.title}</h3>
        <p class="text-xs text-amber-800 font-semibold mb-2"><i class="ri-calendar-line"></i> ${evt.date} • <i class="ri-map-pin-line"></i> ${evt.venue}</p>
        <p class="text-xs text-gray-600 leading-relaxed mb-4">${evt.description}</p>
        <button data-modal-target="event-register-modal" data-target-event="${evt.title}" class="gold-glow-btn px-5 py-2.5 rounded-xl text-xs font-bold uppercase inline-flex items-center gap-2">
          <i class="ri-user-add-line"></i> Register Team for this Event
        </button>
      </div>
    </div>
  `).join('');

  initModals();
}

/* Modal Engine with Specific Event Auto-Selection */
function initModals() {
  const modalTriggers = document.querySelectorAll('[data-modal-target]');
  const closeBtns = document.querySelectorAll('[data-modal-close]');
  const overlays = document.querySelectorAll('.modal-overlay');

  modalTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = trigger.getAttribute('data-modal-target');
      
      // Block QR Pass Modal if Portal Disabled
      if (targetId === 'get-qr-pass-modal' && localStorage.getItem('accs_qr_portal_enabled') === 'false') {
        alert("⚠️ QR Pass Retrieval Portal is currently closed by the ACCS Secretariat.");
        return;
      }

      const modal = document.getElementById(targetId);

      const targetEvtTitle = trigger.getAttribute('data-target-event');
      if (targetEvtTitle) {
        const select = modal ? modal.querySelector('.reg-event-select') : null;
        if (select) {
          select.value = targetEvtTitle;
        }
      }

      if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      overlays.forEach(modal => modal.classList.remove('active'));
      document.body.style.overflow = 'auto';
    });
  });

  overlays.forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
      }
    });
  });
}

/* Accordion Toggle */
function initAccordions() {
  const accordionHeaders = document.querySelectorAll('.accordion-header');

  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const content = header.nextElementSibling;
      if (!content) return;

      const icon = header.querySelector('.accordion-icon');
      const isOpen = content.classList.contains('active');

      document.querySelectorAll('.accordion-content').forEach(c => c.classList.remove('active'));
      document.querySelectorAll('.accordion-icon').forEach(i => {
        if (i) i.style.transform = 'rotate(0deg)';
      });

      if (!isOpen) {
        content.classList.add('active');
        if (icon) icon.style.transform = 'rotate(180deg)';
      }
    });
  });
}

/* Filterable Cards */
function initFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.filter-item');

  if (filterBtns.length === 0) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('bg-maroon-900', 'text-white', 'font-bold');
        b.classList.add('bg-white', 'text-gray-700', 'border', 'border-gray-200');
      });

      btn.classList.add('bg-maroon-900', 'text-white', 'font-bold');
      btn.classList.remove('bg-white', 'text-gray-700', 'border', 'border-gray-200');

      const filter = btn.getAttribute('data-filter');

      items.forEach(item => {
        const cat = item.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          item.style.display = 'block';
          item.style.opacity = '1';
        } else {
          item.style.display = 'none';
          item.style.opacity = '0';
        }
      });
    });
  });
}

/* Sponsorship Calculator */
function initSponsorshipCalculator() {
  const slider = document.getElementById('sponsor-tier-slider');
  const tierName = document.getElementById('calc-tier-name');
  const tierPrice = document.getElementById('calc-tier-price');
  const tierPerks = document.getElementById('calc-tier-perks');

  if (!slider) return;

  const tiers = [
    {
      name: "Bronze Supporter",
      price: "LKR 50,000",
      perks: ["Logo on Event Backdrop", "Social Media Mention", "2 VIP Passes to COMMEX '26"]
    },
    {
      name: "Silver Sponsor",
      price: "LKR 150,000",
      perks: ["Prominent Logo Placement", "Exhibition Stall Space", "Full Page Ad in 'Commerce' Magazine", "4 VIP Passes"]
    },
    {
      name: "Gold Co-Sponsor",
      price: "LKR 350,000",
      perks: ["Co-Branding on All National Posters", "Keynote Pitch Slot (10 mins)", "Interactive Stall at Venue", "Double Page Magazine Spread", "10 VIP Passes"]
    },
    {
      name: "Title Sponsor (Platinum)",
      price: "LKR 750,000+",
      perks: ["Exclusive Title Rights 'ACCS Commerce Day presented by [Your Brand]'", "Prime Stage Branding & Opening Keynote", "Exclusive Media Coverage", "Permanent Backlink & Partner Badge", "Unlimited VIP Access"]
    }
  ];

  slider.addEventListener('input', (e) => {
    const idx = parseInt(e.target.value);
    const data = tiers[idx];
    if (!data) return;

    if (tierName) tierName.innerText = data.name;
    if (tierPrice) tierPrice.innerText = data.price;
    if (tierPerks) {
      tierPerks.innerHTML = data.perks.map(p => `
        <li class="flex items-center gap-2 text-sm text-gray-700 font-medium">
          <i class="ri-checkbox-circle-fill text-emerald-600"></i> ${p}
        </li>
      `).join('');
    }
  });
}

/* Form Handlers - Universal Event Team Registration with Event Pass Code Tallying */
function initForms() {
  const forms = document.querySelectorAll('form');

  forms.forEach(form => {
    if (form.id === 'add-event-form' || form.id === 'edit-stats-form' || form.id === 'add-board-form' || form.id === 'edit-featured-banner-form' || form.id === 'add-participant-delegate-form' || form.id === 'public-add-participant-form') return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : 'Submit';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<i class="ri-loader-4-line animate-spin"></i> Processing...`;
      }

      const schoolInput = form.querySelector('input[placeholder*="Royal"], input[placeholder*="School"]');
      const leaderInput = form.querySelector('input[placeholder*="Full Name"], input[placeholder*="Leader"]');
      const phoneInput = form.querySelector('input[type="tel"]');
      const emailInput = form.querySelector('input[type="email"]');
      const eventSelect = form.querySelector('.reg-event-select');

      if (schoolInput && leaderInput) {
        const regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
        const targetEvtTitle = eventSelect ? eventSelect.value : "COMMEX '26 National Commerce Day";
        
        // Generate Event & School Tallied Pass Code
        const generatedPassCode = generateEventPassCode(targetEvtTitle, schoolInput.value);

        regs.unshift({
          id: Date.now(),
          school: schoolInput.value,
          leader: leaderInput.value,
          phone: phoneInput ? phoneInput.value : "N/A",
          email: emailInput ? emailInput.value : "N/A",
          eventTitle: targetEvtTitle,
          category: "General",
          date: new Date().toISOString().split('T')[0],
          status: "Pending",
          passCode: generatedPassCode,
          isArrived: false,
          isLocked: false,
          arrivedAt: null,
          delegates: []
        });
        localStorage.setItem('accs_registrations', JSON.stringify(regs));
      }

      setTimeout(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }

        showToast("Success! Team registration submitted. ACCS Secretariat will contact you shortly.");
        form.reset();

        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
        document.body.style.overflow = 'auto';
      }, 800);
    });
  });
}

/* Private Secret Admin Shortcut: Ctrl + Shift + A */
function initSecretAdminShortcut() {
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
      e.preventDefault();
      window.location.href = 'admin.html';
    }
  });

  const footerCopy = document.querySelector('footer p');
  if (footerCopy) {
    let clickCount = 0;
    footerCopy.addEventListener('click', () => {
      clickCount++;
      if (clickCount >= 3) {
        window.location.href = 'admin.html';
      }
      setTimeout(() => clickCount = 0, 1000);
    });
  }
}

function showToast(message) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-3';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'bg-maroon-900 text-white px-5 py-4 rounded-xl shadow-2xl flex items-center gap-3 transition-all duration-300 transform translate-y-5 opacity-0';
  toast.innerHTML = `
    <i class="ri-checkbox-circle-fill text-amber-400 text-2xl"></i>
    <div>
      <h4 class="font-bold text-sm text-amber-300">Notification</h4>
      <p class="text-xs text-gray-200">${message}</p>
    </div>
  `;

  container.appendChild(toast);
  setTimeout(() => toast.classList.remove('translate-y-5', 'opacity-0'), 10);
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
