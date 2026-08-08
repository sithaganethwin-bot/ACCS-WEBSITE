/* ACCS - Secretariat Admin CMS Portal Engine with QR Portal ON/OFF Toggle & Direct Roster Lock/Unlock */
document.addEventListener('DOMContentLoaded', () => {
  try { initAdminTabs(); } catch(e) { console.warn("Admin tabs notice:", e); }
  try { renderAdminEvents(); } catch(e) { console.warn("Admin events notice:", e); }
  try { renderAdminRegistrations(); } catch(e) { console.warn("Admin regs notice:", e); }
  try { renderAdminStatsForm(); } catch(e) { console.warn("Admin stats notice:", e); }
  try { renderAdminBoardMembers(); } catch(e) { console.warn("Admin board notice:", e); }
  try { renderAdminAchievements(); } catch(e) { console.warn("Admin achievements notice:", e); }
  try { initFeaturedBannerCMS(); } catch(e) { console.warn("Banner CMS notice:", e); }
  try { initEventFormHandler(); } catch(e) { console.warn("Event form notice:", e); }
  try { initBoardFormHandler(); } catch(e) { console.warn("Board form notice:", e); }
  try { initAchievementFormHandler(); } catch(e) { console.warn("Achievement form notice:", e); }
  try { initQRScannerPortal(); } catch(e) { console.warn("QR scanner notice:", e); }
  try { initPublicQRPortalControl(); } catch(e) { console.warn("QR Portal Control notice:", e); }
  try { initMasterSoundCMSControl(); } catch(e) { console.warn("Master Sound Control notice:", e); }
  try { initFileUploadHandlers(); } catch(e) { console.warn("File upload notice:", e); }
});

/* Direct File Upload & Base64 Converter Engine */
function initFileUploadHandlers() {
  bindSingleFileUpload('board-file-input', 'board-image', 'board-image-preview');
  bindSingleFileUpload('ach-file-input', 'ach-image', 'ach-image-preview');
  bindSingleFileUpload('evt-file-input', 'evt-image', 'evt-image-preview');
  bindSingleFileUpload('fb-file-input', 'fb-input-image', 'fb-image-preview');
}

function bindSingleFileUpload(fileInputId, hiddenInputId, previewBoxId) {
  const fileInput = document.getElementById(fileInputId);
  const hiddenInput = document.getElementById(hiddenInputId);
  const previewBox = document.getElementById(previewBoxId);

  if (!fileInput || !hiddenInput) return;

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target.result;
      hiddenInput.value = base64Url;

      if (previewBox) {
        const img = previewBox.querySelector('img');
        if (img) img.src = base64Url;
        previewBox.classList.remove('hidden');
      }
      showAdminToast("📷 Image File Uploaded & Converted Successfully!");
    };
    reader.readAsDataURL(file);
  });
}

/* Global Master Sound FX CMS Engine */
function initMasterSoundCMSControl() {
  const btn = document.getElementById('toggle-master-sound-cms-btn');
  if (!btn) return;

  function renderBtnState() {
    const isMasterOn = localStorage.getItem('accs_master_sound_enabled') !== 'false';
    if (isMasterOn) {
      btn.className = "px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase flex items-center gap-2 whitespace-nowrap shadow-sm transition-all";
      btn.innerHTML = `<i class="ri-volume-up-fill text-base"></i> Global Site Sound FX: ON (Active)`;
    } else {
      btn.className = "px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase flex items-center gap-2 whitespace-nowrap shadow-sm transition-all";
      btn.innerHTML = `<i class="ri-volume-off-vibrate-fill text-base"></i> Global Site Sound FX: OFF (Muted for All Users)`;
    }
  }

  renderBtnState();

  btn.onclick = () => {
    const currentState = localStorage.getItem('accs_master_sound_enabled') !== 'false';
    const newState = !currentState;
    localStorage.setItem('accs_master_sound_enabled', newState.toString());

    renderBtnState();
    if (typeof renderUserSoundBtnState === 'function') {
      document.querySelectorAll('.user-sound-toggle-btn').forEach(b => renderUserSoundBtnState(b));
    }

    if (newState) {
      showAdminToast("🔊 Global Master Sound FX ENABLED for all site visitors!");
    } else {
      showAdminToast("🔇 Global Master Sound FX DISABLED site-wide! All interaction audio is now MUTED for all users.");
    }
  };
}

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

/* 0. Public QR Pass Portal ON / OFF Control Engine */
function initPublicQRPortalControl() {
  const btn = document.getElementById('toggle-public-qr-portal-btn');
  if (!btn) return;

  function renderBtnState() {
    const isEnabled = localStorage.getItem('accs_qr_portal_enabled') !== 'false'; // default true
    if (isEnabled) {
      btn.className = "px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase flex items-center gap-2 whitespace-nowrap shadow-sm transition-all";
      btn.innerHTML = `<i class="ri-checkbox-circle-fill text-base"></i> Public QR Pass Portal: ON (Enabled)`;
    } else {
      btn.className = "px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase flex items-center gap-2 whitespace-nowrap shadow-sm transition-all";
      btn.innerHTML = `<i class="ri-close-circle-fill text-base"></i> Public QR Pass Portal: OFF (Disabled)`;
    }
  }

  renderBtnState();

  btn.onclick = () => {
    const currentState = localStorage.getItem('accs_qr_portal_enabled') !== 'false';
    const newState = !currentState;
    localStorage.setItem('accs_qr_portal_enabled', newState.toString());

    renderBtnState();
    if (newState) {
      showAdminToast("🟢 Public QR Pass Retrieval Portal on events.html is now ENABLED!");
    } else {
      showAdminToast("🔴 Public QR Pass Retrieval Portal on events.html is now DISABLED!");
    }
  };
}

/* 1. Admin Portal Navigation Tabs */
function initAdminTabs() {
  const tabs = document.querySelectorAll('[data-admin-tab]');
  const contents = document.querySelectorAll('.admin-tab-content');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => {
        t.classList.remove('bg-maroon-900', 'text-white');
        t.classList.add('bg-white', 'text-gray-600', 'hover:bg-gray-100');
      });

      tab.classList.add('bg-maroon-900', 'text-white');
      tab.classList.remove('bg-white', 'text-gray-600', 'hover:bg-gray-100');

      const targetId = tab.getAttribute('data-admin-tab');

      contents.forEach(c => {
        if (c.id === targetId) {
          c.classList.remove('hidden');
        } else {
          c.classList.add('hidden');
        }
      });
    });
  });
}

