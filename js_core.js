// ============================================================
// 1. GLOBAL STATE & CORE UTILITIES
// ============================================================
var globalAvailable = [];
var cachedData = null;
var cachedAdminData = null;
var currentEmp = "";
var currentLoginUser = "";
var currentTab = "overview";
var currentCompletedStatusFilter = "All";
var currentAreaStatusFilter = "All";
var currentParsedJson = null;
var currentModalVle = null;
var waTargetMobile = "";
var waTargetName = "";
var globalCscSync = "No data yet";
var globalDigipaySync = "No data yet";
var globalIsAdminMode = false;
var autoRefreshInterval = null;
var currentExportData = [];
var currentExportFilename = "Export";
var globalShowAllFlag = false;
var isDroppedFilterActive = false;
var lastDataString = "";
var hashEmpAvail = "", hashEmpBooked = "", hashEmpComp = "";
var hashAdminAll = "", hashAdminComp = "";
window.activeGradeFilter = 'ALL';
window.globalDigipayDate = 'Loading...';

function safeStorageSet(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }
function safeStorageGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

function safeParseJSON(str) {
  if (typeof str !== 'string') return [];
  var cl = str.trim();
  if (!cl || cl === "undefined" || cl === '""' || cl === "null" || cl === "[object Object]") return [];
  try { return JSON.parse(cl); } catch (e) { return []; }
}

function getHash(arr) {
  if (!arr) return "";
  return arr.map(function(item) { return item.vleId + (item.status || "") + (item.remarks || ""); }).join('|');
}

function getCurrentMonthStr() {
  var mNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  return mNames[new Date().getMonth()];
}

function getLiveMonthLabel() {
  var mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var d = new Date();
  return mNames[d.getMonth()] + " " + d.getFullYear();
}

function showToast(msg) {
  var toast = document.getElementById('toast-msg');
  if (toast) {
    toast.innerText = msg;
    toast.style.display = 'block';
    setTimeout(function() { toast.style.display = 'none'; }, 3000);
  } else {
    alert(msg);
  }
}

function showCustomAlert(msg, type) {
  var toast = document.getElementById('csc-toast');
  var icon = document.getElementById('csc-toast-icon');
  var text = document.getElementById('csc-toast-text');
  if (!toast || !text) { alert(msg); return; }
  toast.style.background = (type === 'success')
    ? 'linear-gradient(135deg, #10b981, #059669)'
    : 'linear-gradient(135deg, #ef4444, #dc2626)';
  if (icon) icon.innerHTML = (type === 'success') ? '<i class="fa-solid fa-circle-check"></i>' : '<i class="fa-solid fa-circle-exclamation"></i>';
  text.innerText = msg;
  toast.style.right = '30px';
  setTimeout(function() { toast.style.right = '-400px'; }, 3500);
}

function showBeautifulToast(message, isError) {
  var toast = document.createElement('div');
  toast.innerHTML = (isError ? '<i class="fa-solid fa-circle-xmark"></i> ' : '<i class="fa-solid fa-circle-check"></i> ') + message;
  toast.style.cssText = 'position:fixed; bottom:30px; left:50%; transform:translateX(-50%); padding:12px 24px; border-radius:8px; font-weight:bold; font-size:14px; color:#fff; box-shadow:0 4px 15px rgba(0,0,0,0.2); z-index:999999; transition:opacity 0.4s ease; background:' + (isError ? '#e53e3e' : '#38a169') + ';';
  document.body.appendChild(toast);
  setTimeout(function() {
    toast.style.opacity = '0';
    setTimeout(function() { if (toast.parentNode) document.body.removeChild(toast); }, 400);
  }, 3000);
}
var showToastMessage = showBeautifulToast;

function copyText(text) {
  var cleanTxt = String(text || "").replace("ID: ", "").trim();
  navigator.clipboard.writeText(cleanTxt).then(function() { showToast("Copied: " + cleanTxt); });
}

function closeModal() {
  var modal = document.getElementById('custom-modal');
  if (modal) modal.style.display = 'none';
}

function showModalAlert(title, message, isError, onConfirm) {
  var modal = document.getElementById('custom-modal');
  var titleEl = document.getElementById('modal-title');
  var msgEl = document.getElementById('modal-msg');
  var iconEl = document.getElementById('modal-icon');
  var yesBtn = document.getElementById('modal-yes');
  var cancelBtn = document.getElementById('modal-cancel');
  if (!modal) { alert(message); return; }

  modal.style.zIndex = "999999";
  modal.style.display = 'flex';
  msgEl.innerHTML = message;

  if (onConfirm) {
    iconEl.innerHTML = '❓';
    titleEl.innerText = title || "Confirm Action";
    yesBtn.innerText = "Confirm";
    cancelBtn.style.display = 'block';
    yesBtn.onclick = function() { modal.style.display = 'none'; onConfirm(); };
  } else {
    iconEl.innerHTML = isError ? '❌' : '✅';
    titleEl.innerText = title || (isError ? "Error" : "Success");
    yesBtn.innerText = "OK";
    cancelBtn.style.display = 'none';
    yesBtn.onclick = function() { modal.style.display = 'none'; };
  }
}

function updateClock() {
  var now = new Date();
  var h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
  var ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  m = m < 10 ? '0' + m : m;
  s = s < 10 ? '0' + s : s;
  var timeEl = document.getElementById('top-live-time');
  if (timeEl) {
    var dateStr = now.toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
    timeEl.innerHTML = dateStr + ' <span style="color:#63b3ed; margin:0 8px;">|</span> ' + h + ':' + m + ':' + s + ' ' + ampm;
  }
}
setInterval(updateClock, 1000);

function getHeaderWithSync() {
  updateClock();
  return '<div class="dash-title-container"><div class="dash-top-logo"></div></div>' +
         '<div style="display:flex; align-items:center; gap:15px; flex-wrap:wrap;">' +
         '<div class="live-time-box"><i class="fa-regular fa-clock fa-spin" style="font-size:18px; color:#63b3ed;"></i> <span id="top-live-time"></span></div>' +
         '<div style="display:flex; flex-direction:column; gap:5px;">' +
         '<div class="sync-badge-csc"><i class="fa-solid fa-database"></i> CSC Sync: <span id="csc-sync-time">' + globalCscSync + '</span></div>' +
         '<div class="sync-badge-digi"><i class="fa-solid fa-wallet"></i> DigiPay Sync: <span id="digi-sync-time">' + globalDigipaySync + '</span></div>' +
         '</div></div>';
}

