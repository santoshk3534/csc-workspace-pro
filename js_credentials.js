// ============================================================
// VLE CREDENTIALS VAULT (MULTI-SELECT + KVK SYNC + COLORFUL EXCEL)
// ============================================================
window.vleCredsCache = [];
window.vleCredsFiltered = [];
window.vleCredsActiveView = 'VAULT';
window.vleCredsActivityFilter = 'ALL'; // ALL | WRONG_CREDS | CSC_INACTIVE | INS_INACTIVE | CSC_ACTIVE

if (window.MULTI_SELECT_IDS && window.MULTI_SELECT_IDS.indexOf('credFilterLastTxn') === -1) {
  window.MULTI_SELECT_IDS.push('credFilterLastTxn');
}

function getCredCurrentMonthInfo() {
  var mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var d = new Date();
  var fullStr = mNames[d.getMonth()] + " " + d.getFullYear();
  var rawKey = (typeof getCurrentMonthStr === 'function' && getCurrentMonthStr()) ? String(getCurrentMonthStr()).trim() : fullStr;
  var displayLabel = fullStr;
  if (rawKey && rawKey.indexOf(' ') !== -1) displayLabel = rawKey;
  else if (rawKey && rawKey.length === 3) displayLabel = rawKey.charAt(0).toUpperCase() + rawKey.slice(1).toLowerCase() + " " + d.getFullYear();
  return { rawKey: rawKey, fullStr: fullStr, displayLabel: displayLabel };
}

function getVleDirPoolForCreds(isAdmin) {
  if (isAdmin && typeof cachedAdminData !== 'undefined' && cachedAdminData && Array.isArray(cachedAdminData.allVLEs)) return cachedAdminData.allVLEs;
  if (typeof cachedData !== 'undefined' && cachedData && Array.isArray(cachedData.allVLEs)) return cachedData.allVLEs;
  if (typeof cachedAdminData !== 'undefined' && cachedAdminData && Array.isArray(cachedAdminData.allVLEs)) return cachedAdminData.allVLEs;
  return [];
}

function isVleInsRegisteredForCreds(v) {
  if (!v) return false;
  var raw = String(v.insReg !== undefined ? v.insReg : (v.insurance || '')).trim().toLowerCase();
  if (!raw || raw === '-' || raw === 'no' || raw === 'none' || raw === 'n/a' || raw === '0' || raw === 'false' || raw === 'unregistered' || raw.indexOf('not') !== -1) return false;
  return true;
}

function getVleMonthCscAndInsStats(v, primaryKey, fallbackKey) {
  var csc = 0, ins = 0;
  if (!v || typeof getTxnStatsForMonth !== 'function') return { csc: 0, ins: 0 };
  var st = getTxnStatsForMonth(v, primaryKey) || {};
  csc = (Number(st.csc) || 0) + (Number(st.irctc) || 0) + (Number(st.ins) || 0);
  ins = Number(st.ins) || 0;
  if (csc === 0 && fallbackKey && fallbackKey !== primaryKey) {
    var st2 = getTxnStatsForMonth(v, fallbackKey) || {};
    var csc2 = (Number(st2.csc) || 0) + (Number(st2.irctc) || 0) + (Number(st2.ins) || 0);
    var ins2 = Number(st2.ins) || 0;
    if (csc2 > 0 || ins2 > 0) { csc = csc2; ins = ins2; }
  }
  return { csc: csc, ins: ins };
}

function resolveVleLastTxnMonth(v, mInfo) {
  if (!v) return 'No Record';
  var mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var nowD = new Date();
  var fyStartYear = nowD.getMonth() >= 3 ? nowD.getFullYear() : (nowD.getFullYear() - 1);
  var fyStartDate = new Date(fyStartYear, 3, 1);

  if (typeof getTxnStatsForMonth === 'function') {
    for (var m = 0; m < 12; m++) {
      var md = new Date(nowD.getFullYear(), nowD.getMonth() - m, 1);
      var fullM = mNames[md.getMonth()] + " " + md.getFullYear();
      var shortM = (md >= fyStartDate) ? mNames[md.getMonth()].toLowerCase() : '';
      var k1 = (m === 0 && mInfo && mInfo.rawKey) ? mInfo.rawKey : fullM;
      var k2 = (m === 0) ? fullM : shortM;
      if (getVleMonthCscAndInsStats(v, k1, k2).csc > 0) return fullM;
    }
  }
  if (v.historicalData) {
    try {
      var h = (typeof safeParseJSON === 'function') ? safeParseJSON(v.historicalData) : JSON.parse(v.historicalData);
      if (h) {
        var fyKeys = ['FY27', 'FY26', 'FY25', 'FY24', 'FY23', 'FY22', 'FY21'];
        for (var k = 0; k < fyKeys.length; k++) if ((Number(h[fyKeys[k]]) || 0) > 0) return fyKeys[k];
      }
    } catch (e) {}
  }
  if (typeof getTxnStatsForMonth === 'function') {
    var fySt = getTxnStatsForMonth(v, 'FY') || {};
    if (((Number(fySt.csc) || 0) + (Number(fySt.irctc) || 0) + (Number(fySt.ins) || 0)) > 0) return 'This FY';
  }
  return 'No Record';
}

function lookupVleDirInfo(cscId, mInfo) {
  var id = String(cscId || '').trim();
  var def = { mobile: '', vleType: 'Unlisted', vleName: '', district: '', blockGp: '', found: false, cscTxns: 0, insTxns: 0, insReg: false, lastTxn: 'Unlisted' };
  if (!id) return def;

  var pool = getVleDirPoolForCreds(typeof globalIsAdminMode !== 'undefined' ? globalIsAdminMode : false);
  var infoObj = mInfo || getCredCurrentMonthInfo();

  for (var i = 0; i < pool.length; i++) {
    if (pool[i] && String(pool[i].vleId || '').trim() === id) {
      var v = pool[i];
      var st = getVleMonthCscAndInsStats(v, infoObj.rawKey, infoObj.fullStr);
      return {
        mobile: String(v.mobile || '').trim(),
        vleType: String(v.vleType || '').trim() || 'Regular',
        vleName: String(v.vleName || '').trim(),
        district: String(v.district || '').trim(),
        blockGp: String(v.mandal || '').trim(),
        found: true,
        cscTxns: st.csc,
        insTxns: st.ins,
        insReg: isVleInsRegisteredForCreds(v),
        lastTxn: st.csc > 0 ? infoObj.displayLabel : resolveVleLastTxnMonth(v, infoObj)
      };
    }
  }
  return def;
}

function getLastTxnSortRank(label) {
  var s = String(label || '').trim();
  if (s === 'Unlisted') return -999999;
  if (s === 'No Record') return -900000;
  if (s === 'This FY') return 1000;
  var fyMatch = s.match(/^FY(\d{2})$/i);
  if (fyMatch) return 2000 + parseInt(fyMatch[1], 10);
  var mNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  var parts = s.split(/\s+/);
  if (parts.length === 2) {
    var mi = mNames.indexOf(parts[0].toLowerCase().slice(0, 3));
    var yr = parseInt(parts[1], 10);
    if (mi !== -1 && !isNaN(yr)) return (yr * 100) + mi;
  }
  return 0;
}

function copyCredField(idx, fieldName, btnEl) {
  var r = (window.vleCredsFiltered || [])[idx];
  if (!r) return;
  var val = '', label = 'Value';
  if (fieldName === 'cscId') { val = r.cscId || ''; label = 'CSC ID'; }
  else if (fieldName === 'password') { val = r.password || ''; label = 'Password'; }
  else if (fieldName === 'walletPin') { val = r.walletPin || ''; label = 'Wallet PIN'; }
  else if (fieldName === 'mobile') { val = r._resolvedMobile || r.mobile || ''; label = 'Mobile Number'; }

  if (!val) { if (typeof showToast === 'function') showToast(label + " empty ga undi!"); return; }

  var onCopied = function() {
    if (typeof showToast === 'function') showToast(label + " copied!");
    if (btnEl) {
      var orig = btnEl.innerHTML;
      btnEl.innerHTML = '<i class="fa-solid fa-check" style="color:#16a34a;"></i>';
      setTimeout(function() { btnEl.innerHTML = orig; }, 950);
    }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(val).then(onCopied).catch(function() { fallbackCopyCredText(val, onCopied); });
  } else fallbackCopyCredText(val, onCopied);
}

function fallbackCopyCredText(text, cb) {
  var ta = document.createElement('textarea');
  ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed; top:-9999px;';
  document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, 99999);
  try { document.execCommand('copy'); } catch (e) {}
  document.body.removeChild(ta);
  if (cb) cb();
}

function onCredCardClick(mode) {
  if (mode === 'ALL') {
    window.vleCredsActivityFilter = 'ALL';
    if (typeof clearMultiSelect === 'function') clearMultiSelect('credFilterStatus');
  } else if (mode === 'WORKING') {
    window.vleCredsActivityFilter = 'ALL';
    if (typeof setMultiSelectVal === 'function') setMultiSelectVal('credFilterStatus', ['Working']);
  } else if (mode === 'WRONG_CREDS') {
    window.vleCredsActivityFilter = 'WRONG_CREDS';
    if (typeof clearMultiSelect === 'function') clearMultiSelect('credFilterStatus');
  } else {
    window.vleCredsActivityFilter = mode;
  }
  renderVleCredsTable();
}

function cancelCredEdit() { clearCredForm(); switchCredView('VAULT'); }