/* 2. Featured Live Countdown Banner CMS Logic */
function initFeaturedBannerCMS() {
  const form = document.getElementById('edit-featured-banner-form');
  if (!form) return;

  const defaultFeatured = {
    title: "COMMEX 2026 - National Commerce Day",
    badge: "Flagship Event",
    subtitle: "October 15, 2026 • Nelum Pokuna Theatre, Colombo",
    targetDate: "2026-10-15T09:00"
  };

  const featured = JSON.parse(localStorage.getItem('accs_featured_event')) || defaultFeatured;

  const titleInput = document.getElementById('fb-input-title');
  const badgeInput = document.getElementById('fb-input-badge');
  const dateInput = document.getElementById('fb-input-targetdate');
  const subInput = document.getElementById('fb-input-subtitle');
  const imageInput = document.getElementById('fb-input-image');
  const presetSelect = document.getElementById('fb-preset-select');

  if (titleInput) titleInput.value = featured.title || "";
  if (badgeInput) badgeInput.value = featured.badge || "Flagship Event";
  if (dateInput) dateInput.value = featured.targetDate || "2026-10-15T09:00";
  if (subInput) subInput.value = featured.subtitle || "";
  if (imageInput) imageInput.value = featured.image || "images/commerce_day_banner.jpg";

  if (presetSelect) {
    const defaultEvents = [
      { id: 1, title: "COMMEX '26 National Commerce Day", category: "Flagship Convention", targetDate: "2026-10-15T09:00", date: "October 15, 2026", venue: "Main Auditorium, Nelum Pokuna Theatre, Colombo", time: "08:30 AM - 04:30 PM", prizes: "Rs. 500,000+ Total Cash Prizes & Trophies", description: "Theme: \"NextGen Economy: AI, ESG, and Youth Entrepreneurship\". Includes the Inter-School Commerce Quiz Championship, National Business Pitch Competition, and Industry Exhibition.", image: "images/commerce_day_banner.jpg" },
      { id: 2, title: "All-Island Commerce Quiz Championship", category: "Quiz Competition", targetDate: "2026-10-15T09:30", date: "October 15, 2026", venue: "Nelum Pokuna Quiz Arena, Colombo", time: "09:30 AM - 01:00 PM", prizes: "Rs. 250,000+ Cash & Champions Trophy", description: "Inter-school battle of brains covering Accounting, Economics, Business Studies, and Current Macroeconomic trends.", image: "images/trophy_showcase.jpg" },
      { id: 3, title: "Youth Entrepreneur Venture Pitch", category: "Workshop & Pitch", targetDate: "2026-09-05T10:00", date: "September 05, 2026", venue: "Ananda College Auditorium, Colombo", time: "10:00 AM - 03:00 PM", prizes: "Rs. 150,000 Seed Capital & Mentorship", description: "Pitching innovative startup ideas live before Sri Lanka's leading CEOs and venture capitalists.", image: "images/hero_bg.jpg" }
    ];

    const events = JSON.parse(localStorage.getItem('accs_events')) || defaultEvents;

    presetSelect.innerHTML = `<option value="">-- Choose from Published Events --</option>` +
      events.map((e, idx) => `
        <option value="${idx}">${e.title}</option>
      `).join('');

    presetSelect.addEventListener('change', () => {
      const idx = presetSelect.value;
      if (idx !== "") {
        const selectedEvent = events[idx];
        if (selectedEvent) {
          if (titleInput) titleInput.value = selectedEvent.title;
          if (badgeInput) badgeInput.value = selectedEvent.category || "Featured Event";
          if (dateInput) dateInput.value = selectedEvent.targetDate || "2026-10-15T09:00";
          if (subInput) subInput.value = `${selectedEvent.date || 'Oct 15'} • ${selectedEvent.venue || 'Nelum Pokuna'}`;
          if (imageInput) imageInput.value = selectedEvent.image || "images/commerce_day_banner.jpg";
        }
      }
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const idx = presetSelect ? presetSelect.value : "";
    const events = JSON.parse(localStorage.getItem('accs_events')) || [];
    const selectedEvent = idx !== "" ? events[idx] : null;

    const updatedFeatured = {
      title: titleInput ? titleInput.value : "",
      badge: badgeInput ? badgeInput.value : "",
      targetDate: dateInput ? dateInput.value : "2026-10-15T09:00",
      subtitle: subInput ? subInput.value : "",
      image: imageInput && imageInput.value ? imageInput.value : (selectedEvent ? selectedEvent.image : "images/commerce_day_banner.jpg"),
      description: selectedEvent ? selectedEvent.description : (featured.description || "Sri Lanka's flagship school commerce gathering."),
      time: selectedEvent ? (selectedEvent.time || "08:30 AM - 04:30 PM") : (featured.time || "08:30 AM - 04:30 PM"),
      venue: selectedEvent ? (selectedEvent.venue || "Main Auditorium, Nelum Pokuna Theatre, Colombo") : (featured.venue || "Main Auditorium, Nelum Pokuna Theatre, Colombo"),
      prizes: selectedEvent ? (selectedEvent.prizes || "Rs. 500,000+ Total Cash Prizes & Trophies") : (featured.prizes || "Rs. 500,000+ Total Cash Prizes & Trophies")
    };

    localStorage.setItem('accs_featured_event', JSON.stringify(updatedFeatured));

    showAdminToast("Featured Live Countdown Banner & Event Showcase updated successfully!");
    
    if (typeof initFeaturedCountdown === 'function') {
      initFeaturedCountdown();
    }
  });
}

/* 3. Render Events Table */
function renderAdminEvents() {
  const container = document.getElementById('admin-events-list');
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
  if (!localStorage.getItem('accs_events')) {
    localStorage.setItem('accs_events', JSON.stringify(defaultEvents));
  }

  const countEl = document.getElementById('stat-event-count');
  if (countEl) countEl.innerText = events.length;

  container.innerHTML = events.map(evt => `
    <tr class="border-b border-gray-100 hover:bg-gray-50/80 transition-colors">
      <td class="px-6 py-4 flex items-center gap-3">
        <img src="${evt.image}" alt="${evt.title}" class="w-12 h-12 rounded-xl object-cover border border-amber-300">
        <div>
          <span class="font-bold text-xs text-gray-900 block">${evt.title}</span>
          <span class="text-[10px] text-amber-800 font-bold uppercase tracking-wider block">${evt.category}</span>
        </div>
      </td>
      <td class="px-6 py-4 text-xs font-semibold text-gray-700">${evt.date}</td>
      <td class="px-6 py-4 text-xs text-gray-600">${evt.venue}</td>
      <td class="px-6 py-4">
        <span class="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">Active Published</span>
      </td>
      <td class="px-6 py-4 text-right">
        <button onclick="setAsFeaturedCountdown(${evt.id})" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold uppercase mr-1">
          <i class="ri-timer-flash-line"></i> Set Live Banner
        </button>
        <button onclick="deleteAdminEvent(${evt.id})" class="px-3 py-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 text-[11px] font-bold uppercase">
          Delete
        </button>
      </td>
    </tr>
  `).join('');
}

function setAsFeaturedCountdown(eventId) {
  const events = JSON.parse(localStorage.getItem('accs_events')) || [];
  const targetEvt = events.find(e => e.id === eventId);
  if (!targetEvt) return;

  const featured = {
    title: targetEvt.title,
    badge: targetEvt.category || "Featured Event",
    subtitle: `${targetEvt.date} • ${targetEvt.venue}`,
    targetDate: targetEvt.targetDate || "2026-10-15T09:00"
  };

  localStorage.setItem('accs_featured_event', JSON.stringify(featured));
  showAdminToast(`"${targetEvt.title}" is now the Live Countdown Banner on the Home Page!`);
  initFeaturedBannerCMS();
}

function initEventFormHandler() {
  const form = document.getElementById('add-event-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('evt-title') ? document.getElementById('evt-title').value : "";
    const date = document.getElementById('evt-date') ? document.getElementById('evt-date').value : "";
    const targetDate = document.getElementById('evt-targetdate') ? document.getElementById('evt-targetdate').value : "2026-10-15T09:00";
    const category = document.getElementById('evt-category') ? document.getElementById('evt-category').value : "General";
    const venue = document.getElementById('evt-venue') ? document.getElementById('evt-venue').value : "";
    const image = document.getElementById('evt-image') && document.getElementById('evt-image').value ? document.getElementById('evt-image').value : "images/commerce_day_banner.jpg";
    const description = document.getElementById('evt-desc') ? document.getElementById('evt-desc').value : "";

    const events = JSON.parse(localStorage.getItem('accs_events')) || [];
    const newEvent = {
      id: Date.now(),
      title,
      date,
      targetDate,
      category,
      venue,
      image,
      description
    };

    events.unshift(newEvent);
    localStorage.setItem('accs_events', JSON.stringify(events));

    showAdminToast("New Event Published Successfully!");
    form.reset();

    document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
    document.body.style.overflow = 'auto';

    renderAdminEvents();
    renderAdminRegistrations();
    initFeaturedBannerCMS();
  });
}

