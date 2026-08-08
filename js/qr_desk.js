/* ACCS - Dedicated QR Gate Desk & Participant Portal Engine */
document.addEventListener('DOMContentLoaded', () => {
  try { initQRScannerPortal(); } catch(e) { console.warn("QR Scanner notice:", e); }
  try { initPublicQRPortalControl(); } catch(e) { console.warn("QR Portal Control notice:", e); }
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

/* 0. Public QR Pass Portal ON / OFF Control Engine */
function initPublicQRPortalControl() {
  const btn = document.getElementById('toggle-public-qr-portal-btn');
  if (!btn) return;

  function renderBtnState() {
    const isEnabled = localStorage.getItem('accs_qr_portal_enabled') !== 'false';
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
      showQRToast("🟢 Public QR Pass Retrieval Portal on events.html is now ENABLED!");
    } else {
      showQRToast("🔴 Public QR Pass Retrieval Portal on events.html is now DISABLED!");
    }
  };
}

/* QR Scanner & Event-Wise Participant Roster Filter Engine */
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

      showQRToast(`Participant "${pName}" added for ${activeScannedSchool.school}!`);
      delegateForm.reset();

      const updatedRegs = JSON.parse(localStorage.getItem('accs_registrations')) || [];
      activeScannedSchool = updatedRegs.find(r => r.id === activeScannedSchool.id);
      renderScannedSchoolProfile(activeScannedSchool);
      renderQRScannerSchoolList();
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
      showQRToast(`Exported ${totalCount} Submitted Student Participants as CSV!`);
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
    showQRToast(`✅ QR Code Verified! Arrival Confirmed for ${target.school}. Participant Form Unlocked on this device.`);
  } else {
    showQRToast(`🔍 QR Code Scanned for ${target.school}. Confirm arrival to unlock Participant Form.`);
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

  showQRToast(`✅ ARRIVAL VERIFIED FOR ${activeScannedSchool.school}! Participant entry form unlocked on your device.`);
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
    showQRToast(`🔒 Roster submission LOCKED for ${target.school}!`);
  } else {
    showQRToast(`🔓 Roster submission UNLOCKED for ${target.school}!`);
  }

  renderQRScannerSchoolList();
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
                <i class="ri-lock-unlock-line"></i> Unlock Roster
              </button>
            ` : `
              <button onclick="toggleSchoolRosterLockByAdmin(${r.id}, true)" class="px-3.5 py-2 rounded-xl bg-maroon-900 hover:bg-maroon-950 text-white text-xs font-bold uppercase shadow-sm">
                <i class="ri-lock-2-line"></i> Lock Roster
              </button>
            `}
            <button onclick="performQRPassScan('${pCode}')" class="px-4 py-2 rounded-xl gold-glow-btn text-xs font-bold uppercase">
              <i class="${r.isArrived ? 'ri-user-add-line' : 'ri-qr-scan-line'}"></i> ${r.isArrived ? 'Manage School Profile' : 'Scan & Verify QR'}
            </button>
          </div>
        </div>

        ${delegates.length > 0 ? `
          <div>
            <span class="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-2">Submitted Student Participants Roster:</span>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              ${delegates.map((d, idx) => `
                <div class="p-2.5 rounded-xl bg-white border border-gray-200 text-xs shadow-xs">
                  <div class="font-bold text-gray-900">${idx + 1}. ${d.name}</div>
                  <div class="text-[10px] text-gray-500">📞 ${d.phone}</div>
                  <div class="text-[10px] text-gray-500">✉️ ${d.email}</div>
                  <div class="text-[9px] font-bold text-emerald-700 mt-1">Check-in: ${d.checkedInAt || 'Checked-in'}</div>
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

function showQRToast(message) {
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
      <h4 class="font-bold text-sm text-amber-300">QR Gate Desk Notice</h4>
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