function renderVleCredentialsTab(isAdmin) {
  var contentDiv = document.getElementById('dynamic-content');
  if (!contentDiv) return;

  var adm = !!isAdmin;
  var vlePool = getVleDirPoolForCreds(adm);
  window.vleCredsActiveView = 'VAULT';
  window.vleCredsActivityFilter = 'ALL';

  var dlOpts = '';
  vlePool.forEach(function(v) {
    if (v && v.vleId) dlOpts += '<option value="' + String(v.vleId).trim() + '">' + (v.vleName || '') + ' (' + (v.mandal || '') + (v.vleType ? (' • ' + v.vleType) : '') + ')</option>';
  });

  var statusOptionsHtml =
    '<option value="Working">Working</option>' +
    '<option value="Wrong Password">Wrong Password</option>' +
    '<option value="Wrong PIN">Wrong PIN</option>' +
    '<option value="Low Balance">Low Balance</option>' +
    '<option value="Payment Error">Payment Error</option>' +
    '<option value="PV Pending">PV Pending</option>' +
    '<option value="Inactive">Inactive</option>';

  var html = '<div class="dash-header">' + (typeof getHeaderWithSync === 'function' ? getHeaderWithSync() : '') + '</div>';
  html += '<div class="section-headline headline-search" style="border-color:#0f766e; color:#0f766e; flex-wrap:wrap; gap:10px;">' +
    '<div class="title-text"><i class="fa-solid fa-key" style="margin-right:10px;"></i> VLE Credentials ' +
    (adm ? '<span style="font-size:11px; background:#ccfbf1; color:#0f766e; padding:3px 9px; border-radius:20px; margin-left:8px; font-weight:800;">ADMIN VAULT</span>'
         : '<span style="font-size:11px; background:#e0f2fe; color:#0369a1; padding:3px 9px; border-radius:20px; margin-left:8px; font-weight:800;">TEAM VAULT</span>') +
    '</div>' +
    '<div class="cred-nav-wrap" style="display:flex; gap:8px; flex-wrap:wrap;">' +
      '<button id="btnCredViewVault" onclick="switchCredView(\'VAULT\')" class="cred-nav-btn" style="background:#0f766e; color:#fff; border:2px solid #0f766e; box-shadow:0 3px 8px rgba(15,118,110,0.25);"><i class="fa-solid fa-shield-halved"></i> Saved Vault</button>' +
      '<button id="btnCredViewEntry" onclick="switchCredView(\'ENTRY\')" class="cred-nav-btn" style="background:linear-gradient(135deg,#f97316,#ea580c); color:#fff; border:2px solid #ea580c; box-shadow:0 3px 10px rgba(234,88,12,0.32);"><i class="fa-solid fa-circle-plus"></i> Add / Update</button>' +
    '</div></div>';

  // --- 1. ADD / UPDATE ENTRY FORM ---
  html += '<div id="vle-cred-entry-panel" style="display:none; background:#fff; padding:22px; border-radius:15px; box-shadow:0 4px 15px rgba(30,60,114,0.04); border:1px solid #e2e8f0; max-width:860px; margin:0 auto 20px auto;">' +
    '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:12px; margin-bottom:18px; gap:10px; flex-wrap:wrap;">' +
      '<div><div style="font-size:16px; font-weight:800; color:#0f172a;"><i class="fa-solid fa-user-lock" style="color:#ea580c; margin-right:6px;"></i> Submit / Update VLE Login Details</div>' +
        '<div style="font-size:12px; color:#64748b; margin-top:2px;">Directory lo unna CSC ID ki details &amp; VLE Type auto-fill avtayi; lekapothe manual ga type chesi save cheyochu.</div></div>' +
      '<div style="display:flex; gap:8px;"><button onclick="cancelCredEdit()" class="btn-action-gray" style="padding:7px 13px; font-size:12px; font-weight:800; background:#f1f5f9; color:#334155;"><i class="fa-solid fa-arrow-left"></i> Back</button><button onclick="clearCredForm()" class="btn-action-gray" style="padding:7px 12px; font-size:12px;"><i class="fa-solid fa-rotate-right"></i> Clear</button></div>' +
    '</div>' +
    '<datalist id="credCscIdList">' + dlOpts + '</datalist>' +
    '<div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:14px;">' +
      '<div><label style="font-weight:800; color:#334155; font-size:11px; display:block; margin-bottom:5px;">CSC ID * (Type / Select)</label><input id="credCscId" list="credCscIdList" oninput="autoFillCredVleDetails(' + (adm ? 'true' : 'false') + ')" onchange="autoFillCredVleDetails(' + (adm ? 'true' : 'false') + ')" placeholder="Enter 12-digit CSC ID..." class="modern-search" style="width:100%; padding:10px; border-radius:8px; font-weight:700;"></div>' +
      '<div><label style="font-weight:800; color:#64748b; font-size:11px; display:block; margin-bottom:5px;">VLE NAME (Auto / Manual)</label><input id="credVleName" placeholder="Auto-filled or type manually" class="modern-search" style="width:100%; padding:10px; border-radius:8px; font-weight:700;"></div>' +
      '<div><label style="font-weight:800; color:#2563eb; font-size:11px; display:block; margin-bottom:5px;">MOBILE NUMBER (Auto / Editable)</label><input id="credMobile" type="text" inputmode="numeric" placeholder="10-digit Mobile Number" class="modern-search" style="width:100%; padding:10px; border-radius:8px; border:1px solid #bfdbfe;"></div>' +
      '<div><label style="font-weight:800; color:#64748b; font-size:11px; display:block; margin-bottom:5px;">DISTRICT (Auto / Manual)</label><input id="credDistrict" placeholder="Auto-filled or type manually" class="modern-search" style="width:100%; padding:10px; border-radius:8px;"></div>' +
      '<div><label style="font-weight:800; color:#64748b; font-size:11px; display:block; margin-bottom:5px;">BLOCK / MANDAL (Auto / Manual)</label><input id="credBlockGp" placeholder="Auto-filled or type manually" class="modern-search" style="width:100%; padding:10px; border-radius:8px;"></div>' +
      '<div><label style="font-weight:800; color:#0f766e; font-size:11px; display:block; margin-bottom:5px;">CSC PASSWORD *</label><input id="credPassword" type="text" autocomplete="off" placeholder="Enter CSC Password" class="modern-search" style="width:100%; padding:10px; border-radius:8px; border:1px solid #99f6e4;"></div>' +
      '<div><label style="font-weight:800; color:#0f766e; font-size:11px; display:block; margin-bottom:5px;">WALLET PIN * (Text Preserved)</label><input id="credWalletPin" type="text" inputmode="numeric" autocomplete="off" placeholder="e.g. 012468" class="modern-search" style="width:100%; padding:10px; border-radius:8px; border:1px solid #99f6e4;"></div>' +
      '<div><label style="font-weight:800; color:#334155; font-size:11px; display:block; margin-bottom:5px;">STATUS *</label><select id="credStatus" class="modern-search" style="width:100%; padding:10px; border-radius:8px; font-weight:700;">' + statusOptionsHtml + '</select></div>' +
      '<div><label style="font-weight:800; color:#334155; font-size:11px; display:block; margin-bottom:5px;">REMARKS (Optional)</label><input id="credRemarks" type="text" placeholder="Any notes..." class="modern-search" style="width:100%; padding:10px; border-radius:8px;"></div>' +
    '</div>' +
    '<div id="cred-match-status" style="margin-top:10px; font-size:12px; font-weight:700; min-height:18px;"></div>' +
    '<div style="margin-top:16px; display:flex; justify-content:flex-end; gap:10px; flex-wrap:wrap;">' +
      '<button onclick="cancelCredEdit()" style="background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; padding:11px 20px; border-radius:10px; font-weight:800; font-size:13px; cursor:pointer;"><i class="fa-solid fa-xmark" style="margin-right:5px;"></i> Cancel / Close</button>' +
      '<button id="btnSaveVleCred" onclick="submitVleCredentialForm(' + (adm ? 'true' : 'false') + ')" style="background:linear-gradient(135deg,#0f766e,#0d9488); color:#fff; border:none; padding:11px 24px; border-radius:10px; font-weight:800; font-size:13px; cursor:pointer; box-shadow:0 4px 12px rgba(15,118,110,0.28);"><i class="fa-solid fa-floppy-disk" style="margin-right:6px;"></i> Save / Update Credentials</button>' +
    '</div></div>';

  // --- 2. SAVED VAULT PANEL ---
  html += '<div id="vle-cred-vault-panel">' +
    '<div id="vle-cred-stats" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px, 1fr)); gap:12px; margin-bottom:14px;"></div>' +
    '<div style="background:#fff; padding:16px 18px; border-radius:15px; box-shadow:0 4px 15px rgba(30,60,114,0.03); border:1px solid #edf2f7; margin-bottom:14px;">' +
      '<div style="display:flex; gap:10px; flex-wrap:wrap; align-items:flex-end;">' +
        '<div style="flex:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; display:block; margin-bottom:5px;">DISTRICT</label><select id="credFilterDistrict" onchange="onCredDistrictChange()" class="modern-search" style="width:100%; padding:9px; border-radius:8px;"><option value="">-- All Districts --</option></select></div>' +
        '<div style="flex:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; display:block; margin-bottom:5px;">MANDAL / BLOCK</label><select id="credFilterMandal" onchange="renderVleCredsTable()" class="modern-search" style="width:100%; padding:9px; border-radius:8px;"><option value="">-- All Mandals --</option></select></div>' +
        '<div style="flex:1; min-width:130px;"><label style="font-weight:800; color:#7c3aed; font-size:11px; display:block; margin-bottom:5px;">VLE TYPE</label><select id="credFilterVleType" onchange="renderVleCredsTable()" class="modern-search" style="width:100%; padding:9px; border-radius:8px;"><option value="">-- All Types --</option></select></div>' +
        '<div style="flex:1; min-width:135px;"><label style="font-weight:800; color:#c2410c; font-size:11px; display:block; margin-bottom:5px;">LAST TXN</label><select id="credFilterLastTxn" onchange="renderVleCredsTable()" class="modern-search" style="width:100%; padding:9px; border-radius:8px;"><option value="">-- All Months --</option></select></div>' +
        '<div style="flex:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; display:block; margin-bottom:5px;">CRED STATUS</label><select id="credFilterStatus" onchange="window.vleCredsActivityFilter=\'ALL\'; renderVleCredsTable()" class="modern-search" style="width:100%; padding:9px; border-radius:8px;"><option value="">-- All Status --</option>' + statusOptionsHtml + '</select></div>' +
        '<div style="flex:1.2; min-width:155px;"><label style="font-weight:800; color:#4a5568; font-size:11px; display:block; margin-bottom:5px;">SEARCH VLE</label><input id="credSearchBox" oninput="renderVleCredsTable()" placeholder="ID, Name, Mandal..." class="modern-search" style="width:100%; padding:9px; border-radius:8px;"></div>' +
        '<div style="display:flex; gap:8px;">' +
          '<button onclick="resetCredFilters()" class="btn-action-gray" style="padding:10px 13px; border-radius:8px; background:#f1f5f9; color:#334155; font-weight:800;" title="Reset All Filters"><i class="fa-solid fa-rotate-left"></i> Reset</button>' +
          '<button onclick="loadVleCredentialsVault()" class="btn-action-gray" style="padding:10px 13px; border-radius:8px; background:#eff6ff; color:#1d4ed8; border-color:#bfdbfe; font-weight:800;" title="Sync Latest Data"><i class="fa-solid fa-rotate"></i> Sync</button>' +
        '</div>' +
      '</div>';

  if (adm) {
    html += '<input type="file" id="credBulkExcelInput" accept=".xlsx,.xls,.csv" style="display:none;" onchange="handleCredBulkExcelUpload(this)">' +
      '<input type="file" id="credKvkSyncInput" accept=".xlsx,.xls,.csv" style="display:none;" onchange="handleKvkReportUpload(this)">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-top:14px; padding-top:12px; border-top:1px dashed #e2e8f0;">' +
        '<label style="display:inline-flex; align-items:center; gap:7px; font-size:12px; font-weight:700; color:#334155; cursor:pointer;"><input type="checkbox" id="credCleanBlockToggle" checked style="width:16px; height:16px; accent-color:#0f766e;"> Clean BLOCK_GP in Excel ("Munchingi Puttu" &rarr; "MunchingiPuttu")</label>' +
        '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
          '<button id="btnCredKvkSync" onclick="triggerKvkReportSync()" style="background:linear-gradient(135deg,#ea580c,#dc2626); color:#fff; border:none; padding:9px 14px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer; box-shadow:0 2px 6px rgba(220,38,38,0.28);"><i class="fa-solid fa-arrows-rotate" style="margin-right:5px;"></i> Sync KVK Remarks</button>' +
          '<button id="btnCredBulkUpload" onclick="triggerCredBulkUpload()" style="background:#7c3aed; color:#fff; border:none; padding:9px 14px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer; box-shadow:0 2px 6px rgba(124,58,237,0.28);"><i class="fa-solid fa-file-arrow-up" style="margin-right:5px;"></i> Bulk Upload Excel</button>' +
          '<button onclick="downloadCredsExcel(false)" style="background:#16a34a; color:#fff; border:none; padding:9px 14px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer; box-shadow:0 2px 6px rgba(22,163,74,0.28);"><i class="fa-solid fa-file-excel" style="margin-right:5px;"></i> Download Excel</button>' +
          '<button onclick="downloadCredsExcel(true)" style="background:#2563eb; color:#fff; border:none; padding:9px 14px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer; box-shadow:0 2px 6px rgba(37,99,235,0.28);"><i class="fa-solid fa-table-columns" style="margin-right:5px;"></i> Split 2 Parts</button>' +
        '</div>' +
      '</div>';
  }

  html += '</div><div id="vle-cred-table-area"><div style="text-align:center; padding:40px; background:#fff; border-radius:15px; color:#64748b; font-weight:700;"><i class="fa-solid fa-circle-notch fa-spin"></i> Loading saved credentials...</div></div></div>';
  contentDiv.innerHTML = html;
  if (typeof upgradeMultiSelects === 'function') upgradeMultiSelects();
  loadVleCredentialsVault();
}