function deleteAdminEvent(id) {
  if (!confirm("Are you sure you want to delete this event?")) return;

  let events = JSON.parse(localStorage.getItem('accs_events')) || [];
  events = events.filter(e => e.id !== id);
  localStorage.setItem('accs_events', JSON.stringify(events));

  showAdminToast("Event Deleted");
  renderAdminEvents();
  renderAdminRegistrations();
  initFeaturedBannerCMS();
}

/* 4. Render Registrations Table with Direct Admin Lock/Unlock Controls */
let currentFilteredRegistrations = [];

function renderAdminRegistrations() {
  const container = document.getElementById('admin-registrations-list');
  if (!container) return;

  const defaultRegs = [
    { id: 1, school: "Royal College, Colombo", leader: "Kamal Perera", phone: "+94 77 123 4567", email: "kamal@royal.lk", eventTitle: "COMMEX '26 National Commerce Day", category: "Both Competitions", date: "2026-08-01", status: "Approved", passCode: "COMMEX26-RC-847", isArrived: true, isLocked: false, arrivedAt: "08:45 AM", delegates: [{ id: 101, name: "Sahan Wickramasinghe", phone: "+94 71 111 2222", email: "sahan@royal.lk", checkedInAt: "08:45 AM" }] },
    { id: 2, school: "Visakha Vidyalaya, Colombo", leader: "Anusha De Silva", phone: "+94 71 987 6543", email: "anusha@visakha.lk", eventTitle: "All-Island Commerce Quiz Championship", category: "Commerce Quiz", date: "2026-08-03", status: "Pending", passCode: "QUIZ26-VV-912", isArrived: false, isLocked: false, arrivedAt: null, delegates: [] },
    { id: 3, school: "St. Thomas' College, Mount Lavinia", leader: "Dilan Fernando", phone: "+94 76 543 2109", email: "dilan@stthomas.lk", eventTitle: "Youth Entrepreneur Venture Pitch", category: "National Business Pitch", date: "2026-08-04", status: "Pending", passCode: "PITCH26-ST-441", isArrived: false, isLocked: false, arrivedAt: null, delegates: [] }
  ];

  const regs = JSON.parse(localStorage.getItem('accs_registrations')) || defaultRegs;
  if (!localStorage.getItem('accs_registrations')) {
    localStorage.setItem('accs_registrations', JSON.stringify(defaultRegs));
  }

  const countEl = document.getElementById('stat-reg-count');
  if (countEl) countEl.innerText = regs.length;

  const filterSelect = document.getElementById('filter-registration-event');
  const defaultEvents = [
    { title: "COMMEX '26 National Commerce Day" },
    { title: "All-Island Commerce Quiz Championship" },
    { title: "Youth Entrepreneur Venture Pitch" }
  ];

  const events = JSON.parse(localStorage.getItem('accs_events')) || defaultEvents;

  if (filterSelect) {
    const selectedVal = filterSelect.value || "all";
    filterSelect.innerHTML = `<option value="all">📌 All Events (${regs.length} Teams)</option>` +
      events.map(e => {
        const count = regs.filter(r => (r.eventTitle || "COMMEX '26 National Commerce Day") === e.title).length;
        return `<option value="${e.title}">🏆 ${e.title} (${count} Teams)</option>`;
      }).join('');
    filterSelect.value = selectedVal;
  }

  function renderTableRows(list) {
    currentFilteredRegistrations = list;

    if (!list || list.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="6" class="px-6 py-12 text-center text-xs text-gray-500">
            <i class="ri-inbox-line text-3xl block mb-2 text-gray-400"></i>
            No school team registrations found for the selected filter.
          </td>
        </tr>
      `;
      return;
    }

    container.innerHTML = list.map(r => {
      const pCode = r.passCode || generateEventPassCode(r.eventTitle, r.school);
      const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(pCode)}`;
      const delegateCount = r.delegates ? r.delegates.length : 0;
      const arrivedBadge = r.isArrived
        ? `<span class="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mb-1">
            <i class="ri-checkbox-circle-fill"></i> Arrived Venue (${r.arrivedAt || 'Checked-in'})
           </span>`
        : `<span class="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mb-1">
            <i class="ri-time-line"></i> Not Arrived Yet (Scan Required)
           </span>`;

      const lockBadge = r.isLocked 
        ? `<span class="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full block mb-1">🔒 Submission Locked</span>`
        : `<span class="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full block mb-1">🔓 Open for Edits</span>`;

      return `
        <tr class="border-b border-gray-100 hover:bg-gray-50/80 transition-colors">
          <td class="px-6 py-4 flex items-center gap-3">
            <img src="${qrApiUrl}" alt="QR Code" class="w-12 h-12 rounded-lg border border-amber-400 p-0.5 bg-white shadow-sm">
            <div>
              <span class="font-bold text-xs text-gray-900 block">${r.school || 'School'}</span>
              <span class="text-[10px] text-emerald-700 font-mono font-bold block">${pCode}</span>
            </div>
          </td>
          <td class="px-6 py-4 text-xs font-semibold text-gray-800">${r.leader || 'Leader'}</td>
          <td class="px-6 py-4 text-xs text-gray-600">
            <div>${r.email || 'N/A'}</div>
            <div class="text-[11px] text-amber-800 font-bold">${r.phone || 'N/A'}</div>
          </td>
          <td class="px-6 py-4">
            <span class="bg-maroon-900/10 text-maroon-900 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase block mb-1">
              ${r.eventTitle || 'COMMEX 2026'}
            </span>
            ${arrivedBadge}
            ${lockBadge}
            <div class="text-[10px] text-amber-800 font-bold">👥 ${delegateCount} Participants</div>
          </td>
          <td class="px-6 py-4">
            ${r.status === 'Approved' 
              ? `<span class="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">Approved & Mailed</span>`
              : `<span class="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">Pending Review</span>`
            }
          </td>
          <td class="px-6 py-4 text-right">
            ${r.isLocked ? `
              <button onclick="toggleSchoolRosterLockByAdmin(${r.id}, false)" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold uppercase mr-1">
                <i class="ri-lock-unlock-line"></i> Admin Unlock
              </button>
            ` : `
              <button onclick="toggleSchoolRosterLockByAdmin(${r.id}, true)" class="px-3 py-1.5 rounded-lg bg-maroon-900 hover:bg-maroon-950 text-white text-[11px] font-bold uppercase mr-1">
                <i class="ri-lock-2-line"></i> Admin Lock
              </button>
            `}
            <button onclick="openApprovalEmailModal(${r.id})" class="px-3 py-1.5 rounded-lg ${r.status === 'Approved' ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' : 'bg-emerald-700 text-white hover:bg-emerald-800'} text-[11px] font-bold uppercase mr-1">
              <i class="ri-qr-code-line"></i> ${r.status === 'Approved' ? 'Resend Pass' : 'Approve & Send QR'}
            </button>
            <button onclick="deleteRegistration(${r.id})" class="px-3 py-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 text-[11px] font-bold uppercase">
              Delete
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function applyCombinedFilter() {
    const searchVal = document.getElementById('search-registrations') ? document.getElementById('search-registrations').value.toLowerCase() : "";
    const eventVal = filterSelect ? filterSelect.value : "all";

    const filtered = regs.filter(r => {
      const matchSearch = (r.school && r.school.toLowerCase().includes(searchVal)) || (r.leader && r.leader.toLowerCase().includes(searchVal)) || (r.eventTitle && r.eventTitle.toLowerCase().includes(searchVal)) || (r.passCode && r.passCode.toLowerCase().includes(searchVal));
      const matchEvent = (eventVal === "all") || (r.eventTitle || "COMMEX '26 National Commerce Day") === eventVal;
      return matchSearch && matchEvent;
    });

    renderTableRows(filtered);
  }

  renderTableRows(regs);

  const searchInput = document.getElementById('search-registrations');
  if (searchInput) searchInput.oninput = applyCombinedFilter;
  if (filterSelect) filterSelect.onchange = applyCombinedFilter;

  const exportBtn = document.getElementById('export-csv-btn');
  if (exportBtn) {
    exportBtn.onclick = () => {
      const exportList = currentFilteredRegistrations.length > 0 ? currentFilteredRegistrations : regs;
      let csv = "ID,School,Team Leader,Phone,Email,Pass Code,Target Event,Status,Arrived Venue,Roster Locked,Checked-In Participants\n";
      exportList.forEach(r => {
        const count = r.delegates ? r.delegates.length : 0;
        csv += `"${r.id}","${r.school}","${r.leader}","${r.phone}","${r.email}","${r.passCode || generateEventPassCode(r.eventTitle, r.school)}","${r.eventTitle || 'COMMEX 2026'}","${r.status}","${r.isArrived ? 'YES' : 'NO'}","${r.isLocked ? 'YES' : 'NO'}","${count}"\n`;
      });
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ACCS_Registrations_Full_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      showAdminToast(`Exported ${exportList.length} Registrations as CSV!`);
    };
  }
}

function toggleSchoolRosterLockByAdmin(schoolId, shouldLock) {
  let regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
  const target = regs.find(r => r.id === schoolId);
  if (!target) return;

  regs = regs.map(r => {
    if (r.id === schoolId) {
      return { ...r, isLocked: shouldLock };
    }
    return r;
  });

  localStorage.setItem('accs_registrations', JSON.stringify(regs));

  if (shouldLock) {
    showAdminToast(`🔒 Roster submission LOCKED by Admin for ${target.school}!`);
  } else {
    showAdminToast(`🔓 Roster submission UNLOCKED by Admin for ${target.school}!`);
  }

  renderAdminRegistrations();
  renderQRScannerSchoolList();
}

let activeModalRegId = null;

function openApprovalEmailModal(id) {
  activeModalRegId = id;
  const regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
  const target = regs.find(r => r.id === id);
  if (!target) return;

  const passCode = target.passCode || generateEventPassCode(target.eventTitle, target.school);
  target.passCode = passCode;
  localStorage.setItem('accs_registrations', JSON.stringify(regs));

  const modal = document.getElementById('email-dispatch-modal');
  const recipientEl = document.getElementById('email-modal-recipient');
  const schoolEl = document.getElementById('email-modal-school');
  const codeEl = document.getElementById('email-modal-code');
  const qrImgEl = document.getElementById('email-modal-qr-img');
  const bodyEl = document.getElementById('email-modal-body');

  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(passCode)}`;

  if (recipientEl) recipientEl.innerText = `${target.leader} (${target.email})`;
  if (schoolEl) schoolEl.innerText = target.school;
  if (codeEl) codeEl.innerText = passCode;
  if (qrImgEl) qrImgEl.src = qrApiUrl;

  if (bodyEl) {
    bodyEl.value = `Dear ${target.leader},\n\nWe are pleased to inform you that the registration for "${target.school}" for "${target.eventTitle || 'COMMEX 2026'}" has been APPROVED by the Ananda College Commerce Society Secretariat.\n\nEvent: ${target.eventTitle || 'COMMEX 2026'}\nOfficial QR Event Pass Code: ${passCode}\n\nYou can retrieve your scannable QR Event Pass on our website by entering your Pass Code at the Event Pass Portal.\n\nPlease present your QR Code at the registration desk upon arrival for participant delegate check-in.\n\nWarm Regards,\nSecretariat Administrator\nAnanda College Commerce Society (ACCS)`;
  }

  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function confirmSendApprovalEmail() {
  if (!activeModalRegId) return;

  let regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
  regs = regs.map(r => {
    if (r.id === activeModalRegId) {
      return { ...r, status: 'Approved' };
    }
    return r;
  });

  localStorage.setItem('accs_registrations', JSON.stringify(regs));

  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
  document.body.style.overflow = 'auto';

  showAdminToast("Approval Confirmation Email & Scannable QR Pass Dispatched!");
  renderAdminRegistrations();
  renderQRScannerSchoolList();
}

function deleteRegistration(id) {
  if (!confirm("Are you sure you want to delete this registration entry?")) return;

  let regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
  regs = regs.filter(r => r.id !== id);
  localStorage.setItem('accs_registrations', JSON.stringify(regs));

  showAdminToast("Registration Deleted");
  renderAdminRegistrations();
  renderQRScannerSchoolList();
}

/* 5. QR Scanner & Event-Wise Participant Roster Filter Engine */
let activeScannedSchool = null;

function initQRScannerPortal() {
  const searchBtn = document.getElementById('qr-search-btn');
  const codeInput = document.getElementById('qr-code-input');
  const delegateForm = document.getElementById('add-participant-delegate-form');
  const rosterFilterSelect = document.getElementById('filter-qr-event-roster');

  if (searchBtn && codeInput) {
    searchBtn.onclick = () => performQRPassScan(codeInput.value.trim());
    codeInput.onkeypress = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        performQRPassScan(codeInput.value.trim());
      }
    };
  }

  if (delegateForm) {
    delegateForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!activeScannedSchool) {
        alert("🔒 Participant Form Locked! Please scan a school's QR Code badge first to verify arrival.");
        return;
      }

      if (!activeScannedSchool.isArrived) {
        alert("🔒 School Arrival Not Verified Yet! Click 'Confirm School Arrival & Unlock Device Form' after scanning QR Code.");
        return;
      }

      const pName = document.getElementById('del-name') ? document.getElementById('del-name').value : "";
      const pPhone = document.getElementById('del-phone') ? document.getElementById('del-phone').value : "";
      const pEmail = document.getElementById('del-email') ? document.getElementById('del-email').value : "";

      let regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
      
      regs = regs.map(r => {
        if (r.id === activeScannedSchool.id) {
          const delegates = r.delegates || [];
          delegates.push({
            id: Date.now(),
            name: pName,
            phone: pPhone,
            email: pEmail,
            checkedInAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          });
          return { ...r, delegates, isArrived: true };
        }
        return r;
      });

      localStorage.setItem('accs_registrations', JSON.stringify(regs));

      showAdminToast(`Participant "${pName}" added for ${activeScannedSchool.school}!`);
      delegateForm.reset();

      const updatedRegs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
      activeScannedSchool = updatedRegs.find(r => r.id === activeScannedSchool.id);
      renderScannedSchoolProfile(activeScannedSchool);
      renderQRScannerSchoolList();
      renderAdminRegistrations();
    });
  }

  if (rosterFilterSelect) {
    const defaultEvents = [
      { title: "COMMEX '26 National Commerce Day" },
      { title: "All-Island Commerce Quiz Championship" },
      { title: "Youth Entrepreneur Venture Pitch" }
    ];
    const events = JSON.parse(localStorage.getItem('accs_events')) || defaultEvents;

    rosterFilterSelect.innerHTML = `<option value="all">📌 All Events (View All Submitted Participants)</option>` +
      events.map(e => `<option value="${e.title}">🏆 ${e.title}</option>`).join('');

    rosterFilterSelect.onchange = () => {
      renderQRScannerSchoolList();
    };
  }

  const exportPartBtn = document.getElementById('export-participants-csv-btn');
  if (exportPartBtn) {
    exportPartBtn.onclick = () => {
      const selectedEvent = rosterFilterSelect ? rosterFilterSelect.value : "all";
      const regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
      
      let csv = "Participant Name,School Name,Registered Event,Phone,Email,Check-In Time\n";
      let totalCount = 0;

      regs.forEach(r => {
        if (selectedEvent === "all" || (r.eventTitle || "COMMEX '26 National Commerce Day") === selectedEvent) {
          const delegates = r.delegates || [];
          delegates.forEach(d => {
            csv += `"${d.name}","${r.school}","${r.eventTitle || 'COMMEX 2026'}","${d.phone}","${d.email}","${d.checkedInAt || 'Checked-in'}"\n`;
            totalCount++;
          });
        }
      });

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ACCS_Submitted_Participants_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      showAdminToast(`Exported ${totalCount} Submitted Student Participants as CSV!`);
    };
  }

  renderQRScannerSchoolList();
}