function exportGlobalCSV() {
  if (!currentExportData || currentExportData.length === 0) { showToast("No data to export!"); return; }
  var csv = currentExportData.map(function(row) {
    return row.map(function(cell) { return '"' + String(cell).replace(/"/g, '""') + '"'; }).join(",");
  }).join("\n");
  var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  var link = document.createElement("a");
  if (navigator.msSaveBlob) {
    navigator.msSaveBlob(blob, currentExportFilename + ".csv");
  } else {
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute("download", currentExportFilename + ".csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

// ============================================================
// 2. AUTHENTICATION, AUTO-LOGIN (MIDNIGHT EXPIRY) & NAVIGATION
// ============================================================
document.addEventListener("DOMContentLoaded", function() {
  var pinInput = document.getElementById("login-pin");
  if (pinInput) {
    pinInput.addEventListener("keypress", function(event) {
      if (event.key === "Enter") { event.preventDefault(); loginToApp(); }
    });
  }

  var savedUser = safeStorageGet('csc_session_user');
  var savedDate = safeStorageGet('csc_session_date');
  var todayDate = new Date().toDateString();

  if (savedUser && savedDate && savedDate === todayDate) {
    currentEmp = savedUser;
    var empBox = document.getElementById('login-emp');
    if (empBox) empBox.value = savedUser;
    var loginSec = document.getElementById('login-section');
    var appCont = document.getElementById('app-container');
    if (loginSec) loginSec.classList.add('hidden');
    if (appCont) appCont.classList.remove('hidden');
    var nEl = document.getElementById('user-display-name');
    if (nEl) nEl.innerText = savedUser;

    adjustSidebarMenu(savedUser);
    loadDashboard(savedUser);

    if (autoRefreshInterval) clearInterval(autoRefreshInterval);
    autoRefreshInterval = setInterval(function() { silentRefresh(savedUser); }, 15000);
  } else {
    try {
      localStorage.removeItem('csc_session_user');
      localStorage.removeItem('csc_session_date');
    } catch (e) {}
    var lastUser = safeStorageGet("csc_dm_user");
    var select = document.getElementById('login-emp');
    if (lastUser && select) select.value = lastUser;
  }
});

function loginToApp() {
  var name = document.getElementById('login-emp').value;
  var pin = document.getElementById('login-pin').value;
  var errBox = document.getElementById('login-error-msg');
  var errTxt = document.getElementById('login-error-text');
  var loginCard = document.querySelector('.login-box');
  if (errBox) errBox.style.display = 'none';

  function showInlineLoginError(msg) {
    if (errBox && errTxt) { errTxt.innerText = msg; errBox.style.display = 'flex'; }
    if (loginCard) { loginCard.classList.remove('login-shake'); void loginCard.offsetWidth; loginCard.classList.add('login-shake'); }
  }

  if (!name) { showInlineLoginError('దయచేసి మీ ప్రొఫైల్ సెలెక్ట్ చేయండి!'); return; }
  if (!pin) { showInlineLoginError('దయచేసి సెక్యూరిటీ PIN ఎంటర్ చేయండి!'); return; }

  var btn = document.getElementById('login-btn-main');
  var originalText = btn.innerHTML;
  btn.innerHTML = "<i class='fa-solid fa-spinner fa-spin'></i> Verifying...";
  btn.disabled = true;

  google.script.run
    .withSuccessHandler(function(res) {
      btn.innerHTML = originalText;
      btn.disabled = false;
      if (res && res.success) {
        currentLoginUser = name;
        safeStorageSet('csc_session_user', currentLoginUser);
        safeStorageSet('csc_session_date', new Date().toDateString());
        if (res.requirePasswordChange) {
          document.getElementById('new-pin-modal').style.display = 'flex';
          showModalAlert("Warning", "మీ అకౌంట్ భద్రత కోసం కొత్త PIN సెట్ చేసుకోండి.", true);
        } else {
          showModalAlert("Success", "లాగిన్ సక్సెస్! డాష్‌బోర్డ్ ఓపెన్ అవుతోంది...", false);
          setTimeout(function() { closeModal(); proceedToDashboard(); }, 800);
        }
      } else {
        showInlineLoginError((res && res.message) || "Invalid Security PIN! దయచేసి సరైన PIN ఎంటర్ చేయండి.");
        var pinInput = document.getElementById('login-pin');
        if (pinInput) { pinInput.value = ''; pinInput.focus(); }
      }
    })
    .withFailureHandler(function(err) {
      btn.innerHTML = originalText;
      btn.disabled = false;
      showModalAlert("Server Error", "సర్వర్ కనెక్ట్ అవ్వలేదు: " + err.message, true);
    })
    .verifyUserLogin(name, pin);
}

function saveNewPin() {
  var p1 = document.getElementById('setup-new-pin').value;
  var p2 = document.getElementById('setup-confirm-pin').value;
  if (!p1 || p1.length < 4) { showCustomAlert("PIN కనీసం 4 అంకెలు ఉండాలి!", "error"); return; }
  if (p1 !== p2) { showCustomAlert("రెండు PIN లు మ్యాచ్ అవ్వలేదు!", "error"); return; }
  var btn = document.getElementById('save-pin-btn');
  btn.innerHTML = "Saving...";
  google.script.run.withSuccessHandler(function(res) {
    if (res && res.success) {
      showCustomAlert("కొత్త PIN సేవ్ అయింది! లాగిన్ అవుతున్నాం...", "success");
      document.getElementById('new-pin-modal').style.display = 'none';
      setTimeout(proceedToDashboard, 1000);
    } else {
      btn.innerHTML = "Save & Login";
      showCustomAlert((res && res.message) || "Failed", "error");
    }
  }).updateUserPassword(currentLoginUser, p1);
}

function showForgotPinModal() {
  document.getElementById('forgot-pin-modal').style.display = 'flex';
}

function resetForgotPin() {
  var name = document.getElementById('forgot-name').value;
  var mob = document.getElementById('forgot-mobile').value;
  if (!name || !mob) { showCustomAlert("ప్రొఫైల్ మరియు మొబైల్ నెంబర్ ఎంటర్ చేయండి!", "error"); return; }
  var btn = document.getElementById('reset-pin-btn');
  btn.innerHTML = "Checking...";
  google.script.run.withSuccessHandler(function(res) {
    btn.innerHTML = "Reset PIN";
    if (res && res.success) {
      showCustomAlert("PIN '1234' కి రీసెట్ అయింది! 1234 తో లాగిన్ అవ్వండి.", "success");
      document.getElementById('forgot-pin-modal').style.display = 'none';
    } else {
      showCustomAlert((res && res.message) || "Failed", "error");
    }
  }).processForgotPassword(name, mob);
}

function proceedToDashboard() {
  try {
    var empEl = document.getElementById('login-emp');
    var pinEl = document.getElementById('login-pin');
    if (!empEl || !pinEl) return;
    var emp = empEl.value;
    if (!emp) { showToast("Please select Name!"); return; }
    safeStorageSet("csc_dm_user", emp);
    enterFullScreen();
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('app-container').classList.remove('hidden');
    var nEl = document.getElementById('user-display-name');
    if (nEl) nEl.innerText = emp;
    document.getElementById('my-sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('open');

    adjustSidebarMenu(emp);
    loadDashboard(emp);

    if (autoRefreshInterval) clearInterval(autoRefreshInterval);
    autoRefreshInterval = setInterval(function() { silentRefresh(emp); }, 15000);
  } catch (err) {
    alert("Login System Error. Please refresh.");
  }
}

function logout() {
  try {
    localStorage.removeItem('csc_session_user');
    localStorage.removeItem('csc_session_date');
    localStorage.removeItem('csc_dm_user');
  } catch (e) {}
  currentEmp = ""; cachedData = null; cachedAdminData = null; globalAvailable = []; currentAreaStatusFilter = "All";
  if (autoRefreshInterval) clearInterval(autoRefreshInterval);
  document.getElementById('app-container').classList.add('hidden');
  document.getElementById('login-section').classList.remove('hidden');
  document.getElementById('login-pin').value = '';
}

function enterFullScreen() {
  try {
    var docEl = document.documentElement;
    var req = docEl.requestFullscreen || docEl.mozRequestFullScreen || docEl.webkitRequestFullScreen || docEl.msRequestFullscreen;
    if (req) { req.call(docEl); document.getElementById('fullscreen-btn').innerHTML = '<i class="fa-solid fa-compress"></i>'; }
  } catch (e) {}
}

function toggleFullScreen() {
  try {
    var doc = document, docEl = doc.documentElement;
    var req = docEl.requestFullscreen || docEl.mozRequestFullScreen || docEl.webkitRequestFullScreen || docEl.msRequestFullscreen;
    var exit = doc.exitFullscreen || doc.mozCancelFullScreen || doc.webkitExitFullscreen || doc.msExitFullscreen;
    var btn = document.getElementById('fullscreen-btn');
    if (!doc.fullscreenElement && !doc.mozFullScreenElement && !doc.webkitFullscreenElement && !doc.msFullscreenElement) {
      if (req) { req.call(docEl); if (btn) btn.innerHTML = '<i class="fa-solid fa-compress"></i>'; }
    } else {
      if (exit) { exit.call(doc); if (btn) btn.innerHTML = '<i class="fa-solid fa-expand"></i>'; }
    }
  } catch (e) {}
}

function toggleSidebar() {
  document.getElementById('my-sidebar').classList.toggle('open');
  document.getElementById('sidebar-overlay').classList.toggle('open');
}

function updatePendingBadge() {
  var badge = document.getElementById('menu-pending-badge');
  if (!badge) return;
  var count = (cachedData && Array.isArray(cachedData.booked)) ? cachedData.booked.length : 0;
  if (count > 0) { badge.innerText = count; badge.style.display = 'inline-block'; }
  else { badge.innerText = ''; badge.style.display = 'none'; }
}
var updatePendingBadgeCount = updatePendingBadge;
setInterval(updatePendingBadge, 2000);

function adjustSidebarMenu(name) {
  var menuList = document.querySelector('.menu-list');
  if (!menuList) return;
  if (name === "Admin") {
    globalIsAdminMode = true;
    menuList.innerHTML =
      '<div class="menu-item active" id="tab-admin-overview" onclick="switchTab(\'admin-overview\')"><i class="fa-solid fa-chart-line" style="color:#4285F4;"></i> Admin Dashboard</div>' +
      '<div class="menu-item" id="tab-admin-directory" onclick="switchTab(\'admin-directory\')"><i class="fa-solid fa-address-book" style="color:#0F9D58;"></i> Master Directory</div>' +
      '<div class="menu-item" id="tab-team-performance" onclick="switchTab(\'team-performance\')"><i class="fa-solid fa-users-gear" style="color:#9C27B0;"></i> Team Performance</div>' +
      '<div class="menu-item" id="tab-service-performance" onclick="switchTab(\'service-performance\')"><i class="fa-solid fa-chart-column" style="color:#FF9800;"></i> Service Performance</div>' +
      '<div class="menu-item" id="tab-digipay-tracker" onclick="switchTab(\'digipay-tracker\')"><i class="fa-solid fa-wallet" style="color:#805ad5;"></i> DigiPay Follow-Up</div>' +
      '<div class="menu-item" id="tab-dropped-vles" onclick="switchTab(\'dropped-vles\')"><i class="fa-solid fa-triangle-exclamation" style="color:#e53e3e;"></i> DSP Inactive Alerts</div>' +
      '<div class="menu-item" id="tab-premium-vles" onclick="switchTab(\'premium-vles\')"><i class="fa-solid fa-crown" style="color:#d69e2e;"></i> Premium Services</div>' +
      '<div class="menu-item" id="tab-gp-mapping" onclick="switchTab(\'gp-mapping\')"><i class="fa-solid fa-map-location-dot" style="color:#38A169;"></i> 1GP - 1CSC Mapping</div>' +
      '<div class="menu-item" id="tab-mandal-performance" onclick="switchTab(\'mandal-performance\')"><i class="fa-solid fa-chart-column" style="color:#319795;"></i> Mandal Performance</div>' +
      '<div class="menu-item" id="tab-service-rankings" onclick="switchTab(\'service-rankings\')"><i class="fa-solid fa-trophy" style="color:#dd6b20;"></i> Top Performers</div>' +
      '<div class="menu-item" id="tab-vle-credentials" onclick="switchTab(\'vle-credentials\')"><i class="fa-solid fa-key" style="color:#0f766e;"></i> VLE Credentials</div>' +
      '<div class="menu-item" id="tab-missing-leads" onclick="switchTab(\'missing-leads\')"><i class="fa-solid fa-box-archive" style="color:#718096;"></i> Archived Leads</div>';
  } else {
    globalIsAdminMode = false;
    menuList.innerHTML =
      '<div class="menu-item active" id="tab-overview" onclick="switchTab(\'overview\')"><i class="fa-solid fa-chart-pie" style="color:#4285F4;"></i> DM Dashboard</div>' +
      '<div class="menu-item" id="tab-employee-directory" onclick="switchTab(\'employee-directory\')"><i class="fa-solid fa-magnifying-glass" style="color:#0F9D58;"></i> Search VLEs</div>' +
      '<div class="menu-item" id="tab-vledetails" onclick="switchTab(\'vledetails\')"><i class="fa-solid fa-thumbtack" style="color:#9C27B0;"></i> Assign Centers</div>' +
      '<div class="menu-item" id="tab-assigned" onclick="switchTab(\'assigned\')"><i class="fa-solid fa-clock" style="color:#FF9800;"></i> Pending Visits <span id="menu-pending-badge" style="display:none; background:#e53e3e; color:white; padding:2px 6px; border-radius:10px; font-size:10px; margin-left:auto; font-weight:800;"></span></div>' +
      '<div class="menu-item" id="tab-visit-history" onclick="switchTab(\'visit-history\')"><i class="fa-solid fa-clock-rotate-left" style="color:#E91E63;"></i> Visit History</div>' +
      '<div class="menu-item" id="tab-digipay-tracker" onclick="switchTab(\'digipay-tracker\')"><i class="fa-solid fa-wallet" style="color:#805ad5;"></i> DigiPay Follow-Up</div>' +
      '<div class="menu-item" id="tab-dropped-vles" onclick="switchTab(\'dropped-vles\')"><i class="fa-solid fa-triangle-exclamation" style="color:#e53e3e;"></i> DSP Inactive Alerts</div>' +
      '<div class="menu-item" id="tab-premium-vles" onclick="switchTab(\'premium-vles\')"><i class="fa-solid fa-crown" style="color:#d69e2e;"></i> Premium Services</div>' +
      '<div class="menu-item" id="tab-gp-mapping" onclick="switchTab(\'gp-mapping\')"><i class="fa-solid fa-map-location-dot" style="color:#38A169;"></i> 1GP - 1CSC Mapping</div>' +
      '<div class="menu-item" id="tab-service-performance" onclick="switchTab(\'service-performance\')"><i class="fa-solid fa-chart-column" style="color:#FF9800;"></i> Service Performance</div>' +
      '<div class="menu-item" id="tab-mandal-performance" onclick="switchTab(\'mandal-performance\')"><i class="fa-solid fa-chart-column" style="color:#319795;"></i> Mandal Performance</div>' +
      '<div class="menu-item" id="tab-service-rankings" onclick="switchTab(\'service-rankings\')"><i class="fa-solid fa-trophy" style="color:#dd6b20;"></i> Top Performers</div>' +
      '<div class="menu-item" id="tab-vle-credentials" onclick="switchTab(\'vle-credentials\')"><i class="fa-solid fa-key" style="color:#0f766e;"></i> VLE Credentials</div>' +
      '<div class="menu-item" id="tab-missing-leads" onclick="switchTab(\'missing-leads\')"><i class="fa-solid fa-box-archive" style="color:#718096;"></i> Archived Leads</div>';
  }
}

function switchTab(tabName) {
  currentTab = tabName;
  globalShowAllFlag = false;
  safeStorageSet("csc_active_tab", tabName);

  var items = document.querySelectorAll('.menu-item');
  for (var i = 0; i < items.length; i++) items[i].classList.remove('active');
  var targetTab = document.getElementById('tab-' + tabName);
  if (targetTab) targetTab.classList.add('active');

  if (window.innerWidth <= 768) {
    document.getElementById('my-sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('open');
  }

  var gpDiv = document.getElementById('gp-mapping');
  var dynamicDiv = document.getElementById('dynamic-content');

  if (tabName === 'gp-mapping') {
    if (dynamicDiv) dynamicDiv.style.display = 'none';
    if (gpDiv) gpDiv.style.display = 'block';
    loadGPMapping(typeof gpMasterData !== 'undefined' && gpMasterData && gpMasterData.length > 0);
    return;
  }

  if (gpDiv) gpDiv.style.display = 'none';
  if (dynamicDiv) dynamicDiv.style.display = 'block';

  if (tabName === 'vle-credentials') {
    renderVleCredentialsTab(globalIsAdminMode);
    return;
  }

  if (currentEmp !== "") {
    if (tabName === 'dropped-vles') renderDroppedVlesTab();
    else if (tabName === 'missing-leads') renderMissingLeadsTab();
    else if (tabName === 'digipay-tracker') renderDigipayFollowUpTab();
    else if (currentEmp === "Admin" && cachedAdminData !== null) renderAdminTab();
    else if (cachedData !== null) renderCurrentTab();
  }
}

function getSyncLoaderHtml() {
  return '<div class="csc-sync-backdrop"><div class="csc-loader-card"><div class="csc-orbit-wrap"><div class="csc-core-badge">CSC</div><div class="csc-orbit-ring"><div class="csc-orbit-icon csc-icon-1"><i class="fa-solid fa-wallet"></i></div><div class="csc-orbit-icon csc-icon-2"><i class="fa-solid fa-train"></i></div><div class="csc-orbit-icon csc-icon-3"><i class="fa-solid fa-shield-halved"></i></div><div class="csc-orbit-icon csc-icon-4"><i class="fa-solid fa-fingerprint"></i></div></div></div><div style="font-size:17px; font-weight:800; color:#1e3c72; letter-spacing:0.3px;">Syncing Workspace...</div><div style="font-size:12px; color:#64748b; margin-top:4px; font-weight:600;">Loading services &amp; records</div></div></div>';
}

function renderActiveDashboardView(isViewAdmin) {
  if (currentTab === 'vle-credentials') renderVleCredentialsTab(isViewAdmin);
  else if (currentTab === 'digipay-tracker') renderDigipayFollowUpTab();
  else if (currentTab === 'missing-leads') renderMissingLeadsTab();
  else if (currentTab === 'dropped-vles') renderDroppedVlesTab();
  else if (isViewAdmin) renderAdminTab();
  else renderCurrentTab();
}

function handleBackendResponse(res, contentDiv, isViewAdmin) {
  try {
    if (!res || res === "undefined") throw new Error("No data received from server. Please wait or reload.");
    var finalRes = (typeof res === 'string') ? safeParseJSON(res) : res;
    if (!finalRes || !finalRes.success) throw new Error((finalRes && finalRes.error) || "Backend failed to fetch data.");

    globalCscSync = finalRes.cscSync || finalRes.lastSync || "No data yet";
    globalDigipaySync = finalRes.digipaySync || "No data yet";

    try { localStorage.setItem('csc_fast_cache_' + currentEmp, JSON.stringify(finalRes)); }
    catch (storageErr) { try { localStorage.removeItem('csc_fast_cache_' + currentEmp); } catch (e) {} }

    if (isViewAdmin) {
      cachedAdminData = finalRes.data;
      hashAdminAll = getHash(cachedAdminData.allVLEs);
      hashAdminComp = getHash(cachedAdminData.allCompleted);
    } else {
      cachedData = finalRes.data;
      globalAvailable = finalRes.data.available;
      hashEmpAvail = getHash(globalAvailable);
      hashEmpBooked = getHash(cachedData.booked);
      hashEmpComp = getHash(cachedData.completed);
      updatePendingBadge();
    }
    renderActiveDashboardView(isViewAdmin);
  } catch (e) {
    if (contentDiv) {
      contentDiv.innerHTML = "<div style='text-align:center; padding:50px 20px;'><i class='fa-solid fa-triangle-exclamation' style='font-size:50px; color:#e53e3e; margin-bottom:15px;'></i><br><b style='color:#1e293b; font-size:18px;'>System Error</b><br><br><span style='color:#64748b; font-size:14px;'>" + e.message + "</span><br><br><button onclick='loadDashboard(\"" + currentEmp + "\", true)' class='btn-primary' style='width:auto; margin-top:15px;'>Try Again</button></div>";
    }
  }
}

// ============================================================
// INSTANT-LOAD PHONE CACHE (INDEXEDDB — UNLIMITED STORAGE)
// ============================================================
function cscOpenIdb(cb) {
  try {
    var req = indexedDB.open('CSC_Vizag_FastDB', 1);
    req.onupgradeneeded = function(e) {
      var db = e.target.result;
      if (!db.objectStoreNames.contains('cache')) db.createObjectStore('cache');
    };
    req.onsuccess = function(e) { cb(e.target.result); };
    req.onerror = function() { cb(null); };
  } catch (e) { cb(null); }
}

function cscIdbGet(key, cb) {
  cscOpenIdb(function(db) {
    if (!db) { cb(null); return; }
    try {
      var tx = db.transaction('cache', 'readonly');
      var r = tx.objectStore('cache').get(key);
      r.onsuccess = function() { cb(r.result || null); };
      r.onerror = function() { cb(null); };
    } catch (e) { cb(null); }
  });
}

function cscIdbSet(key, val) {
  cscOpenIdb(function(db) {
    if (!db) return;
    try {
      var tx = db.transaction('cache', 'readwrite');
      tx.objectStore('cache').put(val, key);
    } catch (e) {}
  });
}

function loadDashboard(employeeName, showLoader) {
  currentEmp = employeeName;
  var contentDiv = document.getElementById('dynamic-content');
  if (!contentDiv) return;
  globalShowAllFlag = false;
  var savedTab = safeStorageGet("csc_active_tab");
  var isAdm = (employeeName === "Admin");
  var cacheKey = 'csc_fast_cache_' + employeeName;

  // Delay Visit History background call so main dashboard loads first
  setTimeout(function() {
    google.script.run.withSuccessHandler(function(resStr) {
      var res = (typeof resStr === 'string') ? safeParseJSON(resStr) : resStr;
      if (res && res.success) window.globalVisitHistoryCache = res.data;
    }).getEmployeeVisitHistory('All Time', 'All Time');
  }, 3000);

  if (savedTab === 'gp-mapping') {
    switchTab('gp-mapping');
    if (isAdm) {
      google.script.run.withSuccessHandler(function(res) { cachedAdminData = (typeof res === 'string' ? safeParseJSON(res) : res).data; }).getAdminDashboardData();
    } else {
      google.script.run.withSuccessHandler(function(res) { cachedData = (typeof res === 'string' ? safeParseJSON(res) : res).data; }).getDashboardData(employeeName);
    }
    return;
  }

  var adminAllowed = ['admin-overview', 'admin-directory', 'admin-location', 'team-performance', 'service-performance', 'mandal-performance', 'service-rankings', 'dropped-vles', 'premium-vles', 'digipay-tracker', 'vle-credentials', 'missing-leads'];
  currentTab = isAdm
    ? ((savedTab && adminAllowed.indexOf(savedTab) !== -1) ? savedTab : "admin-overview")
    : ((savedTab && savedTab !== 'admin-overview' && savedTab !== 'admin-directory') ? savedTab : "overview");

  var activeEl = document.getElementById('tab-' + currentTab);
  if (activeEl) {
    document.querySelectorAll('.menu-item').forEach(function(el) { el.classList.remove('active'); });
    activeEl.classList.add('active');
  }

  var renderedFromCache = false;
  if (showLoader !== false) {
    cscIdbGet(cacheKey, function(pData) {
      if (pData && pData.success && pData.data) {
        if (isAdm) cachedAdminData = pData.data;
        else { cachedData = pData.data; globalAvailable = pData.data.available; }
        globalCscSync = pData.cscSync || pData.lastSync || "No data yet";
        globalDigipaySync = pData.digipaySync || "No data yet";
        renderedFromCache = true;
        renderActiveDashboardView(isAdm);
      } else {
        contentDiv.innerHTML = getSyncLoaderHtml();
      }
    });
  }

  var onDone = function(resStr) {
    var toPass = typeof resStr === 'string' ? resStr : JSON.stringify(resStr);
    try {
      var parsed = typeof resStr === 'string' ? safeParseJSON(resStr) : resStr;
      if (parsed && parsed.success && parsed.data) cscIdbSet(cacheKey, parsed);
    } catch (e) {}
    handleBackendResponse(toPass, contentDiv, isAdm);
  };

  var onFail = function() {
    if (showLoader !== false && !renderedFromCache) {
      contentDiv.innerHTML = "<div style='text-align:center; padding:50px 20px;'><i class='fa-solid fa-wifi' style='font-size:50px; color:#e53e3e; margin-bottom:15px;'></i><br><b style='color:#1e293b; font-size:18px;'>Connection Lost</b><br><button onclick='loadDashboard(\"" + currentEmp + "\", true)' class='btn-primary' style='width:auto; margin-top:15px;'>Retry</button></div>";
    }
  };

  if (isAdm) google.script.run.withSuccessHandler(onDone).withFailureHandler(onFail).getAdminDashboardData();
  else google.script.run.withSuccessHandler(onDone).withFailureHandler(onFail).getDashboardData(employeeName);
}

function silentRefresh(emp) {
  var isModalOpen = ['edit-vle-modal', 'wa-modal', 'add-vle-modal'].some(function(id) {
    var el = document.getElementById(id);
    return el && el.style.display === 'flex';
  });
  var onRes = function(res, isAdm) {
    var r = typeof res === 'string' ? safeParseJSON(res) : res;
    if (!r || !r.success) return;
    var newDataStr = JSON.stringify(r.data);
    if (newDataStr === lastDataString) return;
    lastDataString = newDataStr;
    if (isAdm) cachedAdminData = r.data;
    else { cachedData = r.data; globalAvailable = r.data.available; }
    globalCscSync = r.cscSync || r.lastSync || "No data yet";
    globalDigipaySync = r.digipaySync || "No data yet";
    var cscEl = document.getElementById('csc-sync-time');
    var digiEl = document.getElementById('digi-sync-time');
    if (cscEl) cscEl.innerHTML = globalCscSync;
    if (digiEl) digiEl.innerHTML = globalDigipaySync;
    if (!isModalOpen) {
      if (isAdm) {
        if (currentTab === 'admin-directory') filterDirectoryTable();
        else if (currentTab === 'premium-vles') filterPremiumTable(true);
        else if (currentTab === 'service-performance') generateServicePerformanceReport();
        else if (currentTab === 'mandal-performance') generateMandalPerformanceReport(true);
      } else {
        if (currentTab === 'vledetails') filterCenters();
        else if (currentTab === 'employee-directory') filterEmployeeDirectory();
        else if (currentTab === 'premium-vles') filterPremiumTable(false);
        else if (currentTab === 'service-performance') generateServicePerformanceReport();
      }
    }
  };

  if (emp === 'Admin') google.script.run.withSuccessHandler(function(res) { onRes(res, true); }).getAdminDashboardData();
  else google.script.run.withSuccessHandler(function(res) { onRes(res, false); }).getDashboardData(emp);
}

function resetFilters(type) {
  if (type === 'admin-location') {
    document.getElementById('districtSelect').value = "";
    document.getElementById('mandalSelect').innerHTML = '<option value="">-- Select Mandal --</option>';
    currentAreaStatusFilter = 'All';
    filterAreaReports();
  } else if (type === 'admin-dir' || type === 'emp-dir' || type === 'vle-dir') {
    var pfx = type === 'admin-dir' ? 'dir' : (type === 'emp-dir' ? 'empDir' : 'vleDir');
    if (document.getElementById(pfx + 'DistrictSelect')) document.getElementById(pfx + 'DistrictSelect').value = "";
    if (document.getElementById(pfx + 'MandalSelect')) document.getElementById(pfx + 'MandalSelect').innerHTML = '<option value="">-- Select Mandal --</option>';
    if (document.getElementById(pfx + 'SearchBox')) document.getElementById(pfx + 'SearchBox').value = "";
    if (document.getElementById('searchBox') && type === 'vle-dir') document.getElementById('searchBox').value = "";
    var cat = document.getElementById(pfx + 'CategorySelect') || document.getElementById('vleCategorySelect') || document.getElementById('empCategorySelect');
    if (cat) cat.value = "ALL";
    var mon = document.getElementById(pfx + 'MonthSelect');
    if (mon) mon.value = "FY";
    globalShowAllFlag = false;
    if (type === 'admin-dir') filterDirectoryTable();
    else if (type === 'emp-dir') filterEmployeeDirectory();
    else filterCenters();
  } else if (type === 'rankings') {
    document.getElementById('rankingMonthSelect').value = "FY";
    document.getElementById('rankingServiceSelect').value = "";
    document.getElementById('ranking-results-area').innerHTML = '<div style="text-align:center; padding:40px; background:#fff; border-radius:15px; color:#94a3b8; font-weight:600; border:1px dashed #cbd5e1;">Select a service to view Top VLEs.</div>';
  } else if (type === 'premium') {
    if (document.getElementById('premiumServiceFilterSelect')) document.getElementById('premiumServiceFilterSelect').value = "";
    if (document.getElementById('premiumSearchBox')) document.getElementById('premiumSearchBox').value = "";
    filterPremiumTable(globalIsAdminMode);
  }
}

function toggleDroppedVlesFilter() {
  isDroppedFilterActive = !isDroppedFilterActive;
  var btn = document.getElementById('btn-dropped-dm') || document.getElementById('btn-dropped-admin');
  if (isDroppedFilterActive) {
    if (btn) { btn.innerHTML = '<i class="fa-solid fa-filter-circle-xmark"></i> Clear Dropout Filter'; btn.style.background = '#e53e3e'; btn.style.color = 'white'; }
    showToast("Filtering VLEs: 100+ Txns in past 5 Years, but 0 Txns in FY26!");
  } else {
    if (btn) { btn.innerHTML = '<i class="fa-solid fa-user-minus"></i> Dropped VLEs'; btn.style.background = 'transparent'; btn.style.color = '#e53e3e'; }
  }
  if (currentTab === 'employee-directory') filterEmployeeDirectory();
  else if (currentTab === 'admin-directory') filterDirectoryTable();
}

// Fetch global DigiPay report date on load
google.script.run.withSuccessHandler(function(date) {
  window.globalDigipayDate = date;
}).getGlobalDate();
// ============================================================
// 3. TRANSACTION STATS, BADGES, GRADES & HISTORY HELPERS
// ============================================================
function getTxnStatsForMonth(c, monthVal) {
  var csc = parseInt(c.cscTx, 10) || 0, irctc = parseInt(c.irctcTx, 10) || 0, ins = parseInt(c.insTx, 10) || 0, insA = Number(c.insAmt) || 0;
  var digiObj = safeParseJSON(c.digipayTx);
  var digi = 0;
  var searchM = (monthVal && monthVal !== 'FY') ? monthVal.toLowerCase().trim() : "fy";

  if (searchM !== "fy") {
    var keys = Object.keys(digiObj);
    for (var k = 0; k < keys.length; k++) {
      if (keys[k] === searchM || (keys[k].indexOf(searchM) !== -1 && keys[k].indexOf('amount') === -1)) {
        digi = digiObj[keys[k]] || 0;
        break;
      }
    }
  } else {
    digi = digiObj.fy || 0;
  }

  if (monthVal && monthVal !== 'FY') {
    var r = safeParseJSON(c.serviceDetails);
    csc = 0; irctc = 0; ins = 0; insA = 0;
    if (r && r.monthly) {
      var actualKey = Object.keys(r.monthly).find(function(k) { return k.toLowerCase() === searchM; });
      if (actualKey && r.monthly[actualKey]) {
        var m = r.monthly[actualKey];
        csc = m.cscTx || 0; irctc = m.irctcTx || 0; ins = m.insTx || 0; insA = m.insAmt || 0;
      }
    }
  }
  return { csc: csc, digi: digi, irctc: irctc, ins: ins, insA: insA };
}

function getMonthDropdownHtml(id, onchangeAction, srcData) {
  var uniqueMonths = [];
  if (srcData) {
    srcData.forEach(function(v) {
      var rawJson = safeParseJSON(v.serviceDetails);
      if (rawJson && rawJson.months) {
        rawJson.months.forEach(function(m) {
          var mFormat = m.trim().toLowerCase().replace(/\b\w/g, function(ch) { return ch.toUpperCase(); });
          if (uniqueMonths.indexOf(mFormat) === -1) uniqueMonths.push(mFormat);
        });
      }
    });
  }
  uniqueMonths.sort(function(a, b) {
    var mOrder = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
    var aP = a.split(" "), bP = b.split(" ");
    if (aP.length !== 2 || bP.length !== 2) return 0;
    var aY = parseInt(aP[1], 10), bY = parseInt(bP[1], 10);
    return (aY !== bY) ? (aY - bY) : ((mOrder[aP[0].toLowerCase()] || 0) - (mOrder[bP[0].toLowerCase()] || 0));
  });

  var html = '<select id="' + id + '" onchange="' + onchangeAction + '" class="modern-search" style="padding:10px; border-radius:8px;">';
  html += '<option value="FY">Total FY (Year)</option>';
  uniqueMonths.forEach(function(m) { html += '<option value="' + m + '">' + m + '</option>'; });
  return html + '</select>';
}

function getPremiumBadges(str) {
  if (!str) return '';
  var res = '';
  str.split(/[,&]/).forEach(function(part) {
    var s = part.trim().toUpperCase();
    if (s) res += '<span class="premium-badge"><i class="fa-solid fa-crown" style="margin-right:3px;"></i>' + s + '</span>';
  });
  return res;
}

function getOperatorBadge(opDataStr) {
  if (!opDataStr || opDataStr.trim() === '' || opDataStr === 'undefined' || opDataStr === 'null') return '';
  if (opDataStr.indexOf('9155') !== -1) return '';
  var safeData = opDataStr.replace(/'/g, "\\'").replace(/"/g, '&quot;');
  return '<span onclick="event.stopPropagation(); showModalAlert(\'Operator Transactions\', \'' + safeData + '\', false)" style="background: linear-gradient(135deg, #f6ad55 0%, #dd6b20 100%); color: white; padding: 3px 8px; border-radius: 6px; font-size: 10px; font-weight: 900; margin-left: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; box-shadow: 0 2px 5px rgba(221,107,32,0.4);" title="View Operator Txns"><i class="fa-solid fa-users-gear"></i> Op</span>';
}

function getVleTypeBadge(typeStr) {
  if (!typeStr || typeStr.trim() === "") return '';
  var t = typeStr.toUpperCase(), res = '';
  if (t.indexOf("SBI") !== -1) res += '<span class="sbi-badge"><i class="fa-solid fa-building-columns" style="margin-right:3px;"></i>SBI CSP</span>';
  if (t.indexOf("DIGILAXMI") !== -1) res += '<span style="background: linear-gradient(135deg, #f87171 0%, #dc2626 100%); color: white; padding: 3px 8px; border-radius: 8px; font-size: 10px; font-weight: 800; margin-right: 5px; margin-top: 5px; display: inline-block;"><i class="fa-solid fa-star" style="margin-right:3px;"></i>Digilaxmi</span>';
  if (t.indexOf("NEW VLE") !== -1) res += '<span style="background: linear-gradient(135deg, #34d399 0%, #059669 100%); color: white; padding: 3px 8px; border-radius: 8px; font-size: 10px; font-weight: 800; margin-right: 5px; margin-top: 5px; display: inline-block;"><i class="fa-solid fa-user-plus" style="margin-right:3px;"></i>New VLE</span>';
  if (t.indexOf("OLD VLE") !== -1) res += '<span style="background: linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%); color: white; padding: 3px 8px; border-radius: 8px; font-size: 10px; font-weight: 800; margin-right: 5px; margin-top: 5px; display: inline-block;"><i class="fa-solid fa-user-check" style="margin-right:3px;"></i>Old VLE</span>';
  if (t.indexOf("GSWS") !== -1) res += '<span style="background: linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%); color: white; padding: 3px 8px; border-radius: 8px; font-size: 10px; font-weight: 800; margin-right: 5px; margin-top: 5px; display: inline-block;"><i class="fa-solid fa-building-user" style="margin-right:3px;"></i>GSWS</span>';
  if (res === '' && t !== 'SBI CSP') res += '<span style="background: linear-gradient(135deg, #94a3b8 0%, #64748b 100%); color: white; padding: 3px 8px; border-radius: 8px; font-size: 10px; font-weight: 800; margin-right: 5px; margin-top: 5px; display: inline-block;">' + typeStr + '</span>';
  return res;
}

function getLastVisitHtml(c) {
  var dateStr = c.lastVisit || c.lastVisitDate;
  var visitedBy = c.lastVisitedBy;
  var remark = c.remarks || "No Status";
  var pvStatus = c['Physical Verification Status'] || "";
  var isUnverified = pvStatus.toString().toLowerCase().indexOf('never') !== -1 || pvStatus.toString().toLowerCase().indexOf('unverified') !== -1;
  var pvCount = Number(pvStatus) || 0;

  var countBadge = pvCount > 0
    ? '<span style="background:#e2e8f0; color:#1e3c72; padding:3px 8px; border-radius:6px; font-size:10px; font-weight:900; border:1px solid #cbd5e1;">Visits: ' + pvCount + '</span>'
    : (isUnverified ? '<span style="background:#fed7d7; color:#c53030; padding:3px 8px; border-radius:6px; font-size:10px; font-weight:900; border:1px solid #fc8181; animation: pulseGlow 2s infinite;">Unverified</span>' : '');

  if (dateStr && dateStr !== "") {
    var byStr = (visitedBy && visitedBy !== "") ? " by " + visitedBy : "";
    var statusColor = remark === "Visited" ? "#15803d" : (remark === "Today Closed" ? "#dd6b20" : (remark === "Address Changed" ? "#3182ce" : "#c53030"));
    var redText = '<div style="font-size:11.5px; color:#c53030; font-weight:800;"><i class="fa-solid fa-clock-rotate-left" style="margin-right:4px;"></i>' + dateStr + byStr + '<br><span style="color:' + statusColor + '; font-size:12px; margin-top:4px; display:inline-block;"><i class="fa-solid fa-thumbtack"></i> Status: ' + remark + '</span></div>';
    var histBtn = '<div onclick="fetchHistoryInline(this, \'' + c.vleId + '\')" style="color:#3182ce; font-size:10px; font-weight:800; cursor:pointer; text-decoration:underline; margin-top:6px; display:inline-block;">View Past History</div>';
    var histBox = '<div class="inline-history-box" style="display:none; margin-top:8px; padding:10px; background:#f8fafc; border-radius:8px; border:1px solid #e2e8f0; font-size:11px;"></div>';
    return '<div style="margin-top:10px; display:flex; justify-content:space-between; align-items:flex-start;"><div>' + redText + histBtn + histBox + '</div><div>' + countBadge + '</div></div>';
  }
  return '<div style="margin-top:10px; display:flex; justify-content:space-between; align-items:center;"><div style="font-size:11px; color:#718096; font-weight:600;"><i class="fa-regular fa-calendar-xmark"></i> Not visited recently</div>' + countBadge + '</div>';
}

function fetchHistoryInline(btn, vleId) {
  var container = btn.nextElementSibling;
  if (container.style.display === 'block') { container.style.display = 'none'; btn.innerHTML = 'View Past History'; return; }
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Loading...';

  google.script.run
    .withSuccessHandler(function(resStr) {
      var res = (typeof resStr === 'string') ? safeParseJSON(resStr) : resStr;
      var visits = (res && res.data) ? res.data.filter(function(v) { return String(v.vleId) === String(vleId); }) : [];
      if (visits.length === 0) {
        container.innerHTML = '<div style="color:#718096; font-style:italic; text-align:center;">No older records found in history.</div>';
      } else {
        var hHtml = '<div style="max-height:120px; overflow-y:auto; padding-right:4px;" class="custom-scrollbar">';
        visits.reverse().forEach(function(v) {
          var bColor = v.status === "Visited" ? "#38a169" : (v.status === "Today Closed" ? "#dd6b20" : (v.status === "Address Changed" ? "#3182ce" : "#e53e3e"));
          hHtml += '<div style="border-left:3px solid ' + bColor + '; padding-left:8px; margin-bottom:8px;"><div style="color:#4a5568; font-weight:800; font-size:10px;">' + v.date + '</div><div style="color:' + bColor + '; font-weight:800; font-size:11px;">' + v.status + ' <span style="color:#94a3b8; font-size:9px;">(' + v.employeeName + ')</span></div></div>';
        });
        container.innerHTML = hHtml + '</div>';
      }
      container.style.display = 'block';
      btn.innerHTML = 'Hide History';
    })
    .withFailureHandler(function() { btn.innerHTML = 'View Past History'; alert("Error loading history."); })
    .getEmployeeVisitHistory('All Time', 'All Time');
}

function getIrctcHTML(id, txns) {
  var val = String(id || "").trim(), tNum = parseInt(txns, 10) || 0, low = val.toLowerCase();
  var isReg = (val !== "" && low !== "no" && low.indexOf("not reg") === -1 && val !== "0");
  if (isReg || tNum > 0) {
    var disp = isReg ? val : "Registered";
    return '<div style="line-height:1.4;"><span onclick="copyText(\'' + disp + '\')" style="color:#15803d; font-weight:800; font-size:12px; cursor:pointer;" title="Copy ID">' + disp + '</span><br><span style="font-size:11px; color:#64748b; font-weight:700;">' + tNum + ' Txns</span></div>';
  }
  return '<div style="line-height:1.4;"><span style="color:#e53e3e; font-weight:800; font-size:11px;">Not Reg</span><br><span style="font-size:11px; color:#64748b; font-weight:700;">0 Txns</span></div>';
}

function getInsHTML(reg, txns, amt) {
  var val = String(reg || "").trim(), tNum = parseInt(txns, 10) || 0, tAmt = parseInt(amt, 10) || 0, low = val.toLowerCase();
  var isReg = (val !== "" && low !== "no" && low.indexOf("not reg") === -1 && val !== "0");
  if (isReg || tNum > 0) {
    return '<div style="line-height:1.4;"><span style="color:#15803d; font-weight:800; font-size:12px;">Registered</span><br><span style="font-size:11px; color:#64748b; font-weight:700;">' + tNum + ' Txns (₹' + tAmt.toLocaleString('en-IN') + ')</span></div>';
  }
  return '<div style="line-height:1.4;"><span style="color:#e53e3e; font-weight:800; font-size:11px;">Not Reg</span><br><span style="font-size:11px; color:#64748b; font-weight:700;">0 Txns</span></div>';
}

function getTransactionBox(c, monthVal) {
  var s = getTxnStatsForMonth(c, monthVal);
  return '<div class="tx-container">' +
    '<div class="tx-row"><div class="tx-label"><i class="fa-solid fa-building-columns"></i> CSC Txns</div><div class="tx-value"><span style="font-size:18px; color:#1e3c72; font-weight:900;">' + s.csc + '</span></div></div>' +
    '<div class="tx-row"><div class="tx-label"><i class="fa-solid fa-wallet"></i> DigiPay Txns</div><div class="tx-value"><span style="font-size:18px; color:#1e3c72; font-weight:900;">' + s.digi + '</span></div></div>' +
    '<div class="tx-row" style="align-items:flex-start;"><div class="tx-label"><i class="fa-solid fa-train"></i> IRCTC</div><div class="tx-value" style="text-align:right;">' + getIrctcHTML(c.irctcId, s.irctc) + '</div></div>' +
    '<div class="tx-row" style="border:none; align-items:flex-start;"><div class="tx-label"><i class="fa-solid fa-shield-halved"></i> Insurance</div><div class="tx-value" style="text-align:right;">' + getInsHTML(c.insReg, s.ins, s.insA) + '</div></div>' +
    '</div>';
}

function getTableTxnSummary(c, monthVal) {
  var s = getTxnStatsForMonth(c, monthVal);
  var irVal = String(c.irctcId || "").trim(), irLow = irVal.toLowerCase();
  var isIrReg = (irVal !== "" && irLow !== "no" && irLow.indexOf("not reg") === -1 && irVal !== "0");
  var inVal = String(c.insReg || "").trim(), inLow = inVal.toLowerCase();
  var isInReg = (inVal !== "" && inLow !== "no" && inLow.indexOf("not reg") === -1 && inVal !== "0");
  return '<div style="font-size:11px; line-height:1.6; border:1px solid #edf2f7; border-radius:8px; padding:8px; background:#fff; min-width:240px;">' +
    '<div style="display:flex; justify-content:space-between; border-bottom:1px dashed #e2e8f0; margin-bottom:4px; padding-bottom:4px;">' +
    '<span style="color:#64748b; font-weight:800;">CSC Txns: <br><b style="color:#1e3c72; font-size:16px;">' + s.csc + '</b></span>' +
    '<span style="color:#64748b; font-weight:800;">DigiPay Txns: <br><b style="color:#1e3c72; font-size:16px;">' + s.digi + '</b></span></div>' +
    '<div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span style="color:#4a5568; font-weight:700;">IRCTC: <b style="' + (isIrReg || s.irctc > 0 ? 'color:#15803d;' : 'color:#e53e3e;') + '">' + (isIrReg ? irVal : "Not Reg") + ' (' + s.irctc + ' Txns)</b></span></div>' +
    '<div style="display:flex; justify-content:space-between;"><span style="color:#4a5568; font-weight:700;">INS: <b style="' + (isInReg || s.ins > 0 ? 'color:#15803d;' : 'color:#e53e3e;') + '">' + (isInReg ? "Registered" : "Not Reg") + ' (' + s.ins + ' Txns / ₹' + s.insA.toLocaleString('en-IN') + ')</b></span></div>' +
    '</div>';
}

function getVleGradeBadgeHtml(txns) {
  var grade = 'Z', color = '#dc2626', bg = '#fee2e2';
  if (txns > 500) { grade = 'A+'; color = '#15803d'; bg = '#dcfce7'; }
  else if (txns >= 251) { grade = 'A'; color = '#16a34a'; bg = '#e6fffa'; }
  else if (txns >= 101) { grade = 'B'; color = '#1d4ed8'; bg = '#dbeafe'; }
  else if (txns >= 21) { grade = 'C'; color = '#b45309'; bg = '#fef3c7'; }
  else if (txns >= 1) { grade = 'D'; color = '#ea580c'; bg = '#ffedd5'; }
  return '<span style="padding: 4px 8px; border-radius: 8px; font-weight: 900; font-size: 11px; color:' + color + '; background:' + bg + '; border: 1px solid ' + color + ';">' + grade + '</span>';
}

function applyGradeFilter(grade) {
  window.activeGradeFilter = grade;
  if (typeof filterEmployeeDirectory === 'function' && document.getElementById('emp-directory-results')) filterEmployeeDirectory(true);
  if (typeof filterDirectoryTable === 'function' && document.getElementById('directory-table-area')) filterDirectoryTable();
}

function generateGradeSummaryChartHtml(vleList, selectedMonth) {
  var counts = { 'A+': 0, 'A': 0, 'B': 0, 'C': 0, 'D': 0, 'Z': 0 };
  var gradeMonth = (selectedMonth === 'FY' || !selectedMonth) ? getCurrentMonthStr() : selectedMonth;
  vleList.forEach(function(v) {
    var txns = Number(getTxnStatsForMonth(v, gradeMonth).csc) || 0;
    if (txns > 500) counts['A+']++; else if (txns >= 251) counts['A']++; else if (txns >= 101) counts['B']++;
    else if (txns >= 21) counts['C']++; else if (txns >= 1) counts['D']++; else counts['Z']++;
  });

  var cfg = [
    { key: 'A+', label: 'A+ (>500)', color: '#15803d', bg: '#dcfce7' },
    { key: 'A', label: 'A (251-500)', color: '#16a34a', bg: '#e6fffa' },
    { key: 'B', label: 'B (101-250)', color: '#1d4ed8', bg: '#dbeafe' },
    { key: 'C', label: 'C (21-100)', color: '#b45309', bg: '#fef3c7' },
    { key: 'D', label: 'D (1-20)', color: '#ea580c', bg: '#ffedd5' },
    { key: 'Z', label: 'Z (0 Txns)', color: '#dc2626', bg: '#fee2e2' }
  ];
  var curF = window.activeGradeFilter || 'ALL';
  var html = '<div style="margin-bottom: 25px;"><strong style="color: #1e3c72; font-size: 13px; display: block; margin-bottom: 12px; font-weight:800;"><i class="fa-solid fa-chart-pie"></i> DISTRICT VLE GRADE BREAKDOWN (' + gradeMonth.toUpperCase() + ')';
  if (curF !== 'ALL') html += '<span onclick="applyGradeFilter(\'ALL\')" class="hover-lift" style="cursor:pointer; color:#b91c1c; font-size:11px; float:right; background:#fee2e2; padding:4px 10px; border-radius:6px; border:1px solid #f87171;"><i class="fa-solid fa-xmark"></i> Clear Grade Filter</span>';
  html += '</strong><div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 12px;">';
  cfg.forEach(function(g) {
    var isSel = (curF === g.key);
    html += '<div onclick="applyGradeFilter(\'' + g.key + '\')" class="hover-lift" style="cursor:pointer; background:' + g.bg + '; border:' + (isSel ? '3px' : '1px') + ' solid ' + g.color + '; padding:12px; border-radius:12px; text-align:center; opacity:' + (curF !== 'ALL' && !isSel ? '0.4' : '1') + ';"><div style="font-size:22px; font-weight:900; color:' + g.color + ';">' + counts[g.key] + '</div><div style="font-size:11px; font-weight:800; color:#4a5568; margin-top:4px;">' + g.label + '</div></div>';
  });
  return html + '</div></div>';
}

// ============================================================
// 4. WHATSAPP MODALS (SINGLE & DROPOUT)
// ============================================================
function openWaModal(mobile, name, isZeroTxn, isAppreciation, serviceName, txnCount, amtVal, monthVal, recoveryAmt) {
  waTargetMobile = mobile; waTargetName = name;
  document.getElementById('wa-preview-top').innerText = "నమస్కారం *" + name + "* గారు,";
  document.getElementById('wa-preview-bottom').innerText = "Regards,\n*" + currentEmp + "*\nDistrict Manager, CSC\nVisakhapatnam";
  var txtArea = document.getElementById('wa-custom-text');
  var recValue = Number(recoveryAmt) || 0;

  if (recValue > 0) {
    txtArea.value = "మీ శిశు ఆధార్ సెంటర్‌కు సంబంధించిన *₹" + recValue.toLocaleString('en-IN') + "/-* రికవరీ బకాయి ఇంకా పెండింగ్‌లో ఉంది. మీ ఐడీ డీయాక్టివేట్ కాకుండా ఉండేందుకు దయచేసి ఈ మొత్తాన్ని వెంటనే క్లియర్ చేసి, మనీ యాడ్ చేసిన స్క్రీన్‌షాట్ మాకు పంపగలరు.\n\nధన్యవాదాలు!";
  } else if (isAppreciation) {
    var valStr = (amtVal > 0) ? (txnCount + " లావాదేవీలు మరియు మొత్తం ₹" + Number(amtVal).toLocaleString('en-IN') + " వ్యాపారము") : (txnCount + " లావాదేవీలు");
    var timeStr = (!monthVal || monthVal === 'FY') ? "ఈ సంవత్సరంలో" : "ఈ నెలలో (" + monthVal.toUpperCase() + ")";
    txtArea.value = timeStr + " *" + serviceName + "* సేవల్లో " + valStr + " తో అత్యుత్తమ ప్రతిభ కనబరిచి టాప్ VLE గా నిలిచినందుకు మీకు హృదయపూర్వక శుభాకాంక్షలు! ఇదే ఉత్సాహంతో మీ సేవలు కొనసాగించాలని కోరుకుంటున్నాము.";
  } else if (isZeroTxn) {
    var tStr = (monthVal === 'FY') ? "ఈ సంవత్సరంలో" : (!monthVal ? "ఈ నెలలో" : "ఈ నెలలో (" + monthVal.toUpperCase() + ")");
    txtArea.value = tStr + " మీ సెంటర్ నుండి ఇంకా ఎలాంటి ట్రాన్సాక్షన్స్ జరగలేదని గమనించాము. దయచేసి వెంటనే ఏదైనా సర్వీస్ లో ట్రాన్సాక్షన్ చేసి మీ ఐడీ ని యాక్టివ్ గా ఉంచుకోగలరు.\n\n*గమనిక: లేనిచో మీ ఐడీ డీయాక్టివేట్ అయ్యే ప్రమాదం ఉంది.*";
  } else {
    txtArea.value = safeStorageGet("wa_custom_msg") || "దయచేసి మీరు సెంటర్‌లో అందుబాటులో ఉండగలరు.";
  }
  document.getElementById('wa-modal').style.display = 'flex';
}

function openDropoutWaModal(mobile, name, pastMonthLabel, pastTxns, pastAmt, inactiveDesc, lastTxnMonth) {
  waTargetMobile = mobile; waTargetName = name;
  document.getElementById('wa-preview-top').innerText = "నమస్కారం *" + name + "* గారు,";
  document.getElementById('wa-preview-bottom').innerText = "Regards,\n*" + currentEmp + "*\nDistrict Manager, CSC\nVisakhapatnam";
  var txtArea = document.getElementById('wa-custom-text');
  var amtStr = Number(pastAmt) > 0 ? " మరియు ₹" + Number(pastAmt).toLocaleString('en-IN') + " వ్యాపారం" : "";
  var lastStr = (lastTxnMonth && lastTxnMonth !== "No Record") ? " (చివరి ట్రాన్సాక్షన్: *" + lastTxnMonth + "*)" : "";
  txtArea.value = (Number(pastTxns) > 0)
    ? ("మీరు " + pastMonthLabel + " లో *" + pastTxns + "* లావాదేవీలు" + amtStr + " చేశారు" + lastStr + ". కానీ " + inactiveDesc + " మీ సెంటర్ నుండి ఇంకా ఎలాంటి ట్రాన్సాక్షన్స్ జరగలేదని గమనించాము.\n\nదయచేసి వెంటనే ఏదైనా సర్వీస్ లో ఒక ట్రాన్సాక్షన్ చేసి మీ ఐడీ ని యాక్టివ్ గా ఉంచుకోగలరు. ట్రాన్సాక్షన్ చేసిన వెంటనే *స్క్రీన్ షాట్ మాకు షేర్ చేయవలెను*.\n\n*గమనిక: లేనిచో మీ ఐడీ డీయాక్టివేట్ అయ్యే ప్రమాదం ఉంది.*")
    : ("గత కొంత కాలంగా మీ సెంటర్ నుండి ఎలాంటి లావాదేవీలు జరగలేదని గమనించాము" + lastStr + ".\n\nదయచేసి వెంటనే ఏదైనా సర్వీస్ లో ఒక ట్రాన్సాక్షన్ చేసి మీ ఐడీ ని యాక్టివ్ గా ఉంచుకోగలరు. ట్రాన్సాక్షన్ చేసిన వెంటనే *స్క్రీన్ షాట్ మాకు షేర్ చేయవలెను*.\n\n*గమనిక: లేనిచో మీ ఐడీ డీయాక్టివేట్ అయ్యే ప్రమాదం ఉంది.*");
  document.getElementById('wa-modal').style.display = 'flex';
}

function sendWaMsg() {
  var customTxt = document.getElementById('wa-custom-text').value;
  if (customTxt.indexOf("ట్రాన్సాక్షన్స్ జరగలేదని") === -1 && customTxt.indexOf("హృదయపూర్వక శుభాకాంక్షలు") === -1 && customTxt.indexOf("రికవరీ బకాయి") === -1) {
    safeStorageSet("wa_custom_msg", customTxt);
  }
  var fullMsg = "నమస్కారం *" + waTargetName + "* గారు,\n\n" + customTxt + "\n\nRegards,\n*" + currentEmp + "*\nDistrict Manager, CSC\nVisakhapatnam";
  window.open("whatsapp://send?phone=91" + waTargetMobile + "&text=" + encodeURIComponent(fullMsg), "_blank");
  document.getElementById('wa-modal').style.display = 'none';
}

// ============================================================
// 5. EDIT / ADD VLE MODALS & LIVE GPS CAPTURE
// ============================================================
function openEditModal(vleId) {
  var v = null;
  if (cachedAdminData && cachedAdminData.allVLEs) v = cachedAdminData.allVLEs.find(function(i) { return String(i.vleId).trim() === String(vleId).trim(); });
  if (!v && cachedData && cachedData.allVLEs) v = cachedData.allVLEs.find(function(i) { return String(i.vleId).trim() === String(vleId).trim(); });
  if (!v) { alert("VLE Details Not Found in System!"); return; }

  document.getElementById('edit-vle-id').value = v.vleId || "";
  document.getElementById('edit-mobile').value = v.mobile || "";
  document.getElementById('edit-village').value = v.village || "";
  document.getElementById('edit-recovery').value = v.recoveryPending || "0";
  if (document.getElementById('edit-lat')) document.getElementById('edit-lat').value = v.lat || "";
  if (document.getElementById('edit-lng')) document.getElementById('edit-lng').value = v.lng || "";
  if (document.getElementById('edit-gps-address')) document.getElementById('edit-gps-address').value = v.address || "";
  if (document.getElementById('edit-gps-pincode')) document.getElementById('edit-gps-pincode').value = v.pincode || "";

  var st = document.getElementById('edit-gps-status');
  var gpsBtn = document.querySelector('button[onclick="captureEditVleGps()"]');
  var hasTeamGps = (v.lat && String(v.lat).trim() !== "" && v.lng && String(v.lng).trim() !== "" && String(v.address || "").indexOf("[GPS]") !== -1);

  if (hasTeamGps) {
    if (st) st.innerHTML = '<span style="color:#15803d;">✅ మన టీమ్ GPS & అడ్రస్ ఇప్పటికే సేవ్ అయ్యాయి! (మళ్లీ క్యాప్చర్ అవసరం లేదు)</span>';
    if (gpsBtn) { gpsBtn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Re-capture GPS'; gpsBtn.style.setProperty('background', '#d97706', 'important'); }
  } else {
    if (st) st.innerHTML = '';
    if (gpsBtn) { gpsBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Capture GPS'; gpsBtn.style.setProperty('background', '#059669', 'important'); }
  }
  var oldConfirm = document.getElementById('gps-recapture-confirm');
  if (oldConfirm) oldConfirm.style.display = 'none';
  document.getElementById('edit-vle-modal').style.display = 'flex';
}

function captureEditVleGps() {
  var st = document.getElementById('edit-gps-status');
  var addrEl = document.getElementById('edit-gps-address');
  var pinEl = document.getElementById('edit-gps-pincode');
  if (!navigator.geolocation) { if (st) st.innerHTML = '<span style="color:#dc2626;">GPS not supported.</span>'; return; }

  var curLat = document.getElementById('edit-lat').value.trim();
  var curLng = document.getElementById('edit-lng').value.trim();
  var curAddr = addrEl ? addrEl.value.trim() : "";

  if (curLat && curLng && curAddr.indexOf("[GPS]") !== -1 && !window._forceGpsRecapture) {
    var confirmBox = document.getElementById('gps-recapture-confirm');
    if (!confirmBox) {
      confirmBox = document.createElement('div');
      confirmBox.id = 'gps-recapture-confirm';
      confirmBox.style.cssText = 'margin-top:8px; padding:10px; background:#fffbeb; border:1px solid #f59e0b; border-radius:8px; font-size:12px; color:#78350f;';
      confirmBox.innerHTML = '<div style="font-weight:700; margin-bottom:8px;">GPS & అడ్రస్ ఇప్పటికే మన టీమ్ సేవ్ చేసింది. మళ్లీ కొత్తగా క్యాప్చర్ చేయాలా?</div><div style="display:flex; gap:8px;"><button type="button" id="btn-confirm-recapture" style="background:#d97706; color:#fff; border:none; padding:6px 12px; border-radius:6px; font-size:12px; font-weight:700; cursor:pointer;">Yes, Re-capture</button><button type="button" id="btn-cancel-recapture" style="background:#e2e8f0; color:#334155; border:none; padding:6px 12px; border-radius:6px; font-size:12px; font-weight:700; cursor:pointer;">Cancel</button></div>';
      if (st && st.parentNode) st.parentNode.insertBefore(confirmBox, st.nextSibling);
    } else confirmBox.style.display = 'block';
    document.getElementById('btn-confirm-recapture').onclick = function() { confirmBox.style.display = 'none'; window._forceGpsRecapture = true; captureEditVleGps(); window._forceGpsRecapture = false; };
    document.getElementById('btn-cancel-recapture').onclick = function() { confirmBox.style.display = 'none'; };
    return;
  }

  if (st) st.innerHTML = '<span style="color:#2563eb;"><i class="fa-solid fa-spinner fa-spin"></i> Capturing live location...</span>';
  navigator.geolocation.getCurrentPosition(function(pos) {
    var lat = pos.coords.latitude.toFixed(6), lng = pos.coords.longitude.toFixed(6);
    document.getElementById('edit-lat').value = lat;
    document.getElementById('edit-lng').value = lng;
    if (st) st.innerHTML = '<span style="color:#2563eb;"><i class="fa-solid fa-spinner fa-spin"></i> GPS వచ్చింది! అడ్రస్ లోడ్ అవుతోంది...</span>';
    if (addrEl) addrEl.value = ''; if (pinEl) pinEl.value = '';

    google.script.run
      .withSuccessHandler(function(res) {
        if (res && res.success && res.address) {
          if (addrEl) addrEl.value = res.address.indexOf("[GPS]") !== -1 ? res.address : (res.address + " [GPS]");
          if (pinEl) pinEl.value = res.pincode || '';
          if (st) st.innerHTML = '<span style="color:#15803d;">✅ GPS & అడ్రస్ క్యాప్చర్ అయ్యాయి! Save నొక్కండి.</span>';
        } else if (st) st.innerHTML = '<span style="color:#d97706;">⚠️ GPS వచ్చింది, అడ్రస్ దొరకలేదు.</span>';
      })
      .withFailureHandler(function() { if (st) st.innerHTML = '<span style="color:#d97706;">⚠️ GPS వచ్చింది, అడ్రస్ లోడ్ అవ్వలేదు.</span>'; })
      .getAddressFromCoords(lat, lng);
  }, function() {
    if (st) st.innerHTML = '<span style="color:#dc2626;">❌ Location permission denied or GPS off.</span>';
  }, { enableHighAccuracy: true, timeout: 10000 });
}

function saveVleEditsDirect() {
  var vleId = document.getElementById('edit-vle-id').value;
  var mobile = document.getElementById('edit-mobile').value;
  var village = document.getElementById('edit-village').value;
  var recovery = document.getElementById('edit-recovery').value;
  var lat = document.getElementById('edit-lat') ? document.getElementById('edit-lat').value.trim() : "";
  var lng = document.getElementById('edit-lng') ? document.getElementById('edit-lng').value.trim() : "";
  var gpsAddress = document.getElementById('edit-gps-address') ? document.getElementById('edit-gps-address').value.trim() : "";
  if (gpsAddress !== "" && gpsAddress.indexOf("[GPS]") === -1) gpsAddress += " [GPS]";
  var gpsPincode = document.getElementById('edit-gps-pincode') ? document.getElementById('edit-gps-pincode').value.trim() : "";

  if (document.getElementById('edit-gps-address')) document.getElementById('edit-gps-address').value = "";
  if (document.getElementById('edit-gps-pincode')) document.getElementById('edit-gps-pincode').value = "";
  if (document.getElementById('edit-gps-status')) document.getElementById('edit-gps-status').innerHTML = "";
  document.getElementById('edit-vle-modal').style.display = 'none';
  showToast("Saving details to Google Sheet...");

  google.script.run
    .withSuccessHandler(function(msg) {
      showModalAlert(msg.indexOf("Error") !== -1 ? "Update Failed" : "Update Successful", msg, msg.indexOf("Error") !== -1);
      silentRefresh(globalIsAdminMode ? "Admin" : currentEmp);
    })
    .withFailureHandler(function(err) { showModalAlert("Network Error", err.message, true); })
    .updateVleDetails(vleId, mobile, village, recovery, lat, lng, gpsAddress, gpsPincode);
}

function openAddVleModal() {
  ['add-vle-id', 'add-vle-name', 'add-mobile', 'add-village', 'add-premium'].forEach(function(id) {
    if (document.getElementById(id)) document.getElementById(id).value = "";
  });
  var allData = (cachedAdminData && cachedAdminData.allVLEs) || (cachedData && cachedData.allVLEs) || [];
  var uniqueDists = [];
  allData.forEach(function(v) { var d = (v.district || "").trim(); if (d && uniqueDists.indexOf(d) === -1) uniqueDists.push(d); });
  uniqueDists.sort();
  var distHtml = '<option value="">-- Select District --</option>';
  uniqueDists.forEach(function(d) { distHtml += '<option value="' + d + '">' + d + '</option>'; });
  if (document.getElementById('add-district')) document.getElementById('add-district').innerHTML = distHtml;
  if (document.getElementById('add-mandal')) document.getElementById('add-mandal').innerHTML = '<option value="">-- Select Mandal --</option>';
  if (document.getElementById('add-vle-modal')) document.getElementById('add-vle-modal').style.display = 'flex';
}

function updateAddVleMandals() {
  var selDist = document.getElementById('add-district').value;
  var mandalDd = document.getElementById('add-mandal');
  mandalDd.innerHTML = '<option value="">-- Select Mandal --</option>';
  if (!selDist) return;
  var allData = (cachedAdminData && cachedAdminData.allVLEs) || (cachedData && cachedData.allVLEs) || [];
  var uniqueMandals = [];
  allData.forEach(function(v) {
    if (String(v.district || "").trim() === selDist && v.mandal && uniqueMandals.indexOf(v.mandal.trim()) === -1) uniqueMandals.push(v.mandal.trim());
  });
  uniqueMandals.sort();
  var mHtml = '<option value="">-- Select Mandal --</option>';
  uniqueMandals.forEach(function(m) { mHtml += '<option value="' + m + '">' + m + '</option>'; });
  mandalDd.innerHTML = mHtml;
}

function saveNewVleDirect() {
  var vId = (document.getElementById('add-vle-id').value || "").trim();
  var vName = (document.getElementById('add-vle-name').value || "").trim();
  var mob = (document.getElementById('add-mobile').value || "").trim();
  var dist = (document.getElementById('add-district').value || "").trim();
  var man = (document.getElementById('add-mandal').value || "").trim();
  var vill = (document.getElementById('add-village').value || "").trim();
  var prem = (document.getElementById('add-premium').value || "").trim();

  if (!vId || !vName || !mob || !dist || !man) { showModalAlert("Missing Details", "దయచేసి VLE ID, Name, Mobile, District మరియు Mandal తప్పనిసరిగా ఇవ్వండి!", true); return; }
  if (vId.length !== 12) { showModalAlert("Invalid CSC ID", "CSC ID కచ్చితంగా 12 అంకెలు ఉండాలి!", true); return; }
  if (mob.length !== 10) { showModalAlert("Invalid Mobile", "మొబైల్ నంబర్ కచ్చితంగా 10 అంకెలు ఉండాలి!", true); return; }

  var loader = document.getElementById('full-screen-loader');
  if (loader) loader.style.display = 'flex';
  google.script.run.withSuccessHandler(function(msg) {
    if (loader) loader.style.display = 'none';
    if (document.getElementById('add-vle-modal')) document.getElementById('add-vle-modal').style.display = 'none';
    var isErr = msg.indexOf("Error") !== -1 || msg.indexOf("సేవ్ అవ్వలేదు") !== -1;
    showModalAlert(isErr ? "Failed to Add VLE" : "VLE Added", msg, isErr);
    silentRefresh(globalIsAdminMode ? "Admin" : currentEmp);
  }).withFailureHandler(function(err) {
    if (loader) loader.style.display = 'none';
    showModalAlert("Network Error", err.message, true);
  }).addNewVleRecord(vId, vName, mob, dist, man, vill, prem);
}

// ============================================================
// 6. VLE SERVICE-WISE REPORT MODAL & IMAGE EXPORT
// ============================================================
function openServiceModalEmp(vleId) {
  var allSources = [];
  if (cachedData) {
    if (cachedData.allVLEs) allSources = allSources.concat(cachedData.allVLEs);
    if (cachedData.available) allSources = allSources.concat(cachedData.available);
  }
  if (globalAvailable) allSources = allSources.concat(globalAvailable);
  if (window.currentEmpDirList) allSources = allSources.concat(window.currentEmpDirList);
  if (window.currentVleDirList) allSources = allSources.concat(window.currentVleDirList);
  if (cachedAdminData && cachedAdminData.allVLEs) allSources = allSources.concat(cachedAdminData.allVLEs);

  var vle = allSources.find(function(item) { return item && String(item.vleId) === String(vleId); });
  if (!vle) return;

  currentModalVle = vle;
  document.getElementById('modal-vle-name').innerText = vle.vleName;
  document.getElementById('modal-vle-id').innerText = "CSC ID: " + vle.vleId;

  var mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var d = new Date(), cM = d.getMonth(), cY = d.getFullYear(), sY = (cM < 3) ? cY - 1 : cY;
  var dMonths = [];
  for (var i = 0; i < 12; i++) {
    var m = (3 + i) % 12, y = sY + Math.floor((3 + i) / 12);
    dMonths.push(mNames[m] + " " + y);
    if (m === cM && y === cY) break;
  }
  var curMonthDef = mNames[cM] + " " + cY;
  var dummySrv = [{ service: "- No Transactions -", name: "- No Transactions -", fyTxn: 0, fyAmt: 0, txns: 0, amount: 0, monthData: {} }];
  var rawJson = safeParseJSON(vle.serviceDetails);

  if (rawJson && !Array.isArray(rawJson) && rawJson.months) {
    currentParsedJson = rawJson;
    currentParsedJson.months = dMonths;
    if (!currentParsedJson.fy) currentParsedJson.fy = {};
    if (!currentParsedJson.fy.services || currentParsedJson.fy.services.length === 0) currentParsedJson.fy.services = dummySrv;
    if (!currentParsedJson.monthly) currentParsedJson.monthly = {};
    dMonths.forEach(function(mon) {
      if (!currentParsedJson.monthly[mon]) currentParsedJson.monthly[mon] = {};
      if (!currentParsedJson.monthly[mon].services || currentParsedJson.monthly[mon].services.length === 0) currentParsedJson.monthly[mon].services = dummySrv;
    });
  } else {
    var dummyMonthly = {};
    dMonths.forEach(function(mon) { dummyMonthly[mon] = { cscTx: 0, digipayTx: 0, irctcTx: 0, insTx: 0, insAmt: 0, services: dummySrv }; });
    currentParsedJson = { months: dMonths, fy: { cscTx: vle.cscTx || 0, digipayTx: vle.digipayTx || 0, irctcTx: vle.irctcTx || 0, insTx: vle.insTx || 0, insAmt: vle.insAmt || 0, services: dummySrv }, monthly: dummyMonthly, services: dummySrv };
  }
  renderModalDynamic(curMonthDef);

  // Last Transaction Badge in Modal Header
  (function() {
    var idEl = document.getElementById('modal-vle-id');
    if (!idEl) return;
    var oldWrap = document.getElementById('modal-last-txn-wrap');
    if (oldWrap) oldWrap.remove();

    var lastMonth = "", lastCount = 0, lastServices = [];
    for (var j = dMonths.length - 1; j >= 0; j--) {
      var mKey = dMonths[j], st = getTxnStatsForMonth(vle, mKey);
      var totN = (Number(st.csc) || 0) + (Number(st.digi) || 0) + (Number(st.irctc) || 0) + (Number(st.ins) || 0);
      if (totN > 0) {
        lastMonth = mKey; lastCount = totN;
        if (Array.isArray(currentParsedJson.services)) {
          currentParsedJson.services.forEach(function(sv) {
            var nm = String(sv.service || sv.name || "").trim();
            if (!nm || nm === "- No Transactions -") return;
            var md = sv.monthData && (sv.monthData[mKey] || sv.monthData[mKey.toLowerCase()]);
            var mCnt = (md && typeof md === 'object') ? Number(md.txns || md.txn || md.count || 0) : Number(md || 0);
            if (mCnt > 0 && lastServices.indexOf(nm) === -1) lastServices.push(nm);
          });
        }
        if (lastServices.length === 0) {
          if (st.csc > 0) lastServices.push("CSC (" + st.csc + ")");
          if (st.digi > 0) lastServices.push("DigiPay (" + st.digi + ")");
        }
        lastServices = lastServices.slice(0, 2);
        break;
      }
    }

    var wrap = document.createElement('div');
    wrap.id = 'modal-last-txn-wrap'; wrap.style.cssText = 'margin-top:8px;';
    var badge = document.createElement('span');
    badge.style.cssText = 'display:inline-flex; align-items:center; gap:6px; flex-wrap:wrap; font-size:12px; font-weight:700; padding:5px 11px; border-radius:20px;';

    if (lastMonth) {
      badge.style.cssText += 'background:#fef3c7; color:#92400e; border:1px solid #fcd34d; cursor:pointer;';
      badge.innerHTML = '<i class="fa-solid fa-bolt"></i> Last Txn: ' + lastMonth + ' (' + lastCount + ' Txns' + (lastServices.length ? ' • ' + lastServices.join(', ') : '') + ') <span style="text-decoration:underline; margin-left:4px;">View ↗</span>';
      badge.onclick = function() { renderModalDynamic(lastMonth); };
    } else {
      var hist = safeParseJSON(vle.historicalData), lastFy = "", lastFyCnt = 0;
      if (hist) {
        ['FY27', 'FY26', 'FY25', 'FY24', 'FY23', 'FY22', 'FY21'].some(function(fk) {
          if ((Number(hist[fk]) || 0) > 0) { lastFy = fk; lastFyCnt = Number(hist[fk]); return true; }
          return false;
        });
      }
      if (lastFy) {
        badge.style.cssText += 'background:rgba(255,255,255,0.18); color:#fff; border:1px solid rgba(255,255,255,0.35);';
        badge.innerHTML = '<i class="fa-solid fa-clock-rotate-left"></i> Last Txn: ' + lastFy + ' (' + lastFyCnt + ' Txns)';
      } else {
        badge.style.cssText += 'background:rgba(239,68,68,0.25); color:#fecaca; border:1px solid rgba(252,165,165,0.4);';
        badge.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Last Txn: No Transactions';
      }
    }
    wrap.appendChild(badge);
    idEl.parentNode.insertBefore(wrap, idEl.nextSibling);
  })();
  document.getElementById('vle-service-modal').style.display = 'flex';
}
function openServiceModal(vleId) { openServiceModalEmp(vleId); }
function closeServiceModal() { document.getElementById('vle-service-modal').style.display = 'none'; }

function renderModalDynamic(selectedMonth) {
  if (selectedMonth === 'FY27') selectedMonth = 'FY';
  var totals = Object.assign({}, selectedMonth === 'FY' ? currentParsedJson.fy : (currentParsedJson.monthly[selectedMonth] || {}));
  var digiStats = getTxnStatsForMonth(currentModalVle, selectedMonth);
  var digiAmt = 0;
  try {
    var dObj = JSON.parse(currentModalVle.digipayTx || "{}");
    digiAmt = (selectedMonth === 'FY') ? (Number(dObj.fyAmount) || 0) : (Number(dObj[selectedMonth.toLowerCase().trim() + " amount"]) || 0);
  } catch (e) {}

  var filteredServices = [], totalAmt = 0, totalSrvTxns = 0;
  (currentParsedJson.services || []).forEach(function(s) {
    var txn = (selectedMonth === 'FY') ? s.fyTxn : (s.monthData && s.monthData[selectedMonth] ? s.monthData[selectedMonth].txn : 0);
    var amt = (selectedMonth === 'FY') ? s.fyAmt : (s.monthData && s.monthData[selectedMonth] ? s.monthData[selectedMonth].amt : 0);
    if (txn > 0 || amt > 0) {
      filteredServices.push({ service: s.service, product: s.product, txns: Number(txn) || 0, amount: Number(amt) || 0 });
      totalAmt += Number(amt) || 0;
      totalSrvTxns += Number(txn) || 0;
    }
  });

  var isPastFy = !!(selectedMonth && selectedMonth.indexOf("FY2") === 0 && selectedMonth !== "FY27");
  if (isPastFy) {
    filteredServices = []; totals.cscTx = 0; totals.irctcTx = 0; totals.insTx = 0; digiStats = { digi: 0 }; digiAmt = 0; totalAmt = 0; totalSrvTxns = 0;
    var hist = safeParseJSON(currentModalVle.historicalData);
    if (hist) {
      totals.cscTx = Number(hist[selectedMonth]) || 0;
      (hist["services_" + selectedMonth] || []).forEach(function(s) {
        var tN = Number(s.txns) || 0, aN = Number(s.amount) || 0;
        filteredServices.push({ service: s.service, product: s.product, amount: aN, txns: tN });
        totalAmt += aN;
        totalSrvTxns += tN;
        var u = String(s.service || "").toUpperCase();
        if (u.indexOf('IRCTC') > -1 || u.indexOf('TICKET') > -1) totals.irctcTx += tN;
        if (u.indexOf('INSURANCE') > -1 || u.indexOf('PREMIUM') > -1) totals.insTx += tN;
      });
    }
  }

  var periodMap = {
    FY: 'CURRENT FY (FY27)', FY26: 'FY26 (2025-26)', FY25: 'FY25 (2024-25)',
    FY24: 'FY24 (2023-24)', FY23: 'FY23 (2022-23)', FY22: 'FY22 (2021-22)', FY21: 'FY21 (2020-21)'
  };
  var periodBadgeTxt = periodMap[selectedMonth] || String(selectedMonth || '').toUpperCase();

  var dropDown = '<select data-auto-set="true" onchange="renderModalDynamic(this.value)" style="padding:6px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:12.5px; font-weight:800; color:#1e3c72; background:#ebf8ff; cursor:pointer; max-width:100%;">' +
    '<option value="FY"' + (selectedMonth === 'FY' ? ' selected' : '') + '>CURRENT FY (FY27)</option>' +
    '<option value="FY26"' + (selectedMonth === 'FY26' ? ' selected' : '') + '>FY26 (2025-26)</option>' +
    '<option value="FY25"' + (selectedMonth === 'FY25' ? ' selected' : '') + '>FY25 (2024-25)</option>' +
    '<option value="FY24"' + (selectedMonth === 'FY24' ? ' selected' : '') + '>FY24 (2023-24)</option>' +
    '<option value="FY23"' + (selectedMonth === 'FY23' ? ' selected' : '') + '>FY23 (2022-23)</option>' +
    '<option value="FY22"' + (selectedMonth === 'FY22' ? ' selected' : '') + '>FY22 (2021-22)</option>' +
    '<option value="FY21"' + (selectedMonth === 'FY21' ? ' selected' : '') + '>FY21 (2020-21)</option>';
  currentParsedJson.months.forEach(function(m) {
    dropDown += '<option value="' + m + '"' + (selectedMonth === m ? ' selected' : '') + '>' + m.toUpperCase() + '</option>';
  });
  dropDown += '</select>';

  var viewTitle = selectedMonth === 'FY' ? 'Current FY (FY27)' : (isPastFy ? (selectedMonth + ' Summary') : 'Monthly View');
  var locLine = [currentModalVle.district, currentModalVle.mandal, currentModalVle.village].filter(Boolean).join(' › ');

  var sHtml = '<div id="print-modal-area" style="background:#fff; padding:14px; box-sizing:border-box; width:100%; font-family:inherit;">' +
    // Executive Banner Header (visible ONLY in downloaded HD Report Image)
    '<div id="print-header" style="display:none; background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%); color:#fff; padding:18px 22px; border-radius:14px; margin-bottom:18px;">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:14px;">' +
        '<div>' +
          '<div style="font-size:10px; font-weight:800; letter-spacing:1.4px; color:#93c5fd; text-transform:uppercase; margin-bottom:4px;">CSC WORKSPACE PRO • PERFORMANCE REPORT</div>' +
          '<div style="font-size:22px; font-weight:900; color:#ffffff; line-height:1.2;">' + currentModalVle.vleName + '</div>' +
          '<div style="font-size:12px; font-weight:700; color:#cbd5e1; margin-top:4px;">CSC ID: ' + currentModalVle.vleId + (locLine ? ('  •  ' + locLine) : '') + '</div>' +
        '</div>' +
        '<div style="background:rgba(255,255,255,0.14); border:1px solid rgba(255,255,255,0.28); padding:8px 14px; border-radius:10px; text-align:center; white-space:nowrap;">' +
          '<div style="font-size:9px; font-weight:800; color:#fde68a; letter-spacing:0.8px;">REPORT PERIOD</div>' +
          '<div style="font-size:13.5px; font-weight:900; color:#ffffff; margin-top:2px;">' + periodBadgeTxt + '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    // Interactive Controls Row (hidden during HD image download)
    '<div class="no-img-print" style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:14px;">' +
      '<div style="font-size:12px; font-weight:800; color:#64748b; text-transform:uppercase;">' + viewTitle + '</div>' +
      '<div>' + dropDown + '</div>' +
    '</div>' +

    // 4 Executive KPI Cards
    '<div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; margin-bottom:16px; text-align:center;">' +
      '<div style="background:#f8fafc; border:1px solid #e2e8f0; border-top:3px solid #1d4ed8; padding:10px 4px; border-radius:11px;"><div style="font-size:18px; font-weight:900; color:#1e3a8a;">' + Number(totals.cscTx || 0).toLocaleString('en-IN') + '</div><div style="font-size:9.5px; font-weight:800; color:#64748b; margin-top:2px;">CSC TXNS</div></div>' +
      '<div style="background:#f8fafc; border:1px solid #e2e8f0; border-top:3px solid #16a34a; padding:8px 4px; border-radius:11px;"><div style="font-size:18px; font-weight:900; color:#15803d;">' + Number(digiStats.digi || 0).toLocaleString('en-IN') + '</div><div style="font-size:9.5px; font-weight:800; color:#64748b;">DIGIPAY</div><div style="font-size:10px; font-weight:900; color:#15803d; margin-top:2px;">₹' + Math.round(digiAmt).toLocaleString('en-IN') + '</div></div>' +
      '<div style="background:#f8fafc; border:1px solid #e2e8f0; border-top:3px solid #d97706; padding:10px 4px; border-radius:11px;"><div style="font-size:18px; font-weight:900; color:#b45309;">' + Number(totals.irctcTx || 0).toLocaleString('en-IN') + '</div><div style="font-size:9.5px; font-weight:800; color:#64748b; margin-top:2px;">IRCTC</div></div>' +
      '<div style="background:#f8fafc; border:1px solid #e2e8f0; border-top:3px solid #7c3aed; padding:10px 4px; border-radius:11px;"><div style="font-size:18px; font-weight:900; color:#6d28d9;">' + Number(totals.insTx || 0).toLocaleString('en-IN') + '</div><div style="font-size:9.5px; font-weight:800; color:#64748b; margin-top:2px;">INSURANCE</div></div>' +
    '</div>' +

    // Service Table (Clean Left/Right/Center Alignment)
    '<div style="border:1px solid #e2e8f0; border-radius:12px; overflow:hidden; margin-bottom:16px;">' +
    '<table class="no-mob-cards vle-rep-table" style="width:100%; table-layout:fixed; border-collapse:collapse; margin:0;">' +
      '<thead style="background:#f1f5f9;"><tr>' +
        '<th style="padding:10px 12px; text-align:left; font-size:11.5px; font-weight:800; color:#334155;">Service / Product</th>' +
        '<th style="padding:10px 10px; text-align:right; font-size:11.5px; font-weight:800; color:#334155; width:108px;">Amount (₹)</th>' +
        '<th style="padding:10px 8px; text-align:center; font-size:11.5px; font-weight:800; color:#334155; width:64px;">Txns</th>' +
      '</tr></thead><tbody>';

  if (filteredServices.length === 0) {
    var emptyMsg = (isPastFy && Number(totals.cscTx) > 0)
      ? ('<b>' + Number(totals.cscTx).toLocaleString('en-IN') + ' CSC Txns</b> recorded in ' + selectedMonth + '<br><span style="font-size:11px; color:#94a3b8;">(Service-wise breakup not uploaded for this year)</span>')
      : 'No transactions found.';
    sHtml += '<tr><td colspan="3" style="text-align:center !important; padding:18px 10px; color:#64748b; font-size:12.5px;">' + emptyMsg + '</td></tr>';
  } else {
    filteredServices.sort(function(a, b) { return b.txns - a.txns; });
    filteredServices.forEach(function(s, idx) {
      var prodHtml = (s.product && String(s.product).trim() && String(s.product).trim() !== String(s.service).trim())
        ? '<div style="font-size:11px; color:#64748b; margin-top:2px; line-height:1.25;">' + s.product + '</div>'
        : '';
      sHtml += '<tr style="background:' + (idx % 2 === 0 ? '#ffffff' : '#f8fafc') + ';">' +
        '<td style="padding:9px 12px; border-bottom:1px solid #edf2f7; word-break:break-word;"><div style="font-weight:800; color:#0f172a; font-size:12.5px; line-height:1.3;">' + s.service + '</div>' + prodHtml + '</td>' +
        '<td style="padding:9px 10px; border-bottom:1px solid #edf2f7; text-align:right; font-weight:800; font-size:12.5px; color:#15803d; white-space:nowrap;">' + Math.round(Number(s.amount || 0)).toLocaleString('en-IN') + '</td>' +
        '<td style="padding:9px 8px; border-bottom:1px solid #edf2f7; text-align:center; font-weight:900; font-size:13px; color:#1e293b; white-space:nowrap;">' + Number(s.txns).toLocaleString('en-IN') + '</td>' +
      '</tr>';
    });
  }
  sHtml += '<tr style="background:#eff6ff; border-top:1.5px solid #bfdbfe;">' +
    '<td style="padding:10px 12px; font-weight:900; font-size:12.5px; color:#1e3a8a;">GRAND TOTAL</td>' +
    '<td style="padding:10px 10px; text-align:right; font-weight:900; font-size:13px; color:#1d4ed8; white-space:nowrap;">₹' + Math.round(Number(totalAmt || 0)).toLocaleString('en-IN') + '</td>' +
    '<td style="padding:10px 8px; text-align:center; font-weight:900; font-size:13px; color:#1e3a8a; white-space:nowrap;">' + Number(totalSrvTxns || Number(totals.cscTx) || 0).toLocaleString('en-IN') + '</td>' +
  '</tr></tbody></table></div>';

  // Clickable Historical FY21–FY27 Growth Bar Chart (Numbers hug each bar cleanly)
  if (currentModalVle.historicalData) {
    try {
      var hObj = JSON.parse(currentModalVle.historicalData);
      var combinedFY27 = (hObj.FY27 || 0) + (Number(currentParsedJson && currentParsedJson.fy ? currentParsedJson.fy.cscTx : 0) || 0);
      var yrs = [
        { l: 'FY21', k: 'FY21', v: Number(hObj.FY21) || 0 },
        { l: 'FY22', k: 'FY22', v: Number(hObj.FY22) || 0 },
        { l: 'FY23', k: 'FY23', v: Number(hObj.FY23) || 0 },
        { l: 'FY24', k: 'FY24', v: Number(hObj.FY24) || 0 },
        { l: 'FY25', k: 'FY25', v: Number(hObj.FY25) || 0 },
        { l: 'FY26', k: 'FY26', v: Number(hObj.FY26) || 0 },
        { l: 'FY27', k: 'FY',   v: combinedFY27 }
      ];
      var maxT = Math.max.apply(null, yrs.map(function(x) { return x.v; }));
      if (maxT > 0) {
        sHtml += '<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:12px 10px;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:10px;">' +
            '<h4 style="color:#1e3a8a; margin:0; font-size:13px;"><i class="fa-solid fa-chart-simple" style="margin-right:5px;"></i> Growth History (FY21 to FY27)</h4>' +
            '<span class="no-img-print" style="font-size:10px; font-weight:800; color:#1d4ed8; background:#eff6ff; border:1px solid #bfdbfe; padding:2px 8px; border-radius:12px;"><i class="fa-solid fa-hand-pointer"></i> Tap bar for Txns</span>' +
          '</div>' +
          '<div style="display:flex; justify-content:space-between; align-items:flex-end; gap:4px; padding-top:4px;">';

        yrs.forEach(function(y) {
          var barPx = y.v > 0 ? Math.max(8, Math.round((y.v / maxT) * 76)) : 4;
          var col = y.v === 0 ? "#fecaca" : (y.v >= 500 ? "#16a34a" : (y.v < 100 ? "#ea580c" : "#2563eb"));
          var isSelYr = (selectedMonth === y.k);
          sHtml += '<div class="fy-bar-col" data-selected="' + (isSelYr ? '1' : '0') + '" onclick="renderModalDynamic(\'' + y.k + '\'); var mc=document.getElementById(\'modal-service-content\'); if(mc) mc.scrollTo({top:0,behavior:\'smooth\'});" title="View ' + y.l + ' Transactions" style="flex:1; min-width:0; cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; padding:6px 2px; border-radius:9px; transition:0.15s; background:' + (isSelYr ? '#eff6ff' : 'transparent') + '; border:' + (isSelYr ? '1.5px solid #2563eb' : '1.5px solid transparent') + ';">' +
            '<div style="width:100%; height:96px; display:flex; flex-direction:column; align-items:center; justify-content:flex-end;">' +
              '<div style="font-weight:900; margin-bottom:4px; font-size:10.5px; color:' + (y.v === 0 ? '#dc2626' : '#0f172a') + '; white-space:nowrap;">' + y.v.toLocaleString('en-IN') + '</div>' +
              '<div style="width:70%; max-width:30px; background:' + col + '; height:' + barPx + 'px; border-radius:5px 5px 0 0;"></div>' +
            '</div>' +
            '<div style="font-size:10.5px; font-weight:900; color:' + (isSelYr ? '#1d4ed8' : '#64748b') + '; margin-top:6px;">' + y.l + '</div>' +
          '</div>';
        });
        sHtml += '</div></div>';
      }
    } catch (e) {}
  }

  // Executive Footer (visible ONLY in downloaded HD Report Image)
  sHtml += '<div id="print-footer" style="display:none; margin-top:14px; padding-top:10px; border-top:1px solid #e2e8f0; justify-content:space-between; align-items:center; font-size:10.5px; font-weight:700; color:#64748b;">' +
      '<span>Team CSC Visakhapatnam • CSC e-Governance Services India Ltd</span>' +
      '<span>Generated: ' + new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + '</span>' +
    '</div>' +
  '</div>' +
  '<button onclick="downloadModalAsImage()" style="margin-top:12px; width:100%; background:#1d4ed8; color:white; border:none; padding:12px; border-radius:10px; font-weight:800; cursor:pointer;"><i class="fa-solid fa-camera"></i> Download Report Image</button>';

  document.getElementById('modal-service-content').innerHTML = sHtml;
}

function downloadModalAsImage() {
  if (typeof html2canvas === 'undefined') {
    if (typeof showToast === 'function') showToast("Image engine loading... 2 seconds tarvata malli click cheyandi!");
    return;
  }
  var targetDiv = document.getElementById('print-modal-area');
  var printHeader = document.getElementById('print-header');
  var printFooter = document.getElementById('print-footer');
  var hideEls = targetDiv.querySelectorAll('.no-img-print');
  var loader = document.getElementById('full-screen-loader');
  if (loader) loader.style.display = 'flex';
  if (printHeader) printHeader.style.display = 'block';
  if (printFooter) printFooter.style.display = 'flex';
  hideEls.forEach(function(el) { el.style.display = 'none'; });

  var origW = targetDiv.style.width, origMax = targetDiv.style.maxWidth, origPad = targetDiv.style.padding;
  targetDiv.style.width = '760px'; targetDiv.style.maxWidth = 'none'; targetDiv.style.padding = '24px';

  html2canvas(targetDiv, { scale: 3, useCORS: true, backgroundColor: '#ffffff', windowWidth: 760 }).then(function(canvas) {
    targetDiv.style.width = origW; targetDiv.style.maxWidth = origMax; targetDiv.style.padding = origPad;
    if (printHeader) printHeader.style.display = 'none';
    if (printFooter) printFooter.style.display = 'none';
    hideEls.forEach(function(el) { el.style.display = ''; });
    if (loader) loader.style.display = 'none';
    var link = document.createElement('a');
    link.download = (currentModalVle ? currentModalVle.vleName.replace(/\s+/g, '_') : 'VLE') + '_Report.jpg';
    link.href = canvas.toDataURL('image/jpeg', 0.96);
    link.click();
    if (typeof showToast === 'function') showToast("HD Report Image Downloaded! 📸");
  }).catch(function(err) {
    targetDiv.style.width = origW; targetDiv.style.maxWidth = origMax; targetDiv.style.padding = origPad;
    if (printHeader) printHeader.style.display = 'none';
    if (printFooter) printFooter.style.display = 'none';
    hideEls.forEach(function(el) { el.style.display = ''; });
    if (loader) loader.style.display = 'none';
    alert("Image Error: " + err.message);
  });
}

// ============================================================
// 7. UNIVERSAL AUTO-MONTH SELECTOR & DEBOUNCE HELPER
// ============================================================
function makeItFast(func, wait) {
  var timeout;
  return function() {
    var ctx = this, args = arguments;
    clearTimeout(timeout);
    timeout = setTimeout(function() { func.apply(ctx, args); }, wait);
  };
}

setInterval(function() {
  var curM = getLiveMonthLabel().toLowerCase();
  var skipIds = [
    'gp-month-filter', 'modal-month-filter', 'modal-base-month-filter',
    'rankingCompareMonthSelect', 'premMonthSelect', 'uploadMonthSelect',
    'dropPeriodSelect', 'dp-month-filter', 'dmMandalMonthFilter'
  ];
  document.querySelectorAll('select').forEach(function(sel) {
    if (sel.dataset.autoSet === "true" || (sel.id && skipIds.indexOf(sel.id) !== -1)) return;
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].text.toLowerCase() === curM || sel.options[i].value.toLowerCase() === curM) {
        var alreadySet = (sel.value === sel.options[i].value);
        sel.dataset.autoSet = "true";
        if (!alreadySet) {
          sel.value = sel.options[i].value;
          sel.dispatchEvent(new Event('change'));
        }
        break;
      }
    }
  });
}, 500);

// ============================================================
// 8. UNIVERSAL MULTI-SELECT CHECKBOX DROPDOWN ENGINE
// ============================================================
window.MULTI_SELECT_IDS = [
  // Credentials
  'credFilterDistrict', 'credFilterMandal', 'credFilterVleType', 'credFilterStatus',
  // Admin
  'dirDistrictSelect', 'dirMandalSelect', 'dirVleTypeSelect', 'dirPincodeSelect',
  'districtSelect', 'mandalSelect',
  'mandalPerfDistSelect', 'mandalPerfMandalSelect', 'mandalPerfVleTypeSelect',
  'perfDistSelect', 'premDistrictSelect', 'premMandalSelect',
  'rankDistrictSelect', 'rankMandalSelect',
  // DM & Reports
  'dmSvcDistFilter', 'dmMandalDmFilter', 'dmMandalDistFilter', 'dmMandalNameFilter',
  'vleDirDistrictSelect', 'vleDirMandalSelect', 'vleTypeSelectAssign',
  'vlePincodeSelectAssign', 'vleVerificationSelectAssign', 'vleBlockedReasonSelect',
  'empDirDistrictSelect', 'empDirMandalSelect', 'empDirPincodeSelect', 'empVleTypeSelect',
  'compDistrictSelect', 'compMandalSelect',
  'dropDistrictSelect', 'dropMandalSelect', 'dropVleTypeSelect', 'dropPincodeSelect',
  'dp-dist-filter', 'dp-month-filter',
  'gp-district-filter', 'gp-mandal-filter', 'modal-district-filter',
  'pin-rep-dist', 'pin-rep-mandal', 'pin-rep-type'
];

function getMultiVals(idOrEl) {
  var el = (typeof idOrEl === 'string') ? document.getElementById(idOrEl) : idOrEl;
  if (!el) return [];
  if (Array.isArray(el._msSelected)) {
    return el._msSelected.filter(function(v) { return v !== '' && v !== 'ALL'; });
  }
  var v = String(el.value || '').trim();
  return (v && v !== 'ALL') ? [v] : [];
}

function getMultiValsLower(idOrEl) {
  return getMultiVals(idOrEl).map(function(v) { return String(v).trim().toLowerCase(); });
}

function hasMultiMatch(selLowerArr, rawVal) {
  if (!selLowerArr || selLowerArr.length === 0) return true;
  var v = String(rawVal || '').trim().toLowerCase();
  return selLowerArr.indexOf(v) !== -1;
}

function hasMultiVleTypeMatch(selArr, rawVleType, includeSbiInRegular) {
  if (!selArr || selArr.length === 0) return true;
  var vt = String(rawVleType || '').trim().toUpperCase();
  for (var i = 0; i < selArr.length; i++) {
    var st = String(selArr[i] || '').trim().toUpperCase();
    if (!st || st === 'ALL') return true;
    if (st.indexOf('SBI') > -1) {
      if (vt.indexOf('SBI') > -1) return true;
    } else if (st === 'REGULAR') {
      if (vt === '' || vt === 'REGULAR' || vt === 'NEW VLE' || vt === 'NEW' || vt === 'OLD VLE' || vt === 'OLD' || (includeSbiInRegular && vt.indexOf('SBI') > -1)) return true;
    } else if (vt === st) {
      return true;
    }
  }
  return false;
}

function getMultiLabel(idOrEl, fallback) {
  var vals = getMultiVals(idOrEl);
  if (vals.length === 0) return fallback || '';
  if (vals.length === 1) return vals[0];
  return vals[0] + ' (+' + (vals.length - 1) + ')';
}

function clearMultiSelect(ids) {
  var arr = Array.isArray(ids) ? ids : [ids];
  arr.forEach(function(id) {
    var el = (typeof id === 'string') ? document.getElementById(id) : id;
    if (!el) return;
    el._msSelected = [];
    var defVal = '';
    for (var i = 0; i < el.options.length; i++) {
      if (el.options[i].value === '' || el.options[i].value === 'ALL') { defVal = el.options[i].value; break; }
    }
    el.value = defVal;
    if (typeof el._msSyncUI === 'function') el._msSyncUI();
  });
}

function setMultiSelectVal(idOrEl, vals) {
  var el = (typeof idOrEl === 'string') ? document.getElementById(idOrEl) : idOrEl;
  if (!el) return;
  var arr = Array.isArray(vals) ? vals : (vals ? [vals] : []);
  var cleaned = [];
  arr.forEach(function(v) {
    var s = String(v || '').trim();
    if (!s || s === 'ALL') return;
    var matchedVal = s;
    var exists = false;
    for (var i = 0; i < el.options.length; i++) {
      if (String(el.options[i].value).trim().toLowerCase() === s.toLowerCase()) {
        matchedVal = el.options[i].value;
        exists = true;
        break;
      }
    }
    if (!exists) {
      var opt = document.createElement('option');
      opt.value = s; opt.text = s;
      el.appendChild(opt);
    }
    if (cleaned.indexOf(matchedVal) === -1) cleaned.push(matchedVal);
  });
  el._msSelected = cleaned;
  el.value = cleaned.length > 0 ? cleaned[0] : (el.options.length > 0 ? el.options[0].value : '');
  if (typeof el._msSyncUI === 'function') el._msSyncUI();
}

function initMultiSelectForElement(sel) {
  if (!sel || sel.dataset.msUpgraded === '1') return;
  sel.dataset.msUpgraded = '1';

  var defVal = '', defLabel = '-- Select --';
  if (sel.options.length > 0 && (sel.options[0].value === '' || sel.options[0].value === 'ALL')) {
    defVal = sel.options[0].value;
    defLabel = sel.options[0].text;
  }

  sel._msSelected = [];
  if (sel.value && sel.value !== '' && sel.value !== 'ALL') {
    sel._msSelected = [sel.value];
  }

  var wrap = document.createElement('div');
  wrap.className = 'ms-wrap';
  wrap.setAttribute('data-ms-for', sel.id);

  var trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'ms-trigger';
  trigger.innerHTML = '<span class="ms-trigger-text"></span><i class="fa-solid fa-chevron-down ms-caret"></i>';

  var menu = document.createElement('div');
  menu.className = 'ms-menu';

  var searchWrap = document.createElement('div');
  searchWrap.className = 'ms-search-wrap';
  var searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.className = 'ms-search-input';
  searchInput.placeholder = 'Search...';
  searchWrap.appendChild(searchInput);

  var actions = document.createElement('div');
  actions.className = 'ms-actions';
  var btnAll = document.createElement('button');
  btnAll.type = 'button'; btnAll.className = 'ms-act-btn ms-act-all'; btnAll.textContent = 'Select All';
  var btnClr = document.createElement('button');
  btnClr.type = 'button'; btnClr.className = 'ms-act-btn ms-act-clear'; btnClr.textContent = 'Clear';
  actions.appendChild(btnAll); actions.appendChild(btnClr);

  var listDiv = document.createElement('div');
  listDiv.className = 'ms-list custom-scrollbar';

  menu.appendChild(searchWrap);
  menu.appendChild(actions);
  menu.appendChild(listDiv);
  wrap.appendChild(trigger);
  wrap.appendChild(menu);

  sel.style.display = 'none';
  sel.parentNode.insertBefore(wrap, sel.nextSibling);

  function getValidOptions() {
    var opts = [];
    for (var i = 0; i < sel.options.length; i++) {
      var o = sel.options[i];
      if (o.value === '' || o.value === 'ALL') {
        defVal = o.value; defLabel = o.text;
        continue;
      }
      opts.push({ value: o.value, text: o.text });
    }
    return opts;
  }

  function updateTriggerLabel() {
    var txtEl = trigger.querySelector('.ms-trigger-text');
    var selected = sel._msSelected || [];
    if (selected.length === 0) {
      trigger.classList.remove('ms-has-val');
      txtEl.innerHTML = '<span>' + defLabel + '</span>';
    } else {
      trigger.classList.add('ms-has-val');
      var firstText = selected[0];
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value === selected[0]) { firstText = sel.options[i].text; break; }
      }
      if (selected.length === 1) {
        txtEl.innerHTML = '<span style="overflow:hidden; text-overflow:ellipsis;">' + firstText + '</span>';
      } else {
        txtEl.innerHTML = '<span style="overflow:hidden; text-overflow:ellipsis;">' + firstText + '</span><span class="ms-count-pill">+' + (selected.length - 1) + '</span>';
      }
    }
  }

  function renderOptions() {
    var opts = getValidOptions();
    var validSet = {};
    opts.forEach(function(o) { validSet[o.value] = true; });
    sel._msSelected = (sel._msSelected || []).filter(function(v) { return !!validSet[v]; });

    searchWrap.style.display = opts.length > 5 ? 'block' : 'none';
    var q = (searchInput.value || '').trim().toLowerCase();
    var shown = opts.filter(function(o) { return !q || o.text.toLowerCase().indexOf(q) !== -1; });

    listDiv.innerHTML = '';
    if (shown.length === 0) {
      listDiv.innerHTML = '<div class="ms-empty">No options found</div>';
    } else {
      shown.forEach(function(o) {
        var isChk = sel._msSelected.indexOf(o.value) !== -1;
        var row = document.createElement('label');
        row.className = 'ms-item' + (isChk ? ' ms-checked' : '');
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = isChk;
        cb.onchange = function() {
          if (cb.checked) {
            if (sel._msSelected.indexOf(o.value) === -1) sel._msSelected.push(o.value);
            row.classList.add('ms-checked');
          } else {
            sel._msSelected = sel._msSelected.filter(function(v) { return v !== o.value; });
            row.classList.remove('ms-checked');
          }
          syncNativeAndFire();
        };
        var sp = document.createElement('span');
        sp.textContent = o.text;
        row.appendChild(cb);
        row.appendChild(sp);
        listDiv.appendChild(row);
      });
    }
    updateTriggerLabel();
  }

  function syncNativeAndFire() {
    sel.value = (sel._msSelected.length > 0) ? sel._msSelected[0] : defVal;
    updateTriggerLabel();
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }

  trigger.onclick = function(e) {
    e.stopPropagation();
    var wasOpen = wrap.classList.contains('ms-open');
    document.querySelectorAll('.ms-wrap.ms-open').forEach(function(w) { w.classList.remove('ms-open'); });
    if (!wasOpen) {
      renderOptions();
      wrap.classList.add('ms-open');
      menu.classList.remove('ms-align-right');
      var rect = menu.getBoundingClientRect();
      if (rect.right > window.innerWidth - 10) menu.classList.add('ms-align-right');
      if (searchWrap.style.display === 'block') setTimeout(function() { searchInput.focus(); }, 30);
    }
  };

  menu.onclick = function(e) { e.stopPropagation(); };
  searchInput.oninput = renderOptions;

  btnAll.onclick = function(e) {
    e.stopPropagation();
    var q = (searchInput.value || '').trim().toLowerCase();
    getValidOptions().forEach(function(o) {
      if ((!q || o.text.toLowerCase().indexOf(q) !== -1) && sel._msSelected.indexOf(o.value) === -1) {
        sel._msSelected.push(o.value);
      }
    });
    renderOptions();
    syncNativeAndFire();
  };

  btnClr.onclick = function(e) {
    e.stopPropagation();
    sel._msSelected = [];
    searchInput.value = '';
    renderOptions();
    syncNativeAndFire();
  };

  sel._msSyncUI = function() { renderOptions(); };

  // Watch dynamic cascading option updates (e.g. Mandal / Pincode reloaded on District change)
  var optObs = new MutationObserver(function() { renderOptions(); });
  optObs.observe(sel, { childList: true });

  renderOptions();
}

function upgradeMultiSelects() {
  if (window._msUpgrading) return;
  window._msUpgrading = true;
  try {
    (window.MULTI_SELECT_IDS || []).forEach(function(id) {
      var el = document.getElementById(id);
      if (el && el.tagName === 'SELECT' && el.dataset.msUpgraded !== '1') {
        initMultiSelectForElement(el);
      }
    });
  } finally {
    window._msUpgrading = false;
  }
}

if (!window._msGlobalBound) {
  window._msGlobalBound = true;
  document.addEventListener('click', function() {
    document.querySelectorAll('.ms-wrap.ms-open').forEach(function(w) { w.classList.remove('ms-open'); });
  });
  var msTimer = null;
  var bodyObs = new MutationObserver(function() {
    if (window._msUpgrading) return;
    clearTimeout(msTimer);
    msTimer = setTimeout(upgradeMultiSelects, 60);
  });
  bodyObs.observe(document.body, { childList: true, subtree: true });
}

// Updated Global Reset to clear Multi-Select selections cleanly
function resetFilters(type) {
  if (type === 'admin-location') {
    clearMultiSelect(['districtSelect', 'mandalSelect']);
    document.getElementById('mandalSelect').innerHTML = '<option value="">-- Select Mandal --</option>';
    currentAreaStatusFilter = 'All';
    filterAreaReports();
  } else if (type === 'admin-dir' || type === 'emp-dir' || type === 'vle-dir') {
    var pfx = type === 'admin-dir' ? 'dir' : (type === 'emp-dir' ? 'empDir' : 'vleDir');
    clearMultiSelect([
      pfx + 'DistrictSelect', pfx + 'MandalSelect',
      'dirVleTypeSelect', 'dirPincodeSelect',
      'empVleTypeSelect', 'empDirPincodeSelect',
      'vleTypeSelectAssign', 'vlePincodeSelectAssign', 'vleVerificationSelectAssign', 'vleBlockedReasonSelect'
    ]);
    if (document.getElementById(pfx + 'MandalSelect')) document.getElementById(pfx + 'MandalSelect').innerHTML = '<option value="">-- Select Mandal --</option>';
    if (document.getElementById(pfx + 'SearchBox')) document.getElementById(pfx + 'SearchBox').value = "";
    if (document.getElementById('searchBox') && type === 'vle-dir') document.getElementById('searchBox').value = "";
    var cat = document.getElementById(pfx + 'CategorySelect') || document.getElementById('vleCategorySelect') || document.getElementById('empCategorySelect');
    if (cat) cat.value = "ALL";
    var mon = document.getElementById(pfx + 'MonthSelect');
    if (mon) mon.value = "FY";
    globalShowAllFlag = false;
    if (type === 'admin-dir') filterDirectoryTable();
    else if (type === 'emp-dir') filterEmployeeDirectory();
    else filterCenters();
  } else if (type === 'rankings') {
    clearMultiSelect(['rankDistrictSelect', 'rankMandalSelect']);
    document.getElementById('rankingMonthSelect').value = "FY";
    document.getElementById('rankingServiceSelect').value = "";
    document.getElementById('ranking-results-area').innerHTML = '<div style="text-align:center; padding:40px; background:#fff; border-radius:15px; color:#94a3b8; font-weight:600; border:1px dashed #cbd5e1;">Select a service to view Top VLEs.</div>';
  } else if (type === 'premium') {
    clearMultiSelect(['premDistrictSelect', 'premMandalSelect']);
    if (document.getElementById('premiumServiceFilterSelect')) document.getElementById('premiumServiceFilterSelect').value = "";
    if (document.getElementById('premiumSearchBox')) document.getElementById('premiumSearchBox').value = "";
    filterPremiumTable(globalIsAdminMode);
  }
}

// ============================================================
// 9. AUTO MOBILE CARD-TABLE CONVERTER + LAZY PDF/IMAGE LOADER
// ============================================================
function upgradeMobileTables() {
  if (window._mobTblUpgrading) return;
  window._mobTblUpgrading = true;
  try {
    var tables = document.querySelectorAll('.table-responsive-wrapper table');
    tables.forEach(function(tbl) {
      if (tbl.closest('.cred-desktop-table') || tbl.classList.contains('no-mob-cards')) return;
      var ths = tbl.querySelectorAll('thead tr th');
      if (!ths || ths.length === 0) return;

      var headers = [];
      for (var i = 0; i < ths.length; i++) {
        headers.push((ths[i].innerText || ths[i].textContent || '').replace(/\s+/g, ' ').trim());
      }

      tbl.classList.add('mob-card-table');
      var rows = tbl.querySelectorAll('tbody tr');
      rows.forEach(function(tr) {
        if (tr.dataset.mobReady === '1') return;
        tr.dataset.mobReady = '1';

        var tds = tr.children, hasColspan = false;
        for (var j = 0; j < tds.length; j++) {
          if (tds[j].hasAttribute('colspan') && Number(tds[j].getAttribute('colspan')) > 1) {
            hasColspan = true; break;
          }
        }
        if (hasColspan) { tr.classList.add('mob-full-row'); return; }

        for (var k = 0; k < tds.length; k++) {
          var td = tds[k];
          if (td.tagName !== 'TD') continue;
          var lbl = headers[k] || '';
          td.setAttribute('data-label', lbl);

          if (!(td.firstElementChild && td.firstElementChild.classList.contains('mob-td-val'))) {
            var wrap = document.createElement('div');
            wrap.className = 'mob-td-val';
            while (td.firstChild) wrap.appendChild(td.firstChild);
            td.appendChild(wrap);
          }

          var lowLbl = lbl.toLowerCase();
          if (lowLbl.indexOf('action') !== -1) td.classList.add('mob-action-cell');
          else if (td.querySelector('input') || lowLbl.indexOf('summary') !== -1 || lowLbl.indexOf('remark') !== -1 || lowLbl.indexOf('premium') !== -1) {
            td.classList.add('mob-stack-cell');
          }
        }
      });
    });
  } finally {
    window._mobTblUpgrading = false;
  }
}

// Hook into existing Multi-Select MutationObserver automatically
if (typeof upgradeMultiSelects === 'function' && !window._mobTblHooked) {
  window._mobTblHooked = true;
  var _origUpgradeMS = upgradeMultiSelects;
  upgradeMultiSelects = function() {
    _origUpgradeMS();
    upgradeMobileTables();
  };
  setTimeout(upgradeMobileTables, 150);
}

// Background-load heavy PDF & Image libraries AFTER app opens (eliminates splash hang)
setTimeout(function() {
  if (!window.jspdf) {
    var s1 = document.createElement('script');
    s1.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s1.async = true;
    document.head.appendChild(s1);
  }
  if (typeof html2canvas === 'undefined') {
    var s2 = document.createElement('script');
    s2.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    s2.async = true;
    document.head.appendChild(s2);
  }
}, 2500);

// ============================================================
// 10. DIRECT 1-CLICK WHATSAPP, PREMIUM TEMPLATES & SLIM SIDEBAR DOCK
// ============================================================
window.WA_DEFAULT_TEMPLATES = {
  dropout: "నమస్కారం *{NAME}* గారు,\n\nమీరు {PERIOD} లో *{TXNS}* లావాదేవీలు{AMT_TEXT} చేశారు{LAST_TXN_TEXT}. కానీ {INACTIVE_DESC} మీ సెంటర్ నుండి ఇంకా ఎలాంటి ట్రాన్సాక్షన్స్ జరగలేదని గమనించాము.\n\nదయచేసి వెంటనే కనీసం ఒక ట్రాన్సాక్షన్ చేసి మీ ఐడీ ని యాక్టివ్ గా ఉంచుకోగలరు. ట్రాన్సాక్షన్ చేసిన వెంటనే *స్క్రీన్ షాట్ మాకు షేర్ చేయవలెను*.\n\n*గమనిక: లేనిచో మీ ఐడీ డీయాక్టివేట్ అయ్యే ప్రమాదం ఉంది.*\n\nRegards,\n*{DM}*\nDistrict Manager, CSC\nVisakhapatnam",
  zero: "నమస్కారం *{NAME}* గారు,\n\n{MONTH_TEXT}మీ సెంటర్ నుండి ఇంకా ఎలాంటి లావాదేవీలు జరగలేదని గమనించాము{LAST_TXN_TEXT}.\n\nదయచేసి వెంటనే కనీసం ఒక ట్రాన్సాక్షన్ చేసి మీ ఐడీ ని యాక్టివ్ గా ఉంచుకోగలరు. ట్రాన్సాక్షన్ చేసిన వెంటనే *స్క్రీన్ షాట్ మాకు షేర్ చేయవలెను*.\n\n*గమనిక: లేనిచో మీ ఐడీ డీయాక్టివేట్ అయ్యే ప్రమాదం ఉంది.*\n\nRegards,\n*{DM}*\nDistrict Manager, CSC\nVisakhapatnam",
  digipay: "నమస్కారం *{NAME}* గారు,\n(CSC ID: {ID})\n\nమీరు గతంలో (*{PERIOD}*) నెలలో *{TXNS}* Digipay లావాదేవీలు చేసి{AMT_TEXT} చేశారు. కానీ ఈ నెల (*{MONTH}*) లో ఇంకా ఒక్క లావాదేవీ కూడా చేయలేదని గమనించాము.\n\nకస్టమర్లకు సేవలు అందిస్తూ, మీ ఐడీ యాక్టివ్‌గా ఉంచుకోవడానికి దయచేసి *ఇప్పుడే ఒక లావాదేవీ (AEPS/Micro-ATM) చేసి ఆ స్క్రీన్ షాట్ మాకు షేర్ చేయగలరు*.\n\nRegards,\n*{DM}*\nTeam CSC, Visakhapatnam",
  sishu: "నమస్కారం *{NAME}* గారు,\n(CSC ID: {ID})\n\n*{MONTH}* లో మీ సెంటర్‌లో *శిశు ఆధార్ (Sishu Aadhaar / CELC)* సేవలు (కొత్త ఎన్‌రోల్‌మెంట్స్ మరియు అప్‌డేట్స్) క్రమం తప్పకుండా చేస్తూ నెలవారీ టార్గెట్ పూర్తి చేయగలరు.\n\nదయచేసి మీ సెంటర్ స్టేటస్ మరియు ఈ రోజు చేసిన శిశు ఆధార్ సేవల వివరాలను మాకు షేర్ చేయగలరు. ఏదైనా టెక్నికల్ సమస్య ఉంటే వెంటనే సంప్రదించండి.\n\nRegards,\n*{DM}*\nTeam CSC, Visakhapatnam",
  ucl: "నమస్కారం *{NAME}* గారు,\n(CSC ID: {ID})\n\n*{MONTH}* లో మీ సెంటర్‌లో *Aadhaar UCL* అప్‌డేట్స్ మరియు PAC కోడ్స్ క్రమం తప్పకుండా జనరేట్ చేస్తూ నెలవారీ టార్గెట్ పూర్తి చేయగలరు.\n\nదయచేసి మీ UCL సెంటర్ యాక్టివ్ స్టేటస్ మరియు ఈ రోజు చేసిన అప్‌డేట్స్ వివరాలను మాకు తెలియజేయగలరు. ఏదైనా సహాయం కావాలంటే సంప్రదించండి.\n\nRegards,\n*{DM}*\nTeam CSC, Visakhapatnam",
  estamp: "నమస్కారం *{NAME}* గారు,\n(CSC ID: {ID})\n\n*{MONTH}* లో మీ సెంటర్‌లో *E-Stamp* సర్వీస్ లావాదేవీలు క్రమం తప్పకుండా జరిగేలా చూడగలరు.\n\nE-Stamp పోర్టల్ యాక్టివ్‌గా ఉంచుకుంటూ, బ్యాలెన్స్ లేదా టెక్నికల్ సమస్య ఏదైనా ఉంటే వెంటనే మాకు తెలియజేయగలరు.\n\nRegards,\n*{DM}*\nTeam CSC, Visakhapatnam",
  recovery: "నమస్కారం *{NAME}* గారు,\n\nమీ CSC ID పై *₹{RECOVERY}* రికవరీ అమౌంట్ పెండింగ్‌లో ఉన్నదని గమనించాము.\n\nదయచేసి ఆ పెండింగ్ అమౌంట్‌ని వెంటనే జమ చేసి, పేమెంట్ చేసిన *రశీదు / స్క్రీన్ షాట్ మాకు షేర్ చేయవలెను*.\n\n*గమనిక: ఆలస్యం అయినచో మీ సర్వీసులు నిలిపివేయబడే అవకాశం ఉంది.*\n\nRegards,\n*{DM}*\nDistrict Manager, CSC\nVisakhapatnam",
  appreciate: "నమస్కారం *{NAME}* గారు,\n\n*{MONTH}* లో *{SERVICE}* సర్వీస్‌లో *{TXNS}* లావాదేవీలు{AMT_TEXT} చేసి అత్యుత్తమ ప్రదర్శన కనబరిచినందుకు హృదయపూర్వక అభినందనలు! 🎉\n\nఇదే స్ఫూర్తితో ముందుకు సాగాలని ఆశిస్తున్నాము.\n\nRegards,\n*{DM}*\nDistrict Manager, CSC\nVisakhapatnam",
  active: "నమస్కారం *{NAME}* గారు,\n\nమీ CSC సెంటర్ సేవలను మరింత మెరుగ్గా అందిస్తూ మరిన్ని లావాదేవీలు చేయాలని కోరుతున్నాము. ఏదైనా సహాయం కావాలంటే మమ్మల్ని సంప్రదించండి.\n\nRegards,\n*{DM}*\nDistrict Manager, CSC\nVisakhapatnam"
};

function getWaTemplatesStore() {
  try {
    var raw = safeStorageGet('csc_wa_custom_templates');
    return raw ? JSON.parse(raw) : {};
  } catch (e) { return {}; }
}

function getWaTemplateText(key) {
  var saved = getWaTemplatesStore();
  return (saved[key] && saved[key].trim()) ? saved[key] : (window.WA_DEFAULT_TEMPLATES[key] || "");
}

function isWaDirectSendEnabled() {
  var v = safeStorageGet('csc_wa_direct_send');
  return v !== '0';
}

function fillWaTemplate(tpl, vars) {
  var out = String(tpl || "");
  Object.keys(vars || {}).forEach(function(k) {
    out = out.split('{' + k + '}').join(vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : '');
  });
  return out.replace(/\n?\(CSC ID:\s*\)/g, '');
}

function findVleByMobileOrName(mobile, vleName) {
  var mob = String(mobile || "").replace(/\D/g, "").slice(-10);
  var lists = [];
  if (typeof cachedAdminData !== 'undefined' && cachedAdminData && cachedAdminData.allVLEs) lists.push(cachedAdminData.allVLEs);
  if (typeof cachedData !== 'undefined' && cachedData && cachedData.allVLEs) lists.push(cachedData.allVLEs);
  for (var i = 0; i < lists.length; i++) {
    for (var j = 0; j < lists[i].length; j++) {
      var v = lists[i][j];
      if (!v) continue;
      var vm = String(v.mobile || v.phone || "").replace(/\D/g, "").slice(-10);
      if (mob && vm === mob) return v;
      if (vleName && v.vleName && String(v.vleName).toLowerCase() === String(vleName).toLowerCase()) return v;
    }
  }
  return null;
}

function detectPremiumTplKey(txt) {
  var u = String(txt || "").toUpperCase();
  if (u.indexOf("SISHU") !== -1 || u.indexOf("SHISHU") !== -1 || u.indexOf("CELC") !== -1) return "sishu";
  if (u.indexOf("UCL") !== -1) return "ucl";
  if (u.indexOf("ESTAMP") !== -1 || u.indexOf("E-STAMP") !== -1) return "estamp";
  return "";
}

function launchDirectWhatsApp(mobile, msgText) {
  var mob = String(mobile || "").replace(/\D/g, "");
  if (mob.length > 10) mob = mob.slice(-10);
  if (mob.length !== 10) {
    if (typeof showToast === 'function') showToast("Valid 10-digit mobile number ledu!");
    return;
  }
  var a = document.createElement('a');
  a.href = 'whatsapp://send?phone=91' + mob + '&text=' + encodeURIComponent(msgText);
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(function() { if (a.parentNode) document.body.removeChild(a); }, 300);
}

function showQuickWaPopup(mobile, vleName, msgText, tplKey) {
  var old = document.getElementById('quick-wa-send-modal');
  if (old) old.remove();
  var esc = function(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var wrap = document.createElement('div');
  wrap.id = 'quick-wa-send-modal';
  wrap.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.65); backdrop-filter:blur(3px); z-index:10050; display:flex; align-items:center; justify-content:center; padding:14px;';
  wrap.innerHTML = '<div style="background:#fff; width:100%; max-width:440px; border-radius:18px; padding:20px; box-shadow:0 24px 50px rgba(15,23,42,0.3);">' +
    '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">' +
      '<div style="font-size:16px; font-weight:800; color:#15803d;"><i class="fa-brands fa-whatsapp"></i> Send Message (' + esc(vleName) + ')</div>' +
      '<button onclick="document.getElementById(\'quick-wa-send-modal\').remove(); openWaTemplateManager(\'' + (tplKey || 'dropout') + '\');" style="background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; padding:5px 10px; border-radius:8px; font-size:11px; font-weight:800; cursor:pointer;"><i class="fa-solid fa-pen"></i> Edit All</button>' +
    '</div>' +
    '<textarea id="quick-wa-textarea" rows="8" style="width:100%; padding:11px; border:1.5px solid #cbd5e1; border-radius:11px; font-family:inherit; font-size:13px; line-height:1.5; outline:none;">' + esc(msgText) + '</textarea>' +
    '<div style="display:flex; gap:10px; margin-top:14px;">' +
      '<button id="quick-wa-send-btn" style="flex:1; background:#16a34a; color:#fff; border:none; padding:11px; border-radius:10px; font-weight:800; cursor:pointer;"><i class="fa-solid fa-paper-plane"></i> Send</button>' +
      '<button onclick="document.getElementById(\'quick-wa-send-modal\').remove()" style="flex:1; background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; padding:11px; border-radius:10px; font-weight:800; cursor:pointer;">Cancel</button>' +
    '</div></div>';
  document.body.appendChild(wrap);
  document.getElementById('quick-wa-send-btn').onclick = function() {
    var txt = document.getElementById('quick-wa-textarea').value;
    wrap.remove();
    launchDirectWhatsApp(mobile, txt);
  };
}

// Direct 1-Click Send for DSP Dropouts
function openDropoutWaModal(mobile, vleName, pastLabel, prevTxns, pastAmt, inactiveDesc, lastTxnMonth) {
  var txNum = Number(prevTxns) || 0;
  var amtNum = Math.round(Number(pastAmt) || 0);
  var dmName = (typeof currentEmp !== 'undefined' && currentEmp) ? currentEmp : 'Team CSC';
  var vleObj = findVleByMobileOrName(mobile, vleName);
  var key = (txNum > 0) ? 'dropout' : 'zero';

  var msg = fillWaTemplate(getWaTemplateText(key), {
    NAME: vleName || 'VLE',
    ID: vleObj ? (vleObj.vleId || '') : '',
    PERIOD: pastLabel || 'గత నెల',
    TXNS: txNum.toLocaleString('en-IN'),
    AMT: amtNum.toLocaleString('en-IN'),
    AMT_TEXT: amtNum > 0 ? (' మరియు ₹' + amtNum.toLocaleString('en-IN') + ' వ్యాపారం') : '',
    LAST_TXN: lastTxnMonth || '',
    LAST_TXN_TEXT: (lastTxnMonth && lastTxnMonth !== 'No Record') ? (' (చివరి ట్రాన్సాక్షన్: *' + lastTxnMonth + '*)') : '',
    INACTIVE_DESC: inactiveDesc || 'ఈ నెలలో',
    MONTH_TEXT: inactiveDesc ? (inactiveDesc + ' ') : 'గత కొంత కాలంగా ',
    DM: dmName
  });

  if (isWaDirectSendEnabled()) launchDirectWhatsApp(mobile, msg);
  else showQuickWaPopup(mobile, vleName, msg, key);
}

// Direct 1-Click Send for Search VLEs, Premium Services (Sishu/UCL/E-Stamp), Recovery & Top Performers
function openWaModal(mobile, vleName, isZero, isAppreciate, serviceName, txns, amt, monthVal, recoveryPending) {
  var dmName = (typeof currentEmp !== 'undefined' && currentEmp) ? currentEmp : 'Team CSC';
  var recAmt = Math.round(Number(recoveryPending) || 0);
  var amtNum = Math.round(Number(amt) || 0);
  var txNum = Number(txns) || 0;
  var mStr = (monthVal && monthVal !== 'FY') ? monthVal : 'ఈ నెల';
  var vleObj = findVleByMobileOrName(mobile, vleName);

  // Detect Sishu Aadhaar / UCL / E-Stamp automatically when in Premium Services or matching serviceName
  var premSelEl = document.getElementById('premiumServiceFilterSelect');
  var premFilterKey = (typeof currentTab !== 'undefined' && currentTab === 'premium-vles')
    ? (detectPremiumTplKey(premSelEl ? premSelEl.value : '') || detectPremiumTplKey(serviceName) || detectPremiumTplKey(vleObj ? vleObj.premium : ''))
    : detectPremiumTplKey(serviceName);

  var key = 'active';
  if (isAppreciate) key = 'appreciate';
  else if (recAmt > 0) key = 'recovery';
  else if (premFilterKey) key = premFilterKey;
  else if (isZero) key = 'zero';

  var msg = fillWaTemplate(getWaTemplateText(key), {
    NAME: vleName || 'VLE',
    ID: vleObj ? (vleObj.vleId || '') : '',
    SERVICE: serviceName || 'CSC',
    TXNS: txNum.toLocaleString('en-IN'),
    AMT: amtNum.toLocaleString('en-IN'),
    AMT_TEXT: amtNum > 0 ? (' మరియు ₹' + amtNum.toLocaleString('en-IN') + ' వ్యాపారం') : '',
    MONTH: mStr,
    MONTH_TEXT: (monthVal && monthVal !== 'FY') ? ('*' + monthVal + '* లో ') : 'ఈ నెలలో ',
    LAST_TXN_TEXT: '',
    RECOVERY: recAmt.toLocaleString('en-IN'),
    DM: dmName
  });

  if (isWaDirectSendEnabled()) launchDirectWhatsApp(mobile, msg);
  else showQuickWaPopup(mobile, vleName, msg, key);
}

// Intercept DigiPay Follow-Up & Premium Services direct WhatsApp links
if (!window._dpWaHooked) {
  window._dpWaHooked = true;
  document.addEventListener('click', function(e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="whatsapp://send"]') : null;
    if (!a) return;
    var store = getWaTemplatesStore();
    var mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var nowD = new Date();
    var curM = mNames[nowD.getMonth()] + " " + nowD.getFullYear();
    var dmName = (typeof currentEmp !== 'undefined' && currentEmp) ? currentEmp : 'Team CSC';

    // 1) DigiPay Follow-Up custom template
    var dpRow = a.closest('.dp-row');
    if (dpRow && store.digipay && store.digipay.trim()) {
      e.preventDefault();
      var phoneMatch = (a.getAttribute('href') || '').match(/phone=91(\d+)/);
      var mob = phoneMatch ? phoneMatch[1] : '';
      var c0 = dpRow.cells[0] ? dpRow.cells[0].innerText.split('\n').map(function(s) { return s.trim(); }).filter(Boolean) : [];
      var c1 = dpRow.cells[1] ? dpRow.cells[1].innerText.split('\n').map(function(s) { return s.trim(); }).filter(Boolean) : [];
      var vName = c0[0] || 'VLE';
      var idMatch = (dpRow.cells[0] ? dpRow.cells[0].innerText : '').match(/ID:\s*(\d+)/);
      var txMatch = (dpRow.cells[1] ? dpRow.cells[1].innerText : '').match(/(\d+)\s*Txns/i);
      var amtMatch = (dpRow.cells[1] ? dpRow.cells[1].innerText : '').match(/₹\s*([\d,]+)/);
      var msg = fillWaTemplate(store.digipay, {
        NAME: vName,
        ID: idMatch ? idMatch[1] : '',
        PERIOD: c1[0] || 'గత నెల',
        TXNS: txMatch ? txMatch[1] : '0',
        AMT: amtMatch ? amtMatch[1] : '',
        AMT_TEXT: amtMatch ? (' మరియు *₹' + amtMatch[1] + '* విత్‌డ్రాయల్ వ్యాపారం') : '',
        MONTH: curM,
        DM: dmName
      });
      launchDirectWhatsApp(mob, msg);
      return;
    }

    // 2) Premium Services direct link (if any row uses anchor href instead of openWaModal)
    if (typeof currentTab !== 'undefined' && currentTab === 'premium-vles') {
      var premRow = a.closest('tr');
      if (!premRow) return;
      var premSelEl = document.getElementById('premiumServiceFilterSelect');
      var premKey = detectPremiumTplKey(premSelEl ? premSelEl.value : '') || detectPremiumTplKey(premRow.innerText);
      if (!premKey) return;
      e.preventDefault();
      var pMatch = (a.getAttribute('href') || '').match(/phone=91(\d+)/);
      var pMob = pMatch ? pMatch[1] : '';
      var vleObj = findVleByMobileOrName(pMob, '');
      var mSel = document.getElementById('premMonthSelect');
      var selM = (mSel && mSel.value && mSel.value !== 'FY') ? mSel.value : curM;
      var pMsg = fillWaTemplate(getWaTemplateText(premKey), {
        NAME: vleObj ? vleObj.vleName : 'VLE',
        ID: vleObj ? (vleObj.vleId || '') : '',
        MONTH: selM,
        DM: dmName
      });
      if (isWaDirectSendEnabled()) launchDirectWhatsApp(pMob, pMsg);
      else showQuickWaPopup(pMob, vleObj ? vleObj.vleName : 'VLE', pMsg, premKey);
    }
  });
}

// Global "WA Msg" Template Manager Modal (Includes Sishu Aadhaar, UCL & E-Stamp)
function openWaTemplateManager(initialKey) {
  var old = document.getElementById('wa-tpl-manager-modal');
  if (old) old.remove();

  // Auto-select relevant category based on active tab
  var activeKey = initialKey;
  if (!activeKey && typeof currentTab !== 'undefined') {
    if (currentTab === 'digipay-tracker') activeKey = 'digipay';
    else if (currentTab === 'premium-vles') {
      var ps = document.getElementById('premiumServiceFilterSelect');
      activeKey = detectPremiumTplKey(ps ? ps.value : '') || 'sishu';
    } else if (currentTab === 'service-rankings') activeKey = 'appreciate';
  }
  if (!activeKey) activeKey = 'dropout';

  var directOn = isWaDirectSendEnabled();
  var meta = {
    dropout:    { title: 'DSP Dropout / Inactive', tags: ['{NAME}', '{ID}', '{PERIOD}', '{TXNS}', '{AMT_TEXT}', '{LAST_TXN_TEXT}', '{INACTIVE_DESC}', '{DM}'] },
    zero:       { title: '0 Txns / Never Active', tags: ['{NAME}', '{ID}', '{MONTH_TEXT}', '{LAST_TXN_TEXT}', '{DM}'] },
    digipay:    { title: 'DigiPay Inactive Follow-Up', tags: ['{NAME}', '{ID}', '{PERIOD}', '{TXNS}', '{AMT_TEXT}', '{MONTH}', '{DM}'] },
    sishu:      { title: 'Sishu Aadhaar (CELC) VLEs', tags: ['{NAME}', '{ID}', '{MONTH}', '{TXNS}', '{DM}'] },
    ucl:        { title: 'UCL (Aadhaar Update) VLEs', tags: ['{NAME}', '{ID}', '{MONTH}', '{TXNS}', '{DM}'] },
    estamp:     { title: 'E-Stamp VLEs', tags: ['{NAME}', '{ID}', '{MONTH}', '{TXNS}', '{AMT_TEXT}', '{DM}'] },
    recovery:   { title: 'Pending Recovery Alert', tags: ['{NAME}', '{ID}', '{RECOVERY}', '{DM}'] },
    appreciate: { title: 'Top Performer Appreciate', tags: ['{NAME}', '{SERVICE}', '{TXNS}', '{AMT_TEXT}', '{MONTH}', '{DM}'] },
    active:     { title: 'General / Active VLE', tags: ['{NAME}', '{ID}', '{DM}'] }
  };

  var wrap = document.createElement('div');
  wrap.id = 'wa-tpl-manager-modal';
  wrap.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.68); backdrop-filter:blur(4px); z-index:10060; display:flex; align-items:center; justify-content:center; padding:14px;';
  wrap.innerHTML = '<div style="background:#fff; width:100%; max-width:560px; max-height:90vh; border-radius:18px; overflow:hidden; display:flex; flex-direction:column; box-shadow:0 24px 60px rgba(15,23,42,0.35);">' +
    '<div style="padding:15px 20px; background:linear-gradient(135deg,#1e3a8a,#1d4ed8); color:#fff; display:flex; justify-content:space-between; align-items:center;">' +
      '<div style="font-size:15.5px; font-weight:800;"><i class="fa-brands fa-whatsapp" style="color:#4ade80; margin-right:6px;"></i> Global WhatsApp Message Templates</div>' +
      '<button onclick="document.getElementById(\'wa-tpl-manager-modal\').remove()" style="background:rgba(255,255,255,0.2); color:#fff; border:none; width:30px; height:30px; border-radius:50%; font-size:16px; cursor:pointer;">&times;</button>' +
    '</div>' +
    '<div style="padding:16px 20px; overflow-y:auto; flex:1;">' +
      '<label style="display:flex; align-items:center; justify-content:space-between; background:#f0fdf4; border:1px solid #bbf7d0; padding:10px 14px; border-radius:11px; margin-bottom:14px; cursor:pointer;">' +
        '<div><div style="font-size:12.5px; font-weight:800; color:#166534;">Direct 1-Click WhatsApp (No Popup)</div><div style="font-size:11px; color:#15803d;">ON unte Msg click cheyagane direct WhatsApp open avtundi</div></div>' +
        '<input type="checkbox" id="wa-direct-toggle" ' + (directOn ? 'checked' : '') + ' style="width:20px; height:20px; accent-color:#16a34a; cursor:pointer;">' +
      '</label>' +
      '<div style="margin-bottom:10px;"><label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:5px;">FOLLOW-UP / SERVICE CATEGORY SELECT CHEYANDI</label>' +
        '<select id="wa-tpl-cat-sel" class="modern-search" style="padding:10px 12px; border-radius:10px; font-weight:800; color:#1e3a8a;">' +
          Object.keys(meta).map(function(k) { return '<option value="' + k + '"' + (k === activeKey ? ' selected' : '') + '>' + meta[k].title + '</option>'; }).join('') +
        '</select></div>' +
      '<div style="margin-bottom:8px;"><div style="font-size:10.5px; font-weight:800; color:#64748b; margin-bottom:5px;">AUTO TAGS (CLICK TO INSERT):</div><div id="wa-tpl-tags" style="display:flex; flex-wrap:wrap; gap:5px;"></div></div>' +
      '<textarea id="wa-tpl-editor" rows="9" style="width:100%; padding:12px; border:1.5px solid #cbd5e1; border-radius:11px; font-family:inherit; font-size:13px; line-height:1.55; outline:none; color:#0f172a;"></textarea>' +
      '<div style="font-size:11px; color:#64748b; margin-top:6px;"><i class="fa-solid fa-circle-info" style="color:#2563eb;"></i> Ikkada Save cheste aa category lo unna <b>anni VLEs</b> ki ee kotha message veltundi.</div>' +
    '</div>' +
    '<div style="padding:13px 20px; background:#f8fafc; border-top:1px solid #e2e8f0; display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">' +
      '<button id="wa-tpl-reset-btn" style="background:#fff; color:#dc2626; border:1px solid #fecaca; padding:9px 14px; border-radius:9px; font-size:12px; font-weight:800; cursor:pointer;"><i class="fa-solid fa-rotate-left"></i> Reset Default</button>' +
      '<div style="display:flex; gap:8px;">' +
        '<button onclick="document.getElementById(\'wa-tpl-manager-modal\').remove()" style="background:#e2e8f0; color:#334155; border:none; padding:9px 15px; border-radius:9px; font-size:12px; font-weight:800; cursor:pointer;">Close</button>' +
        '<button id="wa-tpl-save-btn" style="background:#16a34a; color:#fff; border:none; padding:9px 18px; border-radius:9px; font-size:12.5px; font-weight:800; cursor:pointer;"><i class="fa-solid fa-floppy-disk"></i> Save for All VLEs</button>' +
      '</div></div></div>';
  document.body.appendChild(wrap);

  var catSel = document.getElementById('wa-tpl-cat-sel');
  var editor = document.getElementById('wa-tpl-editor');
  var tagsBox = document.getElementById('wa-tpl-tags');

  function loadCat(k) {
    editor.value = getWaTemplateText(k);
    tagsBox.innerHTML = (meta[k] ? meta[k].tags : []).map(function(t) {
      return '<button type="button" class="wa-tag-chip" data-tag="' + t + '" style="background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; padding:3px 8px; border-radius:6px; font-size:11px; font-weight:800; cursor:pointer;">' + t + '</button>';
    }).join('');
    tagsBox.querySelectorAll('.wa-tag-chip').forEach(function(btn) {
      btn.onclick = function() {
        var tag = btn.getAttribute('data-tag');
        var st = editor.selectionStart || editor.value.length;
        editor.value = editor.value.slice(0, st) + tag + editor.value.slice(editor.selectionEnd || st);
        editor.focus();
      };
    });
  }

  catSel.onchange = function() { loadCat(catSel.value); };
  document.getElementById('wa-direct-toggle').onchange = function(e) {
    safeStorageSet('csc_wa_direct_send', e.target.checked ? '1' : '0');
    if (typeof showToast === 'function') showToast(e.target.checked ? "Direct 1-Click WhatsApp ON!" : "Popup Preview Mode ON!");
  };
  document.getElementById('wa-tpl-reset-btn').onclick = function() {
    var k = catSel.value;
    var store = getWaTemplatesStore();
    delete store[k];
    safeStorageSet('csc_wa_custom_templates', JSON.stringify(store));
    loadCat(k);
    if (typeof showToast === 'function') showToast("Default message restored!");
  };
  document.getElementById('wa-tpl-save-btn').onclick = function() {
    var k = catSel.value;
    var store = getWaTemplatesStore();
    store[k] = editor.value;
    safeStorageSet('csc_wa_custom_templates', JSON.stringify(store));
    safeStorageSet('csc_wa_direct_send', document.getElementById('wa-direct-toggle').checked ? '1' : '0');
    if (typeof showToast === 'function') showToast(meta[k].title + " template saved for all VLEs!");
    wrap.remove();
  };

  loadCat(activeKey);
}

// Slim 1-Row Sidebar Footer Dock (Sync Popover + WA Msg + Logout)
function injectWaTemplateBtn() {
  var oldTop = document.getElementById('global-wa-tpl-btn');
  if (oldTop) oldTop.remove();

  var sb = document.querySelector('.sidebar');
  if (!sb) return;

  var cscTxt = (typeof globalCscSync !== 'undefined' && globalCscSync) ? globalCscSync : 'Syncing...';
  var digiTxt = (typeof globalDigipaySync !== 'undefined' && globalDigipaySync) ? globalDigipaySync : 'Syncing...';

  var dock = document.getElementById('sb-footer-dock');
  if (!dock) {
    var logoutBtn = sb.querySelector('.logout-btn');
    if (!logoutBtn) return;

    var oldSync = document.getElementById('sidebar-sync-card');
    if (oldSync) oldSync.remove();
    var oldWa = document.getElementById('sidebar-wa-tpl-btn');
    if (oldWa) oldWa.remove();

    dock = document.createElement('div');
    dock.id = 'sb-footer-dock';

    // Hidden Popover for Sync Times (toggles neatly on 'Sync' tap)
    var syncPop = document.createElement('div');
    syncPop.id = 'sb-sync-popover';
    syncPop.innerHTML =
      '<div class="sb-sync-title"><span><i class="fa-solid fa-arrows-rotate" style="color:#16a34a; margin-right:4px;"></i> Data Last Synced</span><span onclick="document.getElementById(\'sb-sync-popover\').classList.remove(\'show\')" style="cursor:pointer; font-size:13px; color:#94a3b8;">&times;</span></div>' +
      '<div class="sb-sync-row"><span class="sb-sync-lbl sb-sync-csc"><i class="fa-solid fa-circle"></i> CSC</span><span class="sb-sync-val" id="sb-csc-sync-val"></span></div>' +
      '<div class="sb-sync-row"><span class="sb-sync-lbl sb-sync-digi"><i class="fa-solid fa-circle"></i> DigiPay</span><span class="sb-sync-val" id="sb-digi-sync-val"></span></div>';

    var actionsRow = document.createElement('div');
    actionsRow.id = 'sb-bottom-actions';

    var syncBtn = document.createElement('div');
    syncBtn.id = 'sidebar-sync-btn';
    syncBtn.title = 'View CSC & DigiPay Last Synced Times';
    syncBtn.innerHTML = '<i class="fa-solid fa-arrows-rotate"></i> Sync';
    syncBtn.onclick = function() { syncPop.classList.toggle('show'); };

    var waBtn = document.createElement('div');
    waBtn.id = 'sidebar-wa-tpl-btn';
    waBtn.title = 'Edit Global WhatsApp Message Templates';
    waBtn.innerHTML = '<i class="fa-brands fa-whatsapp"></i> WA Msg';
    waBtn.onclick = function() {
      syncPop.classList.remove('show');
      sb.classList.remove('open');
      var ov = document.querySelector('.sidebar-overlay');
      if (ov) ov.classList.remove('open');
      openWaTemplateManager();
    };

    dock.appendChild(syncPop);
    dock.appendChild(actionsRow);
    sb.insertBefore(dock, logoutBtn);
    actionsRow.appendChild(syncBtn);
    actionsRow.appendChild(waBtn);
    actionsRow.appendChild(logoutBtn);
  }

  var cEl = document.getElementById('sb-csc-sync-val');
  var dEl = document.getElementById('sb-digi-sync-val');
  if (cEl && cEl.textContent !== cscTxt) cEl.textContent = cscTxt;
  if (dEl && dEl.textContent !== digiTxt) dEl.textContent = digiTxt;
}

if (typeof upgradeMultiSelects === 'function' && !window._waBtnHooked) {
  window._waBtnHooked = true;
  var _prevUpgradeMS = upgradeMultiSelects;
  upgradeMultiSelects = function() {
    _prevUpgradeMS();
    injectWaTemplateBtn();
  };
  setTimeout(injectWaTemplateBtn, 200);
}