function resetCredFilters() {
  if (typeof clearMultiSelect === 'function') {
    clearMultiSelect(['credFilterDistrict', 'credFilterMandal', 'credFilterVleType', 'credFilterLastTxn', 'credFilterStatus']);
  }
  onCredDistrictChange(true);
  if (document.getElementById('credSearchBox')) document.getElementById('credSearchBox').value = '';
  window.vleCredsActivityFilter = 'ALL';
  renderVleCredsTable();
  if (typeof showToast === 'function') showToast("Filters reset ayyayi!");
}

function switchCredView(view) {
  window.vleCredsActiveView = view;
  var entryP = document.getElementById('vle-cred-entry-panel');
  var vaultP = document.getElementById('vle-cred-vault-panel');
  var btnV = document.getElementById('btnCredViewVault');
  var btnE = document.getElementById('btnCredViewEntry');
  if (entryP) entryP.style.display = (view === 'ENTRY') ? 'block' : 'none';
  if (vaultP) vaultP.style.display = (view === 'VAULT') ? 'block' : 'none';
  if (btnV && btnE) {
    if (view === 'VAULT') {
      btnV.style.background = '#0f766e'; btnV.style.color = '#fff'; btnV.style.border = '2px solid #0f766e'; btnV.style.boxShadow = '0 3px 8px rgba(15,118,110,0.25)';
      btnE.style.background = 'linear-gradient(135deg,#f97316,#ea580c)'; btnE.style.color = '#fff'; btnE.style.border = '2px solid #ea580c'; btnE.style.boxShadow = '0 3px 10px rgba(234,88,12,0.32)';
    } else {
      btnV.style.background = '#f0fdfa'; btnV.style.color = '#0f766e'; btnV.style.border = '2px solid #0f766e'; btnV.style.boxShadow = 'none';
      btnE.style.background = 'linear-gradient(135deg,#ea580c,#c2410c)'; btnE.style.color = '#fff'; btnE.style.border = '2px solid #9a3412'; btnE.style.boxShadow = '0 3px 10px rgba(194,65,12,0.38)';
    }
  }
}

function autoFillCredVleDetails(isAdmin) {
  var idEl = document.getElementById('credCscId'), nameEl = document.getElementById('credVleName');
  var mobEl = document.getElementById('credMobile'), distEl = document.getElementById('credDistrict');
  var blockEl = document.getElementById('credBlockGp'), statusEl = document.getElementById('cred-match-status');
  if (!idEl) return;

  var cscId = idEl.value.trim();
  if (!cscId) {
    if (nameEl) { nameEl.value = ''; nameEl.readOnly = false; nameEl.style.background = ''; }
    if (mobEl) mobEl.value = '';
    if (distEl) { distEl.value = ''; distEl.readOnly = false; distEl.style.background = ''; }
    if (blockEl) { blockEl.value = ''; blockEl.readOnly = false; blockEl.style.background = ''; }
    if (statusEl) statusEl.innerHTML = '';
    return;
  }

  var pool = getVleDirPoolForCreds(isAdmin), found = null;
  for (var i = 0; i < pool.length; i++) if (pool[i] && String(pool[i].vleId || '').trim() === cscId) { found = pool[i]; break; }

  if (found) {
    var vtLabel = String(found.vleType || '').trim() || 'Regular';
    if (nameEl) { nameEl.value = found.vleName || ''; nameEl.readOnly = true; nameEl.style.background = '#f8fafc'; }
    if (mobEl) { mobEl.value = found.mobile || ''; mobEl.readOnly = false; }
    if (distEl) { distEl.value = found.district || ''; distEl.readOnly = true; distEl.style.background = '#f8fafc'; }
    if (blockEl) { blockEl.value = found.mandal || ''; blockEl.readOnly = true; blockEl.style.background = '#f8fafc'; }
    if (statusEl) statusEl.innerHTML = '<span style="color:#15803d;"><i class="fa-solid fa-circle-check"></i> Directory match: ' + (found.vleName || '') + ' (' + (found.district || '') + ' &rsaquo; ' + (found.mandal || '') + ') &bull; <b style="color:#6d28d9;">Type: ' + vtLabel + '</b></span>';
  } else {
    if (nameEl) { nameEl.readOnly = false; nameEl.style.background = '#fff'; }
    if (mobEl) mobEl.readOnly = false;
    if (distEl) { distEl.readOnly = false; distEl.style.background = '#fff'; }
    if (blockEl) { blockEl.readOnly = false; blockEl.style.background = '#fff'; }
    if (statusEl) statusEl.innerHTML = '<span style="color:#b45309;"><i class="fa-solid fa-circle-info"></i> Directory lo ee CSC ID ledu — manual ga enter chesi save cheyochu.</span>';
  }
}

function clearCredForm() {
  ['credCscId', 'credVleName', 'credMobile', 'credDistrict', 'credBlockGp', 'credPassword', 'credWalletPin', 'credRemarks'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.value = ''; el.readOnly = false; el.style.background = ''; }
  });
  if (document.getElementById('credStatus')) document.getElementById('credStatus').value = 'Working';
  if (document.getElementById('cred-match-status')) document.getElementById('cred-match-status').innerHTML = '';
}

function submitVleCredentialForm(isAdmin) {
  var cscId = (document.getElementById('credCscId').value || '').trim();
  var password = (document.getElementById('credPassword').value || '').trim();
  var walletPin = (document.getElementById('credWalletPin').value || '').trim();
  if (!cscId || !password || !walletPin) {
    if (typeof showToast === 'function') showToast("CSC ID, Password, mariyu Wallet PIN compulsory enter cheyali!");
    else alert("CSC ID, Password, and Wallet PIN are required!");
    return;
  }

  var btn = document.getElementById('btnSaveVleCred'), oldTxt = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Saving...'; }

  var empName = window.currentEmp || (typeof currentEmp !== 'undefined' ? currentEmp : (isAdmin ? 'Admin' : 'DM'));
  var payload = {
    cscId: cscId, password: password, walletPin: walletPin,
    district: (document.getElementById('credDistrict').value || '').trim(),
    blockGp: (document.getElementById('credBlockGp').value || '').trim(),
    vleName: (document.getElementById('credVleName').value || '').trim(),
    mobile: (document.getElementById('credMobile').value || '').trim(),
    status: document.getElementById('credStatus').value || 'Working',
    remarks: (document.getElementById('credRemarks').value || '').trim(),
    updatedBy: empName
  };

  google.script.run.withSuccessHandler(function(res) {
    if (btn) { btn.disabled = false; btn.innerHTML = oldTxt; }
    if (res && res.success) {
      if (typeof showToast === 'function') showToast(res.message); else alert(res.message);
      clearCredForm(); loadVleCredentialsVault(); switchCredView('VAULT');
    } else {
      var errMsg = res ? res.error : "Save failed!";
      if (typeof showToast === 'function') showToast("Error: " + errMsg); else alert("Error: " + errMsg);
    }
  }).withFailureHandler(function(err) {
    if (btn) { btn.disabled = false; btn.innerHTML = oldTxt; }
    if (typeof showToast === 'function') showToast("Server Error: " + err.message); else alert("Server Error: " + err.message);
  }).saveVleCredential(payload);
}

function loadVleCredentialsVault() {
  var area = document.getElementById('vle-cred-table-area');
  if (area) area.innerHTML = '<div style="text-align:center; padding:40px; background:#fff; border-radius:15px; color:#64748b; font-weight:700;"><i class="fa-solid fa-circle-notch fa-spin"></i> Fetching saved credentials...</div>';

  var mInfo = getCredCurrentMonthInfo();
  google.script.run.withSuccessHandler(function(res) {
    if (res && res.success) {
      window.vleCredsCache = (res.data || []).map(function(r) {
        var info = lookupVleDirInfo(r.cscId, mInfo);
        r._resolvedMobile = (r.mobile && r.mobile !== '-') ? r.mobile : info.mobile;
        r._resolvedVleType = info.vleType;
        r._dirFound = info.found;
        r._currCscTxns = info.cscTxns;
        r._currInsTxns = info.insTxns;
        r._insReg = info.insReg;
        r._lastTxn = info.found ? (info.lastTxn || 'No Record') : 'Unlisted';
        r._currMonth = mInfo.displayLabel;
        return r;
      });
      populateCredDistrictFilter();
      populateCredVleTypeFilter();
      populateCredLastTxnFilter();
      populateCredStatusFilter();
      if (typeof upgradeMultiSelects === 'function') upgradeMultiSelects();
      renderVleCredsTable();
    } else if (area) {
      area.innerHTML = '<div style="text-align:center; padding:30px; background:#fff; border-radius:15px; color:#dc2626; font-weight:700;">' + (res ? res.error : 'Unable to load credentials') + '</div>';
    }
  }).withFailureHandler(function(err) {
    if (area) area.innerHTML = '<div style="text-align:center; padding:30px; background:#fff; border-radius:15px; color:#dc2626; font-weight:700;">Server Error: ' + err.message + '</div>';
  }).getVleCredentialsData();
}

function populateCredStatusFilter() {
  var stSel = document.getElementById('credFilterStatus');
  if (!stSel) return;
  var baseList = ['Working', 'Wrong Password', 'Wrong PIN', 'Low Balance', 'Payment Error', 'PV Pending', 'Inactive'];
  var counts = {};
  (window.vleCredsCache || []).forEach(function(r) {
    var st = String(r.status || '').trim();
    if (st) {
      counts[st] = (counts[st] || 0) + 1;
      if (baseList.indexOf(st) === -1) baseList.push(st);
    }
  });
  stSel.innerHTML = '<option value="">-- All Status --</option>' + baseList.map(function(st) {
    var cnt = counts[st] || 0;
    return '<option value="' + st + '">' + st + (cnt > 0 ? (' (' + cnt + ')') : '') + '</option>';
  }).join('');
  if (typeof stSel._msSyncUI === 'function') stSel._msSyncUI();
}

function populateCredVleTypeFilter() {
  var vtSel = document.getElementById('credFilterVleType');
  if (!vtSel) return;
  var counts = {};
  (window.vleCredsCache || []).forEach(function(r) { var t = r._resolvedVleType || 'Unlisted'; counts[t] = (counts[t] || 0) + 1; });
  vtSel.innerHTML = '<option value="">-- All Types --</option>' + Object.keys(counts).sort().map(function(t) { return '<option value="' + t + '">' + t + ' (' + counts[t] + ')</option>'; }).join('');
  if (typeof vtSel._msSyncUI === 'function') vtSel._msSyncUI();
}

function populateCredLastTxnFilter() {
  var ltSel = document.getElementById('credFilterLastTxn');
  if (!ltSel) return;
  var counts = {};
  (window.vleCredsCache || []).forEach(function(r) { var lt = r._dirFound ? (r._lastTxn || 'No Record') : 'Unlisted'; counts[lt] = (counts[lt] || 0) + 1; });
  var keys = Object.keys(counts).filter(function(k) { return counts[k] > 0; }).sort(function(a, b) { return getLastTxnSortRank(b) - getLastTxnSortRank(a); });
  ltSel.innerHTML = '<option value="">-- All Months --</option>' + keys.map(function(k) {
    return '<option value="' + k + '">' + k + ' (' + counts[k] + ')</option>';
  }).join('');
  if (typeof ltSel._msSyncUI === 'function') ltSel._msSyncUI();
}