function performQRPassScan(passCode) {
  if (!passCode) {
    alert("Please enter a valid QR Pass Code or scan the school QR badge!");
    return;
  }

  const regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
  const target = regs.find(r => (r.passCode && r.passCode.toLowerCase() === passCode.toLowerCase()) || (r.school && r.school.toLowerCase().includes(passCode.toLowerCase())) || (r.email && r.email.toLowerCase().includes(passCode.toLowerCase())));

  if (!target) {
    alert(`No registration entry found matching Pass Code: "${passCode}".`);
    return;
  }

  activeScannedSchool = target;
  renderScannedSchoolProfile(target);

  if (target.isArrived) {
    showAdminToast(`✅ QR Code Verified! Arrival Confirmed for ${target.school}. Participant Form Unlocked on this device.`);
  } else {
    showAdminToast(`🔍 QR Code Scanned for ${target.school}. Confirm arrival to unlock Participant Form.`);
  }
}

function confirmArrivalAndUnlockDevice(schoolId) {
  let regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
  const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  regs = regs.map(r => {
    if (r.id === schoolId) {
      return { ...r, isArrived: true, arrivedAt: timeNow };
    }
    return r;
  });

  localStorage.setItem('accs_registrations', JSON.stringify(regs));

  activeScannedSchool = regs.find(r => r.id === schoolId);
  renderScannedSchoolProfile(activeScannedSchool);
  renderQRScannerSchoolList();
  renderAdminRegistrations();

  showAdminToast(`✅ ARRIVAL VERIFIED FOR ${activeScannedSchool.school}! Participant entry form unlocked on your device.`);
}

function renderScannedSchoolProfile(target) {
  const profileContainer = document.getElementById('scanned-school-profile');
  const formContainer = document.getElementById('participant-entry-form-box');

  if (!profileContainer) return;

  const pCode = target.passCode || generateEventPassCode(target.eventTitle, target.school);
  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(pCode)}`;
  const delegates = target.delegates || [];

  profileContainer.innerHTML = `
    <div class="bg-white p-6 rounded-3xl border ${target.isArrived ? 'border-emerald-400' : 'border-amber-300'} shadow-md">
      <div class="flex flex-col sm:flex-row items-center gap-5 mb-6 pb-6 border-b border-gray-200">
        <img src="${qrApiUrl}" alt="QR" class="w-24 h-24 rounded-2xl border-2 ${target.isArrived ? 'border-emerald-500' : 'border-amber-400'} p-1 bg-white shadow-md">
        <div class="flex-1 text-center sm:text-left">
          ${target.isArrived 
            ? `<span class="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-3 py-1 rounded-full uppercase inline-block mb-1">
                <i class="ri-checkbox-circle-fill"></i> Arrival Verified (${target.arrivedAt || 'Checked-in'})
               </span>`
            : `<span class="bg-amber-100 text-amber-800 text-[10px] font-bold px-3 py-1 rounded-full uppercase inline-block mb-1">
                <i class="ri-qr-scan-line"></i> QR Code Scanned • Pending Confirmation
               </span>`
          }
          <h3 class="font-cinzel text-xl font-bold text-gray-900">${target.school}</h3>
          <p class="text-xs text-gray-600"><strong class="text-maroon-900">Event:</strong> ${target.eventTitle || 'COMMEX 2026'}</p>
          <p class="text-xs text-gray-600"><strong class="text-maroon-900">Leader:</strong> ${target.leader} (${target.phone})</p>
          <p class="text-xs font-mono font-bold text-amber-800 mt-1">Pass Code: ${pCode}</p>

          ${!target.isArrived ? `
            <button onclick="confirmArrivalAndUnlockDevice(${target.id})" class="mt-3 w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase shadow-md flex items-center justify-center gap-2">
              <i class="ri-checkbox-circle-line text-base"></i> Confirm School Arrival & Unlock Device Form
            </button>
          ` : `
            <div class="mt-2 text-xs font-bold text-emerald-700 flex items-center gap-1.5">
              <i class="ri-lock-unlock-line"></i> Participant Form Unlocked on this device!
            </div>
          `}
        </div>
      </div>

      <div>
        <h4 class="font-cinzel text-sm font-bold text-gray-900 mb-3 flex items-center justify-between">
          <span>Checked-In Participants (${delegates.length})</span>
          <span class="text-xs text-emerald-700 font-bold">● Active Device Roster</span>
        </h4>

        ${delegates.length === 0 ? `
          <p class="text-xs text-gray-500 italic py-4 bg-gray-50 rounded-xl text-center">No individual participants submitted yet for this school. ${target.isArrived ? 'Use the unlocked form on the right to submit participants.' : 'Confirm arrival above to unlock participant form.'}</p>
        ` : `
          <div class="space-y-2 max-h-56 overflow-y-auto pr-1">
            ${delegates.map((d, idx) => `
              <div class="p-3 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between text-xs">
                <div>
                  <span class="font-bold text-gray-900 block">${idx + 1}. ${d.name}</span>
                  <span class="text-[11px] text-gray-500">${d.email} • ${d.phone}</span>
                </div>
                <span class="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">${d.checkedInAt || 'Checked-in'}</span>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>
  `;

  if (formContainer) {
    formContainer.classList.remove('hidden');
    const headerTitle = document.getElementById('delegate-form-school-name');
    const lockOverlay = document.getElementById('participant-form-lock-overlay');
    const submitBtn = document.getElementById('submit-participant-btn');

    if (headerTitle) headerTitle.innerText = target.school;

    if (!target.isArrived) {
      if (lockOverlay) lockOverlay.classList.remove('hidden');
      if (submitBtn) submitBtn.disabled = true;
    } else {
      if (lockOverlay) lockOverlay.classList.add('hidden');
      if (submitBtn) submitBtn.disabled = false;
    }
  }
}

function renderQRScannerSchoolList() {
  const container = document.getElementById('admin-qr-roster-list');
  if (!container) return;

  const filterSelect = document.getElementById('filter-qr-event-roster');
  const selectedEvent = filterSelect ? filterSelect.value : "all";

  const defaultRegs = [
    { id: 1, school: "Royal College, Colombo", leader: "Kamal Perera", phone: "+94 77 123 4567", email: "kamal@royal.lk", eventTitle: "COMMEX '26 National Commerce Day", category: "Both Competitions", date: "2026-08-01", status: "Approved", passCode: "COMMEX26-RC-847", isArrived: true, isLocked: false, arrivedAt: "08:45 AM", delegates: [{ id: 101, name: "Sahan Wickramasinghe", phone: "+94 71 111 2222", email: "sahan@royal.lk", checkedInAt: "08:45 AM" }] }
  ];

  const regs = JSON.parse(localStorage.getItem('accs_registrations')) || defaultRegs;

  const filteredRegs = regs.filter(r => {
    if (selectedEvent === "all") return true;
    return (r.eventTitle || "COMMEX '26 National Commerce Day") === selectedEvent;
  });

  if (filteredRegs.length === 0) {
    container.innerHTML = `
      <div class="p-6 text-center text-xs text-gray-500 bg-gray-50 rounded-2xl border border-gray-200">
        <i class="ri-inbox-line text-2xl block mb-1 text-gray-400"></i>
        No school teams found for the selected event filter.
      </div>
    `;
    return;
  }

  container.innerHTML = filteredRegs.map(r => {
    const pCode = r.passCode || generateEventPassCode(r.eventTitle, r.school);
    const delegates = r.delegates || [];

    return `
      <div class="p-5 rounded-2xl border ${r.isArrived ? 'border-emerald-300 bg-emerald-50/20' : 'border-gray-200 bg-white'} shadow-sm space-y-3">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <span class="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full inline-block">${pCode}</span>
              ${r.isArrived 
                ? `<span class="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full"><i class="ri-checkbox-circle-fill"></i> Arrived Venue</span>`
                : `<span class="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full"><i class="ri-time-line"></i> Pending QR Scan</span>`
              }
              ${r.isLocked ? `<span class="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">🔒 Submission Locked</span>` : ''}
            </div>
            <h4 class="font-cinzel font-bold text-base text-gray-900">${r.school}</h4>
            <p class="text-xs text-gray-500"><strong class="text-maroon-900">Event:</strong> ${r.eventTitle || 'COMMEX 2026'} • Team Leader: ${r.leader} (${r.phone})</p>
          </div>

          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-bold text-maroon-900 bg-maroon-900/10 px-3 py-1.5 rounded-xl">
              👥 ${delegates.length} Participants
            </span>
            ${r.isLocked ? `
              <button onclick="toggleSchoolRosterLockByAdmin(${r.id}, false)" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold uppercase shadow-sm">
                <i class="ri-lock-unlock-line"></i> Admin Unlock Roster
              </button>
            ` : `
              <button onclick="toggleSchoolRosterLockByAdmin(${r.id}, true)" class="px-3.5 py-2 rounded-xl bg-maroon-900 hover:bg-maroon-950 text-white text-xs font-bold uppercase shadow-sm">
                <i class="ri-lock-2-line"></i> Admin Lock Roster
              </button>
            `}
            <button onclick="performQRPassScan('${pCode}')" class="px-4 py-2 rounded-xl gold-glow-btn text-xs font-bold uppercase">
              <i class="${r.isArrived ? 'ri-user-add-line' : 'ri-qr-scan-line'}"></i> ${r.isArrived ? 'Manage School Profile' : 'Scan & Verify QR'}
            </button>
          </div>
        </div>

        ${delegates.length > 0 ? `
          <div>
            <span class="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-2">Submitted Student Participants Roster (Master Admin Editable):</span>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              ${delegates.map((d, idx) => `
                <div class="p-2.5 rounded-xl bg-white border border-gray-200 text-xs shadow-xs flex flex-col justify-between">
                  <div>
                    <div class="font-bold text-gray-900">${idx + 1}. ${d.name}</div>
                    <div class="text-[10px] text-gray-500">📞 ${d.phone}</div>
                    <div class="text-[10px] text-gray-500">✉️ ${d.email}</div>
                    <div class="text-[9px] font-bold text-emerald-700 mt-1">Check-in: ${d.checkedInAt || 'Checked-in'}</div>
                  </div>
                  <div class="flex items-center gap-1 mt-2 pt-2 border-t border-gray-100">
                    <button onclick="openEditParticipantModal(${r.id}, ${d.id})" class="px-2 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-[10px] flex items-center gap-1">
                      <i class="ri-edit-line"></i> Edit
                    </button>
                    <button onclick="deleteParticipantByAdmin(${r.id}, ${d.id})" class="px-2 py-1 rounded bg-red-100 hover:bg-red-200 text-red-700 font-bold text-[10px] flex items-center gap-1">
                      <i class="ri-delete-bin-line"></i> Delete
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : `
          <p class="text-xs text-gray-400 italic">No individual student participants submitted yet for this school.</p>
        `}
      </div>
    `;
  }).join('');
}

/* 6. Home Page Stats CMS Form Logic */
function renderAdminStatsForm() {
  const form = document.getElementById('edit-stats-form');
  if (!form) return;

  const defaultStats = { years: "35", members: "1500", trophies: "28" };
  const stats = JSON.parse(localStorage.getItem('accs_stats')) || defaultStats;

  const y = document.getElementById('stat-input-years');
  const m = document.getElementById('stat-input-members');
  const t = document.getElementById('stat-input-trophies');

  if (y) y.value = stats.years;
  if (m) m.value = stats.members;
  if (t) t.value = stats.trophies;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const updatedStats = {
      years: y ? y.value : "35",
      members: m ? m.value : "1500",
      trophies: t ? t.value : "28"
    };

    localStorage.setItem('accs_stats', JSON.stringify(updatedStats));
    showAdminToast("Home Page Stats Updated Successfully!");
  });
}

/* 7. Executive Board CMS Manager */
function renderAdminBoardMembers() {
  const container = document.getElementById('admin-board-list');
  if (!container) return;

  const defaultBoard = [
    { id: 1, name: "Sethum Bandara", role: "President", initials: "SB", image: "images/ananda_crest.png", bio: "Overseeing general management, corporate partnerships, and COMMEX '26 execution." },
    { id: 2, name: "Kaveesha Perera", role: "Vice President", initials: "KP", image: "images/ananda_crest.png", bio: "Managing internal academic programs, inter-school quiz prep, and member relations." },
    { id: 3, name: "Dinuka Jayawardena", role: "Secretary", initials: "DJ", image: "images/ananda_crest.png", bio: "Handling official communications, school invitations, and event scheduling." }
  ];

  const board = JSON.parse(localStorage.getItem('accs_board')) || defaultBoard;
  if (!localStorage.getItem('accs_board')) {
    localStorage.setItem('accs_board', JSON.stringify(defaultBoard));
  }

  container.innerHTML = board.map(m => `
    <div class="p-4 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-between">
      <div class="flex items-center gap-3">
        ${m.image ? `
          <img src="${m.image}" alt="${m.name}" class="w-10 h-10 rounded-full object-cover border border-amber-400 shadow-sm" onerror="this.onerror=null; this.parentElement.innerHTML='<div class=\'w-10 h-10 rounded-full bg-maroon-900 text-amber-300 font-bold flex items-center justify-center text-xs font-outfit\'>${m.initials || 'MB'}</div>';">
        ` : `
          <div class="w-10 h-10 rounded-full bg-maroon-900 text-amber-300 font-bold flex items-center justify-center text-xs font-outfit">
            ${m.initials || 'MB'}
          </div>
        `}
        <div>
          <h4 class="font-bold text-xs text-gray-900">${m.name}</h4>
          <span class="text-[10px] text-amber-800 font-bold uppercase block">${m.role}</span>
        </div>
      </div>
      <button onclick="deleteBoardMember(${m.id})" class="px-3 py-1 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 text-[10px] font-bold uppercase">
        Remove
      </button>
    </div>
  `).join('');
}

function initBoardFormHandler() {
  const form = document.getElementById('add-board-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('board-name') ? document.getElementById('board-name').value : "";
    const role = document.getElementById('board-role') ? document.getElementById('board-role').value : "";
    const image = document.getElementById('board-image') && document.getElementById('board-image').value ? document.getElementById('board-image').value : "images/ananda_crest.png";
    const bio = document.getElementById('board-bio') ? document.getElementById('board-bio').value : "";

    const initials = name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : "MB";

    const board = JSON.parse(localStorage.getItem('accs_board')) || [];
    board.push({ id: Date.now(), name, role, initials, image, bio });

    localStorage.setItem('accs_board', JSON.stringify(board));

    showAdminToast("New Executive Board Member Added!");
    form.reset();
    renderAdminBoardMembers();
    if (typeof renderDynamicBoard === 'function') {
      renderDynamicBoard();
    }
  });
}

function deleteBoardMember(id) {
  if (!confirm("Are you sure you want to remove this board member?")) return;

  let board = JSON.parse(localStorage.getItem('accs_board')) || [];
  board = board.filter(m => m.id !== id);
  localStorage.setItem('accs_board', JSON.stringify(board));

  showAdminToast("Board Member Removed");
  renderAdminBoardMembers();
}

/* Achievements & Wall of Fame CMS Engine */
function renderAdminAchievements() {
  const container = document.getElementById('admin-achievements-list');
  if (!container) return;

  const defaultAchievements = [
    { id: 1, title: "CA Sri Lanka Inter-School Commerce Quiz Shield", badge: "🏆 2025 All-Island Winner", category: "quiz", image: "images/trophy_showcase.jpg", summary: "Secured 1st Place defeating 64 leading island schools in Colombo with maximum scores in financial accounting and macroeconomics.", team: "Team: Sethum B., Kaveesha P.", venue: "BMICH Colombo" },
    { id: 2, title: "Young Entrepreneur Business Plan Arena", badge: "🥇 2024 Champion", category: "pitch", image: "images/hero_bg.jpg", summary: "Awarded Best Sustainable Business Model for student startup 'EcoPack Sri Lanka' presented before top Sri Lankan CEO judges.", team: "Faculty of Management", venue: "Colombo" },
    { id: 3, title: "CIMA Commerce Challenge & Spellmaster", badge: "🏆 2024 All-Island Winner", category: "quiz", image: "images/sponsorship_hero.jpg", summary: "All-Island Overall Championship Shield for financial accounting accuracy & economic analysis hosted by CIMA Sri Lanka.", team: "CIMA Auditorium", venue: "Colombo" }
  ];

  const achs = JSON.parse(localStorage.getItem('accs_achievements')) || defaultAchievements;
  if (!localStorage.getItem('accs_achievements')) {
    localStorage.setItem('accs_achievements', JSON.stringify(defaultAchievements));
  }

  container.innerHTML = achs.map(a => `
    <div class="p-4 rounded-2xl border border-gray-200 bg-gray-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <img src="${a.image || 'images/trophy_showcase.jpg'}" alt="${a.title}" class="w-14 h-14 rounded-xl object-cover border border-amber-400 shadow-sm" onerror="this.src='images/trophy_showcase.jpg'">
        <div>
          <span class="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full inline-block mb-1">${a.badge}</span>
          <h4 class="font-bold text-xs text-gray-900 leading-snug">${a.title}</h4>
          <p class="text-[11px] text-gray-500 line-clamp-1 mt-0.5">${a.summary}</p>
        </div>
      </div>
      <button onclick="deleteAchievement(${a.id})" class="px-3.5 py-1.5 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 text-[10px] font-bold uppercase whitespace-nowrap">
        Delete
      </button>
    </div>
  `).join('');
}

function initAchievementFormHandler() {
  const form = document.getElementById('add-achievement-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('ach-title') ? document.getElementById('ach-title').value : "";
    const badge = document.getElementById('ach-badge') ? document.getElementById('ach-badge').value : "";
    const category = document.getElementById('ach-category') ? document.getElementById('ach-category').value : "quiz";
    const image = document.getElementById('ach-image') && document.getElementById('ach-image').value ? document.getElementById('ach-image').value : "images/trophy_showcase.jpg";
    const summary = document.getElementById('ach-summary') ? document.getElementById('ach-summary').value : "";
    const team = document.getElementById('ach-team') ? document.getElementById('ach-team').value : "";
    const venue = document.getElementById('ach-venue') ? document.getElementById('ach-venue').value : "";

    const achs = JSON.parse(localStorage.getItem('accs_achievements')) || [];
    achs.push({ id: Date.now(), title, badge, category, image, summary, team, venue });

    localStorage.setItem('accs_achievements', JSON.stringify(achs));

    showAdminToast("New National Achievement Entry Published!");
    form.reset();
    renderAdminAchievements();
  });
}

function deleteAchievement(id) {
  if (!confirm("Are you sure you want to delete this achievement entry?")) return;

  let achs = JSON.parse(localStorage.getItem('accs_achievements')) || [];
  achs = achs.filter(a => a.id !== id);
  localStorage.setItem('accs_achievements', JSON.stringify(achs));

  showAdminToast("Achievement Entry Deleted");
  renderAdminAchievements();
}

/* Master Admin Delegate Participant Editor Engine */
function openEditParticipantModal(schoolId, delegateId) {
  const regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
  const school = regs.find(r => r.id === schoolId);
  if (!school) return;

  const delegates = school.delegates || [];
  const del = delegates.find(d => d.id === delegateId);
  if (!del) return;

  const modal = document.getElementById('edit-participant-modal');
  const titleEl = document.getElementById('edit-del-school-title');
  const sIdInput = document.getElementById('edit-del-school-id');
  const dIdInput = document.getElementById('edit-del-id');
  const nameInput = document.getElementById('edit-del-name');
  const phoneInput = document.getElementById('edit-del-phone');
  const emailInput = document.getElementById('edit-del-email');

  if (titleEl) titleEl.innerText = school.school;
  if (sIdInput) sIdInput.value = schoolId;
  if (dIdInput) dIdInput.value = delegateId;
  if (nameInput) nameInput.value = del.name || "";
  if (phoneInput) phoneInput.value = del.phone || "";
  if (emailInput) emailInput.value = del.email || "";

  if (modal) {
    modal.classList.add('active');
  }
}

function deleteParticipantByAdmin(schoolId, delegateId) {
  if (!confirm("Are you sure you want to delete this participant delegate from the registration?")) return;

  let regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
  regs = regs.map(r => {
    if (r.id === schoolId) {
      const delegates = (r.delegates || []).filter(d => d.id !== delegateId);
      return { ...r, delegates };
    }
    return r;
  });

  localStorage.setItem('accs_registrations', JSON.stringify(regs));
  showAdminToast("Participant Delegate Removed!");

  renderQRScannerSchoolList();
  renderAdminRegistrations();
}

document.addEventListener('DOMContentLoaded', () => {
  const editForm = document.getElementById('edit-participant-form');
  if (editForm) {
    editForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const schoolId = +document.getElementById('edit-del-school-id').value;
      const delegateId = +document.getElementById('edit-del-id').value;
      const newName = document.getElementById('edit-del-name').value;
      const newPhone = document.getElementById('edit-del-phone').value;
      const newEmail = document.getElementById('edit-del-email').value;

      let regs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
      regs = regs.map(r => {
        if (r.id === schoolId) {
          const delegates = (r.delegates || []).map(d => {
            if (d.id === delegateId) {
              return { ...d, name: newName, phone: newPhone, email: newEmail };
            }
            return d;
          });
          return { ...r, delegates };
        }
        return r;
      });

      localStorage.setItem('accs_registrations', JSON.stringify(regs));

      showAdminToast("Participant Delegate Details Updated Successfully!");

      const modal = document.getElementById('edit-participant-modal');
      if (modal) modal.classList.remove('active');

      renderQRScannerSchoolList();
      renderAdminRegistrations();
    });
  }
});

function showAdminToast(message) {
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
      <h4 class="font-bold text-sm text-amber-300">Admin CMS Notice</h4>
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