function populateCredDistrictFilter() {
  var distSel = document.getElementById('credFilterDistrict');
  if (!distSel) return;
  var dists = [];
  (window.vleCredsCache || []).forEach(function(r) { if (r.district && dists.indexOf(r.district) === -1) dists.push(r.district); });
  dists.sort();
  distSel.innerHTML = '<option value="">-- All Districts --</option>' + dists.map(function(d) { return '<option value="' + d + '">' + d + '</option>'; }).join('');
  if (typeof distSel._msSyncUI === 'function') distSel._msSyncUI();
  onCredDistrictChange(true);
}

function onCredDistrictChange(skipRender) {
  var distVals = getMultiValsLower('credFilterDistrict');
  var mandalSel = document.getElementById('credFilterMandal');
  if (mandalSel) {
    var mandals = [];
    (window.vleCredsCache || []).forEach(function(r) {
      if (hasMultiMatch(distVals, r.district) && r.blockGp && mandals.indexOf(r.blockGp) === -1) mandals.push(r.blockGp);
    });
    mandals.sort();
    mandalSel.innerHTML = '<option value="">-- All Mandals --</option>' + mandals.map(function(m) { return '<option value="' + m + '">' + m + '</option>'; }).join('');
    if (typeof mandalSel._msSyncUI === 'function') mandalSel._msSyncUI();
  }
  if (!skipRender) renderVleCredsTable();
}

function renderVleCredsTable() {
  var area = document.getElementById('vle-cred-table-area');
  var statsDiv = document.getElementById('vle-cred-stats');
  if (!area) return;

  var mInfo = getCredCurrentMonthInfo(), curMonth = mInfo.displayLabel;
  var distVals = getMultiValsLower('credFilterDistrict');
  var mandalVals = getMultiValsLower('credFilterMandal');
  var vleTypeVals = getMultiValsLower('credFilterVleType');
  var lastTxnVals = getMultiValsLower('credFilterLastTxn');
  var statusVals = getMultiVals('credFilterStatus');
  var statusValsLow = statusVals.map(function(v) { return v.toLowerCase(); });
  var searchVal = document.getElementById('credSearchBox') ? document.getElementById('credSearchBox').value.trim().toLowerCase() : '';
  var actFilter = window.vleCredsActivityFilter || 'ALL';

  var all = window.vleCredsCache || [];
  all.forEach(function(r) {
    if (r._currMonth !== curMonth || r._dirFound === undefined) {
      var info = lookupVleDirInfo(r.cscId, mInfo);
      r._resolvedMobile = (r.mobile && r.mobile !== '-') ? r.mobile : info.mobile;
      r._resolvedVleType = info.vleType;
      r._dirFound = info.found;
      r._currCscTxns = info.cscTxns;
      r._currInsTxns = info.insTxns;
      r._insReg = info.insReg;
      r._lastTxn = info.found ? (info.lastTxn || 'No Record') : 'Unlisted';
      r._currMonth = curMonth;
    }
  });

  var baseFiltered = all.filter(function(r) {
    if (!hasMultiMatch(distVals, r.district)) return false;
    if (!hasMultiMatch(mandalVals, r.blockGp)) return false;
    if (!hasMultiMatch(vleTypeVals, r._resolvedVleType || 'Unlisted')) return false;
    if (!hasMultiMatch(lastTxnVals, r._lastTxn || 'Unlisted')) return false;
    if (!hasMultiMatch(statusValsLow, r.status)) return false;
    if (searchVal) {
      var blob = (r.cscId + ' ' + r.vleName + ' ' + (r._resolvedMobile || '') + ' ' + (r._resolvedVleType || '') + ' ' + (r._lastTxn || '') + ' ' + r.district + ' ' + r.blockGp + ' ' + r.status + ' ' + r.remarks).toLowerCase();
      if (blob.indexOf(searchVal) === -1) return false;
    }
    return true;
  });

  var workingCnt = 0, wrongPwdCnt = 0, wrongPinCnt = 0, cscInactiveCnt = 0, insInactiveCnt = 0, cscActiveCnt = 0;
  baseFiltered.forEach(function(r) {
    if (r.status === 'Working') workingCnt++;
    if (r.status === 'Wrong Password') wrongPwdCnt++;
    if (r.status === 'Wrong PIN') wrongPinCnt++;
    if (r._dirFound) {
      if ((Number(r._currCscTxns) || 0) === 0) cscInactiveCnt++; else cscActiveCnt++;
      if (r._insReg && (Number(r._currInsTxns) || 0) === 0) insInactiveCnt++;
    }
  });
  var wrongTotalCnt = wrongPwdCnt + wrongPinCnt;

  var filtered = baseFiltered.filter(function(r) {
    if (actFilter === 'WRONG_CREDS') return r.status === 'Wrong Password' || r.status === 'Wrong PIN';
    if (actFilter === 'CSC_INACTIVE') return r._dirFound && (Number(r._currCscTxns) || 0) === 0;
    if (actFilter === 'INS_INACTIVE') return r._dirFound && r._insReg && (Number(r._currInsTxns) || 0) === 0;
    if (actFilter === 'CSC_ACTIVE') return r._dirFound && (Number(r._currCscTxns) || 0) > 0;
    return true;
  });

  window.vleCredsFiltered = filtered;

  if (statsDiv) {
    var cardStyle = function(isSel, bg, bdr, acc) {
      return 'background:' + bg + '; border:' + (isSel ? ('2px solid ' + acc) : ('1px solid ' + bdr)) + '; border-left:4px solid ' + acc + '; box-shadow:' + (isSel ? '0 4px 12px rgba(15,23,42,0.12)' : 'none') + ';';
    };
    var isWorkingOnly = (actFilter === 'ALL' && statusVals.length === 1 && statusVals[0] === 'Working');
    statsDiv.innerHTML =
      '<div onclick="onCredCardClick(\'ALL\')" class="cred-stat-card" style="' + cardStyle(actFilter === 'ALL' && statusVals.length === 0, '#ffffff', '#e2e8f0', '#0f766e') + '"><div style="font-size:10px; font-weight:800; color:#64748b;">TOTAL SAVED</div><div style="font-size:22px; font-weight:900; color:#0f172a;">' + baseFiltered.length + '</div></div>' +
      '<div onclick="onCredCardClick(\'WORKING\')" class="cred-stat-card" style="' + cardStyle(isWorkingOnly, '#f0fdf4', '#bbf7d0', '#16a34a') + '"><div style="font-size:10px; font-weight:800; color:#15803d;">WORKING IDS</div><div style="font-size:22px; font-weight:900; color:#15803d;">' + workingCnt + '</div></div>' +
      '<div onclick="onCredCardClick(\'WRONG_CREDS\')" class="cred-stat-card" style="' + cardStyle(actFilter === 'WRONG_CREDS', '#fff1f2', '#fda4af', '#e11d48') + '"><div style="font-size:10px; font-weight:800; color:#be123c;"><i class="fa-solid fa-triangle-exclamation"></i> WRONG PWD / PIN</div><div style="font-size:22px; font-weight:900; color:#e11d48;">' + wrongTotalCnt + ' <span style="font-size:10px; font-weight:700; color:#9f1239;">(Pwd:' + wrongPwdCnt + ' • PIN:' + wrongPinCnt + ')</span></div></div>' +
      '<div onclick="onCredCardClick(\'CSC_ACTIVE\')" class="cred-stat-card" style="' + cardStyle(actFilter === 'CSC_ACTIVE', '#eff6ff', '#bfdbfe', '#2563eb') + '"><div style="font-size:10px; font-weight:800; color:#1d4ed8;">CSC ACTIVE (' + curMonth + ')</div><div style="font-size:22px; font-weight:900; color:#2563eb;">' + cscActiveCnt + '</div></div>' +
      '<div onclick="onCredCardClick(\'CSC_INACTIVE\')" class="cred-stat-card" style="' + cardStyle(actFilter === 'CSC_INACTIVE', '#fef2f2', '#fecaca', '#dc2626') + '"><div style="font-size:10px; font-weight:800; color:#b91c1c;">CSC INACTIVE (' + curMonth + ')</div><div style="font-size:22px; font-weight:900; color:#b91c1c;">' + cscInactiveCnt + '</div></div>' +
      '<div onclick="onCredCardClick(\'INS_INACTIVE\')" class="cred-stat-card" style="' + cardStyle(actFilter === 'INS_INACTIVE', '#fff7ed', '#fed7aa', '#ea580c') + '"><div style="font-size:10px; font-weight:800; color:#c2410c;">INS REG &amp; INACTIVE</div><div style="font-size:22px; font-weight:900; color:#c2410c;">' + insInactiveCnt + '</div></div>';
  }

  if (filtered.length === 0) {
    area.innerHTML = '<div style="text-align:center; padding:40px; background:#fff; border-radius:15px; color:#94a3b8; font-weight:700; border:1px dashed #cbd5e1;">Ee filter lo records emi levu.</div>';
    return;
  }

  var escHtml = function(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var buildMiniVleTypePill = function(vt) {
    var t = String(vt || 'Unlisted').trim(), u = t.toUpperCase();
    var bg = '#f3e8ff', col = '#7e22ce', bdr = '#e9d5ff';
    if (u.indexOf('DIGILAXMI') !== -1 || u.indexOf('LAXMI') !== -1) { bg = '#fce7f3'; col = '#be185d'; bdr = '#fbcfe8'; }
    else if (u.indexOf('PAC') !== -1) { bg = '#e0e7ff'; col = '#4338ca'; bdr = '#c7d2fe'; }
    else if (u.indexOf('SBI') !== -1 || u.indexOf('CSP') !== -1 || u.indexOf('BANK') !== -1) { bg = '#dbeafe'; col = '#1d4ed8'; bdr = '#bfdbfe'; }
    else if (u.indexOf('NEW') !== -1) { bg = '#ccfbf1'; col = '#0f766e'; bdr = '#99f6e4'; }
    else if (u === 'UNLISTED' || u === 'REGULAR') { bg = '#f1f5f9'; col = '#475569'; bdr = '#e2e8f0'; }
    return '<span class="cred-mini-pill" style="background:' + bg + '; color:' + col + '; border:1px solid ' + bdr + ';">' + escHtml(t) + '</span>';
  };

  var buildMiniLastTxnPill = function(r) {
    if (!r._dirFound) return '<span class="cred-mini-pill" style="background:#f1f5f9; color:#64748b; border:1px solid #e2e8f0;">Unlisted</span>';
    var lt = r._lastTxn || 'No Record', cT = Number(r._currCscTxns) || 0;
    if (cT > 0) return '<span class="cred-mini-pill" style="background:#dcfce7; color:#15803d; border:1px solid #bbf7d0;"><i class="fa-solid fa-circle-check" style="font-size:8px;"></i> ' + escHtml(curMonth) + ' (' + cT + ')</span>';
    if (lt === 'No Record') return '<span class="cred-mini-pill" style="background:#fee2e2; color:#b91c1c; border:1px solid #fecaca;"><i class="fa-regular fa-clock" style="font-size:8px;"></i> No Txn</span>';
    return '<span class="cred-mini-pill" style="background:#fff7ed; color:#c2410c; border:1px solid #fed7aa;"><i class="fa-regular fa-clock" style="font-size:8px;"></i> ' + escHtml(lt) + '</span>';
  };

  var deskHtml = '<div class="cred-desktop-table"><div class="table-responsive-wrapper custom-scrollbar"><table class="excel-table"><thead><tr><th style="width:45px; text-align:center;">S.No</th><th>CSC ID &amp; VLE Name</th><th>District / Mandal</th><th style="text-align:center;">Password</th><th style="text-align:center;">Wallet PIN</th><th style="text-align:center;">Cred Status</th><th>Remarks / Updated</th><th style="text-align:center; width:145px;">Action</th></tr></thead><tbody>';
  var mobHtml = '<div class="cred-mobile-cards">';

  filtered.forEach(function(r, idx) {
    var isWrongPwd = (r.status === 'Wrong Password');
    var isWrongPin = (r.status === 'Wrong PIN');
    var rowCls = isWrongPwd ? 'cred-row-wrong-pwd' : (isWrongPin ? 'cred-row-wrong-pin' : '');
    var bg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';

    var stBg = '#e0e7ff', stCol = '#3730a3';
    if (r.status === 'Working') { stBg = '#dcfce7'; stCol = '#15803d'; }
    else if (r.status === 'Low Balance' || r.status === 'PV Pending' || r.status === 'Payment Error') { stBg = '#fef3c7'; stCol = '#b45309'; }
    else if (r.status === 'Inactive') { stBg = '#fee2e2'; stCol = '#b91c1c'; }
    else if (isWrongPwd) { stBg = '#dc2626'; stCol = '#ffffff'; }
    else if (isWrongPin) { stBg = '#ea580c'; stCol = '#ffffff'; }

    var cleanMob = String(r._resolvedMobile || '').replace(/\D/g, '');
    if (cleanMob.length > 10) cleanMob = cleanMob.slice(-10);

    var vtMiniHtml = buildMiniVleTypePill(r._resolvedVleType);
    var lastTxnMiniHtml = buildMiniLastTxnPill(r);

    var pwdControls = '<div style="display:inline-flex; align-items:center; gap:5px;">' +
      '<span id="cred-pwd-' + idx + '" data-real="' + escHtml(r.password) + '" data-shown="0" ondblclick="copyCredField(' + idx + ', \'password\')" title="Double-Click to copy Password" style="font-family:monospace; font-weight:800; color:' + (isWrongPwd ? '#991b1b' : '#1e293b') + '; cursor:pointer; padding:4px 7px; border-radius:6px; background:' + (isWrongPwd ? '#ffffff' : '#f1f5f9') + '; user-select:none;">••••••</span>' +
      '<button onclick="toggleCredSecret(\'cred-pwd-' + idx + '\')" class="cred-copy-chip" title="Show/Hide" style="color:#2563eb;"><i class="fa-regular fa-eye"></i></button>' +
      '<button onclick="copyCredField(' + idx + ', \'password\', this)" class="cred-copy-chip" title="1-Click Copy Password" style="color:#0f766e;"><i class="fa-regular fa-copy"></i></button>' +
    '</div>';
    var pwdCellHtml = isWrongPwd
      ? ('<div class="cred-field-wrong-pwd">' + pwdControls + '<span class="cred-wrong-tag" style="background:#dc2626; color:#fff;"><i class="fa-solid fa-triangle-exclamation"></i> WRONG PWD</span></div>')
      : pwdControls;

    var pinControls = '<div style="display:inline-flex; align-items:center; gap:5px;">' +
      '<span id="cred-pin-' + idx + '" data-real="' + escHtml(r.walletPin) + '" data-shown="0" ondblclick="copyCredField(' + idx + ', \'walletPin\')" title="Double-Click to copy Wallet PIN" style="font-family:monospace; font-weight:800; color:' + (isWrongPin ? '#9a3412' : '#1e293b') + '; cursor:pointer; padding:4px 7px; border-radius:6px; background:' + (isWrongPin ? '#ffffff' : '#f1f5f9') + '; user-select:none;">••••••</span>' +
      '<button onclick="toggleCredSecret(\'cred-pin-' + idx + '\')" class="cred-copy-chip" title="Show/Hide" style="color:#2563eb;"><i class="fa-regular fa-eye"></i></button>' +
      '<button onclick="copyCredField(' + idx + ', \'walletPin\', this)" class="cred-copy-chip" title="1-Click Copy PIN" style="color:#0f766e;"><i class="fa-regular fa-copy"></i></button>' +
    '</div>';
    var pinCellHtml = isWrongPin
      ? ('<div class="cred-field-wrong-pin">' + pinControls + '<span class="cred-wrong-tag" style="background:#ea580c; color:#fff;"><i class="fa-solid fa-triangle-exclamation"></i> WRONG PIN</span></div>')
      : pinControls;

    deskHtml += '<tr class="' + rowCls + '" style="background:' + bg + ';">' +
      '<td style="text-align:center; font-weight:700; color:#64748b;">' + (idx + 1) + '</td>' +
      '<td><b style="color:#0f172a; font-size:13px;">' + escHtml(r.vleName || '-') + '</b><br>' +
        '<span onclick="copyCredField(' + idx + ', \'cscId\')" title="Click to copy CSC ID" style="font-size:11px; color:#0f766e; font-weight:800; cursor:pointer; user-select:none;">' + escHtml(r.cscId) + ' <i class="fa-regular fa-copy"></i></span>' +
        '<div style="margin-top:4px; display:flex; justify-content:center; flex-wrap:wrap; gap:4px; align-items:center;">' + vtMiniHtml + lastTxnMiniHtml + '</div></td>' +
      '<td>' + escHtml(r.district || '-') + ' &rsaquo; <b>' + escHtml(r.blockGp || '-') + '</b></td>' +
      '<td style="text-align:center;">' + pwdCellHtml + '</td>' +
      '<td style="text-align:center;">' + pinCellHtml + '</td>' +
      '<td style="text-align:center;"><span style="background:' + stBg + '; color:' + stCol + '; padding:3px 10px; border-radius:20px; font-size:11px; font-weight:800; white-space:nowrap;">' + escHtml(r.status) + '</span></td>' +
      '<td style="font-size:11px; color:#475569;">' + (r.remarks ? ('<b>' + escHtml(r.remarks) + '</b><br>') : '') + '<span style="color:#94a3b8;">' + escHtml(r.updatedBy) + ' • ' + escHtml(r.updatedDate) + '</span></td>' +
      '<td style="text-align:center;"><div style="display:flex; gap:6px; justify-content:center; flex-wrap:wrap;">' +
        (cleanMob ? ('<a href="tel:+91' + cleanMob + '" style="background:#2563eb; color:#fff; border:none; padding:7px 11px; border-radius:7px; font-size:12px; font-weight:700; text-decoration:none; display:inline-flex; align-items:center; gap:5px;"><i class="fa-solid fa-phone"></i> Call</a>') : '') +
        '<button onclick="editVleCredentialRow(' + idx + ')" class="btn-action-gray" style="padding:7px 11px; font-size:12px; font-weight:700;' + ((isWrongPwd || isWrongPin) ? ' background:#fef2f2; color:#b91c1c; border-color:#fca5a5;' : '') + '"><i class="fa-solid fa-pen"></i> ' + ((isWrongPwd || isWrongPin) ? 'Fix' : 'Edit') + '</button>' +
      '</div></td></tr>';

    var mCardCls = 'cred-m-card' + (isWrongPwd ? ' cred-m-card-wrong-pwd' : (isWrongPin ? ' cred-m-card-wrong-pin' : ''));
    mobHtml += '<div class="' + mCardCls + '">' +
      '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">' +
        '<div><div style="font-size:14px; font-weight:900; color:#0f172a;">' + (idx + 1) + '. ' + escHtml(r.vleName || '-') + '</div>' +
          '<div style="font-size:11px; color:#475569; margin-top:2px;">' + escHtml(r.district || '-') + ' &rsaquo; <b>' + escHtml(r.blockGp || '-') + '</b></div>' +
          '<div style="margin-top:5px; display:flex; flex-wrap:wrap; gap:4px; align-items:center;">' + vtMiniHtml + lastTxnMiniHtml + '</div></div>' +
        '<span style="background:' + stBg + '; color:' + stCol + '; padding:3px 9px; border-radius:20px; font-size:10px; font-weight:800; white-space:nowrap;">' + escHtml(r.status) + '</span>' +
      '</div>' +
      '<div class="cred-m-row"><div><div style="font-size:9px; font-weight:800; color:#64748b;">CSC ID</div><div style="font-family:monospace; font-size:13px; font-weight:900; color:#0f766e;">' + escHtml(r.cscId) + '</div></div><button onclick="copyCredField(' + idx + ', \'cscId\', this)" class="cred-m-tap-copy"><i class="fa-regular fa-copy"></i> Copy</button></div>' +
      '<div class="cred-m-row' + (isWrongPwd ? ' cred-m-row-wrong-pwd' : '') + '"><div><div style="font-size:9px; font-weight:800; color:' + (isWrongPwd ? '#b91c1c' : '#64748b') + ';">PASSWORD ' + (isWrongPwd ? '<span class="cred-wrong-tag" style="background:#dc2626; color:#fff; margin-left:4px;">WRONG</span>' : '') + '</div><div id="m-cred-pwd-' + idx + '" data-real="' + escHtml(r.password) + '" data-shown="0" style="font-family:monospace; font-size:13px; font-weight:900; color:#0f172a;">••••••</div></div><div style="display:flex; align-items:center; gap:6px;"><button onclick="toggleCredSecret(\'m-cred-pwd-' + idx + '\')" class="cred-m-eye-btn"><i class="fa-regular fa-eye"></i></button><button onclick="copyCredField(' + idx + ', \'password\', this)" class="cred-m-tap-copy"><i class="fa-regular fa-copy"></i> Copy</button></div></div>' +
      '<div class="cred-m-row' + (isWrongPin ? ' cred-m-row-wrong-pin' : '') + '"><div><div style="font-size:9px; font-weight:800; color:' + (isWrongPin ? '#c2410c' : '#64748b') + ';">WALLET PIN ' + (isWrongPin ? '<span class="cred-wrong-tag" style="background:#ea580c; color:#fff; margin-left:4px;">WRONG</span>' : '') + '</div><div id="m-cred-pin-' + idx + '" data-real="' + escHtml(r.walletPin) + '" data-shown="0" style="font-family:monospace; font-size:13px; font-weight:900; color:#0f172a;">••••••</div></div><div style="display:flex; align-items:center; gap:6px;"><button onclick="toggleCredSecret(\'m-cred-pin-' + idx + '\')" class="cred-m-eye-btn"><i class="fa-regular fa-eye"></i></button><button onclick="copyCredField(' + idx + ', \'walletPin\', this)" class="cred-m-tap-copy"><i class="fa-regular fa-copy"></i> Copy</button></div></div>' +
      (r.remarks ? ('<div style="font-size:11px; color:#334155; margin-top:7px;"><b>Remarks:</b> ' + escHtml(r.remarks) + '</div>') : '') +
      '<div style="font-size:10px; color:#94a3b8; margin-top:6px;">Updated: ' + escHtml(r.updatedBy) + ' • ' + escHtml(r.updatedDate) + '</div>' +
      '<div class="cred-m-btn-bar">' +
        (cleanMob ? ('<a href="tel:+91' + cleanMob + '" class="cred-m-call-btn"><i class="fa-solid fa-phone"></i> Call VLE</a>') : ('<span style="background:#f1f5f9; color:#94a3b8; border-radius:10px; padding:10px; font-size:12px; font-weight:700; display:flex; align-items:center; justify-content:center;">No Mobile</span>')) +
        '<button onclick="editVleCredentialRow(' + idx + ')" class="cred-m-edit-btn"><i class="fa-solid fa-pen"></i> ' + ((isWrongPwd || isWrongPin) ? 'Fix Password / PIN' : 'Edit Details') + '</button>' +
      '</div></div>';
  });

  area.innerHTML = deskHtml + '</tbody></table></div></div>' + mobHtml + '</div>';
}

function toggleCredSecret(spanId) {
  var el = document.getElementById(spanId);
  if (!el) return;
  if (el.getAttribute('data-shown') === '1') { el.innerText = '••••••'; el.setAttribute('data-shown', '0'); }
  else { el.innerText = el.getAttribute('data-real') || ''; el.setAttribute('data-shown', '1'); }
}

function editVleCredentialRow(idx) {
  var r = (window.vleCredsFiltered || [])[idx];
  if (!r) return;
  switchCredView('ENTRY');
  if (document.getElementById('credCscId')) document.getElementById('credCscId').value = r.cscId || '';
  if (document.getElementById('credVleName')) { document.getElementById('credVleName').value = r.vleName || ''; document.getElementById('credVleName').readOnly = false; }
  if (document.getElementById('credMobile')) document.getElementById('credMobile').value = r._resolvedMobile || r.mobile || '';
  if (document.getElementById('credDistrict')) { document.getElementById('credDistrict').value = r.district || ''; document.getElementById('credDistrict').readOnly = false; }
  if (document.getElementById('credBlockGp')) { document.getElementById('credBlockGp').value = r.blockGp || ''; document.getElementById('credBlockGp').readOnly = false; }
  if (document.getElementById('credPassword')) document.getElementById('credPassword').value = r.password || '';
  if (document.getElementById('credWalletPin')) document.getElementById('credWalletPin').value = r.walletPin || '';

  var stEl = document.getElementById('credStatus');
  if (stEl) {
    var val = r.status || 'Working', exists = false;
    for (var i = 0; i < stEl.options.length; i++) if (stEl.options[i].value === val) { exists = true; break; }
    if (!exists) { var opt = document.createElement('option'); opt.value = val; opt.text = val; stEl.appendChild(opt); }
    stEl.value = val;
  }

  if (document.getElementById('credRemarks')) document.getElementById('credRemarks').value = r.remarks || '';
  if (document.getElementById('cred-match-status')) {
    document.getElementById('cred-match-status').innerHTML = '<span style="color:#2563eb;"><i class="fa-solid fa-pen-to-square"></i> Editing CSC ID ' + r.cscId + ' &bull; Type: ' + (r._resolvedVleType || 'Unlisted') + '</span>';
  }
}

function ensureSheetJsLoaded(callback) {
  if (typeof XLSX !== 'undefined' && window._xlsxStyledReady) { callback(); return; }
  var sc = document.createElement('script');
  sc.src = 'https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js';
  sc.onload = function() { window._xlsxStyledReady = true; callback(); };
  sc.onerror = function() {
    if (typeof XLSX !== 'undefined') { callback(); return; }
    var fb = document.createElement('script');
    fb.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
    fb.onload = callback;
    fb.onerror = function() {
      if (typeof showToast === 'function') showToast("Excel library load avvaledu! Internet check cheyandi.");
      else alert("Excel library failed to load.");
    };
    document.head.appendChild(fb);
  };
  document.head.appendChild(sc);
}

// ============================================================
// KVK REPORT AUTO-SYNC (SUPPORTS ALL FUTURE NEW REMARKS TOO)
// ============================================================
function triggerKvkReportSync() {
  if (!globalIsAdminMode) return;
  var inp = document.getElementById('credKvkSyncInput');
  if (inp) { inp.value = ''; inp.click(); }
}

function mapKvkRemarkToVaultStatus(rawRemark) {
  var s = String(rawRemark || '').trim();
  if (!s) return null;
  var low = s.toLowerCase();

  if (/^done\s*:\s*\d+/i.test(low)) return null;
  if (/in\s*progress|captcha|server\s*error|database|no\s*token|timeout|network|browser|driver/i.test(low)) return null;

  var cleanStr = s.replace(/\s*\(skipped\)\s*/ig, '').replace(/\s+/g, ' ').trim();
  if (!cleanStr || cleanStr === '-' || cleanStr.toLowerCase() === 'na') return null;

  if (/wrong.*pass|incorrect.*pass|invalid.*pass|username\/?password/i.test(low)) return { status: 'Wrong Password', remark: 'KVK: Wrong Password' };
  if (/wrong.*pin|incorrect.*pin|invalid.*pin|wallet\s*pin/i.test(low)) return { status: 'Wrong PIN', remark: 'KVK: Wrong Wallet PIN' };
  if (/insufficient\s*bal|low\s*bal/i.test(low)) return { status: 'Low Balance', remark: 'KVK: Insufficient Balance' };
  if (/payment\s*page\s*error/i.test(low)) return { status: 'Payment Error', remark: 'KVK: Payment Page Error' };
  if (/account\s*issue|pv\s*pending|physical\s*verif/i.test(low)) return { status: 'PV Pending', remark: 'KVK: ' + cleanStr };
  if (/inactive|blocked|suspend/i.test(low)) return { status: 'Inactive', remark: 'KVK: ' + cleanStr };
  if (/done|completed|activated|success/i.test(low)) return { status: 'Working', remark: 'KVK: ' + cleanStr };

  var shortStatus = cleanStr.length > 28 ? cleanStr.slice(0, 28).trim() : cleanStr;
  return { status: shortStatus, remark: 'KVK: ' + cleanStr };
}

function handleKvkReportUpload(inputEl) {
  if (!globalIsAdminMode || !inputEl || !inputEl.files || !inputEl.files[0]) return;
  var file = inputEl.files[0];

  ensureSheetJsLoaded(function() {
    var reader = new FileReader();
    reader.onload = function(e) {
      try {
        var wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
        var targetSheetName = wb.SheetNames.find(function(n) { return /^summary/i.test(n.trim()); })
          || wb.SheetNames.find(function(n) { return /kvk/i.test(n); })
          || wb.SheetNames[0];

        var ws = wb.Sheets[targetSheetName];
        var fmtRows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false });
        var rawRows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: true });

        var norm = function(k) { return String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); };
        var headerIdx = -1, idCol = -1, remCol = -1, doneCol = -1, tgtCol = -1;

        for (var r = 0; r < Math.min(20, fmtRows.length); r++) {
          var row = fmtRows[r] || [];
          var foundId = -1, foundRem = -1, foundDone = -1, foundTgt = -1;
          for (var c = 0; c < row.length; c++) {
            var h = norm(row[c]);
            if (h === 'CSCID' || h === 'VLEID') foundId = c;
            if (h === 'REMARKS' || h === 'REMARK' || h === 'STATUS') foundRem = c;
            if (h === 'KVKDONE' || h === 'DONELOOPS') foundDone = c;
            if (h === 'TARGET' || h === 'TARGETLOOPS') foundTgt = c;
          }
          if (foundId !== -1 && foundRem !== -1) {
            headerIdx = r; idCol = foundId; remCol = foundRem; doneCol = foundDone; tgtCol = foundTgt;
            break;
          }
        }

        if (headerIdx === -1) { alert("Excel lo 'CSC ID' mariyu 'Remarks / Status' columns dorakaledu!"); return; }

        var vaultSet = {};
        (window.vleCredsCache || []).forEach(function(v) { if (v.cscId) vaultSet[String(v.cscId).trim()] = true; });

        var empName = window.currentEmp || (typeof currentEmp !== 'undefined' ? currentEmp : 'Admin');
        var latestById = {};

        for (var i = headerIdx + 1; i < fmtRows.length; i++) {
          var fRow = fmtRows[i] || [], rRow = rawRows[i] || [];
          var fv = String(fRow[idCol] !== undefined ? fRow[idCol] : '').trim();
          var rv = rRow[idCol];
          var cscId = (fv.indexOf('E+') > -1 || fv.indexOf('e+') > -1) && typeof rv === 'number' ? String(Math.round(rv)) : fv.replace(/\D/g, '');
          if (!cscId || cscId.length < 10 || cscId.length > 16) continue;

          var rawRem = String(fRow[remCol] !== undefined ? fRow[remCol] : '').trim();
          var mapped = mapKvkRemarkToVaultStatus(rawRem);
          if (!mapped) continue;

          var extraCnt = '';
          if (doneCol !== -1 && tgtCol !== -1 && String(fRow[doneCol]).trim() !== '' && String(fRow[tgtCol]).trim() !== '') {
            extraCnt = ' (' + String(fRow[doneCol]).trim() + '/' + String(fRow[tgtCol]).trim() + ')';
          }

          latestById[cscId] = {
            cscId: cscId,
            status: mapped.status,
            remarks: mapped.remark + (mapped.status === 'Working' ? extraCnt : ''),
            updatedBy: empName + ' (KVK)'
          };
        }

        var allParsed = Object.keys(latestById).map(function(k) { return latestById[k]; });
        if (allParsed.length === 0) { alert("Valid KVK status records emi dorakaledu!"); return; }

        var matched = [], notInVault = 0, counts = {};
        allParsed.forEach(function(rec) {
          if (vaultSet[rec.cscId]) { matched.push(rec); counts[rec.status] = (counts[rec.status] || 0) + 1; }
          else notInVault++;
        });

        if (matched.length === 0) {
          alert("Ee KVK report lo unna CSC IDs emi mee Saved Vault lo levu (Total in Excel: " + allParsed.length + ").");
          return;
        }

        var summaryLines = Object.keys(counts).map(function(st) { return '<b>' + st + ':</b> ' + counts[st]; }).join(' &bull; ');
        var msg = 'Sheet: <b>' + targetSheetName + '</b><br>Vault lo match ayina IDs: <b>' + matched.length + '</b>' +
          (notInVault > 0 ? (' (Vault lo lenivi: ' + notInVault + ')') : '') +
          '<br><br>' + summaryLines +
          '<br><br><span style="color:#15803d;">Passwords &amp; Wallet PINs safe ga alage untayi — kevalam Status &amp; Remarks matrame update avtayi. Proceed avvala?</span>';

        var doSync = function() {
          var btn = document.getElementById('btnCredKvkSync'), oldTxt = btn ? btn.innerHTML : '';
          if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Syncing...'; }
          google.script.run.withSuccessHandler(function(res) {
            if (btn) { btn.disabled = false; btn.innerHTML = oldTxt; }
            if (res && res.success) {
              if (typeof showToast === 'function') showToast(res.message); else alert(res.message);
              loadVleCredentialsVault();
            } else alert("KVK Sync Error: " + (res ? res.error : "Failed"));
          }).withFailureHandler(function(err) {
            if (btn) { btn.disabled = false; btn.innerHTML = oldTxt; }
            alert("Server Error: " + err.message);
          }).syncKvkRemarksToCredentials(matched, true);
        };

        if (typeof showModalAlert === 'function') showModalAlert("Sync KVK Report Remarks", msg, false, doSync);
        else if (confirm("Update " + matched.length + " VLE statuses from " + targetSheetName + "?")) doSync();
      } catch (err) { alert("KVK Excel Read Error: " + err.message); }
    };
    reader.readAsArrayBuffer(file);
  });
}

// ============================================================
// BULK UPLOAD CREDENTIALS & COLORFUL EXCEL EXPORT WITH SUMMARY
// ============================================================
function triggerCredBulkUpload() {
  if (!globalIsAdminMode) return;
  var inp = document.getElementById('credBulkExcelInput');
  if (inp) { inp.value = ''; inp.click(); }
}

function handleCredBulkExcelUpload(inputEl) {
  if (!globalIsAdminMode || !inputEl || !inputEl.files || !inputEl.files[0]) return;
  var file = inputEl.files[0];

  ensureSheetJsLoaded(function() {
    var reader = new FileReader();
    reader.onload = function(e) {
      try {
        var wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
        var ws = wb.Sheets[wb.SheetNames[0]];
        var fmtRows = XLSX.utils.sheet_to_json(ws, { defval: '', raw: false });
        var rawRows = XLSX.utils.sheet_to_json(ws, { defval: '', raw: true });
        if (!fmtRows || fmtRows.length === 0) { if (typeof showToast === 'function') showToast("Excel file empty ga undi!"); return; }

        var normKey = function(k) { return String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); };
        var pickField = function(fmtObj, rawObj, aliases, preferNumClean) {
          var keys = Object.keys(fmtObj);
          for (var a = 0; a < aliases.length; a++) {
            for (var k = 0; k < keys.length; k++) {
              if (normKey(keys[k]) === aliases[a]) {
                var fv = String(fmtObj[keys[k]] !== undefined ? fmtObj[keys[k]] : '').trim();
                var rv = rawObj ? rawObj[keys[k]] : '';
                if (preferNumClean && (fv.indexOf('E+') > -1 || fv.indexOf('e+') > -1) && typeof rv === 'number') return String(Math.round(rv));
                return fv !== '' ? fv : String(rv !== undefined ? rv : '').trim();
              }
            }
          }
          return '';
        };

        var empName = window.currentEmp || (typeof currentEmp !== 'undefined' ? currentEmp : 'Admin');
        var parsedList = [], skippedCount = 0;

        for (var i = 0; i < fmtRows.length; i++) {
          var fo = fmtRows[i], ro = rawRows[i] || {};
          var cscId = pickField(fo, ro, ['CSCID', 'VLEID', 'ID', 'USERID', 'USERNAME', 'DIGITALID'], true);
          var pwd = pickField(fo, ro, ['CSCPASSWORD', 'PASSWORD', 'PWD', 'PASS'], false);
          var pin = pickField(fo, ro, ['WALLETPIN', 'PIN', 'MPIN', 'WP'], false);
          if (!cscId || (!pwd && !pin)) { skippedCount++; continue; }

          var dirInfo = lookupVleDirInfo(cscId);
          parsedList.push({
            cscId: cscId, password: pwd, walletPin: pin,
            district: pickField(fo, ro, ['DISTRICT', 'DIST'], false) || dirInfo.district,
            blockGp: pickField(fo, ro, ['BLOCKGP', 'BLOCK', 'MANDAL', 'BLOCKMANDAL', 'GP'], false) || dirInfo.blockGp,
            vleName: pickField(fo, ro, ['VLENAME', 'NAME'], false) || dirInfo.vleName,
            mobile: pickField(fo, ro, ['MOBILE', 'MOBILENO', 'MOBILENUMBER', 'PHONE', 'CONTACT'], true) || dirInfo.mobile,
            status: pickField(fo, ro, ['STATUS'], false) || 'Working',
            remarks: pickField(fo, ro, ['REMARKS', 'REMARK', 'NOTES', 'NOTE'], false),
            updatedBy: empName + ' (Excel)'
          });
        }

        if (parsedList.length === 0) {
          alert("Excel lo valid CSC_ID + Password/PIN rows dorakaledu. Columns: CSC_ID, CSC_PASSWORD, WALLET_PIN undela chudandi.");
          return;
        }

        var msg = parsedList.length + " VLE records ready ga unnayi" + (skippedCount > 0 ? (" (" + skippedCount + " empty rows skip avtayi)") : "") + ". VLE_Credentials lo upload & update cheyala?";
        var doUpload = function() {
          var btn = document.getElementById('btnCredBulkUpload'), oldTxt = btn ? btn.innerHTML : '';
          if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Uploading...'; }
          google.script.run.withSuccessHandler(function(res) {
            if (btn) { btn.disabled = false; btn.innerHTML = oldTxt; }
            if (res && res.success) {
              if (typeof showToast === 'function') showToast(res.message); else alert(res.message);
              loadVleCredentialsVault();
            } else alert("Upload Error: " + (res ? res.error : "Failed"));
          }).withFailureHandler(function(err) {
            if (btn) { btn.disabled = false; btn.innerHTML = oldTxt; }
            alert("Server Error: " + err.message);
          }).bulkSaveVleCredentials(parsedList, true);
        };

        if (typeof showModalAlert === 'function') showModalAlert("Bulk Upload VLE Credentials", msg, false, doUpload);
        else if (confirm(msg)) doUpload();
      } catch (err) { alert("Excel Read Error: " + err.message); }
    };
    reader.readAsArrayBuffer(file);
  });
}

function buildAndSaveCredsXlsx(rowsList, fileName, cleanBlock) {
  var curMonth = getCredCurrentMonthInfo().displayLabel;
  var thinBdr = {
    top: { style: 'thin', color: { rgb: 'CBD5E1' } },
    bottom: { style: 'thin', color: { rgb: 'CBD5E1' } },
    left: { style: 'thin', color: { rgb: 'CBD5E1' } },
    right: { style: 'thin', color: { rgb: 'CBD5E1' } }
  };

  var headers = ["CSC_ID", "CSC_PASSWORD", "WALLET_PIN", "DISTRICT", "BLOCK_GP", "VLE_NAME", "STATUS", "MOBILE", "VLE_TYPE", "LAST_TXN", "CSC_TXNS_" + curMonth.replace(/\s+/g, '_'), "INS_STATUS", "REMARKS"];
  var aoa = [headers];

  rowsList.forEach(function(r) {
    var blk = String(r.blockGp || '').trim();
    if (cleanBlock) blk = blk.replace(/[\s.]+/g, '');
    var insTxt = !r._dirFound ? 'Unlisted' : (r._insReg ? ((Number(r._currInsTxns) || 0) > 0 ? ('Active (' + r._currInsTxns + ')') : 'Reg - Inactive (0)') : 'Not Registered');
    aoa.push([
      String(r.cscId || '').trim(), String(r.password || '').trim(), String(r.walletPin || '').trim(),
      String(r.district || '').trim(), blk, String(r.vleName || '').trim(), String(r.status || '').trim(),
      String(r._resolvedMobile || r.mobile || '').trim(), String(r._resolvedVleType || '').trim(),
      String(r._lastTxn || 'No Record'), r._dirFound ? (Number(r._currCscTxns) || 0) : '', insTxt,
      String(r.remarks || '').trim()
    ]);
  });

  var ws = XLSX.utils.aoa_to_sheet(aoa);
  var totalCols = headers.length, textCols = [0, 1, 2, 7];

  for (var hc = 0; hc < totalCols; hc++) {
    var hAddr = XLSX.utils.encode_cell({ r: 0, c: hc });
    if (ws[hAddr]) ws[hAddr].s = { font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: '1E3C72' } }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true }, border: thinBdr };
  }

  for (var rIdx = 1; rIdx <= rowsList.length; rIdx++) {
    var rec = rowsList[rIdx - 1], st = String(rec.status || '').trim();
    var isWrongPwd = (st === 'Wrong Password'), isWrongPin = (st === 'Wrong PIN');
    var rowBg = isWrongPwd ? 'FFF1F2' : (isWrongPin ? 'FFF7ED' : (rIdx % 2 === 0 ? 'F8FAFC' : 'FFFFFF'));

    for (var cIdx = 0; cIdx < totalCols; cIdx++) {
      var addr = XLSX.utils.encode_cell({ r: rIdx, c: cIdx });
      if (!ws[addr]) ws[addr] = { t: 's', v: '' };
      var isTxtCol = textCols.indexOf(cIdx) !== -1;
      if (isTxtCol) { ws[addr].t = 's'; ws[addr].z = '@'; }

      var cellFill = rowBg, fontColor = '0F172A', isBold = (cIdx === 0 || cIdx === 5);
      var hAlign = (cIdx === 3 || cIdx === 4 || cIdx === 5 || cIdx === 12) ? 'left' : 'center';

      if (cIdx === 1 && isWrongPwd) { cellFill = 'FECACA'; fontColor = '991B1B'; isBold = true; }
      else if (cIdx === 2 && isWrongPin) { cellFill = 'FED7AA'; fontColor = '9A3412'; isBold = true; }
      else if (cIdx === 6) {
        isBold = true;
        if (st === 'Working') { cellFill = 'DCFCE7'; fontColor = '15803D'; }
        else if (isWrongPwd) { cellFill = 'DC2626'; fontColor = 'FFFFFF'; }
        else if (isWrongPin) { cellFill = 'EA580C'; fontColor = 'FFFFFF'; }
        else if (st === 'Low Balance' || st === 'Payment Error' || st === 'PV Pending') { cellFill = 'FEF3C7'; fontColor = 'B45309'; }
        else if (st === 'Inactive') { cellFill = 'FEE2E2'; fontColor = 'B91C1C'; }
        else { cellFill = 'E0E7FF'; fontColor = '3730A3'; }
      } else if (cIdx === 10 && rec._dirFound) {
        isBold = true;
        var txN = Number(rec._currCscTxns) || 0;
        cellFill = txN > 0 ? 'DCFCE7' : 'FEE2E2'; fontColor = txN > 0 ? '15803D' : 'B91C1C';
      }

      ws[addr].s = { font: { name: 'Calibri', sz: 10.5, bold: isBold, color: { rgb: fontColor } }, fill: { patternType: 'solid', fgColor: { rgb: cellFill } }, alignment: { horizontal: hAlign, vertical: 'center' }, border: thinBdr };
      if (isTxtCol) ws[addr].s.numFmt = '@';
    }
  }

  ws['!cols'] = [{ wch: 16 }, { wch: 18 }, { wch: 14 }, { wch: 20 }, { wch: 19 }, { wch: 28 }, { wch: 17 }, { wch: 14 }, { wch: 14 }, { wch: 13 }, { wch: 15 }, { wch: 18 }, { wch: 26 }];
  ws['!rows'] = [{ hpt: 28 }];
  for (var rr = 1; rr <= rowsList.length; rr++) ws['!rows'].push({ hpt: 21 });
  ws['!autofilter'] = { ref: 'A1:' + XLSX.utils.encode_col(totalCols - 1) + (rowsList.length + 1) };

  // SHEET 2: EXECUTIVE SUMMARY
  var statusCounts = {}, distMap = {};
  var totWorking = 0, totWrongPwd = 0, totWrongPin = 0, totPayErr = 0, totLowBal = 0, totOther = 0, totCscAct = 0, totCscInact = 0, totInsInact = 0;

  rowsList.forEach(function(r) {
    var st = String(r.status || 'Unknown').trim();
    statusCounts[st] = (statusCounts[st] || 0) + 1;
    var dist = String(r.district || 'Other').trim() || 'Other';
    if (!distMap[dist]) distMap[dist] = { total: 0, working: 0, wrongPwd: 0, wrongPin: 0, payErr: 0, lowBal: 0, other: 0, cscAct: 0, cscInact: 0 };
    distMap[dist].total++;
    if (st === 'Working') { totWorking++; distMap[dist].working++; }
    else if (st === 'Wrong Password') { totWrongPwd++; distMap[dist].wrongPwd++; }
    else if (st === 'Wrong PIN') { totWrongPin++; distMap[dist].wrongPin++; }
    else if (st === 'Payment Error') { totPayErr++; distMap[dist].payErr++; }
    else if (st === 'Low Balance') { totLowBal++; distMap[dist].lowBal++; }
    else { totOther++; distMap[dist].other++; }
    if (r._dirFound) {
      if ((Number(r._currCscTxns) || 0) > 0) { totCscAct++; distMap[dist].cscAct++; } else { totCscInact++; distMap[dist].cscInact++; }
      if (r._insReg && (Number(r._currInsTxns) || 0) === 0) totInsInact++;
    }
  });

  var nowStr = new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  var sumAoa = [
    ["CSC VLE CREDENTIALS - EXECUTIVE SUMMARY REPORT", "", "", "", "", "", "", "", "", "", ""],
    ["Generated: " + nowStr + "   |   Active Month: " + curMonth + "   |   Total Exported VLEs: " + rowsList.length, "", "", "", "", "", "", "", "", "", ""],
    [],
    ["TOTAL VLEs", "WORKING", "WRONG PASSWORD", "WRONG PIN", "PAYMENT ERROR", "LOW BALANCE", "CSC ACTIVE (" + curMonth + ")", "CSC INACTIVE (" + curMonth + ")", "INS REG & INACTIVE", "", ""],
    [rowsList.length, totWorking, totWrongPwd, totWrongPin, totPayErr, totLowBal, totCscAct, totCscInact, totInsInact, "", ""],
    [],
    ["STATUS-WISE BREAKDOWN", "", "", "", "", "", "", "", "", "", ""],
    ["S.No", "Credential Status", "VLE Count", "Share %", "", "", "", "", "", "", ""]
  ];

  var statusKeys = Object.keys(statusCounts).sort(function(a, b) { return statusCounts[b] - statusCounts[a]; });
  var statusStartRow = sumAoa.length;
  statusKeys.forEach(function(st, i) {
    var cnt = statusCounts[st];
    sumAoa.push([i + 1, st, cnt, rowsList.length > 0 ? Math.round((cnt / rowsList.length) * 1000) / 10 + '%' : '0%']);
  });
  var statusTotalRow = sumAoa.length;
  sumAoa.push(["", "GRAND TOTAL", rowsList.length, "100%"]);
  sumAoa.push([]);

  var distTitleRow = sumAoa.length;
  sumAoa.push(["DISTRICT-WISE BREAKDOWN", "", "", "", "", "", "", "", "", "", ""]);
  var distHeaderRow = sumAoa.length;
  sumAoa.push(["S.No", "District", "Total VLEs", "Working", "Wrong Pwd", "Wrong PIN", "Payment Err", "Low Bal", "Other", "CSC Active", "CSC Inactive"]);

  var distKeys = Object.keys(distMap).sort(), distDataStart = sumAoa.length;
  distKeys.forEach(function(dName, i) {
    var d = distMap[dName];
    sumAoa.push([i + 1, dName, d.total, d.working, d.wrongPwd, d.wrongPin, d.payErr, d.lowBal, d.other, d.cscAct, d.cscInact]);
  });
  var distTotalRow = sumAoa.length;
  sumAoa.push(["", "GRAND TOTAL", rowsList.length, totWorking, totWrongPwd, totWrongPin, totPayErr, totLowBal, totOther, totCscAct, totCscInact]);

  var wsSum = XLSX.utils.aoa_to_sheet(sumAoa);
  var styleCell = function(sheet, r, c, style) {
    var a = XLSX.utils.encode_cell({ r: r, c: c });
    if (!sheet[a]) sheet[a] = { t: 's', v: '' };
    sheet[a].s = style;
  };

  for (var c0 = 0; c0 < 11; c0++) {
    styleCell(wsSum, 0, c0, { font: { name: 'Calibri', sz: 15, bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: '1E3C72' } }, alignment: { horizontal: 'center', vertical: 'center' } });
    styleCell(wsSum, 1, c0, { font: { name: 'Calibri', sz: 10.5, bold: true, color: { rgb: '1E40AF' } }, fill: { patternType: 'solid', fgColor: { rgb: 'EFF6FF' } }, alignment: { horizontal: 'center', vertical: 'center' }, border: { bottom: { style: 'medium', color: { rgb: '93C5FD' } } } });
  }

  [
    { h: '1E3C72', v: 'DBEAFE', t: '1E3A8A' }, { h: '15803D', v: 'DCFCE7', t: '14532D' }, { h: 'DC2626', v: 'FEE2E2', t: '991B1B' },
    { h: 'EA580C', v: 'FFEDD5', t: '9A3412' }, { h: 'B45309', v: 'FEF3C7', t: '78350F' }, { h: 'D97706', v: 'FEF9C3', t: '854D0E' },
    { h: '2563EB', v: 'EFF6FF', t: '1D4ED8' }, { h: 'B91C1C', v: 'FEF2F2', t: '991B1B' }, { h: '7C3AED', v: 'F3E8FF', t: '5B21B6' }
  ].forEach(function(kc, idx) {
    styleCell(wsSum, 3, idx, { font: { name: 'Calibri', sz: 9.5, bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: kc.h } }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true }, border: thinBdr });
    styleCell(wsSum, 4, idx, { font: { name: 'Calibri', sz: 16, bold: true, color: { rgb: kc.t } }, fill: { patternType: 'solid', fgColor: { rgb: kc.v } }, alignment: { horizontal: 'center', vertical: 'center' }, border: thinBdr });
  });

  for (var sc = 0; sc < 4; sc++) {
    styleCell(wsSum, 6, sc, { font: { name: 'Calibri', sz: 11.5, bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: '0F766E' } }, alignment: { horizontal: 'left', vertical: 'center' } });
    styleCell(wsSum, 7, sc, { font: { name: 'Calibri', sz: 10.5, bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: '334155' } }, alignment: { horizontal: 'center', vertical: 'center' }, border: thinBdr });
  }
  statusKeys.forEach(function(st, i) {
    var r = statusStartRow + i, bg = (i % 2 === 0) ? 'FFFFFF' : 'F8FAFC', stFill = 'E0E7FF', stFont = '3730A3';
    if (st === 'Working') { stFill = 'DCFCE7'; stFont = '15803D'; }
    else if (st === 'Wrong Password') { stFill = 'DC2626'; stFont = 'FFFFFF'; }
    else if (st === 'Wrong PIN') { stFill = 'EA580C'; stFont = 'FFFFFF'; }
    else if (st === 'Low Balance' || st === 'Payment Error' || st === 'PV Pending') { stFill = 'FEF3C7'; stFont = 'B45309'; }
    else if (st === 'Inactive') { stFill = 'FEE2E2'; stFont = 'B91C1C'; }

    styleCell(wsSum, r, 0, { font: { name: 'Calibri', sz: 10.5, bold: true, color: { rgb: '475569' } }, fill: { patternType: 'solid', fgColor: { rgb: bg } }, alignment: { horizontal: 'center', vertical: 'center' }, border: thinBdr });
    styleCell(wsSum, r, 1, { font: { name: 'Calibri', sz: 10.5, bold: true, color: { rgb: stFont } }, fill: { patternType: 'solid', fgColor: { rgb: stFill } }, alignment: { horizontal: 'center', vertical: 'center' }, border: thinBdr });
    styleCell(wsSum, r, 2, { font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: '0F172A' } }, fill: { patternType: 'solid', fgColor: { rgb: bg } }, alignment: { horizontal: 'center', vertical: 'center' }, border: thinBdr });
    styleCell(wsSum, r, 3, { font: { name: 'Calibri', sz: 10.5, bold: true, color: { rgb: '1E40AF' } }, fill: { patternType: 'solid', fgColor: { rgb: bg } }, alignment: { horizontal: 'center', vertical: 'center' }, border: thinBdr });
  });
  for (var stc = 0; stc < 4; stc++) styleCell(wsSum, statusTotalRow, stc, { font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: '1E3C72' } }, alignment: { horizontal: 'center', vertical: 'center' }, border: thinBdr });

  for (var dc = 0; dc < 11; dc++) {
    styleCell(wsSum, distTitleRow, dc, { font: { name: 'Calibri', sz: 11.5, bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: '0F766E' } }, alignment: { horizontal: 'left', vertical: 'center' } });
    styleCell(wsSum, distHeaderRow, dc, { font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: '334155' } }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true }, border: thinBdr });
  }
  distKeys.forEach(function(dName, i) {
    var r = distDataStart + i, d = distMap[dName], bg = (i % 2 === 0) ? 'FFFFFF' : 'F8FAFC';
    for (var col = 0; col < 11; col++) {
      var cFill = bg, cFont = '0F172A', cBold = (col === 1 || col === 2);
      if (col === 3 && d.working > 0) { cFill = 'F0FDF4'; cFont = '15803D'; cBold = true; }
      else if (col === 4 && d.wrongPwd > 0) { cFill = 'FEE2E2'; cFont = 'B91C1C'; cBold = true; }
      else if (col === 5 && d.wrongPin > 0) { cFill = 'FFEDD5'; cFont = 'C2410C'; cBold = true; }
      else if ((col === 6 && d.payErr > 0) || (col === 7 && d.lowBal > 0)) { cFill = 'FEF3C7'; cFont = 'B45309'; cBold = true; }
      else if (col === 9 && d.cscAct > 0) { cFill = 'EFF6FF'; cFont = '1D4ED8'; cBold = true; }
      else if (col === 10 && d.cscInact > 0) { cFill = 'FEF2F2'; cFont = 'DC2626'; cBold = true; }
      styleCell(wsSum, r, col, { font: { name: 'Calibri', sz: 10.5, bold: cBold, color: { rgb: cFont } }, fill: { patternType: 'solid', fgColor: { rgb: cFill } }, alignment: { horizontal: col === 1 ? 'left' : 'center', vertical: 'center' }, border: thinBdr });
    }
  });
  for (var dtc = 0; dtc < 11; dtc++) styleCell(wsSum, distTotalRow, dtc, { font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: '1E3C72' } }, alignment: { horizontal: dtc === 1 ? 'left' : 'center', vertical: 'center' }, border: thinBdr });

  wsSum['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 10 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 10 } },
    { s: { r: 6, c: 0 }, e: { r: 6, c: 3 } },
    { s: { r: distTitleRow, c: 0 }, e: { r: distTitleRow, c: 10 } }
  ];
  wsSum['!cols'] = [{ wch: 13 }, { wch: 24 }, { wch: 15 }, { wch: 13 }, { wch: 15 }, { wch: 14 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 13 }, { wch: 13 }];
  wsSum['!rows'] = [{ hpt: 32 }, { hpt: 22 }, { hpt: 10 }, { hpt: 26 }, { hpt: 30 }, { hpt: 12 }, { hpt: 24 }, { hpt: 24 }];

  var wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "VLE_Credentials");
  XLSX.utils.book_append_sheet(wb, wsSum, "Summary");
  XLSX.writeFile(wb, fileName);
}

function downloadCredsExcel(splitTwoParts) {
  if (!globalIsAdminMode) return;
  var list = window.vleCredsFiltered || [];
  if (list.length === 0) { if (typeof showToast === 'function') showToast("Download cheyadaniki records emi levu!"); return; }

  var cleanBlock = !!(document.getElementById('credCleanBlockToggle') && document.getElementById('credCleanBlockToggle').checked);
  var vtLbl = getMultiLabel('credFilterVleType', '');
  var ltLbl = getMultiLabel('credFilterLastTxn', '');
  var stLbl = getMultiLabel('credFilterStatus', '');
  var actFilter = window.vleCredsActivityFilter && window.vleCredsActivityFilter !== 'ALL' ? ('_' + window.vleCredsActivityFilter) : '';
  var tag = actFilter + (vtLbl ? ('_' + vtLbl.replace(/[^a-zA-Z0-9]+/g, '')) : '') + (ltLbl ? ('_' + ltLbl.replace(/[^a-zA-Z0-9]+/g, '')) : '') + (stLbl ? ('_' + stLbl.replace(/[^a-zA-Z0-9]+/g, '')) : '');
  var todayStr = new Date().toISOString().slice(0, 10);

  ensureSheetJsLoaded(function() {
    if (!splitTwoParts || list.length < 2) {
      buildAndSaveCredsXlsx(list, "VLE_Credentials" + (splitTwoParts ? "_Part1" : "") + tag + "_" + todayStr + ".xlsx", cleanBlock);
      if (typeof showToast === 'function') showToast(list.length + " VLEs Colorful Excel + Summary download ayyindi!");
    } else {
      var mid = Math.ceil(list.length / 2);
      var part1 = list.slice(0, mid), part2 = list.slice(mid);
      buildAndSaveCredsXlsx(part1, "VLE_Credentials_Part1" + tag + "_" + todayStr + ".xlsx", cleanBlock);
      setTimeout(function() {
        buildAndSaveCredsXlsx(part2, "VLE_Credentials_Part2" + tag + "_" + todayStr + ".xlsx", cleanBlock);
        if (typeof showToast === 'function') showToast("2 Equal Colorful Files (Part 1: " + part1.length + ", Part 2: " + part2.length + ") download ayyayi!");
      }, 650);
    }
  });
}
