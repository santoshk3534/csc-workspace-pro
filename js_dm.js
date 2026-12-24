// ============================================================
// 1. DM TABS ROUTER & EXECUTIVE DASHBOARD (MULTI-SELECT)
// ============================================================
function hasMultiVleTypeMatch(selArr, rawVleType, includeSbiInRegular) {
  if (!selArr || selArr.length === 0) return true;
  var vt = String(rawVleType || '').trim().toUpperCase();
  for (var i = 0; i < selArr.length; i++) {
    var st = String(selArr[i] || '').trim().toUpperCase();
    if (!st || st === 'ALL') return true;
    if (st.indexOf('SBI') > -1) {
      if (vt.indexOf('SBI') > -1) return true;
    } else if (st.indexOf('DIGILAKSHMI') > -1 || st.indexOf('DIGILAXMI') > -1) {
      if (vt.indexOf('DIGILAKSHMI') > -1 || vt.indexOf('DIGILAXMI') > -1) return true;
    } else if (st === 'REGULAR') {
      if (vt === '' || vt === 'REGULAR' || vt === 'NEW VLE' || vt === 'NEW' || vt === 'OLD VLE' || vt === 'OLD' || (includeSbiInRegular && vt.indexOf('SBI') > -1)) return true;
    } else if (vt === st) {
      return true;
    }
  }
  return false;
}

function renderCurrentTab() {
  try {
    if (!cachedData) return;
    var contentDiv = document.getElementById('dynamic-content');
    if (!contentDiv) return;
    var html = "";

    if (currentTab === 'overview') {
      var totalActioned = cachedData.completed.length;
      var pendingCount = Math.max(0, 60 - totalActioned);
      var cVisited = 0, cTodayClosed = 0, cAddrChanged = 0, cPermClosed = 0;
      var cVisitedActive = 0, cTodayClosedActive = 0, cAddrChangedActive = 0, cPermClosedActive = 0;
      var cActive = 0, cInactive = 0;
      var uniqueVisitDays = [];

      var _mArr = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      var _now = new Date();
      var _curMonthLbl = _mArr[_now.getMonth()] + " " + _now.getFullYear();

      for (var i = 0; i < cachedData.completed.length; i++) {
        var item = cachedData.completed[i];
        var r = item.remarks;
        var lv = item.lastVisit;
        var s = getTxnStatsForMonth(item, _curMonthLbl);
        var isActive = ((Number(s.csc) || 0) + (Number(s.irctc) || 0) + (Number(s.ins) || 0)) > 0;

        if (r === 'Visited') { cVisited++; if (isActive) cVisitedActive++; }
        else if (r === 'Today Closed') { cTodayClosed++; if (isActive) cTodayClosedActive++; }
        else if (r === 'Address Changed') { cAddrChanged++; if (isActive) cAddrChangedActive++; }
        else if (r === 'Permanently Closed') { cPermClosed++; if (isActive) cPermClosedActive++; }

        if (lv && uniqueVisitDays.indexOf(lv) === -1) uniqueVisitDays.push(lv);
        if (isActive) cActive++; else cInactive++;
      }

      var visitingDaysCount = uniqueVisitDays.length;
      var showDone = (totalActioned > 60) ? '<span style="color:#15803d;">' + totalActioned + '</span>' : totalActioned;
      var pct = Math.min(100, (totalActioned / 60) * 100);

      html += '<div class="dash-header">' + getHeaderWithSync() + '</div>';
      html += '<div class="section-headline headline-overview" style="border-color:#1e3c72; color:#1e3c72;"><div class="title-text"><i class="fa-solid fa-chart-pie" style="margin-right:10px;"></i> <span style="color:#d69e2e; margin-right:8px;">' + currentEmp + '</span> - DM Executive Dashboard</div></div>';

      // Monthly Target Progress Card
      html += '<div style="background:#fff; padding:25px; border-radius:16px; box-shadow:0 10px 30px rgba(30,60,114,0.05); border:1px solid #edf2f7; margin-bottom:25px; display:flex; align-items:center; gap:20px; flex-wrap:wrap;">' +
        '<div style="width:60px; height:60px; background:linear-gradient(135deg, #ebf4ff 0%, #d1e8ff 100%); color:#3182ce; border-radius:16px; display:flex; align-items:center; justify-content:center; font-size:26px; flex-shrink:0;"><i class="fa-solid fa-bullseye"></i></div>' +
        '<div style="flex-grow:1; min-width:200px;">' +
          '<div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:15px;">' +
            '<div><div style="font-size:12px; font-weight:900; color:#64748b; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:8px;">Monthly Target Progress</div>' +
              '<div style="display:flex; align-items:baseline; gap:8px;"><div style="font-size:48px; font-weight:900; color:#1e3c72; line-height:0.9;">' + showDone + '</div><div style="font-size:22px; font-weight:900; color:#94a3b8;">/ 60 <span style="font-size:14px; color:#a0aec0; font-weight:800;">VLEs</span></div></div>' +
            '</div>' +
            '<div style="display:flex; gap:12px; text-align:right;">' +
              '<div style="background:#fffaf0; border:1px solid #feebc8; padding:8px 15px; border-radius:10px; text-align:center;"><div style="font-size:10px; font-weight:900; color:#dd6b20; text-transform:uppercase; margin-bottom:3px;">⏳ PENDING</div><div style="font-size:22px; font-weight:900; color:#c05621;">' + pendingCount + '</div></div>' +
              '<div style="background:#faf5ff; border:1px solid #e9d8fd; padding:8px 15px; border-radius:10px; text-align:center;"><div style="font-size:10px; font-weight:900; color:#805ad5; text-transform:uppercase; margin-bottom:3px;">📅 VISIT DAYS</div><div style="font-size:22px; font-weight:900; color:#6b46c1;">' + visitingDaysCount + '</div></div>' +
            '</div>' +
          '</div>' +
          '<div style="background:#e2e8f0; border-radius:50px; height:10px; width:100%; overflow:hidden;"><div style="background:linear-gradient(90deg, #4299e1, #3182ce); height:100%; width:' + pct + '%; border-radius:50px;"></div></div>' +
        '</div></div>';

      // Action Breakdown & Active/Inactive Cards
      html += '<h4 style="color:#1e3c72; margin-top:0; margin-bottom:15px; font-size:16px; display:flex; align-items:center; gap:8px;"><i class="fa-solid fa-chart-pie" style="color:#3182ce;"></i> Action Breakdown &amp; Performance (Completed: ' + totalActioned + ')</h4>';
      html += '<div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 15px; margin-bottom:25px;">' +
        '<div class="hover-lift" onclick="filterOverviewCards(\'Active\')" style="background:linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); padding:20px; border-radius:16px; border:1px solid #bbf7d0; position:relative; overflow:hidden; cursor:pointer;"><div style="position:absolute; right:-10px; bottom:-10px; font-size:60px; color:rgba(21,128,61,0.08);"><i class="fa-solid fa-bolt"></i></div><div style="font-size:11px; font-weight:900; color:#166534; margin-bottom:5px;">🟢 ACTIVE VLEs</div><div style="font-size:32px; font-weight:900; color:#15803d;">' + cActive + '</div><div style="font-size:10px; color:#166534; font-weight:700; margin-top:5px; background:rgba(21,128,61,0.1); display:inline-block; padding:3px 8px; border-radius:8px;">Out of completed</div></div>' +
        '<div class="hover-lift" onclick="filterOverviewCards(\'Inactive\')" style="background:linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%); padding:20px; border-radius:16px; border:1px solid #fecaca; position:relative; overflow:hidden; cursor:pointer;"><div style="position:absolute; right:-10px; bottom:-10px; font-size:60px; color:rgba(185,28,28,0.08);"><i class="fa-solid fa-moon"></i></div><div style="font-size:11px; font-weight:900; color:#991b1b; margin-bottom:5px;">🔴 INACTIVE (0 TXNS)</div><div style="font-size:32px; font-weight:900; color:#b91c1c;">' + cInactive + '</div><div style="font-size:10px; color:#991b1b; font-weight:700; margin-top:5px; background:rgba(185,28,28,0.1); display:inline-block; padding:3px 8px; border-radius:8px;">Need Follow-up</div></div>' +
        '<div onclick="filterOverviewCards(\'Visited\')" class="hover-lift" style="background:#fff; padding:15px 20px; border-radius:16px; border:1px solid #e2e8f0; border-left:4px solid #38a169; position:relative; overflow:hidden; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between;"><div style="position:absolute; right:-10px; bottom:-10px; font-size:65px; color:rgba(56,161,105,0.06); pointer-events:none;"><i class="fa-solid fa-handshake-angle"></i></div><div style="display:flex; justify-content:space-between; align-items:flex-start;"><div style="font-size:11.5px; font-weight:900; color:#2f855a;">VISITED</div><div style="font-size:10px; font-weight:900; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:6px;">' + cVisitedActive + ' Active</div></div><div style="font-size:32px; font-weight:900; color:#1e293b; margin-top:8px;">' + cVisited + '</div></div>' +
        '<div onclick="filterOverviewCards(\'Today Closed\')" class="hover-lift" style="background:#fff; padding:15px 20px; border-radius:16px; border:1px solid #e2e8f0; border-left:4px solid #dd6b20; position:relative; overflow:hidden; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between;"><div style="position:absolute; right:-10px; bottom:-10px; font-size:65px; color:rgba(221,107,32,0.06); pointer-events:none;"><i class="fa-solid fa-store-slash"></i></div><div style="display:flex; justify-content:space-between; align-items:flex-start;"><div style="font-size:11.5px; font-weight:900; color:#c05621;">TODAY CLOSED</div><div style="font-size:10px; font-weight:900; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:6px;">' + cTodayClosedActive + ' Active</div></div><div style="font-size:32px; font-weight:900; color:#1e293b; margin-top:8px;">' + cTodayClosed + '</div></div>' +
        '<div onclick="filterOverviewCards(\'Address Changed\')" class="hover-lift" style="background:#fff; padding:15px 20px; border-radius:16px; border:1px solid #e2e8f0; border-left:4px solid #805ad5; position:relative; overflow:hidden; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between;"><div style="position:absolute; right:-10px; bottom:-10px; font-size:65px; color:rgba(128,90,213,0.06); pointer-events:none;"><i class="fa-solid fa-map-location-dot"></i></div><div style="display:flex; justify-content:space-between; align-items:flex-start;"><div style="font-size:11.5px; font-weight:900; color:#6b46c1;">ADDRESS CHANGE</div><div style="font-size:10px; font-weight:900; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:6px;">' + cAddrChangedActive + ' Active</div></div><div style="font-size:32px; font-weight:900; color:#1e293b; margin-top:8px;">' + cAddrChanged + '</div></div>' +
        '<div onclick="filterOverviewCards(\'Permanently Closed\')" class="hover-lift" style="background:#fff; padding:15px 20px; border-radius:16px; border:1px solid #e2e8f0; border-left:4px solid #e53e3e; position:relative; overflow:hidden; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between;"><div style="position:absolute; right:-10px; bottom:-10px; font-size:65px; color:rgba(229,62,62,0.06); pointer-events:none;"><i class="fa-solid fa-shop-lock"></i></div><div style="display:flex; justify-content:space-between; align-items:flex-start;"><div style="font-size:11.5px; font-weight:900; color:#c53030;">PERMANENTLY CLOSED</div><div style="font-size:10px; font-weight:900; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:6px;">' + cPermClosedActive + ' Active</div></div><div style="font-size:32px; font-weight:900; color:#1e293b; margin-top:8px;">' + cPermClosed + '</div></div>' +
      '</div>';

      html += '<div id="overview-filtered-cards" class="cards-grid" style="margin-top: 10px;"></div>';

      // --- DM EXECUTIVE REPORTS: 1. DAILY VISIT PACE ---
      var dmVles = (cachedData && cachedData.allVLEs) ? cachedData.allVLEs : (globalAvailable || []);
      var todayObj = new Date();
      var lastDayOfMonth = new Date(todayObj.getFullYear(), todayObj.getMonth() + 1, 0).getDate();
      var remDays = Math.max(1, (lastDayOfMonth - todayObj.getDate()) + 1);
      var remTarget = Math.max(0, 60 - totalActioned);
      var reqPerDay = remTarget > 0 ? Math.ceil(remTarget / remDays) : 0;

      html += '<div style="background:linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color:#fff; padding:16px 20px; border-radius:14px; margin-bottom:20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; box-shadow:0 6px 18px rgba(30,60,114,0.18);">' +
        '<div><div style="font-size:11px; text-transform:uppercase; letter-spacing:1px; opacity:0.85; font-weight:700;"><i class="fa-solid fa-gauge-high"></i> Monthly Target Pace Alert</div>' +
        (remTarget === 0
          ? '<div style="font-size:16px; font-weight:800; margin-top:4px;">🎉 అభినందనలు! ఈ నెల 60 VLEs టార్గెట్ 100% పూర్తయింది!</div>'
          : '<div style="font-size:15px; font-weight:800; margin-top:4px;">ఇంకా <span style="color:#fde047;">' + remTarget + ' Visits</span> పెండింగ్ ఉన్నాయి (' + remDays + ' రోజులు మిగిలి ఉన్నాయి)</div>') +
        '</div>' +
        '<div style="background:rgba(255,255,255,0.16); padding:10px 18px; border-radius:10px; text-align:center; border:1px solid rgba(255,255,255,0.25);"><div style="font-size:10px; text-transform:uppercase; font-weight:700; opacity:0.9;">Required Pace</div><div style="font-size:20px; font-weight:900; color:#fde047;">' + reqPerDay + ' <span style="font-size:12px; color:#fff;">Visits / Day</span></div></div></div>';

      // --- DM EXECUTIVE REPORTS: 2. KEY-SERVICE GLANCE CARDS (MULTI-SELECT) ---
      var curM = todayObj.getMonth(), curY = todayObj.getFullYear();
      var curMonthStr = _mArr[curM] + " " + curY;
      var prevM = curM === 0 ? 11 : curM - 1;
      var prevY = curM === 0 ? curY - 1 : curY;
      var prevMonthStr = _mArr[prevM] + " " + prevY;

      window.dmSvcVlesRef = dmVles;
      window.dmSvcCurMonth = curMonthStr;
      window.dmSvcPrevMonth = prevMonthStr;

      var svcDistSet = {};
      dmVles.forEach(function(v) { svcDistSet[(v.district && v.district.trim()) || "Other"] = true; });
      var svcDistOpts = '<option value="ALL">All Districts</option>' + Object.keys(svcDistSet).sort().map(function(d) { return '<option value="' + d + '">' + d + '</option>'; }).join('');

      window.renderDmSvcCards = function() {
        var grid = document.getElementById('dm-svc-cards-grid');
        if (!grid) return;
        var distVals = getMultiValsLower('dmSvcDistFilter');
        var cM = window.dmSvcCurMonth, pM = window.dmSvcPrevMonth, pShort = pM.split(' ')[0];
        var tDsp = 0, tDigi = 0, tIrctc = 0, tIns = 0, pDsp = 0, pDigi = 0, pIrctc = 0, pIns = 0, cDsp = 0, cDigi = 0, cIrctc = 0, cIns = 0;

        (window.dmSvcVlesRef || []).forEach(function(v) {
          var dName = (v.district && v.district.trim()) || "Other";
          if (!hasMultiMatch(distVals, dName)) return;
          var fyS = getTxnStatsForMonth(v, 'FY'), curS = getTxnStatsForMonth(v, cM), prevS = getTxnStatsForMonth(v, pM);
          if ((fyS.csc || 0) > 0) { tDsp++; if ((curS.csc || 0) > 0) cDsp++; }
          if ((fyS.digi || 0) > 0) { tDigi++; if ((curS.digi || 0) > 0) cDigi++; }
          if ((fyS.irctc || 0) > 0) { tIrctc++; if ((curS.irctc || 0) > 0) cIrctc++; }
          if ((fyS.ins || 0) > 0) { tIns++; if ((curS.ins || 0) > 0) cIns++; }
          if ((prevS.csc || 0) > 0) pDsp++;
          if ((prevS.digi || 0) > 0) pDigi++;
          if ((prevS.irctc || 0) > 0) pIrctc++;
          if ((prevS.ins || 0) > 0) pIns++;
        });

        var svcCards = [
          { title: 'DSP (CSC)', icon: 'fa-desktop', cur: cDsp, prev: pDsp, fy: tDsp, color: '#7c3aed', light: '#f5f3ff' },
          { title: 'DigiPay', icon: 'fa-fingerprint', cur: cDigi, prev: pDigi, fy: tDigi, color: '#2563eb', light: '#eff6ff' },
          { title: 'IRCTC', icon: 'fa-train', cur: cIrctc, prev: pIrctc, fy: tIrctc, color: '#d97706', light: '#fffbeb' },
          { title: 'Insurance', icon: 'fa-shield-halved', cur: cIns, prev: pIns, fy: tIns, color: '#059669', light: '#ecfdf5' }
        ];

        grid.innerHTML = svcCards.map(function(s) {
          var pPct = s.prev > 0 ? Math.round((s.cur / s.prev) * 100) : 0, pDiff = s.cur - s.prev, fPct = s.fy > 0 ? Math.round((s.cur / s.fy) * 100) : 0;
          var trend = pDiff >= 0
            ? '<span style="background:#dcfce7; color:#15803d; font-size:11.5px; font-weight:800; padding:4px 9px; border-radius:8px;">▲ +' + pDiff + ' vs ' + pShort + '</span>'
            : '<span style="background:#fee2e2; color:#dc2626; font-size:11.5px; font-weight:800; padding:4px 9px; border-radius:8px;">▼ ' + pDiff + ' vs ' + pShort + '</span>';
          return '<div style="background:#fff; padding:16px; border-radius:14px; border:1px solid #e2e8f0; border-top:4px solid ' + s.color + '; display:flex; flex-direction:column; gap:12px;">' +
            '<div style="display:flex; align-items:center; gap:8px; font-weight:800; font-size:13.5px; color:#475569; text-transform:uppercase;"><span style="width:26px; height:26px; border-radius:7px; background:' + s.light + '; color:' + s.color + '; display:inline-flex; align-items:center; justify-content:center; font-size:12px;"><i class="fa-solid ' + s.icon + '"></i></span>' + s.title + '</div>' +
            '<div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px;"><div style="font-size:30px; font-weight:900; color:#0f172a; line-height:1;">' + s.cur + '<span style="font-size:12px; font-weight:700; color:#94a3b8; margin-left:4px;">VLEs</span></div>' + trend + '</div>' +
            '<div style="display:flex; flex-direction:column; gap:8px; padding-top:10px; border-top:1px solid #f1f5f9;">' +
              '<div><div style="display:flex; justify-content:space-between; font-size:11.5px; font-weight:700; color:#334155; margin-bottom:4px;"><span>' + pShort + ' Target: <b>' + s.prev + '</b></span><span style="color:' + s.color + '; font-weight:800;">' + pPct + '%</span></div><div style="background:#f1f5f9; height:7px; border-radius:10px; overflow:hidden;"><div style="width:' + Math.min(100, pPct) + '%; background:' + s.color + '; height:100%; border-radius:10px;"></div></div></div>' +
              '<div><div style="display:flex; justify-content:space-between; font-size:11.5px; font-weight:600; color:#64748b; margin-bottom:4px;"><span>FY Target: <b>' + s.fy + '</b></span><span style="color:#334155; font-weight:800;">' + fPct + '%</span></div><div style="background:#f1f5f9; height:6px; border-radius:10px; overflow:hidden;"><div style="width:' + Math.min(100, fPct) + '%; background:#64748b; height:100%; border-radius:10px;"></div></div></div>' +
            '</div></div>';
        }).join('');
      };

      html += '<div style="background:#fff; padding:20px; border-radius:16px; border:1px solid #e2e8f0; margin-bottom:20px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px;">' +
          '<h4 style="margin:0; color:#1e3c72; font-size:15.5px;"><i class="fa-solid fa-layer-group" style="color:#3182ce; margin-right:6px;"></i> Key-Service Performance (' + curMonthStr + ')</h4>' +
          '<div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">' +
            '<select id="dmSvcDistFilter" onchange="renderDmSvcCards()" style="padding:5px 12px; border:1.5px solid #3182ce; border-radius:20px; font-size:12px; font-weight:800; color:#1e3c72; background:#eff6ff; cursor:pointer; outline:none;">' + svcDistOpts + '</select>' +
            '<span style="background:#f8fafc; color:#475569; font-size:11.5px; font-weight:700; padding:5px 12px; border-radius:20px; border:1px solid #cbd5e1;">vs ' + prevMonthStr + ' &amp; FY Target</span>' +
          '</div></div>' +
        '<div id="dm-svc-cards-grid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:14px;"></div></div>';
      setTimeout(window.renderDmSvcCards, 30);

      // --- DM EXECUTIVE REPORTS: 3. MANDAL-WISE COVERAGE & ACTIVE SUMMARY (MULTI-SELECT) ---
      window.dmAllVlesRef = dmVles;
      window.dmCompletedMap = {};
      var dmNameSet = {}, distSet = {}, mandalSet = {};

      (cachedData.completed || []).forEach(function(c) {
        var id = String(c.vleId || c.cscId || c.id || '').trim();
        var dt = String(c.lastVisit || c.lastVisited || c.visitDate || '').trim();
        var dm = String(c.lastVisitedBy || c.assignedTo || currentEmp || '').trim();
        if (id) window.dmCompletedMap[id] = { dt: dt, dm: dm };
        if (dm && dm !== 'Admin') dmNameSet[dm] = true;
      });

      dmVles.forEach(function(v) {
        distSet[(v.district && v.district.trim()) || "Other"] = true;
        mandalSet[(v.mandal && v.mandal.trim()) || "Other"] = true;
        var vDm = String(v.lastVisitedBy || v.assignedTo || '').trim();
        if (vDm && vDm !== 'Admin') dmNameSet[vDm] = true;
      });

      var dmOpts = '<option value="ALL">All DMs</option>' + Object.keys(dmNameSet).sort().map(function(n) { return '<option value="' + n + '">' + n + '</option>'; }).join('');
      var distOpts = '<option value="ALL">All Districts</option>' + Object.keys(distSet).sort().map(function(d) { return '<option value="' + d + '">' + d + '</option>'; }).join('');
      var mandalOpts = '<option value="ALL">All Mandals</option>' + Object.keys(mandalSet).sort().map(function(m) { return '<option value="' + m + '">' + m + '</option>'; }).join('');

      var fyStartY = (curM >= 3) ? curY : (curY - 1);
      var fyMonthsOpts = [], tmpM = 3, tmpY = fyStartY;
      while (true) {
        fyMonthsOpts.push(_mArr[tmpM] + " " + tmpY);
        if (tmpM === curM && tmpY === curY) break;
        tmpM++; if (tmpM > 11) { tmpM = 0; tmpY++; }
      }
      fyMonthsOpts.reverse();
      var monthDropdownHtml = '<option value="FY">FY (All Months)</option>' + fyMonthsOpts.map(function(ms) {
        return '<option value="' + ms + '"' + (ms === curMonthStr ? ' selected' : '') + '>' + ms + '</option>';
      }).join('');

      window.checkVisitInMonth = function(v, selMonth, selDm) {
        var vId = String(v.vleId || v.cscId || '').trim();
        var compObj = (window.dmCompletedMap && window.dmCompletedMap[vId]) || null;
        if (selDm && selDm !== 'ALL') {
          var vDm = String(v.lastVisitedBy || v.assignedTo || (compObj ? compObj.dm : '')).trim();
          if (vDm !== selDm) return false;
        }
        var hasStatus = (v.status && v.status !== "No Status" && v.status !== "Unverified" && v.status !== "Available");
        var lv = String(v.lastVisit || v.lastVisited || (compObj ? compObj.dt : '') || "").trim();
        if (selMonth === 'FY') return hasStatus || lv !== "" || !!compObj;
        if (!lv) return false;

        var parts = selMonth.split(" "), mName = parts[0].toLowerCase(), yStr = parts[1], yShort = yStr.slice(-2);
        var mIdx = _mArr.indexOf(parts[0]) + 1, mPad = mIdx < 10 ? "0" + mIdx : "" + mIdx, lvLow = lv.toLowerCase();
        if (lvLow.indexOf(mName) !== -1 && (lvLow.indexOf(yStr) !== -1 || lvLow.indexOf(yShort) !== -1)) return true;
        if (lv.indexOf(yStr + "-" + mPad) !== -1 || lv.indexOf("/" + mPad + "/" + yStr) !== -1 || lv.indexOf("-" + mPad + "-" + yStr) !== -1) return true;
        var dt = new Date(lv);
        return (!isNaN(dt.getTime()) && dt.getMonth() === (mIdx - 1) && String(dt.getFullYear()) === yStr);
      };

      window.renderDmMandalTable = function() {
        var selMonth = document.getElementById('dmMandalMonthFilter') ? document.getElementById('dmMandalMonthFilter').value : window.dmSvcCurMonth;
        var dmVals = getMultiVals('dmMandalDmFilter');
        var distVals = getMultiValsLower('dmMandalDistFilter');
        var mandalVals = getMultiValsLower('dmMandalNameFilter');
        var tbody = document.getElementById('dm-mandal-tbody'), tfoot = document.getElementById('dm-mandal-tfoot');
        if (!tbody || !tfoot) return;

        var lbl = selMonth === 'FY' ? 'FY' : selMonth;
        if (document.getElementById('dm-mandal-act-hdr')) document.getElementById('dm-mandal-act-hdr').innerText = 'Active (' + lbl + ')';
        if (document.getElementById('dm-mandal-zero-hdr')) document.getElementById('dm-mandal-zero-hdr').innerText = '0 Txns (' + lbl + ')';

        var mMap = {};
        (window.dmAllVlesRef || []).forEach(function(v) {
          var dN = (v.district && v.district.trim()) || "Other", mN = (v.mandal && v.mandal.trim()) || "Other";
          if (!hasMultiMatch(distVals, dN) || !hasMultiMatch(mandalVals, mN)) return;
          var key = dN + "||" + mN;
          if (!mMap[key]) mMap[key] = { district: dN, mandal: mN, total: 0, visited: 0, active: 0, zeroTxn: 0 };
          mMap[key].total++;

          var isVis = (dmVals.length === 0)
            ? window.checkVisitInMonth(v, selMonth, 'ALL')
            : dmVals.some(function(dm) { return window.checkVisitInMonth(v, selMonth, dm); });
          if (isVis) mMap[key].visited++;

          var st = getTxnStatsForMonth(v, selMonth);
          if (((st.csc || 0) + (st.digi || 0) + (st.irctc || 0) + (st.ins || 0)) > 0) mMap[key].active++; else mMap[key].zeroTxn++;
        });

        var sorted = Object.keys(mMap).map(function(k) { return mMap[k]; }).filter(function(d) {
          return dmVals.length === 0 ? true : d.visited > 0;
        }).sort(function(a, b) { return a.district.localeCompare(b.district) || a.mandal.localeCompare(b.mandal); });

        var sumT = 0, sumV = 0, sumP = 0, sumA = 0, sumZ = 0;
        tbody.innerHTML = sorted.length === 0
          ? '<tr><td colspan="7" style="text-align:center; padding:16px; color:#94a3b8;">No matching visits/mandals found.</td></tr>'
          : sorted.map(function(d, idx) {
              var pend = Math.max(0, d.total - d.visited);
              sumT += d.total; sumV += d.visited; sumP += pend; sumA += d.active; sumZ += d.zeroTxn;
              return '<tr class="hover-row" style="border-bottom:1px solid #f1f5f9;"><td style="padding:10px; font-weight:700; color:#64748b;">' + (idx + 1) + '</td><td style="padding:10px; font-weight:700; color:#1e293b;">' + d.mandal + ' <span style="font-size:11px; color:#64748b; font-weight:600;">(' + d.district + ')</span></td><td style="padding:10px; font-weight:700;">' + d.total + '</td><td style="padding:10px; color:#15803d; font-weight:800;">' + d.visited + '</td><td style="padding:10px; color:#d97706; font-weight:800;">' + pend + '</td><td style="padding:10px;"><span style="background:#dcfce7; color:#15803d; padding:2px 10px; border-radius:12px; font-weight:800; font-size:11.5px;">' + d.active + '</span></td><td style="padding:10px;"><span style="background:#fee2e2; color:#b91c1c; padding:2px 10px; border-radius:12px; font-weight:800; font-size:11.5px;">' + d.zeroTxn + '</span></td></tr>';
            }).join('');

        tfoot.innerHTML = '<tr style="background:#eff6ff; color:#1e3c72; font-weight:900; border-top:2px solid #bfdbfe;"><td style="padding:12px 10px; position:sticky; bottom:0; background:#eff6ff;">#</td><td style="padding:12px 10px; position:sticky; bottom:0; background:#eff6ff;">GRAND TOTAL</td><td style="padding:12px 10px; position:sticky; bottom:0; background:#eff6ff;">' + sumT + '</td><td style="padding:12px 10px; color:#15803d; position:sticky; bottom:0; background:#eff6ff;">' + sumV + '</td><td style="padding:12px 10px; color:#d97706; position:sticky; bottom:0; background:#eff6ff;">' + sumP + '</td><td style="padding:12px 10px; color:#15803d; position:sticky; bottom:0; background:#eff6ff;">' + sumA + '</td><td style="padding:12px 10px; color:#b91c1c; position:sticky; bottom:0; background:#eff6ff;">' + sumZ + '</td></tr>';
      };

      window.onDmMandalDistChange = function() {
        var distVals = getMultiValsLower('dmMandalDistFilter'), mSet = {};
        (window.dmAllVlesRef || []).forEach(function(v) {
          var dN = (v.district && v.district.trim()) || "Other", mN = (v.mandal && v.mandal.trim()) || "Other";
          if (hasMultiMatch(distVals, dN)) mSet[mN] = true;
        });
        var mDd = document.getElementById('dmMandalNameFilter');
        if (mDd) {
          mDd.innerHTML = '<option value="ALL">All Mandals</option>' + Object.keys(mSet).sort().map(function(m) { return '<option value="' + m + '">' + m + '</option>'; }).join('');
          if (typeof mDd._msSyncUI === 'function') mDd._msSyncUI();
        }
        window.renderDmMandalTable();
      };

      window.resetDmMandalFilters = function() {
        if (document.getElementById('dmMandalMonthFilter')) document.getElementById('dmMandalMonthFilter').value = window.dmSvcCurMonth;
        clearMultiSelect(['dmMandalDmFilter', 'dmMandalDistFilter', 'dmMandalNameFilter']);
        window.onDmMandalDistChange();
      };

      html += '<div style="background:#fff; padding:20px; border-radius:16px; border:1px solid #e2e8f0; margin-bottom:25px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">' +
          '<h4 style="margin:0; color:#1e3c72; font-size:15px;"><i class="fa-solid fa-map-location-dot" style="color:#3182ce; margin-right:6px;"></i> Mandal-wise Coverage &amp; Active Summary</h4>' +
          '<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">' +
            '<select id="dmMandalMonthFilter" onchange="renderDmMandalTable()" style="padding:6px 12px; border:1.5px solid #3182ce; border-radius:8px; font-size:12.5px; font-weight:800; color:#1e3c72; background:#eff6ff;">' + monthDropdownHtml + '</select>' +
            '<select id="dmMandalDmFilter" onchange="renderDmMandalTable()" style="padding:6px 12px; border:1.5px solid #7c3aed; border-radius:8px; font-size:12.5px; font-weight:800; color:#5b21b6; background:#f5f3ff;">' + dmOpts + '</select>' +
            '<select id="dmMandalDistFilter" onchange="onDmMandalDistChange()" style="padding:6px 12px; border:1.5px solid #cbd5e1; border-radius:8px; font-size:12.5px; font-weight:700; color:#1e293b; background:#f8fafc;">' + distOpts + '</select>' +
            '<select id="dmMandalNameFilter" onchange="renderDmMandalTable()" style="padding:6px 12px; border:1.5px solid #cbd5e1; border-radius:8px; font-size:12.5px; font-weight:700; color:#1e293b; background:#f8fafc;">' + mandalOpts + '</select>' +
            '<button onclick="resetDmMandalFilters()" style="padding:6px 12px; border:1.5px solid #fecaca; border-radius:8px; font-size:12.5px; font-weight:800; color:#dc2626; background:#fef2f2; cursor:pointer;"><i class="fa-solid fa-rotate-left"></i> Reset</button>' +
          '</div></div>' +
        '<div style="max-height:460px; overflow:auto; border:1px solid #e2e8f0; border-radius:10px;"><table style="width:100%; border-collapse:collapse; font-size:13px;">' +
          '<thead><tr style="background:#f8fafc; color:#475569; border-bottom:2px solid #cbd5e1;"><th style="padding:11px 10px; position:sticky; top:0; background:#f8fafc; width:50px;">S.No</th><th style="padding:11px 10px; position:sticky; top:0; background:#f8fafc;">Mandal Name (District)</th><th style="padding:11px 10px; position:sticky; top:0; background:#f8fafc;">Total VLEs</th><th style="padding:11px 10px; position:sticky; top:0; background:#f8fafc;">Visited / Done</th><th style="padding:11px 10px; position:sticky; top:0; background:#f8fafc;">Pending</th><th id="dm-mandal-act-hdr" style="padding:11px 10px; position:sticky; top:0; background:#f8fafc;">Active (' + curMonthStr + ')</th><th id="dm-mandal-zero-hdr" style="padding:11px 10px; position:sticky; top:0; background:#f8fafc;">0 Txns (' + curMonthStr + ')</th></tr></thead>' +
          '<tbody id="dm-mandal-tbody"></tbody><tfoot id="dm-mandal-tfoot"></tfoot></table></div></div>';

      setTimeout(window.renderDmMandalTable, 50);
      contentDiv.innerHTML = html;

    } else if (currentTab === 'vledetails') {
      var prevDist = document.getElementById('vleDirDistrictSelect') ? document.getElementById('vleDirDistrictSelect').value : "";
      var prevMandal = document.getElementById('vleDirMandalSelect') ? document.getElementById('vleDirMandalSelect').value : "";
      var prevSearch = document.getElementById('searchBox') ? document.getElementById('searchBox').value : "";
      var prevVer = document.getElementById('vleVerificationSelectAssign') ? document.getElementById('vleVerificationSelectAssign').value : "";
      var prevBlk = document.getElementById('vleBlockedReasonSelect') ? document.getElementById('vleBlockedReasonSelect').value : "";

      var uDists = [], uPins = [], uBlocked = [];
      (globalAvailable || []).forEach(function(v) {
        if (v.district && uDists.indexOf(v.district) === -1) uDists.push(v.district);
        if (v.pincode && uPins.indexOf(v.pincode) === -1) uPins.push(v.pincode);
        var br = String(v['Blocked Reason'] || "").trim();
        if (br && uBlocked.indexOf(br) === -1) uBlocked.push(br);
      });
      uDists.sort(); uPins.sort(); uBlocked.sort();

      html += '<div class="dash-header">' + getHeaderWithSync() + '</div>' +
        '<div class="section-headline headline-assign"><div class="title-text"><i class="fa-solid fa-thumbtack" style="margin-right:10px;"></i> Assign Centers</div><div style="display:flex; gap:8px; align-items:center;"><button onclick="openPincodeReportModal()" style="background:#2563eb; color:#fff; border:none; padding:8px 14px; border-radius:8px; font-size:12px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px;"><i class="fa-solid fa-map-pin"></i> Pincode Report</button><button onclick="exportGlobalCSV()" class="btn-action-gray"><i class="fa-solid fa-download"></i> Export Data</button></div></div>' +
        '<div style="background:#fff; padding:15px 20px; border-radius:15px; border:1px solid #edf2f7; margin-bottom:25px; display:flex; gap:10px; flex-wrap:wrap; align-items:flex-end;">' +
          '<div style="flex-grow:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">DISTRICT</label><select id="vleDirDistrictSelect" onchange="updateVleMandalFilter()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- District --</option>' + uDists.map(function(d) { return '<option value="' + d + '"' + (d === prevDist ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></div>' +
          '<div style="flex-grow:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MANDAL</label><select id="vleDirMandalSelect" onchange="filterCenters()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- Select Mandal --</option></select></div>' +
          '<div style="flex-grow:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">VLE TYPE</label><select id="vleTypeSelectAssign" onchange="filterCenters()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Types --</option><option value="REGULAR">Regular</option><option value="SBI CSP">SBI CSP</option><option value="PACS">PACS</option><option value="FPO">FPO</option><option value="GSWS">GSWS</option><option value="DIGILAKSHMI">Digilakshmi</option></select></div>' +
          '<div style="flex-grow:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">PINCODE</label><select id="vlePincodeSelectAssign" onchange="filterCenters()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Pincodes --</option>' + uPins.map(function(p) { return '<option value="' + p + '">' + p + '</option>'; }).join('') + '</select></div>' +
          '<div style="flex-grow:1; min-width:140px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">VERIFICATION</label><select id="vleVerificationSelectAssign" onchange="filterCenters()" class="modern-search" style="padding:10px; border-radius:8px; border:1px solid #e53e3e; color:#c53030; font-weight:bold;"><option value="">-- All Status --</option><option value="Unverified"' + (prevVer === "Unverified" ? ' selected' : '') + '>🚨 Unverified (Pending)</option><option value="Completed"' + (prevVer === "Completed" ? ' selected' : '') + '>🎯 Verified (Completed)</option><option value="Verified"' + (prevVer === "Verified" ? ' selected' : '') + '>✅ Verified (Others)</option></select></div>' +
          '<div style="flex-grow:1; min-width:140px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">BLOCKED REASON</label><select id="vleBlockedReasonSelect" onchange="filterCenters()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Reasons --</option>' + uBlocked.map(function(br) { return '<option value="' + br + '"' + (br === prevBlk ? ' selected' : '') + '>' + br + '</option>'; }).join('') + '</select></div>' +
          '<div style="flex-grow:1; min-width:140px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MONTH TXNS</label>' + getMonthDropdownHtml('vleDirMonthSelect', 'filterCenters()', globalAvailable) + '</div>' +
          '<input type="hidden" id="vleCategorySelect" value="ALL">' +
          '<div style="flex-grow:2; min-width:180px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">SEARCH</label><div style="position:relative;"><i class="fa-solid fa-magnifying-glass search-icon" style="top:11px; left:12px; font-size:14px;"></i><input type="text" id="searchBox" class="modern-search" style="padding:10px 10px 10px 35px; border-radius:8px; font-size:13px;" placeholder="Name, ID..." onkeyup="filterCenters()" value="' + prevSearch + '"></div></div>' +
          '<button onclick="resetFilters(\'vle-dir\')" class="btn-action-gray" style="padding:10px 15px; border-radius:8px;"><i class="fa-solid fa-rotate-right"></i></button></div>' +
        '<div id="available-list-stats"></div><div id="available-list" class="cards-grid"></div>';
      contentDiv.innerHTML = html;

      if (prevDist) {
        var mSel = document.getElementById('vleDirMandalSelect'), vM = [];
        globalAvailable.forEach(function(v) { if (v.district.trim().toLowerCase() === prevDist.trim().toLowerCase() && v.mandal && vM.indexOf(v.mandal) === -1) vM.push(v.mandal); });
        vM.sort();
        mSel.innerHTML = '<option value="">-- Select Mandal --</option>' + vM.map(function(m) { return '<option value="' + m + '"' + (m === prevMandal ? ' selected' : '') + '>' + m + '</option>'; }).join('');
      }
      filterCenters();

    } else if (currentTab === 'employee-directory') {
      var eDists = [], ePins = [];
      (cachedData.allVLEs || []).forEach(function(v) {
        if (v.district && eDists.indexOf(v.district) === -1) eDists.push(v.district);
        if (v.pincode && ePins.indexOf(v.pincode) === -1) ePins.push(v.pincode);
      });
      eDists.sort(); ePins.sort();

      html += '<div class="dash-header">' + getHeaderWithSync() + '</div>' +
        '<div class="section-headline headline-search"><div class="title-text"><i class="fa-solid fa-globe" style="margin-right:10px;"></i> Search VLEs</div><div style="display:flex; gap:10px;"><button onclick="openAddVleModal()" class="btn-action-gray" style="background:#38a169; color:white; border:none;"><i class="fa-solid fa-plus"></i> Add New VLE</button><button onclick="exportGlobalCSV()" class="btn-action-gray"><i class="fa-solid fa-download"></i> Export</button></div></div>' +
        '<div style="background:#fff; padding:15px 20px; border-radius:15px; border:1px solid #edf2f7; margin-bottom:25px; display:flex; gap:10px; flex-wrap:wrap; align-items:flex-end;">' +
          '<div style="flex-grow:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">DISTRICT</label><select id="empDirDistrictSelect" onchange="updateEmpMandalFilter()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- District --</option>' + eDists.map(function(d) { return '<option value="' + d + '">' + d + '</option>'; }).join('') + '</select></div>' +
          '<div style="flex-grow:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MANDAL</label><select id="empDirMandalSelect" onchange="filterEmployeeDirectory()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- Select Mandal --</option></select></div>' +
          '<div style="flex-grow:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">PINCODE</label><select id="empDirPincodeSelect" onchange="filterEmployeeDirectory()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Pincodes --</option>' + ePins.map(function(p) { return '<option value="' + p + '">' + p + '</option>'; }).join('') + '</select></div>' +
          '<div style="flex-grow:1; min-width:140px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">VLE TYPE</label><select id="empVleTypeSelect" onchange="filterEmployeeDirectory()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Types --</option><option value="PACS">PACS</option><option value="Digilakshmi">Digilakshmi</option><option value="FPO">FPO</option><option value="GSWS">GSWS</option><option value="Regular">Regular</option><option value="SBI CSP">SBI CSP</option></select></div>' +
          '<div style="flex-grow:1; min-width:140px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MONTH TXNS</label>' + getMonthDropdownHtml('empDirMonthSelect', 'filterEmployeeDirectory()', cachedData.allVLEs) + '</div>' +
          '<input type="hidden" id="empCategorySelect" value="ALL">' +
          '<div style="flex-grow:2; min-width:180px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">SEARCH</label><div style="position:relative;"><i class="fa-solid fa-magnifying-glass search-icon" style="top:11px; left:12px; font-size:14px;"></i><input type="text" id="empDirSearchBox" class="modern-search" style="padding:10px 10px 10px 35px; border-radius:8px; font-size:13px;" placeholder="Name, ID..." onkeyup="filterEmployeeDirectory()"></div></div>' +
          '<button onclick="toggleDroppedVlesFilter()" id="btn-dropped-dm" class="btn-action-gray" style="padding:10px 15px; border-radius:8px; border:1px solid #e53e3e; color:#e53e3e; font-weight:bold;"><i class="fa-solid fa-user-minus"></i> Dropped VLEs</button>' +
          '<button onclick="resetFilters(\'emp-dir\')" class="btn-action-gray" style="padding:10px 15px; border-radius:8px;"><i class="fa-solid fa-rotate-right"></i></button></div>' +
        '<div id="emp-directory-results-stats"></div><div id="emp-directory-results" class="cards-grid"></div>';
      contentDiv.innerHTML = html;
      filterEmployeeDirectory();

    } else if (currentTab === 'assigned') {
      html += '<div class="dash-header">' + getHeaderWithSync() + '</div>' +
        '<div class="section-headline headline-search" style="border-color: #d69e2e; color: #b7791f;"><div class="title-text"><i class="fa-solid fa-clock" style="margin-right:10px;"></i> Pending Visits</div><button onclick="exportGlobalCSV()" class="btn-action-gray"><i class="fa-solid fa-download"></i> Export Data</button></div>' +
        '<div id="assigned-cards-area" class="cards-grid">';
      currentExportData = [["VLE ID", "VLE Name", "Mobile", "District", "Mandal", "Village", "Recovery Pending"]];
      currentExportFilename = "Pending_Visits";

      if (cachedData.booked.length === 0) {
        html += "<div style='text-align:center; padding:50px; background:#fff; border-radius:20px; grid-column: 1 / -1;'>No pending centers! 🌟</div>";
      }

      var todayD = new Date();
      var curMonthLbl = getLiveMonthLabel();
      var todayIso = todayD.getFullYear() + '-' + String(todayD.getMonth() + 1).padStart(2, '0') + '-' + String(todayD.getDate()).padStart(2, '0');

      cachedData.booked.forEach(function(c) {
        currentExportData.push([c.vleId, c.vleName, c.mobile, c.district, c.mandal, c.village, c.recoveryPending]);
        var pBadges = getPremiumBadges(c.premium), sBadge = getVleTypeBadge(c.vleType), lvHtml = getLastVisitHtml(c);
        var safeVleName = (c.vleName || "").replace(/'/g, "\\'"), safeDist = (c.district || "").replace(/'/g, "\\'"), safeMandal = (c.mandal || "").replace(/'/g, "\\'");
        var locStr = c.district + ' › ' + c.mandal + (c.village ? ' › ' + c.village : '');
        var mapLink = (c.lat && c.lng) ? '<div style="margin-top:5px;"><a href="https://www.google.com/maps/search/?api=1&query=' + c.lat + ',' + c.lng + '" target="_blank" style="display:inline-flex; align-items:center; gap:4px; background:#ebf8ff; color:#2b6cb0; padding:4px 8px; border-radius:6px; text-decoration:none; font-weight:bold; border:1px solid #bee3f8; font-size:11px;"><i class="fa-solid fa-location-dot" style="font-size:14px; color:#ea4335;"></i> Map</a></div>' : '';
        var fullAddr = (c.address || "") + (c.pincode && String(c.address || "").indexOf(c.pincode) === -1 ? " - " + c.pincode : "");
        if (fullAddr) locStr += '<div style="display:flex; justify-content:space-between; align-items:flex-start; margin-top:8px; gap:8px; padding-top:8px; border-top:1px dashed #e2e8f0; width:100%;"><div style="font-size:10.5px; color:#718096; line-height:1.4;"><i class="fa-solid fa-map-pin" style="color:#e53e3e;"></i> ' + fullAddr + '</div><div>' + mapLink + '</div></div>';
        else if (mapLink) locStr += '<div style="margin-top:8px; display:flex; justify-content:flex-end; padding-top:8px; border-top:1px dashed #e2e8f0; width:100%;">' + mapLink + '</div>';

        html += '<div class="modern-card hover-lift" style="border-left: 5px solid #ed8936;"><div class="card-top"><div class="name-loc-box"><div class="c-header"><div class="c-name" style="display:flex; align-items:center;">' + c.vleName + getOperatorBadge(c.opData) + '</div><div style="text-align:right;"><div class="c-id-badge" onclick="copyText(\'' + c.vleId + '\')">' + c.vleId + ' <i class="fa-regular fa-copy"></i></div>' +
          (c.creationDate ? '<div style="font-size:10px; color:#718096; margin-top:4px; font-weight:700;"><i class="fa-solid fa-calendar-days"></i> Joined: ' + c.creationDate + '</div>' : '') + '</div></div>' +
          ((pBadges || sBadge) ? '<div style="margin-bottom:8px;">' + sBadge + pBadges + '</div>' : '') +
          (Number(c.recoveryPending) > 0 ? '<div style="background:#fee2e2; color:#b91c1c; font-size:11px; font-weight:800; padding:4px 8px; border-radius:6px; display:inline-block; margin-bottom:6px;"><i class="fa-solid fa-triangle-exclamation"></i> Recovery Pending: ₹' + Number(c.recoveryPending).toLocaleString('en-IN') + '</div>' : '') +
          '<div class="c-loc"><i class="fa-solid fa-location-dot"></i> ' + locStr + '</div>' + lvHtml + '</div>' +
          '<div class="contact-box" style="margin-top:0;"><a href="tel:+91' + c.mobile + '" target="_self" class="btn-call"><i class="fa-solid fa-phone"></i> Call</a><button onclick="openWaModal(\'' + c.mobile + '\', \'' + safeVleName + '\', ' + (c.totalTxns === 0) + ', false, \'\', 0, 0, \'\', ' + c.recoveryPending + ')" class="btn-wa" style="border:none;"><i class="fa-brands fa-whatsapp"></i> WhatsApp</button></div>' +
          getTransactionBox(c, curMonthLbl) + '</div>' +
          '<div class="card-bottom" style="display:flex; flex-direction:column; gap:10px;">' +
            '<div style="display:flex; gap:10px;"><button onclick="openEditModal(\'' + c.vleId + '\')" style="flex:1; padding:10px 8px; border-radius:10px; background:#fffbeb; color:#b45309; border:1.5px solid #fde68a; font-weight:800; font-size:12.5px; cursor:pointer;"><i class="fa-solid fa-pen-to-square"></i> Edit / Recovery</button><button onclick="openServiceModalEmp(\'' + c.vleId + '\')" style="flex:1; padding:10px 8px; border-radius:10px; background:#f5f3ff; color:#6d28d9; border:1.5px solid #ddd6fe; font-weight:800; font-size:12.5px; cursor:pointer;"><i class="fa-solid fa-chart-column"></i> View Txns</button></div>' +
            '<div style="display:flex; align-items:center; gap:8px; background:#f8fafc; padding:8px 12px; border-radius:10px; border:1px solid #e2e8f0;"><label style="font-size:11px; font-weight:800; color:#4a5568; white-space:nowrap;"><i class="fa-regular fa-calendar"></i> Visit Date:</label><input type="date" id="vdate-' + c.row + '" value="' + todayIso + '" max="' + todayIso + '" style="flex:1; border:none; background:transparent; font-weight:800; color:#1e3c72; font-size:13px; outline:none; cursor:pointer;"></div>' +
            '<select id="rem-' + c.row + '" class="modern-search" style="padding:12px; margin:0;"><option value="">Select Status...</option><option value="Visited">Visited</option><option value="Today Closed">Today Closed</option><option value="Address Changed">Address Changed</option><option value="Permanently Closed">Permanently Closed</option></select>' +
            '<button onclick="completeVisit(' + c.row + ', \'' + currentEmp + '\', \'' + c.vleId + '\', \'' + safeVleName + '\', \'' + safeDist + '\', \'' + safeMandal + '\')" class="btn-primary" style="padding:12px;">Save</button>' +
          '</div></div>';
      });
      contentDiv.innerHTML = html + '</div>';

    } else if (currentTab === 'completed') {
      currentCompletedStatusFilter = "All";
      var cDists = [];
      (cachedData.completed || []).forEach(function(v) { if (v.district && cDists.indexOf(v.district) === -1) cDists.push(v.district); });
      cDists.sort();

      html += '<div class="dash-header">' + getHeaderWithSync() + '</div>' +
        '<div class="section-headline headline-search" style="border-color: #48bb78; color: #276749;"><div class="title-text"><i class="fa-solid fa-circle-check" style="margin-right:10px;"></i> Completed Visits</div><button onclick="exportGlobalCSV()" class="btn-action-gray"><i class="fa-solid fa-download"></i> Export Data</button></div>' +
        '<div style="background:#fff; padding:15px 20px; border-radius:15px; border:1px solid #edf2f7; margin-bottom:25px; display:flex; gap:10px; flex-wrap:wrap; align-items:flex-end;">' +
          '<div style="flex-grow:1; min-width:140px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">DISTRICT</label><select id="compDistrictSelect" onchange="updateCompMandalFilter()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Districts --</option>' + cDists.map(function(d) { return '<option value="' + d + '">' + d + '</option>'; }).join('') + '</select></div>' +
          '<div style="flex-grow:1; min-width:140px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MANDAL</label><select id="compMandalSelect" onchange="filterCompletedVisits()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Mandals --</option></select></div>' +
          '<div style="flex-grow:2; min-width:180px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">SEARCH VLE</label><div style="position:relative;"><i class="fa-solid fa-magnifying-glass search-icon" style="top:11px; left:12px; font-size:14px;"></i><input type="text" id="compSearchBox" class="modern-search" style="padding:10px 10px 10px 35px; border-radius:8px; font-size:13px;" placeholder="Name, ID..." onkeyup="filterCompletedVisits()"></div></div>' +
          '<button onclick="resetCompFilters()" class="btn-action-gray" style="padding:10px 15px; border-radius:8px;"><i class="fa-solid fa-rotate-right"></i></button></div>' +
        '<div id="completed-stats-area"></div><div id="completed-cards-area" class="cards-grid"></div>';
      contentDiv.innerHTML = html;
      filterCompletedVisits();

    } else if (currentTab === 'visit-history') {
      var hMonthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      var hCur = new Date(), hOptions = '', hTemp = new Date(hCur.getFullYear(), hCur.getMonth(), 1);
      while (hTemp.getFullYear() > 2026 || (hTemp.getFullYear() === 2026 && hTemp.getMonth() >= 3)) {
        var mNm = hMonthNames[hTemp.getMonth()] + " " + hTemp.getFullYear();
        var isSel = (hTemp.getMonth() === hCur.getMonth() && hTemp.getFullYear() === hCur.getFullYear()) ? " selected" : "";
        hOptions += '<option value="' + mNm + '"' + isSel + '>' + mNm + '</option>';
        hTemp.setMonth(hTemp.getMonth() - 1);
      }

      contentDiv.innerHTML = '<div class="dash-header">' + getHeaderWithSync() + '</div>' +
        '<div class="section-headline headline-history"><div class="title-text"><i class="fa-solid fa-clock-rotate-left" style="margin-right:10px;"></i> My Visit History</div><button onclick="exportGlobalCSV()" class="btn-action-gray"><i class="fa-solid fa-download"></i> Export Data</button></div>' +
        '<div style="background:#fff; padding:20px; border-radius:15px; margin-bottom:25px; display:flex; gap:15px; align-items:center; flex-wrap:wrap; border:1px solid #edf2f7;">' +
          '<label style="font-weight:800; color:#4a5568; font-size:12px;">SELECT MONTH</label>' +
          '<select id="historyMonthSelect" class="modern-search" style="margin:0; width:auto; padding:10px 15px;">' + hOptions + '</select>' +
          '<button onclick="fetchHistory()" class="btn-primary" style="width:auto; padding:10px 20px; margin:0;"><i class="fa-solid fa-cloud-arrow-down" style="margin-right:5px;"></i> Get History</button></div><div id="history-results"></div>';
      fetchHistory();

    } else if (currentTab === 'service-rankings') { renderServiceRankings(false); }
    else if (currentTab === 'premium-vles') { renderPremiumVlesTab(false); }
    else if (currentTab === 'service-performance') { renderServicePerformanceTab(); }
    else if (currentTab === 'mandal-performance') { renderMandalPerformanceTab(false); }
    else if (currentTab === 'dropped-vles') { renderDroppedVlesTab(); }
  } catch (err) {
    if (document.getElementById('dynamic-content')) {
      document.getElementById('dynamic-content').innerHTML = "<div style='color:red; padding:20px; font-weight:bold;'>Display Error: " + err.message + "</div>";
    }
  }
}

// ============================================================
// 2. OVERVIEW CARDS & COMPLETED VISITS FILTERS (MULTI-SELECT)
// ============================================================
function toggleBreakdown() {
  var bd = document.getElementById('visited-breakdown');
  if (!bd) return;
  if (bd.style.display === 'none' || bd.style.display === '') {
    bd.style.display = 'block';
    setTimeout(function() { bd.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 150);
  } else {
    bd.style.display = 'none';
    if (document.getElementById('overview-filtered-cards')) document.getElementById('overview-filtered-cards').innerHTML = '';
  }
}

function filterOverviewCards(status) {
  var resDiv = document.getElementById('overview-filtered-cards');
  if (!resDiv || !cachedData || !cachedData.completed) return;
  if (window.lastOverviewFilter === status && resDiv.innerHTML.trim() !== '') {
    resDiv.innerHTML = ''; window.lastOverviewFilter = null; return;
  }
  window.lastOverviewFilter = status;
  var curMonthStr = getLiveMonthLabel();

  var filtered = cachedData.completed.filter(function(v) {
    if (status === 'Active' || status === 'Inactive') {
      var s = getTxnStatsForMonth(v, curMonthStr);
      var tot = (Number(s.csc) || 0) + (Number(s.irctc) || 0) + (Number(s.ins) || 0);
      return status === 'Active' ? tot > 0 : tot === 0;
    }
    return v.remarks === status;
  });

  if (filtered.length === 0) {
    resDiv.innerHTML = "<div style='text-align:center; padding:30px; background:#fff; border-radius:20px; grid-column:1/-1; font-weight:600; color:#a0aec0;'>No records match this status.</div>";
  } else {
    var html = '<div style="grid-column:1/-1; margin-bottom:10px;"><h4 style="color:#1e3c72; margin:0; font-size:16px; border-left:4px solid #3182ce; padding-left:10px;">Showing: ' + status + ' (' + filtered.length + ' VLEs)</h4></div>';
    var bCol = status === 'Visited' ? '#48bb78' : (status === 'Today Closed' ? '#ed8936' : (status === 'Address Changed' ? '#805ad5' : (status === 'Active' ? '#38a169' : '#e53e3e')));
    var bBg = status === 'Visited' ? '#dcfce7' : (status === 'Today Closed' ? '#feebc8' : (status === 'Address Changed' ? '#faf5ff' : (status === 'Active' ? '#f0fdf4' : '#fee2e2')));
    var bTxt = status === 'Visited' ? '#15803d' : (status === 'Today Closed' ? '#c05621' : (status === 'Address Changed' ? '#6b46c1' : (status === 'Active' ? '#166534' : '#b91c1c')));

    filtered.forEach(function(c) {
      var safeName = String(c.vleName || "").replace(/'/g, "\\'");
      var locStr = c.district + ' › ' + c.mandal + (c.village ? ' › ' + c.village : '');
      var mapLink = (c.lat && c.lng) ? '<a href="https://www.google.com/maps/search/?api=1&query=' + c.lat + ',' + c.lng + '" target="_blank" style="display:inline-flex; align-items:center; gap:4px; background:#ebf8ff; color:#2b6cb0; padding:4px 8px; border-radius:6px; text-decoration:none; font-weight:bold; border:1px solid #bee3f8; font-size:11px;"><i class="fa-solid fa-location-dot" style="color:#ea4335;"></i> Map</a>' : '';
      var fullAddr = (c.address || "") + (c.pincode && String(c.address || "").indexOf(c.pincode) === -1 ? " - " + c.pincode : "");
      if (fullAddr || mapLink) locStr += '<div style="display:flex; justify-content:space-between; align-items:flex-start; margin-top:8px; gap:8px; padding-top:8px; border-top:1px dashed #e2e8f0; width:100%;"><div style="font-size:10.5px; color:#718096;">' + (fullAddr ? '<i class="fa-solid fa-map-pin" style="color:#e53e3e;"></i> ' + fullAddr : '') + '</div><div>' + mapLink + '</div></div>';

      html += '<div class="modern-card hover-lift" style="border-left:5px solid ' + bCol + ';"><div class="card-top"><div class="name-loc-box"><div class="c-header"><div class="c-name" style="display:flex; align-items:center;">' + c.vleName + getOperatorBadge(c.opData) + '</div><div style="text-align:right;"><div class="c-id-badge" onclick="copyText(\'' + c.vleId + '\')">' + c.vleId + ' <i class="fa-regular fa-copy"></i></div>' +
        (c.creationDate ? '<div style="font-size:10px; color:#718096; margin-top:4px; font-weight:700;"><i class="fa-solid fa-calendar-days"></i> Joined: ' + c.creationDate + '</div>' : '') + '</div></div>' +
        '<div style="margin-bottom:8px; display:flex; flex-wrap:wrap; gap:4px;">' + getVleTypeBadge(c.vleType) + getPremiumBadges(c.premium) + '</div>' +
        '<div class="c-loc"><i class="fa-solid fa-location-dot"></i> ' + locStr + '</div>' + getLastVisitHtml(c) + '</div>' +
        '<div class="contact-box" style="margin-top:0;"><a href="tel:+91' + c.mobile + '" target="_self" class="btn-call"><i class="fa-solid fa-phone"></i> Call</a><button onclick="openWaModal(\'' + c.mobile + '\', \'' + safeName + '\', ' + (c.totalTxns === 0) + ', false, \'\', 0, 0, \'' + curMonthStr + '\', ' + c.recoveryPending + ')" class="btn-wa" style="border:none;"><i class="fa-brands fa-whatsapp"></i> WhatsApp</button></div>' +
        getTransactionBox(c, curMonthStr) + '</div><div class="card-bottom" style="font-size:13px; font-weight:800; color:' + bTxt + '; background:' + bBg + '; padding:12px; border-radius:12px; text-align:center; border:1px solid ' + bCol + ';">Status: ' + c.remarks + '</div></div>';
    });
    resDiv.innerHTML = html;
  }
  setTimeout(function() { resDiv.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 150);
}

function applyCompletedStatusFilter(status) {
  currentCompletedStatusFilter = status;
  filterCompletedVisits();
}

function updateCompMandalFilter() {
  var distVals = getMultiValsLower('compDistrictSelect');
  var mandalSel = document.getElementById('compMandalSelect'), validM = [];
  if (distVals.length > 0 && cachedData && cachedData.completed) {
    cachedData.completed.forEach(function(v) {
      if (hasMultiMatch(distVals, v.district) && v.mandal && validM.indexOf(v.mandal) === -1) validM.push(v.mandal);
    });
  }
  validM.sort();
  mandalSel.innerHTML = '<option value="">-- All Mandals --</option>' + validM.map(function(m) { return '<option value="' + m + '">' + m + '</option>'; }).join('');
  if (typeof mandalSel._msSyncUI === 'function') mandalSel._msSyncUI();
  filterCompletedVisits();
}

function filterCompletedVisits() {
  var distVals = getMultiValsLower('compDistrictSelect');
  var mandalVals = getMultiValsLower('compMandalSelect');
  var search = document.getElementById('compSearchBox') ? document.getElementById('compSearchBox').value.trim().toLowerCase() : "";
  var resDiv = document.getElementById('completed-cards-area'), statsDiv = document.getElementById('completed-stats-area');
  if (!resDiv || !cachedData || !cachedData.completed) return;

  var base = cachedData.completed.filter(function(c) {
    if (!hasMultiMatch(distVals, c.district)) return false;
    if (!hasMultiMatch(mandalVals, c.mandal)) return false;
    if (search && (c.vleName + " " + c.vleId + " " + c.mandal + " " + c.district).toLowerCase().indexOf(search) === -1) return false;
    return true;
  });

  var vC = 0, tcC = 0, acC = 0, pcC = 0;
  base.forEach(function(v) {
    if (v.remarks === 'Visited') vC++; else if (v.remarks === 'Today Closed') tcC++;
    else if (v.remarks === 'Address Changed') acC++; else if (v.remarks === 'Permanently Closed') pcC++;
  });

  if (statsDiv) {
    var boxSt = function(t, g1, g2, sh) { return 'flex:1; min-width:90px; background:' + (currentCompletedStatusFilter === t ? 'linear-gradient(135deg,' + g1 + ',' + g2 + '); box-shadow:0 8px 20px ' + sh + '; transform:translateY(-4px); color:#fff;' : '#fff; border:1px solid #edf2f7; color:#4a5568;') + ' padding:12px 5px; border-radius:16px; cursor:pointer; text-align:center; transition:0.3s; font-weight:800;'; };
    statsDiv.innerHTML = '<div style="display:flex; flex-wrap:wrap; gap:12px; margin-bottom:25px;">' +
      '<div onclick="applyCompletedStatusFilter(\'All\')" style="' + boxSt('All', '#3182ce', '#63b3ed', 'rgba(49,130,206,0.3)') + '"><div style="font-size:24px; font-weight:900;">' + base.length + '</div><div style="font-size:10px;">TOTAL</div></div>' +
      '<div onclick="applyCompletedStatusFilter(\'Visited\')" style="' + boxSt('Visited', '#2f855a', '#48bb78', 'rgba(72,187,120,0.3)') + '"><div style="font-size:24px; font-weight:900;">' + vC + '</div><div style="font-size:10px;">VISITED</div></div>' +
      '<div onclick="applyCompletedStatusFilter(\'Today Closed\')" style="' + boxSt('Today Closed', '#c05621', '#ed8936', 'rgba(237,137,54,0.3)') + '"><div style="font-size:24px; font-weight:900;">' + tcC + '</div><div style="font-size:10px;">CLOSED</div></div>' +
      '<div onclick="applyCompletedStatusFilter(\'Address Changed\')" style="' + boxSt('Address Changed', '#2b6cb0', '#4299e1', 'rgba(49,130,206,0.3)') + '"><div style="font-size:24px; font-weight:900;">' + acC + '</div><div style="font-size:10px;">ADDR CHG</div></div>' +
      '<div onclick="applyCompletedStatusFilter(\'Permanently Closed\')" style="' + boxSt('Permanently Closed', '#c53030', '#f56565', 'rgba(229,62,62,0.3)') + '"><div style="font-size:24px; font-weight:900;">' + pcC + '</div><div style="font-size:10px;">PERM CLSD</div></div></div>';
  }

  var finalList = currentCompletedStatusFilter === "All" ? base : base.filter(function(v) { return v.remarks === currentCompletedStatusFilter; });
  currentExportData = [["VLE ID", "VLE Name", "Mobile", "District", "Mandal", "Village", "Status"]];
  currentExportFilename = "Completed_Visits_Filtered";

  resDiv.innerHTML = finalList.length === 0
    ? "<div style='text-align:center; padding:30px; background:#fff; border-radius:20px; grid-column:1/-1; font-weight:600; color:#a0aec0;'>No records match this filter.</div>"
    : finalList.map(function(c) {
        currentExportData.push([c.vleId, c.vleName, c.mobile, c.district, c.mandal, c.village, c.remarks]);
        var safeName = String(c.vleName || "").replace(/'/g, "\\'");
        var locStr = c.district + ' › ' + c.mandal + (c.village ? ' › ' + c.village : '');
        return '<div class="modern-card hover-lift" style="border-left:5px solid #48bb78;"><div class="card-top"><div class="name-loc-box"><div class="c-header"><div class="c-name" style="display:flex; align-items:center;">' + c.vleName + getOperatorBadge(c.opData) + '</div><div class="c-id-badge" onclick="copyText(\'' + c.vleId + '\')">' + c.vleId + ' <i class="fa-regular fa-copy"></i></div></div>' +
          '<div style="margin-bottom:8px;">' + getVleTypeBadge(c.vleType) + getPremiumBadges(c.premium) + '</div>' +
          '<div class="c-loc"><i class="fa-solid fa-location-dot"></i> ' + locStr + '</div>' + getLastVisitHtml(c) + '</div>' +
          '<div class="contact-box" style="margin-top:0;"><a href="tel:+91' + c.mobile + '" target="_self" class="btn-call"><i class="fa-solid fa-phone"></i> Call</a><button onclick="openWaModal(\'' + c.mobile + '\', \'' + safeName + '\', ' + (c.totalTxns === 0) + ', false, \'\', 0, 0, \'\', ' + c.recoveryPending + ')" class="btn-wa" style="border:none;"><i class="fa-brands fa-whatsapp"></i> WhatsApp</button></div>' +
          getTransactionBox(c, 'FY') + '</div><div class="card-bottom" style="font-size:13px; font-weight:700; color:#276749; background:#f0fff4; padding:12px; border-radius:12px; text-align:center; border:1px solid #c6f6d5;">Status: ' + c.remarks + '</div></div>';
      }).join('');
}

function resetCompFilters() {
  clearMultiSelect(['compDistrictSelect', 'compMandalSelect']);
  if (document.getElementById('compMandalSelect')) document.getElementById('compMandalSelect').innerHTML = '<option value="">-- All Mandals --</option>';
  if (document.getElementById('compSearchBox')) document.getElementById('compSearchBox').value = "";
  currentCompletedStatusFilter = "All";
  filterCompletedVisits();
}

// ============================================================
// 3. ASSIGN CENTERS FILTERS & PAGINATION (MULTI-SELECT)
// ============================================================
var itemsPerPage = 50;
var currentPageVleDir = 1;
var currentPageEmpDir = 1;

function updateVleMandalFilter() {
  var distVals = getMultiValsLower('vleDirDistrictSelect');
  var mandalSelect = document.getElementById('vleDirMandalSelect');
  var validMandals = [];
  if (distVals.length > 0 && globalAvailable) {
    globalAvailable.forEach(function(vle) {
      if (hasMultiMatch(distVals, vle.district) && vle.mandal && validMandals.indexOf(vle.mandal) === -1) {
        validMandals.push(vle.mandal);
      }
    });
  }
  validMandals.sort();
  mandalSelect.innerHTML = '<option value="">-- Select Mandal --</option>' + validMandals.map(function(m) {
    return '<option value="' + m + '">' + m + '</option>';
  }).join('');
  if (typeof mandalSelect._msSyncUI === 'function') mandalSelect._msSyncUI();
  filterCenters();
}

function changePageVleDir(dir) {
  currentPageVleDir += dir;
  renderVleDirectoryCards();
  var el = document.getElementById('available-list-stats');
  if (el) el.scrollIntoView({ behavior: "smooth" });
}

function filterCenters(resetPage) {
  if (resetPage !== false) currentPageVleDir = 1;

  var distVals = getMultiValsLower('vleDirDistrictSelect');
  var mandalVals = getMultiValsLower('vleDirMandalSelect');
  var pincodeDd = document.getElementById('vlePincodeSelectAssign');

  if (pincodeDd && globalAvailable) {
    var validPins = [];
    globalAvailable.forEach(function(v) {
      if (hasMultiMatch(distVals, v.district) && hasMultiMatch(mandalVals, v.mandal) && v.pincode && validPins.indexOf(v.pincode) === -1) {
        validPins.push(v.pincode);
      }
    });
    validPins.sort();
    var prevPinSig = pincodeDd.getAttribute('data-pin-sig') || '';
    var newPinSig = validPins.join('|');
    if (prevPinSig !== newPinSig) {
      pincodeDd.setAttribute('data-pin-sig', newPinSig);
      pincodeDd.innerHTML = '<option value="">-- All Pincodes --</option>' + validPins.map(function(p) {
        return '<option value="' + p + '">' + p + '</option>';
      }).join('');
      if (typeof pincodeDd._msSyncUI === 'function') pincodeDd._msSyncUI();
    }
  }

  var searchVal = document.getElementById('searchBox') ? document.getElementById('searchBox').value.trim().toLowerCase() : "";
  var catVal = document.getElementById('vleCategorySelect') ? document.getElementById('vleCategorySelect').value : "ALL";
  var monthVal = document.getElementById('vleDirMonthSelect') ? document.getElementById('vleDirMonthSelect').value : "FY";
  var vleTypeVals = getMultiVals('vleTypeSelectAssign');
  var pincodeVals = getMultiValsLower('vlePincodeSelectAssign');
  var verVals = getMultiVals('vleVerificationSelectAssign');
  var blockedVals = getMultiValsLower('vleBlockedReasonSelect');

  var aList = document.getElementById('available-list');
  var sDiv = document.getElementById('available-list-stats');
  if (!aList || !sDiv) return;

  var fTotal = 0, fActive = 0, fInactive = 0, fDigiAct = 0, fDigiInact = 0, f3YInact = 0;
  var filteredList = [];
  var sourceList = (searchVal !== "" && cachedData && cachedData.allVLEs)
    ? cachedData.allVLEs.filter(function(v) { return v.status !== "Booked"; })
    : (globalAvailable || []);

  sourceList.forEach(function(c) {
    var s = getTxnStatsForMonth(c, monthVal);
    var mTotal = (Number(s.csc) || 0) + (Number(s.irctc) || 0) + (Number(s.ins) || 0);
    var pvStatus = String(c['Physical Verification Status'] || "").toLowerCase();
    var brStatus = String(c['Blocked Reason'] || "").trim();
    var searchBlob = (c.vleName + " " + c.vleId + " " + c.mandal + " " + c.district + " " + c.village + " " + (c.pincode || "") + " " + (c.remarks || "") + " " + pvStatus).toLowerCase();

    if (!hasMultiMatch(distVals, c.district)) return;
    if (!hasMultiMatch(mandalVals, c.mandal)) return;
    if (searchVal && searchBlob.indexOf(searchVal) === -1) return;
    if (!hasMultiMatch(pincodeVals, c.pincode)) return;
    if (!hasMultiVleTypeMatch(vleTypeVals, c.vleType, true)) return;

    if (verVals.length > 0) {
      var isUnv = pvStatus.indexOf('never physically verified') !== -1 || pvStatus.indexOf('unverified') !== -1;
      var isComp = pvStatus === '1' || pvStatus === '2' || pvStatus === '3' || pvStatus === '4' || pvStatus.indexOf('verified -') !== -1 || pvStatus.indexOf('verified (completed)') !== -1;
      var matchVer = (verVals.indexOf('Unverified') !== -1 && isUnv)
        || (verVals.indexOf('Completed') !== -1 && isComp)
        || (verVals.indexOf('Verified') !== -1 && !isUnv && !isComp);
      if (!matchVer) return;
    }

    if (!hasMultiMatch(blockedVals, brStatus)) return;

    fTotal++;
    if (mTotal > 0) fActive++; else fInactive++;
    if (Number(s.digi) > 0) fDigiAct++; else fDigiInact++;

    var is3Y = false, hist = safeParseJSON(c.historicalData);
    if (hist) {
      var ls = getTxnStatsForMonth(c, 'FY');
      var combFY27 = (hist.FY27 || 0) + (Number(ls.csc) || 0) + (Number(ls.irctc) || 0) + (Number(ls.ins) || 0);
      if (combFY27 === 0 && (hist.FY26 || 0) === 0 && (hist.FY25 || 0) === 0) is3Y = true;
    }
    if (is3Y) f3YInact++;

    if (catVal === "ZERO_TXN" && mTotal > 0) return;
    if (catVal === "ACTIVE" && mTotal === 0) return;
    if (catVal === "DIGIPAY_ACTIVE" && Number(s.digi) === 0) return;
    if (catVal === "DIGIPAY_INACTIVE" && Number(s.digi) > 0) return;
    if (catVal === "3Y_INACTIVE" && !is3Y) return;
    filteredList.push(c);
  });

  filteredList.sort(function(a, b) {
    var sA = getTxnStatsForMonth(a, monthVal), sB = getTxnStatsForMonth(b, monthVal);
    return (catVal === 'DIGIPAY_ACTIVE' || catVal === 'DIGIPAY_INACTIVE') ? ((Number(sB.digi) || 0) - (Number(sA.digi) || 0)) : ((Number(sB.csc) || 0) - (Number(sA.csc) || 0));
  });

  var areaLabel = (getMultiLabel('vleDirMandalSelect') || getMultiLabel('vleDirDistrictSelect') || getMultiLabel('vlePincodeSelectAssign') || getMultiLabel('vleTypeSelectAssign') || getMultiLabel('vleVerificationSelectAssign') || (searchVal ? "SEARCH RESULT" : "GLOBAL")).toUpperCase();
  var mkBox = function(key, icon, title, val, g1, g2, topCol) {
    var act = (catVal === key);
    return '<div onclick="document.getElementById(\'vleCategorySelect\').value=\'' + key + '\'; filterCenters()" class="hover-lift" style="cursor:pointer; flex:1; min-width:120px; background:' + (act ? 'linear-gradient(135deg,' + g1 + ',' + g2 + ')' : '#fff') + '; color:' + (act ? '#fff' : '#4a5568') + '; padding:15px; border-radius:15px; text-align:center; border:' + (act ? 'none' : '1px solid #edf2f7') + '; border-top:' + (act ? 'none' : '4px solid ' + topCol) + ';"><div style="font-size:11px; font-weight:800; margin-bottom:5px; opacity:0.9;"><i class="' + icon + '"></i> ' + areaLabel + ' ' + title + '</div><div style="font-size:28px; font-weight:900;">' + val + '</div></div>';
  };

  sDiv.innerHTML = '<div style="display:flex; flex-wrap:wrap; gap:15px; margin-bottom:20px; width:100%;">' +
    mkBox('ALL', 'fa-solid fa-location-crosshairs', 'CSC TOTAL', fTotal, '#1e3c72', '#2a5298', '#3182ce') +
    mkBox('ACTIVE', 'fa-solid fa-user-check', 'CSC ACTIVE', fActive, '#276749', '#2f855a', '#38a169') +
    mkBox('ZERO_TXN', 'fa-solid fa-user-xmark', 'CSC INACTIVE', fInactive, '#9b2c2c', '#c53030', '#e53e3e') +
    mkBox('DIGIPAY_ACTIVE', 'fa-solid fa-wallet', 'DIGIPAY ACTIVE', fDigiAct, '#6b46c1', '#805ad5', '#805ad5') +
    mkBox('DIGIPAY_INACTIVE', 'fa-solid fa-wallet', 'DIGIPAY INACTIVE', fDigiInact, '#b7791f', '#d69e2e', '#d69e2e') +
    mkBox('3Y_INACTIVE', 'fa-solid fa-skull-crossbones', '3Y INACTIVE', f3YInact, '#1a202c', '#2d3748', '#1a202c') + '</div>';

  window.currentVleDirList = filteredList;
  window.currentVleMonthVal = monthVal;

  currentExportData = [["S.No", "VLE ID", "VLE Name", "Mobile", "District", "Mandal", "Village", "CSC Txn", "DigiPay Txn", "IRCTC", "Insurance", "VLE Type", "Status"]];
  currentExportFilename = "Assign_" + areaLabel.replace(/[^a-zA-Z0-9]+/g, '_') + "_" + catVal + "_" + monthVal.replace(/\s+/g, '_');
  filteredList.forEach(function(c, idx) {
    var s = getTxnStatsForMonth(c, monthVal);
    currentExportData.push([idx + 1, c.vleId, c.vleName, c.mobile, c.district, c.mandal, c.village, s.csc, s.digi, c.irctcId, c.insReg, c.vleType, c.status || "Available"]);
  });

  renderVleDirectoryCards();
}

function renderVleDirectoryCards() {
  var aList = document.getElementById('available-list');
  if (!aList) return;
  if (!window.currentVleDirList || window.currentVleDirList.length === 0) {
    aList.innerHTML = "<div style='text-align:center; padding:30px; width:100%; grid-column:1/-1; font-weight:bold; color:#718096; background:#fff; border-radius:15px; border:1px dashed #cbd5e1;'>No matching centers found.</div>";
    return;
  }

  var totalPages = Math.ceil(window.currentVleDirList.length / itemsPerPage);
  currentPageVleDir = Math.max(1, Math.min(currentPageVleDir, totalPages));
  var startIndex = (currentPageVleDir - 1) * itemsPerPage;
  var paginatedItems = window.currentVleDirList.slice(startIndex, startIndex + itemsPerPage);
  var searchBoxVal = document.getElementById('searchBox') ? document.getElementById('searchBox').value.trim() : "";

  var html = "";
  paginatedItems.forEach(function(c) {
    var visitDateStr = c.lastVisit || c.lastVisitDate;
    var vType = c.vleType || "";
    var isUnverified = String(c['Physical Verification Status'] || "").toLowerCase().indexOf('never physically verified') !== -1;
    var kycStatus = String(c['KYC Status'] || "").trim() || "Pending";
    var kycBadge = '<span style="background:' + (kycStatus.toLowerCase() === 'done' ? '#38a169' : '#d69e2e') + '; color:#fff; padding:2px 6px; border-radius:4px; font-size:9px; margin-left:8px; font-weight:bold;">KYC: ' + kycStatus + '</span>';

    if (searchBoxVal === "" && visitDateStr && String(visitDateStr).trim() !== "") {
      var vDate = new Date(visitDateStr), today = new Date();
      if (!isNaN(vDate.getTime())) {
        var diffDays = (today.getTime() - vDate.getTime()) / (1000 * 3600 * 24);
        if (vType.toUpperCase().indexOf("SBI") !== -1) {
          if (!(today.getFullYear() > vDate.getFullYear() || today.getMonth() > vDate.getMonth()) && diffDays <= 30) return;
        } else if (diffDays <= 120) return;
      }
    }

    var pBadges = getPremiumBadges(c.premium), sBadge = getVleTypeBadge(c.vleType), lvHtml = getLastVisitHtml(c);
    var locStr = c.district + ' › ' + c.mandal + (c.village ? ' › ' + c.village : '');
    var mapLink = (c.lat && c.lng) ? '<a href="https://www.google.com/maps/search/?api=1&query=' + c.lat + ',' + c.lng + '" target="_blank" style="display:inline-flex; align-items:center; gap:4px; background:#ebf8ff; color:#2b6cb0; padding:4px 8px; border-radius:6px; text-decoration:none; font-weight:bold; border:1px solid #bee3f8; font-size:11px;"><i class="fa-solid fa-location-dot" style="color:#ea4335;"></i> Map</a>' : '';
    var fullAddr = (c.address || "") + (c.pincode && String(c.address || "").indexOf(c.pincode) === -1 ? " - " + c.pincode : "");
    if (fullAddr || mapLink) locStr += '<div style="display:flex; justify-content:space-between; align-items:flex-start; margin-top:8px; gap:8px; padding-top:8px; border-top:1px dashed #e2e8f0; width:100%;"><div style="font-size:10.5px; color:#718096;">' + (fullAddr ? '<i class="fa-solid fa-map-pin" style="color:#e53e3e;"></i> ' + fullAddr : '') + '</div><div>' + mapLink + '</div></div>';

    var safeName = String(c.vleName || "").replace(/'/g, "\\'");
    var s = getTxnStatsForMonth(c, window.currentVleMonthVal);
    var isZero = ((Number(s.csc) || 0) + (Number(s.irctc) || 0) + (Number(s.ins) || 0)) === 0;

    html += '<div class="modern-card card-available hover-lift" style="border-top:4px solid ' + (isUnverified ? '#e53e3e' : '#ed8936') + ';"><div class="card-top"><div class="name-loc-box"><div class="c-header"><div class="c-name" style="display:flex; align-items:center; flex-wrap:wrap;">' + c.vleName + getOperatorBadge(c.opData) + kycBadge + '</div><div style="text-align:right;"><div class="c-id-badge" onclick="copyText(\'' + c.vleId + '\')">' + c.vleId + ' <i class="fa-regular fa-copy"></i></div>' +
      (c.creationDate ? '<div style="font-size:10px; color:#718096; margin-top:4px; font-weight:700;"><i class="fa-solid fa-calendar-days"></i> Joined: ' + c.creationDate + '</div>' : '') + '</div></div>' +
      ((pBadges || sBadge) ? '<div style="margin-bottom:8px;">' + sBadge + pBadges + '</div>' : '') +
      (isUnverified ? '<div style="background:#fff5f5; border-left:4px solid #e53e3e; padding:10px; margin-bottom:12px; border-radius:4px;"><div style="font-size:10px; font-weight:900; color:#c53030;">BLOCKED REASON:</div><div style="font-size:13px; font-weight:900; color:#742a2a; margin-top:3px;">' + (c['Blocked Reason'] || "Pending") + '</div></div>' : '') +
      (Number(c.recoveryPending) > 0 ? '<div style="background:#fee2e2; color:#b91c1c; font-size:11px; font-weight:800; padding:4px 8px; border-radius:6px; display:inline-block; margin-bottom:6px;"><i class="fa-solid fa-triangle-exclamation"></i> Recovery Pending: ₹' + Number(c.recoveryPending).toLocaleString('en-IN') + '</div>' : '') +
      '<div class="c-loc"><i class="fa-solid fa-location-dot"></i> ' + locStr + '</div>' + lvHtml + '</div>' +
      '<div class="contact-box" style="margin-top:0;"><a href="tel:+91' + c.mobile + '" target="_self" class="btn-call"><i class="fa-solid fa-phone"></i> Call</a><button onclick="openWaModal(\'' + c.mobile + '\', \'' + safeName + '\', ' + isZero + ', false, \'\', 0, 0, \'' + window.currentVleMonthVal + '\', ' + c.recoveryPending + ')" class="btn-wa" style="border:none;"><i class="fa-brands fa-whatsapp"></i> WhatsApp</button></div>' +
      getTransactionBox(c, window.currentVleMonthVal) + '</div>' +
      '<div class="card-bottom" style="display:flex; flex-direction:column; gap:10px;">' +
        '<button onclick="openEditModal(\'' + c.vleId + '\')" style="width:100%; padding:10px 8px; border-radius:10px; background:#fffbeb; color:#b45309; border:1.5px solid #fde68a; font-weight:800; font-size:12.5px; cursor:pointer;"><i class="fa-solid fa-pen-to-square"></i> Edit Details / Recovery</button>' +
        '<div style="display:flex; gap:10px;"><button onclick="openServiceModalEmp(\'' + c.vleId + '\')" style="flex:1; padding:10px 8px; border-radius:10px; background:#f5f3ff; color:#6d28d9; border:1.5px solid #ddd6fe; font-weight:800; font-size:12.5px; cursor:pointer;"><i class="fa-solid fa-chart-column"></i> View Txns</button><button onclick="bookThis(' + c.row + ', \'' + currentEmp + '\')" class="btn-primary" style="background:linear-gradient(135deg,#ed8936,#dd6b20); flex:1; font-size:12px; padding:10px;">Assign to Me</button></div>' +
      '</div></div>';
  });

  if (totalPages > 1) {
    html += '<div style="grid-column:1/-1; display:flex; justify-content:center; align-items:center; gap:15px; margin-top:20px; padding:15px; background:#fff; border-radius:12px; border:1px solid #e2e8f0;">' +
      '<button onclick="changePageVleDir(-1)" class="btn-action-gray" style="padding:8px 15px; background:#f1f5f9; color:#1e293b;' + (currentPageVleDir === 1 ? ' opacity:0.5; pointer-events:none;' : '') + '"><i class="fa-solid fa-chevron-left"></i> Prev Page</button>' +
      '<div style="font-weight:900; color:#1e3c72; font-size:14px;">Page <span style="background:#fffaf0; padding:2px 8px; border-radius:6px; color:#dd6b20;">' + currentPageVleDir + '</span> of ' + totalPages + ' <span style="font-size:12px; color:#a0aec0; font-weight:600; margin-left:10px;">(' + window.currentVleDirList.length + ' Total Centers)</span></div>' +
      '<button onclick="changePageVleDir(1)" class="btn-action-gray" style="padding:8px 15px; background:#f1f5f9; color:#1e293b;' + (currentPageVleDir === totalPages ? ' opacity:0.5; pointer-events:none;' : '') + '">Next Page <i class="fa-solid fa-chevron-right"></i></button></div>';
  }
  aList.innerHTML = html;
}

// ============================================================
// 4. SEARCH VLEs (EMPLOYEE DIRECTORY) FILTERS & PAGINATION (MULTI-SELECT)
// ============================================================
function updateEmpMandalFilter() {
  var distVals = getMultiValsLower('empDirDistrictSelect');
  var mandalSelect = document.getElementById('empDirMandalSelect'), validMandals = [];
  if (distVals.length > 0 && cachedData && cachedData.allVLEs) {
    cachedData.allVLEs.forEach(function(vle) {
      if (hasMultiMatch(distVals, vle.district) && vle.mandal && validMandals.indexOf(vle.mandal) === -1) validMandals.push(vle.mandal);
    });
  }
  validMandals.sort();
  mandalSelect.innerHTML = '<option value="">-- Select Mandal --</option>' + validMandals.map(function(m) {
    return '<option value="' + m + '">' + m + '</option>';
  }).join('');
  if (typeof mandalSelect._msSyncUI === 'function') mandalSelect._msSyncUI();
  filterEmployeeDirectory();
}

function changePageEmpDir(dir) {
  currentPageEmpDir += dir;
  renderEmpDirectoryCards();
  var el = document.getElementById('emp-directory-results-stats');
  if (el) el.scrollIntoView({ behavior: "smooth" });
}

function filterEmployeeDirectory(resetPage) {
  if (resetPage !== false) currentPageEmpDir = 1;
  var monDd = document.getElementById('empDirMonthSelect');
  if (!window.autoSetDmMonth && monDd) {
    var liveM = getLiveMonthLabel().toLowerCase();
    for (var oi = 0; oi < monDd.options.length; oi++) {
      if (monDd.options[oi].value.toLowerCase() === liveM) { monDd.value = monDd.options[oi].value; break; }
    }
    window.autoSetDmMonth = true;
  }

  var distVals = getMultiValsLower('empDirDistrictSelect');
  var mandalVals = getMultiValsLower('empDirMandalSelect');
  var pincodeDd = document.getElementById('empDirPincodeSelect');

  if (pincodeDd && cachedData && cachedData.allVLEs) {
    var validPins = [];
    cachedData.allVLEs.forEach(function(v) {
      if (hasMultiMatch(distVals, v.district) && hasMultiMatch(mandalVals, v.mandal) && v.pincode && validPins.indexOf(v.pincode) === -1) {
        validPins.push(v.pincode);
      }
    });
    validPins.sort();
    var prevPinSig = pincodeDd.getAttribute('data-pin-sig') || '';
    var newPinSig = validPins.join('|');
    if (prevPinSig !== newPinSig) {
      pincodeDd.setAttribute('data-pin-sig', newPinSig);
      pincodeDd.innerHTML = '<option value="">-- All Pincodes --</option>' + validPins.map(function(p) {
        return '<option value="' + p + '">' + p + '</option>';
      }).join('');
      if (typeof pincodeDd._msSyncUI === 'function') pincodeDd._msSyncUI();
    }
  }

  var searchVal = document.getElementById('empDirSearchBox') ? document.getElementById('empDirSearchBox').value.trim().toLowerCase() : "";
  var catVal = document.getElementById('empCategorySelect') ? document.getElementById('empCategorySelect').value : "ALL";
  var monthVal = monDd ? monDd.value : "FY";
  var vleTypeVals = getMultiVals('empVleTypeSelect');
  var pincodeVals = getMultiValsLower('empDirPincodeSelect');
  var resDiv = document.getElementById('emp-directory-results'), sDiv = document.getElementById('emp-directory-results-stats');
  if (!cachedData || !cachedData.allVLEs || !resDiv || !sDiv) return;

  var fTotal = 0, fActive = 0, fInactive = 0, fDigiAct = 0, fDigiInact = 0, f3YInact = 0;
  var areaFiltered = [], gradeMonth = (monthVal === 'FY') ? getCurrentMonthStr() : monthVal;

  cachedData.allVLEs.forEach(function(c) {
    var s = getTxnStatsForMonth(c, monthVal);
    var mTotal = (Number(s.csc) || 0) + (Number(s.irctc) || 0) + (Number(s.ins) || 0);

    if (isDroppedFilterActive) {
      var h5 = safeParseJSON(c.historicalData), isDrp = false;
      if (h5 && h5.FY21 !== undefined) {
        var past5 = (Number(h5.FY21) || 0) + (Number(h5.FY22) || 0) + (Number(h5.FY23) || 0) + (Number(h5.FY24) || 0) + (Number(h5.FY25) || 0);
        var ls = getTxnStatsForMonth(c, 'FY');
        if (past5 >= 100 && (Number(h5.FY26) || 0) === 0 && ((Number(ls.csc) || 0) + (Number(ls.irctc) || 0) + (Number(ls.ins) || 0)) === 0) isDrp = true;
      }
      if (!isDrp) return;
    }

    if (!hasMultiMatch(distVals, c.district)) return;
    if (!hasMultiMatch(mandalVals, c.mandal)) return;
    if (searchVal && (c.vleName + " " + c.vleId + " " + c.mandal + " " + c.district + " " + c.village + " " + (c.pincode || "")).toLowerCase().indexOf(searchVal) === -1) return;
    if (!hasMultiMatch(pincodeVals, c.pincode)) return;
    if (!hasMultiVleTypeMatch(vleTypeVals, c.vleType, false)) return;

    fTotal++;
    if (mTotal > 0) fActive++; else fInactive++;
    if (Number(s.digi) > 0) fDigiAct++; else fDigiInact++;

    var is3Y = false, hist2 = safeParseJSON(c.historicalData);
    if (hist2) {
      var ls2 = getTxnStatsForMonth(c, 'FY');
      var combFY27 = (hist2.FY27 || 0) + (Number(ls2.csc) || 0) + (Number(ls2.irctc) || 0) + (Number(ls2.ins) || 0);
      if (combFY27 === 0 && (hist2.FY26 || 0) === 0 && (hist2.FY25 || 0) === 0) is3Y = true;
    }
    if (is3Y) f3YInact++;

    if (catVal === "ZERO_TXN" && mTotal > 0) return;
    if (catVal === "ACTIVE" && mTotal === 0) return;
    if (catVal === "DIGIPAY_ACTIVE" && Number(s.digi) === 0) return;
    if (catVal === "DIGIPAY_INACTIVE" && Number(s.digi) > 0) return;
    if (catVal === "3Y_INACTIVE" && !is3Y) return;
    areaFiltered.push(c);
  });

  var isIdle = (distVals.length === 0 && mandalVals.length === 0 && !searchVal && vleTypeVals.length === 0 && pincodeVals.length === 0);
  var gradeChartHtml = generateGradeSummaryChartHtml(isIdle ? cachedData.allVLEs : areaFiltered, monthVal);

  areaFiltered.sort(function(a, b) {
    var sA = getTxnStatsForMonth(a, monthVal), sB = getTxnStatsForMonth(b, monthVal);
    return (catVal === 'DIGIPAY_ACTIVE' || catVal === 'DIGIPAY_INACTIVE') ? ((Number(sB.digi) || 0) - (Number(sA.digi) || 0)) : ((Number(sB.csc) || 0) - (Number(sA.csc) || 0));
  });

  var activeGrade = window.activeGradeFilter || 'ALL';
  var finalList = areaFiltered.filter(function(c) {
    var gm = Number(getTxnStatsForMonth(c, gradeMonth).csc) || 0;
    var g = gm > 500 ? 'A+' : (gm >= 251 ? 'A' : (gm >= 101 ? 'B' : (gm >= 21 ? 'C' : (gm >= 1 ? 'D' : 'Z'))));
    return activeGrade === 'ALL' || g === activeGrade;
  });

  var areaLabel = (getMultiLabel('empDirMandalSelect') || getMultiLabel('empDirDistrictSelect') || getMultiLabel('empDirPincodeSelect') || getMultiLabel('empVleTypeSelect') || (searchVal ? "SEARCH RESULT" : "GLOBAL")).toUpperCase();
  var mkBox = function(key, icon, title, val, g1, g2, topCol) {
    var act = (catVal === key);
    return '<div onclick="window.activeGradeFilter=\'ALL\'; document.getElementById(\'empCategorySelect\').value=\'' + key + '\'; filterEmployeeDirectory()" class="hover-lift" style="cursor:pointer; flex:1; min-width:120px; background:' + (act ? 'linear-gradient(135deg,' + g1 + ',' + g2 + ')' : '#fff') + '; color:' + (act ? '#fff' : '#4a5568') + '; padding:15px; border-radius:15px; text-align:center; border:' + (act ? 'none' : '1px solid #edf2f7') + '; border-top:' + (act ? 'none' : '4px solid ' + topCol) + ';"><div style="font-size:11px; font-weight:800; margin-bottom:5px; opacity:0.9;"><i class="' + icon + '"></i> ' + areaLabel + ' ' + title + '</div><div style="font-size:28px; font-weight:900;">' + val + '</div></div>';
  };

  sDiv.innerHTML = gradeChartHtml + '<div style="display:flex; flex-wrap:wrap; gap:15px; margin-bottom:20px; width:100%;">' +
    mkBox('ALL', 'fa-solid fa-location-crosshairs', 'CSC TOTAL', fTotal, '#1e3c72', '#2a5298', '#3182ce') +
    mkBox('ACTIVE', 'fa-solid fa-user-check', 'CSC ACTIVE', fActive, '#276749', '#2f855a', '#38a169') +
    mkBox('ZERO_TXN', 'fa-solid fa-user-xmark', 'CSC INACTIVE', fInactive, '#9b2c2c', '#c53030', '#e53e3e') +
    mkBox('DIGIPAY_ACTIVE', 'fa-solid fa-wallet', 'DIGIPAY ACTIVE', fDigiAct, '#6b46c1', '#805ad5', '#805ad5') +
    mkBox('DIGIPAY_INACTIVE', 'fa-solid fa-wallet', 'DIGIPAY INACTIVE', fDigiInact, '#b7791f', '#d69e2e', '#d69e2e') +
    mkBox('3Y_INACTIVE', 'fa-solid fa-skull-crossbones', '3Y INACTIVE', f3YInact, '#1a202c', '#2d3748', '#1a202c') + '</div>';

  window.currentEmpDirList = finalList;
  window.currentMonthVal = monthVal;
  window.currentGradeMonthVal = gradeMonth;

  currentExportData = [["S.No", "VLE ID", "VLE Name", "Mobile", "District", "Mandal", "Village", "CSC Txn", "DigiPay Txn", "IRCTC", "Insurance", "VLE Type", "Status"]];
  currentExportFilename = "DM_" + areaLabel.replace(/[^a-zA-Z0-9]+/g, '_') + "_" + catVal + "_" + monthVal.replace(/\s+/g, '_');
  finalList.forEach(function(c, idx) {
    var s = getTxnStatsForMonth(c, monthVal);
    currentExportData.push([idx + 1, c.vleId, c.vleName, c.mobile, c.district, c.mandal, c.village, s.csc, s.digi, c.irctcId, c.insReg, c.vleType, c.status || "Available"]);
  });

  renderEmpDirectoryCards();
}

function renderEmpDirectoryCards() {
  var resDiv = document.getElementById('emp-directory-results');
  if (!resDiv) return;
  if (!window.currentEmpDirList || window.currentEmpDirList.length === 0) {
    resDiv.innerHTML = "<div style='text-align:center; padding:30px; width:100%; grid-column:1/-1; font-weight:bold; color:#718096; background:#fff; border-radius:15px; border:1px dashed #cbd5e1;'>No matching VLEs found.</div>";
    return;
  }

  var totalPages = Math.ceil(window.currentEmpDirList.length / itemsPerPage);
  currentPageEmpDir = Math.max(1, Math.min(currentPageEmpDir, totalPages));
  var startIndex = (currentPageEmpDir - 1) * itemsPerPage;
  var pageItems = window.currentEmpDirList.slice(startIndex, startIndex + itemsPerPage);

  var html = pageItems.map(function(c) {
    var statusBadge = c.status === "Visited"
      ? '<span style="background:#dcfce7; color:#15803d; padding:4px 8px; border-radius:6px; font-size:10px; font-weight:800;">' + c.remarks + ' (' + c.assignedTo + ')</span>'
      : (c.status === "Booked"
        ? '<span style="background:#ebf8ff; color:#2b6cb0; padding:4px 8px; border-radius:6px; font-size:10px; font-weight:800;">Booked by ' + c.assignedTo + '</span>'
        : '<span style="background:#f1f5f9; color:#64748b; padding:4px 8px; border-radius:6px; font-size:10px; font-weight:800;">Available</span>');

    var locStr = c.district + ' › ' + c.mandal + (c.village ? ' › ' + c.village : '');
    var mapLink = (c.lat && c.lng) ? '<a href="https://www.google.com/maps/search/?api=1&query=' + c.lat + ',' + c.lng + '" target="_blank" style="display:inline-flex; align-items:center; gap:4px; background:#ebf8ff; color:#2b6cb0; padding:4px 8px; border-radius:6px; text-decoration:none; font-weight:bold; border:1px solid #bee3f8; font-size:11px;"><i class="fa-solid fa-location-dot" style="color:#ea4335;"></i> Map</a>' : '';
    var fullAddr = (c.address || "") + (c.pincode && String(c.address || "").indexOf(c.pincode) === -1 ? " - " + c.pincode : "");
    if (fullAddr || mapLink) locStr += '<div style="display:flex; justify-content:space-between; align-items:flex-start; margin-top:8px; gap:8px; padding-top:8px; border-top:1px dashed #e2e8f0; width:100%;"><div style="font-size:10.5px; color:#718096;">' + (fullAddr ? '<i class="fa-solid fa-map-pin" style="color:#e53e3e;"></i> ' + fullAddr : '') + '</div><div>' + mapLink + '</div></div>';

    var safeName = String(c.vleName || "").replace(/'/g, "\\'");
    var s = getTxnStatsForMonth(c, window.currentMonthVal);
    var isZero = ((Number(s.csc) || 0) + (Number(s.irctc) || 0) + (Number(s.ins) || 0)) === 0;
    var gradeTxns = Number(getTxnStatsForMonth(c, window.currentGradeMonthVal).csc) || 0;

    return '<div class="modern-card hover-lift" style="border-top:4px solid #3182ce;"><div class="card-top"><div class="name-loc-box"><div class="c-header"><div class="c-name" style="display:flex; align-items:center;">' + c.vleName + getOperatorBadge(c.opData) + '</div><div style="text-align:right;"><div class="c-id-badge" onclick="copyText(\'' + c.vleId + '\')">' + c.vleId + ' <i class="fa-regular fa-copy"></i></div>' +
      (c.creationDate ? '<div style="font-size:10px; color:#718096; margin-top:4px; font-weight:700;"><i class="fa-solid fa-calendar-days"></i> Joined: ' + c.creationDate + '</div>' : '') + '</div></div>' +
      '<div style="margin-bottom:8px; display:flex; gap:6px; align-items:center; flex-wrap:wrap;">' + getVleGradeBadgeHtml(gradeTxns) + getVleTypeBadge(c.vleType) + getPremiumBadges(c.premium) + '</div>' +
      (Number(c.recoveryPending) > 0 ? '<div style="background:#fee2e2; color:#b91c1c; font-size:11px; font-weight:800; padding:4px 8px; border-radius:6px; display:inline-block; margin-bottom:6px;"><i class="fa-solid fa-triangle-exclamation"></i> Recovery Pending: ₹' + Number(c.recoveryPending).toLocaleString('en-IN') + '</div>' : '') +
      '<div class="c-loc"><i class="fa-solid fa-location-dot"></i> ' + locStr + '</div>' + getLastVisitHtml(c) + '</div>' +
      '<div class="contact-box" style="margin-top:10px;"><a href="tel:+91' + c.mobile + '" target="_self" class="btn-call"><i class="fa-solid fa-phone"></i> Call</a><button onclick="openWaModal(\'' + c.mobile + '\', \'' + safeName + '\', ' + isZero + ', false, \'\', 0, 0, \'' + window.currentMonthVal + '\', ' + c.recoveryPending + ')" class="btn-wa" style="border:none;"><i class="fa-brands fa-whatsapp"></i> WhatsApp</button></div>' +
      '<div style="text-align:center;">' + statusBadge + '</div>' + getTransactionBox(c, window.currentMonthVal) + '</div>' +
      '<div class="card-bottom"><button onclick="openEditModal(\'' + c.vleId + '\')" style="width:100%; padding:10px 8px; margin-bottom:10px; border-radius:10px; background:#fffbeb; color:#b45309; border:1.5px solid #fde68a; font-weight:800; font-size:12.5px; cursor:pointer;"><i class="fa-solid fa-pen-to-square"></i> Edit Details / Recovery</button>' +
        '<div style="display:flex; gap:10px;"><button onclick="openServiceModalEmp(\'' + c.vleId + '\')" style="flex:1; padding:10px 8px; border-radius:10px; background:#f5f3ff; color:#6d28d9; border:1.5px solid #ddd6fe; font-weight:800; font-size:12.5px; cursor:pointer;"><i class="fa-solid fa-chart-column"></i> Txns</button>' +
        '<button onclick="downloadSuccessStory(\'' + c.vleId + '\')" class="btn-primary" style="background:linear-gradient(135deg,#38a169,#2f855a); flex:1; padding:10px; font-size:12px;"><i class="fa-solid fa-file-pdf"></i> Story</button></div>' +
      '</div></div>';
  }).join('');

  if (totalPages > 1) {
    html += '<div style="grid-column:1/-1; display:flex; justify-content:center; align-items:center; gap:15px; margin-top:20px; padding:15px; background:#fff; border-radius:12px; border:1px solid #e2e8f0;">' +
      '<button onclick="changePageEmpDir(-1)" class="btn-action-gray" style="padding:8px 15px; background:#f1f5f9; color:#1e293b;' + (currentPageEmpDir === 1 ? ' opacity:0.5; pointer-events:none;' : '') + '"><i class="fa-solid fa-chevron-left"></i> Prev Page</button>' +
      '<div style="font-weight:900; color:#1e3c72; font-size:14px;">Page <span style="background:#ebf4ff; padding:2px 8px; border-radius:6px; color:#2b6cb0;">' + currentPageEmpDir + '</span> of ' + totalPages + ' <span style="font-size:12px; color:#a0aec0; font-weight:600; margin-left:10px;">(' + window.currentEmpDirList.length + ' Total VLEs)</span></div>' +
      '<button onclick="changePageEmpDir(1)" class="btn-action-gray" style="padding:8px 15px; background:#f1f5f9; color:#1e293b;' + (currentPageEmpDir === totalPages ? ' opacity:0.5; pointer-events:none;' : '') + '">Next Page <i class="fa-solid fa-chevron-right"></i></button></div>';
  }
  resDiv.innerHTML = html;
}

// ============================================================
// 5. VISIT ACTIONS (BOOK + RE-VISIT WARNING, COMPLETE, HISTORY)
// ============================================================
function showRevisitWarningModal(vleName, lastDate, onConfirm) {
  var oldModal = document.getElementById('revisit-warn-modal');
  if (oldModal) oldModal.remove();

  var html = '<div id="revisit-warn-modal" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(15,23,42,0.7); backdrop-filter:blur(3px); z-index:999999; display:flex; justify-content:center; align-items:center; padding:15px;">' +
    '<div style="background:#fff; width:100%; max-width:400px; border-radius:16px; overflow:hidden; box-shadow:0 20px 40px rgba(197,48,48,0.3); border:2px solid #fc8181; font-family:sans-serif;">' +
      '<div style="background:linear-gradient(135deg,#dd6b20,#c53030); color:#fff; padding:18px; text-align:center;"><div style="font-size:36px; margin-bottom:6px;"><i class="fa-solid fa-triangle-exclamation"></i></div><div style="font-size:18px; font-weight:900;">RE-VISIT WARNING!</div></div>' +
      '<div style="padding:20px; text-align:center;"><div style="font-size:15px; font-weight:800; color:#1e293b; margin-bottom:10px;">' + (vleName || 'Selected Center') + '</div>' +
        '<div style="background:#fff5f5; border:1px dashed #fc8181; border-radius:10px; padding:12px; color:#9b2c2c; font-size:13px; font-weight:700; line-height:1.5; margin-bottom:18px;">ఈ సెంటర్‌ని గత 3 నెలల్లోనే (<b style="color:#c53030;">' + lastDate + '</b>) విజిట్ చేశారు.<br>నిజంగానే మళ్లీ Re-Visit కోసం Assign చేయాలా?</div>' +
        '<div style="display:flex; gap:10px;"><button id="revisit-confirm-btn" style="flex:1; background:linear-gradient(135deg,#e53e3e,#c53030); color:#fff; border:none; padding:12px; border-radius:10px; font-weight:800; font-size:13px; cursor:pointer;">Yes, Re-Visit</button><button onclick="document.getElementById(\'revisit-warn-modal\').remove()" style="flex:1; background:#e2e8f0; color:#4a5568; border:none; padding:12px; border-radius:10px; font-weight:800; font-size:13px; cursor:pointer;">Cancel</button></div>' +
      '</div></div></div>';
  document.body.insertAdjacentHTML('beforeend', html);
  document.getElementById('revisit-confirm-btn').onclick = function() {
    document.getElementById('revisit-warn-modal').remove();
    if (typeof onConfirm === 'function') onConfirm();
  };
}

function bookThis(row, empName) {
  var isRevisit = false, lvStr = "", targetVleName = "";
  if (cachedData && cachedData.allVLEs) {
    var tv = cachedData.allVLEs.find(function(v) { return v.row === row; });
    if (tv) {
      targetVleName = tv.vleName || "";
      lvStr = tv.lastVisit || tv.lastVisitDate || "";
      if (String(lvStr).trim() !== "") {
        var vDate = new Date(lvStr);
        if (!isNaN(vDate.getTime()) && Math.floor((new Date() - vDate) / (1000 * 60 * 60 * 24)) < 90) isRevisit = true;
      }
    }
  }

  var triggerConfirm = isRevisit
    ? function(cb) { showRevisitWarningModal(targetVleName, lvStr, cb); }
    : function(cb) { showModalAlert("Assign Center", "Assign this center to your task list?", false, cb); };

  triggerConfirm(function() {
    document.getElementById('full-screen-loader').style.display = 'flex';
    google.script.run
      .withSuccessHandler(function() {
        document.getElementById('full-screen-loader').style.display = 'none';
        showModalAlert("Success", "Assigned Successfully!", false, null);

        var movedVle = null;
        for (var i = globalAvailable.length - 1; i >= 0; i--) {
          if (globalAvailable[i].row === row) { movedVle = globalAvailable[i]; globalAvailable.splice(i, 1); }
        }
        filterCenters(false);

        if (cachedData && cachedData.allVLEs) {
          var tAll = cachedData.allVLEs.find(function(v) { return v.row === row; });
          if (tAll) { tAll.status = "Booked"; tAll.assignedTo = empName; }
          if (cachedData.booked && !cachedData.booked.some(function(v) { return v.row === row; })) {
            if (movedVle || tAll) cachedData.booked.push(movedVle || tAll);
          }
        }
        if (currentTab === 'employee-directory') renderEmpDirectoryCards();
        updatePendingBadge();
        silentRefresh(empName);
      })
      .withFailureHandler(function(err) {
        document.getElementById('full-screen-loader').style.display = 'none';
        showModalAlert("Network Error", "Could not assign: " + err.message, true);
      })
      .bookCenter(row, empName);
  });
}

function completeVisit(row, empName, vleId, vleName, district, mandal) {
  var statusDd = document.getElementById('rem-' + row);
  if (!statusDd || statusDd.getAttribute('data-locked') === 'true') return;
  var rem = statusDd.value;
  if (!rem) { showModalAlert("Status Missing", "Please select a status from the dropdown!", true); return; }
  var vDateVal = document.getElementById('vdate-' + row) ? document.getElementById('vdate-' + row).value : "";

  showModalAlert("Save Progress", "Log this visit as " + rem + (vDateVal ? " on " + vDateVal : "") + "?", false, function() {
    statusDd.setAttribute('data-locked', 'true');
    statusDd.disabled = true;
    var vleCard = statusDd.closest('.modern-card'), origBtnTxt = "", actionBtn = null;
    if (vleCard) {
      vleCard.querySelectorAll('button').forEach(function(btn) {
        btn.disabled = true;
        if (btn.innerText.toLowerCase().indexOf('save') !== -1) { actionBtn = btn; origBtnTxt = btn.innerHTML; btn.innerText = 'Saving...'; btn.style.opacity = '0.6'; }
      });
    }

    document.getElementById('full-screen-loader').style.display = 'flex';
    google.script.run
      .withSuccessHandler(function() {
        document.getElementById('full-screen-loader').style.display = 'none';
        showModalAlert("Success", "Visit Saved!", false, null);
        if (vleCard) vleCard.remove();
        [cachedData, cachedAdminData].forEach(function(dObj) {
          if (dObj && dObj.booked) {
            for (var i = dObj.booked.length - 1; i >= 0; i--) {
              if (String(dObj.booked[i].vleId) === String(vleId)) dObj.booked.splice(i, 1);
            }
          }
        });
        updatePendingBadge();
        silentRefresh(empName);
      })
      .withFailureHandler(function(err) {
        document.getElementById('full-screen-loader').style.display = 'none';
        showModalAlert("Network Error", "Could not save: " + err.message, true);
        statusDd.removeAttribute('data-locked'); statusDd.disabled = false;
        if (vleCard) vleCard.querySelectorAll('button').forEach(function(btn) { btn.disabled = false; btn.style.opacity = '1'; });
        if (actionBtn && origBtnTxt) actionBtn.innerHTML = origBtnTxt;
      })
      .markAsVisited(row, rem, empName, vleId, vleName, district, mandal, vDateVal);
  });
}

function fetchHistory() {
  var month = document.getElementById('historyMonthSelect').value;
  var resDiv = document.getElementById('history-results');
  currentExportData = [["Date of Visit", "VLE ID", "VLE Name", "District", "Mandal", "Status"]];
  currentExportFilename = "Visit_History_" + month.replace(/\s+/g, "_");
  resDiv.innerHTML = '<div style="display:flex; justify-content:center; padding:40px 20px;">' + getSyncLoaderHtml() + '</div>';

  google.script.run
    .withSuccessHandler(function(resStr) {
      var res = (typeof resStr === 'string') ? safeParseJSON(resStr) : resStr;
      if (!res || !res.success || !res.data || res.data.length === 0) {
        resDiv.innerHTML = '<div style="text-align:center; padding:40px; background:#fff; border-radius:15px; border:1px dashed #cbd5e1; color:#64748b; font-weight:600;">No visits found for ' + month + '</div>';
        return;
      }

      var vC = 0, tcC = 0, acC = 0, pcC = 0;
      res.data.forEach(function(v) {
        if (v.status === 'Visited') vC++; else if (v.status === 'Today Closed') tcC++;
        else if (v.status === 'Address Changed') acC++; else if (v.status === 'Permanently Closed') pcC++;
      });

      var mkBox = function(cnt, lbl, col, bg, f) {
        return '<div onclick="filterVisitTable(\'' + f + '\')" style="flex:1; min-width:90px; background:' + bg + '; padding:15px; border-radius:16px; text-align:center; border:1px solid #edf2f7; cursor:pointer;"><div style="font-size:24px; font-weight:900; color:' + col + ';">' + cnt + '</div><div style="font-size:10px; font-weight:800; color:#4a5568; margin-top:5px;">' + lbl + '</div></div>';
      };
      var html = '<div style="display:flex; flex-wrap:wrap; gap:12px; margin-bottom:25px;">' +
        mkBox(res.data.length, "TOTAL", "#1e3c72", "#ebf8ff", "All") +
        mkBox(vC, "VISITED", "#2f855a", "#f0fff4", "Visited") +
        mkBox(tcC, "CLOSED", "#c05621", "#fffaf0", "Today Closed") +
        mkBox(acC, "ADDR CHG", "#2b6cb0", "#ebf8ff", "Address Changed") +
        mkBox(pcC, "PERM CLSD", "#c53030", "#fff5f5", "Permanently Closed") + '</div>' +
        '<div class="table-responsive-wrapper custom-scrollbar"><table class="excel-table"><thead><tr><th>Date of Visit</th><th>VLE Details</th><th>Location</th><th style="text-align:center;">Status</th></tr></thead><tbody>';

      res.data.forEach(function(r, idx) {
        currentExportData.push([r.date, r.vleId, r.vleName, r.district, r.mandal, r.status]);
        var isV = r.status === "Visited";
        html += '<tr class="history-data-row" data-status="' + r.status + '" style="background-color:' + (idx % 2 === 0 ? '#fff' : '#f8fafc') + ';"><td><b style="color:#4a5568; font-size:13px;">' + r.date + '</b></td><td><b style="color:#1e293b; font-size:13px;">' + r.vleName + '</b><br><span style="font-size:11px; color:#64748b;">ID: ' + r.vleId + '</span></td><td>' + r.mandal + ' <br><span style="font-size:11px; color:#94a3b8;">(' + r.district + ')</span></td><td style="text-align:center;"><span style="color:' + (isV ? '#15803d' : '#b91c1c') + '; font-weight:800; background:' + (isV ? '#dcfce7' : '#fee2e2') + '; padding:5px 10px; border-radius:8px; font-size:11px;">' + r.status + '</span></td></tr>';
      });
      resDiv.innerHTML = html + '</tbody></table></div>';
    })
    .withFailureHandler(function() {
      resDiv.innerHTML = "<div style='color:red; padding:20px; font-weight:bold; text-align:center;'>Network Error: Please try again.</div>";
    })
    .getEmployeeVisitHistory(currentEmp, month);
}

function filterVisitTable(statusType) {
  document.querySelectorAll('.history-data-row').forEach(function(row) {
    row.style.display = (statusType === 'All' || row.getAttribute('data-status') === statusType) ? '' : 'none';
  });
}

// ============================================================
// 6. PINCODE-WISE VISIT READY REPORT MODAL (MULTI-SELECT)
// ============================================================
function openPincodeReportModal() {
  var list = Array.isArray(globalAvailable) ? globalAvailable : [];
  if (list.length === 0) { alert("Available Centers డేటా ఇంకా లోడ్ అవ్వలేదు అయ్యా!"); return; }

  var oldModal = document.getElementById('pincode-report-modal');
  if (oldModal) oldModal.remove();

  var distSet = {};
  list.forEach(function(v) { var d = String(v.district || "").trim(); if (d) distSet[d] = true; });
  var distOpts = '<option value="">All Districts</option>' + Object.keys(distSet).sort().map(function(d) { return '<option value="' + d + '">' + d + '</option>'; }).join('');
  var typeOpts = '<option value="">-- All Types --</option><option value="Regular">Regular</option><option value="SBI CSP">SBI CSP</option><option value="PACS">PACS</option><option value="FPO">FPO</option><option value="GSWS">GSWS</option><option value="Digilakshmi">Digilakshmi</option>';
  var mainMonthEl = document.getElementById('vleDirMonthSelect');
  var monthOpts = mainMonthEl ? mainMonthEl.innerHTML : '<option value="FY">Full Year (FY)</option>';

  var modal = document.createElement('div');
  modal.id = 'pincode-report-modal';
  modal.style.cssText = 'position:fixed; inset:0; background:rgba(15,23,42,0.6); z-index:99990; display:flex; align-items:center; justify-content:center; padding:12px;';
  modal.innerHTML = '<div style="background:#fff; width:100%; max-width:760px; max-height:88vh; border-radius:14px; overflow:hidden; display:flex; flex-direction:column; box-shadow:0 20px 40px rgba(0,0,0,0.25);">' +
    '<div style="padding:14px 16px; background:#1e3a8a; color:#fff; display:flex; align-items:center; justify-content:space-between;"><div id="pin-rep-title" style="font-size:15px; font-weight:800;"><i class="fa-solid fa-map-pin"></i> Pincode-wise Visit Ready Report</div><button onclick="document.getElementById(\'pincode-report-modal\').remove()" style="background:rgba(255,255,255,0.2); color:#fff; border:none; width:30px; height:30px; border-radius:50%; font-size:16px; cursor:pointer;">&times;</button></div>' +
    '<div style="padding:10px 12px; background:#f8fafc; border-bottom:1px solid #e2e8f0; display:grid; grid-template-columns:repeat(2,1fr); gap:8px;">' +
      '<div><select id="pin-rep-dist" onchange="window._onPinRepDistChange()" style="width:100%; padding:7px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:12px; font-weight:600; background:#fff;">' + distOpts + '</select></div>' +
      '<div><select id="pin-rep-mandal" onchange="window._renderPinRepTable()" style="width:100%; padding:7px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:12px; font-weight:600; background:#fff;"><option value="">All Mandals</option></select></div>' +
      '<div><select id="pin-rep-type" onchange="window._renderPinRepTable()" style="width:100%; padding:7px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:12px; font-weight:600; background:#fff;">' + typeOpts + '</select></div>' +
      '<div><select id="pin-rep-month" onchange="window._renderPinRepTable()" style="width:100%; padding:7px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:12px; font-weight:600; background:#fff;">' + monthOpts + '</select></div>' +
      '<input id="pin-rep-search" type="text" oninput="window._renderPinRepTable()" placeholder="Search Pincode..." style="grid-column:span 2; padding:7px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:12px; font-weight:600; background:#fff;">' +
    '</div>' +
    '<div style="padding:6px 12px; background:#eff6ff; color:#1e40af; font-size:11px; font-weight:700; border-bottom:1px solid #dbeafe;"><i class="fa-solid fa-hand-pointer"></i> నేరుగా Assign Centers లో ఫిల్టర్ చేయడానికి Pincode లేదా Mandal మీద క్లిక్ చేయండి.</div>' +
    '<div style="overflow:auto; padding:10px; flex:1;"><table style="width:100%; border-collapse:collapse; font-size:12px;"><thead><tr style="background:#f1f5f9; color:#334155; position:sticky; top:0; z-index:2;"><th style="padding:10px 6px;">Pincode</th><th style="padding:10px 6px;">Mandal</th><th style="padding:10px 6px;">Total</th><th style="padding:10px 6px; color:#15803d;">Total Active</th><th style="padding:10px 6px; background:#dcfce7; color:#166534;">Active (To Visit)</th><th style="padding:10px 6px; color:#ea580c;">Inactive</th></tr></thead><tbody id="pin-rep-tbody"></tbody><tfoot id="pin-rep-tfoot"></tfoot></table></div></div>';
  document.body.appendChild(modal);

  var pinMonthEl = document.getElementById('pin-rep-month');
  if (pinMonthEl) {
    var curMonShort = new Date().toLocaleString('en-US', { month: 'short' }).toLowerCase();
    for (var m = 0; m < pinMonthEl.options.length; m++) {
      var ov = pinMonthEl.options[m].value.toLowerCase();
      if (ov !== 'fy' && (pinMonthEl.options[m].text.toLowerCase().indexOf(curMonShort) !== -1 || ov.indexOf(curMonShort) !== -1)) {
        pinMonthEl.value = pinMonthEl.options[m].value; break;
      }
    }
  }

  window._applyPinRepFilter = function(mode, val) {
    var mDists = getMultiVals('pin-rep-dist');
    var mMandals = (mode === 'mandal') ? [val] : getMultiVals('pin-rep-mandal');
    var mTypes = getMultiVals('pin-rep-type');
    var mMonth = document.getElementById('pin-rep-month').value;
    var targetPin = (mode === 'pincode' && val !== "No Pincode") ? [val] : [];

    if (document.getElementById('searchBox')) document.getElementById('searchBox').value = "";
    if (mDists.length > 0) setMultiSelectVal('vleDirDistrictSelect', mDists); else clearMultiSelect('vleDirDistrictSelect');
    updateVleMandalFilter();
    if (mMandals.length > 0) setMultiSelectVal('vleDirMandalSelect', mMandals); else clearMultiSelect('vleDirMandalSelect');
    if (targetPin.length > 0) setMultiSelectVal('vlePincodeSelectAssign', targetPin); else clearMultiSelect('vlePincodeSelectAssign');
    if (mTypes.length > 0) setMultiSelectVal('vleTypeSelectAssign', mTypes); else clearMultiSelect('vleTypeSelectAssign');
    if (mMonth && document.getElementById('vleDirMonthSelect')) document.getElementById('vleDirMonthSelect').value = mMonth;
    if (document.getElementById('vleCategorySelect') && mode === 'pincode') document.getElementById('vleCategorySelect').value = "ACTIVE";

    var rm = document.getElementById('pincode-report-modal');
    if (rm) rm.remove();
    filterCenters();
    var stEl = document.getElementById('available-list-stats');
    if (stEl) stEl.scrollIntoView({ behavior: "smooth" });
  };

  window._onPinRepDistChange = function() {
    var selDists = getMultiValsLower('pin-rep-dist'), mSet = {};
    list.forEach(function(v) { if (hasMultiMatch(selDists, v.district) && v.mandal) mSet[String(v.mandal).trim()] = true; });
    var mEl = document.getElementById('pin-rep-mandal');
    if (mEl) {
      mEl.innerHTML = '<option value="">All Mandals</option>' + Object.keys(mSet).sort().map(function(m) { return '<option value="' + m + '">' + m + '</option>'; }).join('');
      if (typeof mEl._msSyncUI === 'function') mEl._msSyncUI();
    }
    window._renderPinRepTable();
  };

  window._renderPinRepTable = function() {
    var selDists = getMultiValsLower('pin-rep-dist');
    var selMandals = getMultiValsLower('pin-rep-mandal');
    var selTypes = getMultiVals('pin-rep-type');
    var selMonth = document.getElementById('pin-rep-month').value || 'FY';
    var pinQuery = document.getElementById('pin-rep-search').value.trim().toLowerCase();
    var today = new Date(), pinMap = {};

    list.forEach(function(c) {
      if (!hasMultiMatch(selDists, c.district)) return;
      if (!hasMultiMatch(selMandals, c.mandal)) return;
      if (!hasMultiVleTypeMatch(selTypes, c.vleType, true)) return;
      var vt = String(c.vleType || "").trim().toUpperCase();
      var pin = String(c.pincode || "").trim() || "No Pincode";
      if (pinQuery && pin.toLowerCase().indexOf(pinQuery) === -1) return;

      var s = getTxnStatsForMonth(c, selMonth);
      var mTotal = (Number(s.csc) || 0) + (Number(s.digi) || 0) + (Number(s.irctc) || 0) + (Number(s.ins) || 0);
      var vDateStr = c.lastVisitDate || c.visitDate || c.lastVisit || "", isLocked = false;
      if (vDateStr && String(vDateStr).trim() !== "") {
        var vd = new Date(vDateStr);
        if (!isNaN(vd.getTime())) {
          var diff = (today.getTime() - vd.getTime()) / (1000 * 3600 * 24);
          if (vt.indexOf('SBI') !== -1) { if (!(today.getFullYear() > vd.getFullYear() || today.getMonth() > vd.getMonth()) && diff <= 30) isLocked = true; }
          else if (diff <= 120) isLocked = true;
        }
      }

      if (!pinMap[pin]) pinMap[pin] = { pincode: pin, mandals: {}, total: 0, active: 0, activeToVisit: 0, inactive: 0 };
      pinMap[pin].mandals[String(c.mandal || "").trim() || "-"] = true;
      pinMap[pin].total++;
      if (mTotal > 0) { pinMap[pin].active++; if (!isLocked) pinMap[pin].activeToVisit++; }
      else pinMap[pin].inactive++;
    });

    var rows = Object.keys(pinMap).map(function(k) { return pinMap[k]; }).sort(function(a, b) {
      return (b.activeToVisit - a.activeToVisit) || (b.active - a.active) || (b.total - a.total);
    });
    document.getElementById('pin-rep-title').innerHTML = '<i class="fa-solid fa-map-pin"></i> Pincode-wise Visit Ready Report (' + rows.length + ')';
    var tbody = document.getElementById('pin-rep-tbody'), tfoot = document.getElementById('pin-rep-tfoot');

    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="padding:20px; text-align:center; color:#64748b;">ఈ ఫిల్టర్‌లో సెంటర్లు లేవు.</td></tr>';
      tfoot.innerHTML = ''; return;
    }

    var sT = 0, sA = 0, sAV = 0, sI = 0;
    tbody.innerHTML = rows.map(function(r) {
      sT += r.total; sA += r.active; sAV += r.activeToVisit; sI += r.inactive;
      var mBtns = Object.keys(r.mandals).slice(0, 2).map(function(mn) {
        return mn === "-" ? '<span>-</span>' : '<span data-mode="mandal" data-val="' + mn.replace(/"/g, '&quot;') + '" onclick="window._applyPinRepFilter(this.getAttribute(\'data-mode\'), this.getAttribute(\'data-val\'))" style="color:#0369a1; font-weight:700; text-decoration:underline; cursor:pointer; margin-right:6px;">' + mn + '</span>';
      }).join('');
      var pCell = r.pincode === "No Pincode" ? '<span style="color:#64748b; font-weight:700;">No Pincode</span>'
        : '<span data-mode="pincode" data-val="' + r.pincode.replace(/"/g, '&quot;') + '" onclick="window._applyPinRepFilter(this.getAttribute(\'data-mode\'), this.getAttribute(\'data-val\'))" style="background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; padding:3px 8px; border-radius:6px; font-weight:800; cursor:pointer;">' + r.pincode + '</span>';
      return '<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:10px 6px;">' + pCell + '</td><td style="padding:10px 6px; font-size:11px;">' + mBtns + '</td><td style="padding:10px 6px; font-weight:700;">' + r.total + '</td><td style="padding:10px 6px; font-weight:700; color:#15803d;">' + r.active + '</td><td style="padding:10px 6px; font-weight:900; background:#f0fdf4; color:#166534;">' + r.activeToVisit + '</td><td style="padding:10px 6px; font-weight:700; color:#ea580c;">' + r.inactive + '</td></tr>';
    }).join('');

    tfoot.innerHTML = '<tr style="background:#e2e8f0; color:#0f172a; font-weight:900; position:sticky; bottom:0; border-top:2px solid #94a3b8;"><td colspan="2" style="padding:11px 6px;">GRAND TOTAL (' + rows.length + ' Pincodes)</td><td style="padding:11px 6px;">' + sT + '</td><td style="padding:11px 6px; color:#15803d;">' + sA + '</td><td style="padding:11px 6px; background:#bbf7d0; color:#14532d;">' + sAV + '</td><td style="padding:11px 6px; color:#c2410c;">' + sI + '</td></tr>';
  };

  if (typeof upgradeMultiSelects === 'function') upgradeMultiSelects();
  window._onPinRepDistChange();
}

// ============================================================
// 7. DSP INACTIVE DROPOUTS ALERT & AUTO WHATSAPP BATCH (MULTI-SELECT)
// ============================================================
var filteredDroppedList = [];
window.currentDropMonth = "";
window.prevDropMonth = "";

function renderDroppedVlesTab() {
  var contentDiv = document.getElementById('dynamic-content');
  var srcData = globalIsAdminMode ? (cachedAdminData && cachedAdminData.allVLEs) : (cachedData && cachedData.allVLEs);
  if (!srcData) {
    contentDiv.innerHTML = "<div style='text-align:center; padding:50px;'><b style='color:red;'>Error: Data not loaded. Please refresh the dashboard.</b></div>";
    return;
  }

  var uniqueDistricts = [];
  srcData.forEach(function(v) { if (v.district && uniqueDistricts.indexOf(v.district) === -1) uniqueDistricts.push(v.district); });
  uniqueDistricts.sort();

  var dropMNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var dropNow = new Date(), dropMonthOpts = "";
  for (var dm = 1; dm <= 12; dm++) {
    var dmDate = new Date(dropNow.getFullYear(), dropNow.getMonth() - dm, 1);
    var dmStr = dropMNames[dmDate.getMonth()] + " " + dmDate.getFullYear();
    dropMonthOpts += '<option value="MONTH:' + dmStr + '">' + dmStr + (dm === 1 ? ' (Last Month)' : '') + '</option>';
  }

  var html = '<div class="dash-header">' + getHeaderWithSync() + '</div>' +
    '<div class="section-headline" style="border-color:#e53e3e; color:#9b2c2c;"><div class="title-text"><i class="fa-solid fa-triangle-exclamation" style="margin-right:10px;"></i> DSP Inactive Dropouts Alert</div>' +
      '<div style="display:flex; gap:10px;"><button onclick="sendAllDropoutWaAlerts()" class="btn-action-gray hide-on-mobile" style="background:#25D366; color:white; border-color:#128C7E; font-weight:900;"><i class="fa-brands fa-whatsapp"></i> Send All Alerts</button><button onclick="exportGlobalCSV()" class="btn-action-gray"><i class="fa-solid fa-download"></i> Export</button></div></div>' +
    '<div style="background:#fff; padding:15px 20px; border-radius:15px; border:1px solid #edf2f7; margin-bottom:20px; display:flex; gap:15px; flex-wrap:wrap; border-left:4px solid #e53e3e; align-items:flex-end;">' +
      '<div style="flex:1; min-width:140px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">DROPOUT TYPE / MONTH</label><select id="dropPeriodSelect" onchange="filterDroppedVles()" class="modern-search" style="padding:10px; border-radius:8px; font-weight:bold; color:#e53e3e;">' + dropMonthOpts + '<option value="THIS_FY">This FY Active (0 This Month)</option><option value="APR_MAY">Stopped after May (Apr &amp; May)</option><option value="5YEARS">5+ Years Inactive (Dead IDs)</option><option value="DIGIPAY_FY">DigiPay FY Active (0 This Month - No SBI)</option><option value="DIGIPAY_ALL">DigiPay All 0 Txns (This Month - No SBI)</option></select></div>' +
      '<div style="flex:1; min-width:140px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">DISTRICT</label><select id="dropDistrictSelect" onchange="updateDroppedMandalFilter()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Districts --</option>' + uniqueDistricts.map(function(d) { return '<option value="' + d + '">' + d + '</option>'; }).join('') + '</select></div>' +
      '<div style="flex:1; min-width:140px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MANDAL</label><select id="dropMandalSelect" onchange="filterDroppedVles()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Mandals --</option></select></div>' +
      '<div style="flex:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">VLE TYPE</label><select id="dropVleTypeSelect" onchange="filterDroppedVles()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="ALL">-- All Types --</option><option value="REGULAR">Regular</option><option value="SBI CSP">SBI CSP</option><option value="PACS">PACS</option><option value="FPO">FPO</option><option value="GSWS">GSWS</option><option value="DIGILAKSHMI">Digilakshmi</option></select></div>' +
      '<div style="flex:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">PINCODE</label><select id="dropPincodeSelect" onchange="filterDroppedVles()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Pincodes --</option></select></div>' +
      '<div style="flex:2; min-width:200px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">SEARCH VLE</label><div style="position:relative;"><i class="fa-solid fa-magnifying-glass search-icon" style="top:11px; left:12px; font-size:14px;"></i><input type="text" id="dropSearchBox" class="modern-search" style="padding:10px 10px 10px 35px; border-radius:8px;" placeholder="Name, ID..." onkeyup="filterDroppedVles()"></div></div>' +
      '<div style="display:flex; align-items:flex-end;"><button onclick="resetDroppedFilters()" class="btn-action-gray" style="padding:10px 15px; border-radius:8px; height:42px;"><i class="fa-solid fa-rotate-right"></i></button></div>' +
    '</div>' +
    '<div style="background:#fff; padding:20px; border-radius:12px; margin-bottom:25px; border:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center;"><div><div style="font-size:12px; font-weight:800; color:#718096;">DROPOUT VLEs DETECTED</div><div id="drop-count-display" style="font-size:32px; font-weight:900; color:#e53e3e;">0 <span style="font-size:14px; color:#a0aec0; font-weight:600;">VLEs</span></div></div></div>' +
    '<div id="dropped-table-area"></div>';

  contentDiv.innerHTML = html;
  filterDroppedVles();
}

function updateDroppedMandalFilter() {
  var distVals = getMultiValsLower('dropDistrictSelect');
  var mandalSelect = document.getElementById('dropMandalSelect');
  var srcData = globalIsAdminMode ? cachedAdminData.allVLEs : cachedData.allVLEs;
  var validMandals = [];
  if (distVals.length > 0 && srcData) {
    srcData.forEach(function(vle) {
      if (hasMultiMatch(distVals, vle.district) && vle.mandal && validMandals.indexOf(vle.mandal) === -1) validMandals.push(vle.mandal);
    });
  }
  validMandals.sort();
  mandalSelect.innerHTML = '<option value="">-- All Mandals --</option>' + validMandals.map(function(m) { return '<option value="' + m + '">' + m + '</option>'; }).join('');
  if (typeof mandalSelect._msSyncUI === 'function') mandalSelect._msSyncUI();
  filterDroppedVles();
}

function filterDroppedVles() {
  var periodSel = document.getElementById('dropPeriodSelect');
  var distVals = getMultiValsLower('dropDistrictSelect');
  var mandalVals = getMultiValsLower('dropMandalSelect');
  var search = document.getElementById('dropSearchBox') ? document.getElementById('dropSearchBox').value.trim().toLowerCase() : "";
  var dropPeriod = periodSel ? periodSel.value : "1MONTH";
  var vleTypeVals = getMultiVals('dropVleTypeSelect');
  var pinSel = document.getElementById('dropPincodeSelect');
  var pinVals = getMultiValsLower('dropPincodeSelect');

  var resDiv = document.getElementById('dropped-table-area');
  var countDiv = document.getElementById('drop-count-display');
  var srcData = globalIsAdminMode ? (cachedAdminData && cachedAdminData.allVLEs) : (cachedData && cachedData.allVLEs);
  if (!resDiv || !srcData) return;

  if (pinSel && pinSel.options.length <= 1) {
    var pArr = [];
    srcData.forEach(function(c) {
      var p = String(c.pincode || c.pinCode || c.pin || "").trim();
      if (p && pArr.indexOf(p) === -1) pArr.push(p);
    });
    pArr.sort();
    pinSel.innerHTML = '<option value="">-- All Pincodes --</option>' + pArr.map(function(p) { return '<option value="' + p + '">' + p + '</option>'; }).join('');
    if (typeof pinSel._msSyncUI === 'function') pinSel._msSyncUI();
  }

  var selectedDropMonth = "";
  if (dropPeriod && dropPeriod.indexOf("MONTH:") === 0) {
    selectedDropMonth = dropPeriod.replace("MONTH:", "");
    dropPeriod = "1MONTH";
  }

  var isDigiMode = (dropPeriod === "DIGIPAY_FY" || dropPeriod === "DIGIPAY_ALL");
  var mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var d = new Date();
  var curMonth = mNames[d.getMonth()] + " " + d.getFullYear();
  var pDate = new Date(d.getFullYear(), d.getMonth() - 1, 1);
  var prevMonth = selectedDropMonth || (mNames[pDate.getMonth()] + " " + pDate.getFullYear());
  window.currentDropMonth = curMonth;
  filteredDroppedList = [];

  var getAmountForMonth = function(vle, mth) {
    var tAmt = 0, rawJson = safeParseJSON(vle.serviceDetails);
    if (rawJson && rawJson.services) {
      var searchMonth = mth;
      if (mth !== 'FY' && rawJson.months) rawJson.months.forEach(function(rm) { if (rm.toLowerCase() === mth.toLowerCase()) searchMonth = rm; });
      rawJson.services.forEach(function(s) {
        tAmt += (mth === 'FY') ? (Number(s.fyAmt) || 0) : (s.monthData && s.monthData[searchMonth] ? (Number(s.monthData[searchMonth].amt) || 0) : 0);
      });
    }
    return tAmt;
  };
  var getDigiAmountForMonth = function(vle, mth) {
    try {
      var dObj = JSON.parse(vle.digipayTx || "{}");
      return mth === 'FY' ? (Number(dObj.fyAmount) || 0) : (Number(dObj[mth.toLowerCase().trim() + " amount"]) || 0);
    } catch (e) { return 0; }
  };
  var getLastTxnMonth = function(vle) {
    for (var m = 0; m < 12; m++) {
      var md = new Date(d.getFullYear(), d.getMonth() - m, 1), mStr = mNames[md.getMonth()] + " " + md.getFullYear();
      var st = getTxnStatsForMonth(vle, mStr);
      if (((st.csc || 0) + (st.irctc || 0) + (st.ins || 0)) > 0) return mStr;
    }
    try {
      var h = JSON.parse(vle.historicalData || "{}");
      var fyKeys = ['FY26', 'FY25', 'FY24', 'FY23', 'FY22', 'FY21'];
      for (var k = 0; k < fyKeys.length; k++) if ((Number(h[fyKeys[k]]) || 0) > 0) return fyKeys[k];
    } catch (e) {}
    return "No Record";
  };
  var getLastDigiMonth = function(vle) {
    for (var m = 0; m < 12; m++) {
      var md = new Date(d.getFullYear(), d.getMonth() - m, 1), mStr = mNames[md.getMonth()] + " " + md.getFullYear();
      if ((Number(getTxnStatsForMonth(vle, mStr).digi) || 0) > 0) return mStr;
    }
    return "No Record";
  };

  srcData.forEach(function(c) {
    if (c.remarks === "Permanently Closed") return;
    if (!hasMultiMatch(distVals, c.district)) return;
    if (!hasMultiMatch(mandalVals, c.mandal)) return;
    if (search && (c.vleName + " " + c.vleId + " " + c.mandal + " " + c.district).toLowerCase().indexOf(search) === -1) return;

    var cPin = String(c.pincode || c.pinCode || c.pin || "").trim();
    if (!hasMultiMatch(pinVals, cPin)) return;

    var vtUp = String(c.vleType || "").trim().toUpperCase();
    var premUp = String(c.premium || "").trim().toUpperCase();
    if (isDigiMode && (vtUp.indexOf("SBI") > -1 || premUp.indexOf("SBI") > -1)) return;
    if (!hasMultiVleTypeMatch(vleTypeVals, c.vleType, false)) return;

    var curStats = getTxnStatsForMonth(c, curMonth);
    var curTxns = curStats.csc + curStats.irctc + curStats.ins;
    var curDigi = Number(curStats.digi) || 0;
    var inc = false, pastT = 0, pastA = 0, pLbl = "", inLbl = "", inDesc = "";

    if (dropPeriod === "DIGIPAY_FY") {
      var fyDigi = Number(getTxnStatsForMonth(c, "FY").digi) || 0;
      if (fyDigi > 0 && curDigi === 0) { inc = true; pastT = fyDigi; pastA = getDigiAmountForMonth(c, "FY"); pLbl = "This FY (DigiPay)"; inLbl = "0 DigiPay (" + curMonth + ")"; inDesc = "ఈ నెలలో"; }
    } else if (dropPeriod === "DIGIPAY_ALL") {
      if (curDigi === 0) {
        var fyDigi2 = Number(getTxnStatsForMonth(c, "FY").digi) || 0;
        inc = true; pastT = fyDigi2; pastA = getDigiAmountForMonth(c, "FY"); pLbl = fyDigi2 > 0 ? "This FY (DigiPay)" : "DigiPay"; inLbl = "0 DigiPay (" + curMonth + ")"; inDesc = "ఈ నెలలో";
      }
    } else if (dropPeriod === "1MONTH") {
      var ps = getTxnStatsForMonth(c, prevMonth), pt = ps.csc + ps.irctc + ps.ins;
      if (pt > 0 && curTxns === 0) { inc = true; pastT = pt; pastA = getAmountForMonth(c, prevMonth); pLbl = prevMonth; inLbl = "0 Txns (" + curMonth + ")"; inDesc = "ఈ నెలలో"; }
    } else if (dropPeriod === "THIS_FY") {
      var fs = getTxnStatsForMonth(c, "FY"), ft = fs.csc + fs.irctc + fs.ins;
      if (ft > 0 && curTxns === 0) { inc = true; pastT = ft; pastA = getAmountForMonth(c, "FY"); pLbl = "This FY"; inLbl = "0 Txns (" + curMonth + ")"; inDesc = "ఈ నెలలో"; }
    } else if (dropPeriod === "APR_MAY") {
      var yr = d.getFullYear(), gT = function(m) { var st = getTxnStatsForMonth(c, m + " " + yr); return st.csc + st.irctc + st.ins; };
      var aprT = gT("Apr"), mayT = gT("May");
      if ((aprT > 0 || mayT > 0) && gT("Jun") === 0 && gT("Jul") === 0 && gT("Aug") === 0) {
        inc = true; pastT = aprT + mayT; pastA = getAmountForMonth(c, "Apr " + yr) + getAmountForMonth(c, "May " + yr); pLbl = "Apr & May"; inLbl = "0 Txns (Jun, Jul, Aug)"; inDesc = "జూన్, జూలై, ఆగస్టు నెలలలో";
      }
    } else if (dropPeriod === "5YEARS") {
      var hist = {}; try { hist = JSON.parse(c.historicalData || "{}"); } catch (e) {}
      var curFY = getTxnStatsForMonth(c, "FY");
      if ((Number(hist.FY22) || 0) === 0 && (Number(hist.FY23) || 0) === 0 && (Number(hist.FY24) || 0) === 0 && (Number(hist.FY25) || 0) === 0 && (Number(hist.FY26) || 0) === 0 && (curFY.csc + curFY.irctc + curFY.ins) === 0) {
        if (vtUp !== "NEW VLE" && vtUp !== "NEW" && vtUp.indexOf("DIGILAKSHMI") === -1 && vtUp.indexOf("DIGILAXMI") === -1) {
          var fy21 = Number(hist.FY21) || 0;
          inc = true; pastT = fy21; pLbl = fy21 > 0 ? "FY21 (2020-21)" : "5 Years Ago"; inLbl = "Dead ID (5+ Yrs)"; inDesc = "గత 5 సంవత్సరాలుగా";
        }
      }
    }

    if (inc) {
      filteredDroppedList.push({
        row: c.row, vleId: c.vleId, vleName: c.vleName, district: c.district, mandal: c.mandal, mobile: c.mobile, pincode: cPin,
        prevMonthTxns: pastT, pastAmt: pastA, pastLabel: pLbl, lastTxnMonth: isDigiMode ? getLastDigiMonth(c) : getLastTxnMonth(c),
        inactiveLabel: inLbl, inactiveLabelDesc: inDesc, isDigiPay: isDigiMode
      });
    }
  });

  filteredDroppedList.sort(function(a, b) { return (b.prevMonthTxns || 0) - (a.prevMonthTxns || 0); });
  if (countDiv) countDiv.innerHTML = filteredDroppedList.length + ' <span style="font-size:14px; color:#a0aec0; font-weight:600;">VLEs</span>';

  var colHeader = isDigiMode ? "DIGIPAY FY" : (dropPeriod === "THIS_FY" ? "THIS FY" : (dropPeriod === "APR_MAY" ? "APR & MAY" : (dropPeriod === "5YEARS" ? "5 YRS AGO" : prevMonth.toUpperCase())));
  currentExportData = [["S.No", "VLE ID", "VLE Name", "District", "Mandal", "Pincode", "Mobile", colHeader + " Txns", colHeader + " Amount", "Last Txn Month", "Period"]];
  currentExportFilename = "Dropped_VLEs_Alerts_" + (dropPeriod === "1MONTH" ? prevMonth.replace(/\s+/g, '_') : dropPeriod);

  if (filteredDroppedList.length === 0) {
    resDiv.innerHTML = '<div style="text-align:center; padding:50px; background:#fff; border-radius:15px; color:#718096; font-weight:bold; border:1px dashed #cbd5e1;">No dropout alerts found for this filter.</div>';
    return;
  }

  var html = '<div class="table-responsive-wrapper custom-scrollbar"><table class="excel-table"><thead><tr><th style="width:40px; text-align:center;">S.No</th><th>VLE Details</th><th>Location</th><th>' + colHeader + ' Performance</th><th>Status Alert</th><th>Action</th></tr></thead><tbody>';
  filteredDroppedList.forEach(function(c, idx) {
    currentExportData.push([idx + 1, c.vleId, c.vleName, c.district, c.mandal, c.pincode, c.mobile, c.prevMonthTxns, c.pastAmt, c.lastTxnMonth, c.pastLabel]);
    var safeName = String(c.vleName || "").replace(/'/g, "\\'");
    var locStr = c.district + ' › ' + c.mandal + (c.pincode ? '<br><span style="font-size:11px; color:#64748b; font-weight:bold;"><i class="fa-solid fa-map-pin"></i> PIN: ' + c.pincode + '</span>' : '');
    html += '<tr style="background-color:' + (idx % 2 === 0 ? '#fff' : '#f8fafc') + ';"><td style="font-weight:bold; color:#718096;">' + (idx + 1) + '</td>' +
      '<td><b style="color:#1e293b; font-size:14px;">' + c.vleName + '</b><br><span style="font-size:11px; color:#64748b; cursor:pointer;" onclick="copyText(\'' + c.vleId + '\')">ID: ' + c.vleId + ' <i class="fa-regular fa-copy"></i></span></td>' +
      '<td><b>' + locStr + '</b></td>' +
      '<td><span style="background:#ebf4ff; color:#2b6cb0; padding:3px 10px; border-radius:6px; font-size:11px; font-weight:bold;">' + (c.prevMonthTxns || 0) + ' Txns</span>' + (c.pastAmt > 0 ? "<br><span style='color:#38a169; font-size:11px;'>₹ " + Number(c.pastAmt).toLocaleString('en-IN') + " Amount</span>" : "") + '<br><span style="display:inline-block; margin-top:4px; background:#fff7ed; color:#c2410c; border:1px solid #fed7aa; padding:2px 8px; border-radius:6px; font-size:10px; font-weight:700;">Last Txn: ' + c.lastTxnMonth + '</span></td>' +
      '<td><span style="color:#9b2c2c; font-weight:bold; background:#fee2e2; padding:4px 8px; border-radius:10px; font-size:11px;">' + c.inactiveLabel + '</span></td>' +
      '<td style="width:120px;"><a href="tel:+91' + c.mobile + '" class="btn-wa-small" style="background:#ebf4ff; color:#1e3c72; border-color:#d1e3ff; padding:6px 12px; margin-bottom:5px; display:inline-flex; width:100%; justify-content:center;"><i class="fa-solid fa-phone" style="margin-right:4px;"></i> Call</a><br>' +
        '<button onclick="openDropoutWaModal(\'' + c.mobile + '\', \'' + safeName + '\', \'' + c.pastLabel + '\', ' + c.prevMonthTxns + ', ' + c.pastAmt + ', \'' + c.inactiveLabelDesc + '\', \'' + (c.lastTxnMonth || '') + '\')" class="btn-wa-small" style="padding:6px 12px; margin-bottom:5px; display:inline-flex; width:100%; justify-content:center;"><i class="fa-brands fa-whatsapp" style="margin-right:4px;"></i> Msg</button><br>' +
        '<button onclick="openServiceModal(\'' + c.vleId + '\')" class="btn-action-gray" style="padding:6px 12px; display:inline-flex; width:100%; justify-content:center;"><i class="fa-solid fa-chart-bar" style="margin-right:4px;"></i> Txns</button></td></tr>';
  });
  resDiv.innerHTML = html + '</tbody></table></div>';
}

function resetDroppedFilters() {
  clearMultiSelect(['dropDistrictSelect', 'dropMandalSelect', 'dropVleTypeSelect', 'dropPincodeSelect']);
  if (document.getElementById('dropMandalSelect')) document.getElementById('dropMandalSelect').innerHTML = '<option value="">-- All Mandals --</option>';
  if (document.getElementById('dropSearchBox')) document.getElementById('dropSearchBox').value = "";
  if (document.getElementById('dropPeriodSelect')) document.getElementById('dropPeriodSelect').selectedIndex = 0;
  filterDroppedVles();
}

function sendAllDropoutWaAlerts() {
  var dropEl = document.getElementById('dropped-table-area');
  var isDroppedTab = !!(dropEl && dropEl.offsetParent !== null);
  var dropoutList = isDroppedTab ? (filteredDroppedList || []) : (window.currentPremiumList || []);
  if (!dropoutList || dropoutList.length === 0) { showToast("No dropout alerts to send in the current filter!"); return; }

  var selectedSvc = (!isDroppedTab && document.getElementById('waServiceDropdown')) ? document.getElementById('waServiceDropdown').value : "GENERAL";
  var mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], nowD = new Date();

  var getDspFySummary = function(vle) {
    var fySt = getTxnStatsForMonth(vle, "FY"), fyTxns = (Number(fySt.csc) || 0) + (Number(fySt.irctc) || 0) + (Number(fySt.ins) || 0), fyAmt = 0;
    var rj = safeParseJSON(vle.serviceDetails);
    if (rj && Array.isArray(rj.services)) rj.services.forEach(function(s) { fyAmt += (Number(s.fyAmt) || 0); });
    var lastMth = "No Record";
    for (var m = 0; m < 12; m++) {
      var md = new Date(nowD.getFullYear(), nowD.getMonth() - m, 1), mStr = mNames[md.getMonth()] + " " + md.getFullYear();
      var st = getTxnStatsForMonth(vle, mStr);
      if (((Number(st.csc) || 0) + (Number(st.irctc) || 0) + (Number(st.ins) || 0)) > 0) { lastMth = mStr; break; }
    }
    if (lastMth === "No Record") {
      try {
        var h = JSON.parse(vle.historicalData || "{}");
        ['FY26', 'FY25', 'FY24', 'FY23', 'FY22', 'FY21'].some(function(k) { if ((Number(h[k]) || 0) > 0) { lastMth = k; return true; } return false; });
      } catch (e) {}
    }
    return { txns: fyTxns, amt: fyAmt, lastMonth: lastMth };
  };

  showModalAlert("Batch WhatsApp Alerts", "ఫిల్టర్ చేసిన " + dropoutList.length + " VLE(s) కు WhatsApp Desktop లో ఆటోమేటిక్‌గా మెసేజెస్ పంపాలా?", false, function() {
    var footer = "\n\nRegards,\n*" + currentEmp + "*\nDistrict Manager, CSC\nVisakhapatnam";
    var svcPrompts = {
      UCL: ["*UCL (Demographic Update PAC Generation)*", "కనీసం *10 PAC Codes* జెనరేట్ చేసి మీ UCL ఐడీ ని", "మీ UCL ఐడీ"],
      ESTAMP: ["*ఈ-స్టాంప్ (E-Stamp)*", "*E-Stamp* సర్వీస్ లో కనీసం ఒక ట్రాన్సాక్షన్ చేసి మీ E-Stamp ఐడీ ని", "మీ E-Stamp ఐడీ"],
      INSURANCE: ["*ఇన్సూరెన్స్ (Insurance)*", "*Insurance* సర్వీస్ లో కనీసం ఒక పాలసీ / రెన్యువల్ ట్రాన్సాక్షన్ చేసి మీ ఐడీ ని", "మీ Insurance సర్వీస్"],
      SISHU: ["*శిశు ఆధార్ (Sishu Aadhaar)*", "*శిశు ఆధార్* సర్వీస్ లో లావాదేవీలు చేసి మీ ఐడీ ని", "మీ శిశు ఆధార్ ఐడీ"],
      IRCTC: ["*IRCTC / టికెట్ బుకింగ్*", "*IRCTC* లో కనీసం ఒక టికెట్ బుకింగ్ చేసి మీ IRCTC ఐడీ ని", "మీ IRCTC ఐడీ"]
    };

    var payload = dropoutList.map(function(v) {
      var mob = String(v.mobile || "").replace(/\D/g, "");
      if (mob.length > 10) mob = mob.slice(-10);
      var currentCsc = (v._cscTxns !== undefined) ? Number(v._cscTxns) : (Number(v.cscTxns) || 0);
      var selMthTxt = v._selMonth ? (" (" + v._selMonth + ")") : "", fullMsg = "";

      if (isDroppedTab && v.isDigiPay) {
        var dpT = Number(v.prevMonthTxns) || 0;
        var dpA = Number(v.pastAmt) > 0 ? " మరియు ₹" + Number(v.pastAmt).toLocaleString('en-IN') + " వ్యాపారం" : "";
        var dpL = (v.lastTxnMonth && v.lastTxnMonth !== "No Record") ? " (చివరి ట్రాన్సాక్షన్: *" + v.lastTxnMonth + "*)" : "";
        var body = dpT > 0
          ? "మీరు This FY లో DigiPay లో *" + dpT + "* లావాదేవీలు" + dpA + " చేశారు" + dpL + ". కానీ ఈ నెలలో మీ సెంటర్ నుండి *DigiPay* లో ఇంకా ఎలాంటి ట్రాన్సాక్షన్స్ జరగలేదని గమనించాము."
          : "గత కొంత కాలంగా మీ సెంటర్ నుండి *DigiPay* లో ఇంకా ఎలాంటి లావాదేవీలు జరగలేదని గమనించాము" + dpL + ".";
        fullMsg = "నమస్కారం *" + v.vleName + "* గారు,\n\n" + body + "\n\nదయచేసి వెంటనే *DigiPay* లో కనీసం ఒక ట్రాన్సాక్షన్ చేసి మీ ఐడీ ని యాక్టివ్ గా ఉంచుకోగలరు. ట్రాన్సాక్షన్ చేసిన వెంటనే *స్క్రీన్ షాట్ మాకు షేర్ చేయవలెను*.\n\n*గమనిక: లేనిచో మీ ఐడీ డీయాక్టివేట్ అయ్యే ప్రమాదం ఉంది.*" + footer;
      } else if (!isDroppedTab && currentCsc > 0 && svcPrompts[selectedSvc]) {
        var sp = svcPrompts[selectedSvc];
        fullMsg = "నమస్కారం *" + v.vleName + "* గారు,\n\nమీరు CSC లో వేరే సర్వీసుల్లో లావాదేవీలు చేస్తూ యాక్టివ్ గానే ఉన్నారు, కానీ " + sp[0] + " సర్వీస్ లో మాత్రం ఈ నెలలో" + selMthTxt + " ఇంకా ఎలాంటి ట్రాన్సాక్షన్స్ జరగలేదని గమనించాము.\n\nదయచేసి వెంటనే " + sp[1] + " యాక్టివ్ గా ఉంచుకోగలరు. ట్రాన్సాక్షన్ చేసిన వెంటనే *స్క్రీన్ షాట్ మాకు షేర్ చేయవలెను*.\n\n*గమనిక: లేనిచో " + sp[2] + " డీయాక్టివేట్ అయ్యే ప్రమాదం ఉంది.*" + footer;
      } else {
        var info = isDroppedTab
          ? { txns: Number(v.prevMonthTxns) || 0, amt: Number(v.pastAmt) || 0, pLbl: v.pastLabel || "This FY", inDesc: v.inactiveLabelDesc || "ఈ నెలలో", lastM: v.lastTxnMonth || "No Record" }
          : (function(f) { return { txns: f.txns, amt: f.amt, pLbl: "This FY", inDesc: "ఈ నెలలో", lastM: f.lastMonth }; })(getDspFySummary(v));
        var aStr = info.amt > 0 ? " మరియు ₹" + Number(info.amt).toLocaleString('en-IN') + " వ్యాపారం" : "";
        var lStr = (info.lastM && info.lastM !== "No Record") ? " (చివరి ట్రాన్సాక్షన్: *" + info.lastM + "*)" : "";
        var mBody = info.txns > 0
          ? "మీరు " + info.pLbl + " లో *" + info.txns + "* లావాదేవీలు" + aStr + " చేశారు" + lStr + ". కానీ " + info.inDesc + " మీ సెంటర్ నుండి ఇంకా ఎలాంటి ట్రాన్సాక్షన్స్ జరగలేదని గమనించాము."
          : "గత కొంత కాలంగా మీ సెంటర్ నుండి ఇంకా ఎలాంటి ట్రాన్సాక్షన్స్ జరగలేదని గమనించాము" + lStr + ".";
        fullMsg = "నమస్కారం *" + v.vleName + "* గారు,\n\n" + mBody + "\n\nదయచేసి వెంటనే కనీసం ఒక ట్రాన్సాక్షన్ చేసి మీ ఐడీ ని యాక్టివ్ గా ఉంచుకోగలరు. ట్రాన్సాక్షన్ చేసిన వెంటనే *స్క్రీన్ షాట్ మాకు షేర్ చేయవలెను*.\n\n*గమనిక: లేనిచో మీ ఐడీ డీయాక్టివేట్ అయ్యే ప్రమాదం ఉంది.*" + footer;
      }
      return { vleId: v.vleId || "", name: v.vleName || "VLE", mandal: v.mandal || "", mobile: mob.length === 10 ? mob : String(v.mobile || "").trim(), msg: fullMsg };
    });

    var blob = new Blob([JSON.stringify(payload)], { type: "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = "csc_wa_batch_" + Date.now() + ".json";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 2000);
    showToast(payload.length + " VLEs బ్యాచ్ పంపబడింది! WhatsApp లో ఆటో-సెండ్ అవుతోంది...");
  });
}

// ============================================================
// 8. DIGIPAY FOLLOW-UP TRACKER & ARCHIVED LEADS (MULTI-SELECT)
// ============================================================
function renderDigipayFollowUpTab() {
  var contentDiv = document.getElementById('dynamic-content');
  var d = new Date(), mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var curMonth = mNames[d.getMonth()] + " " + d.getFullYear(), pastMonths = [];
  for (var i = 1; i <= 5; i++) { var td = new Date(d.getFullYear(), d.getMonth() - i, 1); pastMonths.push(mNames[td.getMonth()] + " " + td.getFullYear()); }

  var sourceList = (cachedAdminData && cachedAdminData.allVLEs) || (cachedData && cachedData.allVLEs) || [];
  if (sourceList.length === 0) { contentDiv.innerHTML = "<div style='text-align:center; padding:50px;'>Data is loading... Please wait.</div>"; return; }

  var loggedInName = currentEmp || "Team CSC", inactiveVles = [];
  sourceList.forEach(function(vle) {
    var digiObj = {}; try { digiObj = JSON.parse(vle.digipayTx || "{}"); } catch (e) {}
    var curTxns = Number(digiObj[curMonth.toLowerCase()]) || 0, lastM = "", lastT = 0, lastA = 0;
    for (var k = 0; k < pastMonths.length; k++) {
      var pm = pastMonths[k].toLowerCase(), pt = Number(digiObj[pm]) || 0;
      if (pt > 0) { lastM = pastMonths[k]; lastT = pt; lastA = Number(digiObj[pm + " amount"]) || 0; break; }
    }
    if (lastT > 0 && curTxns === 0) {
      var amtTxt = lastA > 0 ? " మరియు *₹" + lastA.toLocaleString('en-IN') + "* విత్‌డ్రాయల్ వ్యాపారం" : "";
      var rawMsg = "నమస్కారం *" + vle.vleName + "* గారు,\n(CSC ID: " + vle.vleId + ")\n\nమీరు గతంలో (*" + lastM + "*) నెలలో *" + lastT + "* Digipay లావాదేవీలు చేసి" + amtTxt + " చేశారు. కానీ ఈ నెల (*" + curMonth + "*) లో ఇంకా ఒక్క లావాదేవీ కూడా చేయలేదని గమనించాము.\n\nకస్టమర్లకు సేవలు అందిస్తూ, మీ ఐడీ యాక్టివ్‌గా ఉంచుకోవడానికి దయచేసి *ఇప్పుడే ఒక లావాదేవీ (AEPS/Micro-ATM) చేసి ఆ స్క్రీన్ షాట్ మాకు షేర్ చేయగలరు*.\n\nRegards,\n*" + loggedInName + "*\nTeam CSC, Visakhapatnam";
      inactiveVles.push({ vle: vle, status: "0 Txns This Month", color: "#dd6b20", lastMonthLabel: lastM, prevTxns: lastT, prevAmt: lastA, waMsg: encodeURIComponent(rawMsg) });
    }
  });

  inactiveVles.sort(function(a, b) { return b.prevTxns - a.prevTxns; });
  var dpDists = [];
  inactiveVles.forEach(function(a) { if (a.vle.district && dpDists.indexOf(a.vle.district.trim()) === -1) dpDists.push(a.vle.district.trim()); });
  dpDists.sort();

  var dpMonths = [], mList = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  for (var mIdx = 1; mIdx <= 12; mIdx++) { var dt = new Date(d.getFullYear(), d.getMonth() - mIdx, 1); dpMonths.push(mList[dt.getMonth()] + " " + dt.getFullYear()); }

  var html = '<div class="dash-header">' + getHeaderWithSync() + '</div>' +
    '<div class="section-headline headline-overview" style="border-color:#805ad5; color:#553c9a;"><div class="title-text"><i class="fa-solid fa-wallet" style="margin-right:10px;"></i> Digipay Inactive Follow-Up Tracker</div>' +
      '<div style="display:flex; align-items:center; background:#faf5ff; padding:6px 12px; border-radius:8px; border:1px solid #e9d8fd;"><span style="font-size:11px; font-weight:800; color:#805ad5; margin-right:8px;">REPORT DATE:</span><input type="date" id="digipay-date-input" style="padding:6px; border-radius:6px; border:1px solid #d6bcfa; font-weight:bold; color:#553c9a; font-size:12px;"><button onclick="saveDigipayDate()" style="margin-left:8px; padding:6px 12px; border-radius:6px; border:none; background:#805ad5; color:#fff; font-weight:bold; cursor:pointer;"><i class="fa-solid fa-floppy-disk"></i> Set</button></div></div>' +
    '<div style="background:#fff; padding:15px; border-radius:15px; border:1px solid #edf2f7; margin-bottom:20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">' +
      '<div style="display:flex; align-items:center; flex-wrap:wrap; gap:12px;">' +
        '<div><label style="font-weight:800; color:#4a5568; font-size:11px; margin-right:8px;">FILTER BY DISTRICT:</label><select id="dp-dist-filter" onchange="filterDpDists()" class="modern-search" style="padding:8px 15px; border-radius:8px; width:auto; border-color:#805ad5; color:#553c9a; font-weight:bold;"><option value="ALL">📍 All Districts</option>' + dpDists.map(function(dd) { return '<option value="' + dd + '">' + dd + '</option>'; }).join('') + '</select></div>' +
        '<div><label style="font-weight:800; color:#4a5568; font-size:11px; margin-right:8px;">LAST ACTIVE MONTH:</label><select id="dp-month-filter" onchange="filterDpDists()" class="modern-search" style="padding:8px 15px; border-radius:8px; width:auto; border-color:#805ad5; color:#553c9a; font-weight:bold;"><option value="ALL">📅 All Months</option>' + dpMonths.map(function(mm) { return '<option value="' + mm + '">' + mm + '</option>'; }).join('') + '</select></div>' +
      '</div>' +
      '<div style="font-size:14px; font-weight:800; color:#718096;">Total Pending: <span id="dynamic-bottom-count" style="color:#805ad5; font-size:20px; font-weight:900;">' + inactiveVles.length + '</span></div></div>' +
    '<div class="table-responsive-wrapper custom-scrollbar"><table style="width:100%; border-collapse:collapse; background:#fff;"><thead style="background:#edf2f7; color:#4a5568; font-size:12px;"><tr><th style="padding:12px;">VLE DETAILS</th><th style="padding:12px;">LAST ACTIVE MONTH</th><th style="padding:12px;">STATUS</th><th style="padding:12px;">FOLLOW-UP REMARK</th><th style="padding:12px;">ACTION</th></tr></thead><tbody>';

  if (inactiveVles.length === 0) {
    html += '<tr><td colspan="5" style="text-align:center; padding:30px; font-weight:bold; color:#718096;">ఈ నెల అందరూ డిజిపే వాడుతున్నారు! 🎉</td></tr>';
  } else {
    inactiveVles.forEach(function(item) {
      var vle = item.vle;
      var curRem = vle.digipayRemark || '<span style="color:#a0aec0; font-style:italic;">No comment yet</span>';
      html += '<tr class="dp-row hover-row" data-dist="' + (vle.district ? vle.district.trim() : '') + '" style="border-bottom:1px solid #edf2f7;">' +
        '<td style="padding:15px;"><div style="font-weight:900; font-size:14px; color:#1e293b;">' + vle.vleName + '</div><div style="font-size:11px; font-weight:bold; color:#64748b; margin-top:4px;">ID: ' + vle.vleId + '<br><span style="color:#a0aec0;">' + vle.mandal + '</span></div></td>' +
        '<td style="padding:15px;"><div style="font-size:10px; font-weight:900; color:#805ad5; margin-bottom:4px; text-transform:uppercase;">' + item.lastMonthLabel + '</div><div style="font-weight:900; font-size:14px;"><span style="background:#edf4ff; padding:4px 10px; border-radius:6px; color:#1e3c72;">' + item.prevTxns + ' Txns</span></div>' + (item.prevAmt > 0 ? '<div style="font-size:11px; font-weight:900; color:#38a169; margin-top:6px;">₹ ' + item.prevAmt.toLocaleString('en-IN') + '</div>' : '') + '</td>' +
        '<td style="padding:15px; font-weight:900; font-size:12px; color:' + item.color + ';"><span style="background:#fff5f5; padding:4px 8px; border-radius:6px; border:1px solid #fed7d7;">' + item.status + '</span></td>' +
        '<td style="padding:15px; min-width:250px;"><div id="remark-text-' + vle.row + '" style="font-size:12px; color:#4a5568; font-weight:bold; margin-bottom:8px;">' + curRem + '</div><div style="display:flex; gap:6px;"><input type="text" id="remark-in-' + vle.row + '" placeholder="Type status update..." style="flex:1; padding:8px 10px; font-size:12px; border:1px solid #cbd5e1; border-radius:6px; background:#f8fafc;"><button onclick="saveFollowUpRemark(' + vle.row + ', \'' + loggedInName + '\')" class="btn-action-gray" style="background:#3182ce; color:#fff; border:none; padding:8px 15px; border-radius:6px; font-weight:bold;"><i class="fa-solid fa-floppy-disk"></i></button></div></td>' +
        '<td style="padding:15px; min-width:110px;"><div style="display:flex; justify-content:center; gap:8px;"><a href="tel:' + vle.mobile + '" class="hover-lift" style="display:flex; align-items:center; justify-content:center; width:38px; height:38px; background:#ebf4ff; color:#2b6cb0; border-radius:8px; text-decoration:none; font-size:16px; border:1px solid #bee3f8;"><i class="fa-solid fa-phone"></i></a><a href="whatsapp://send?phone=91' + vle.mobile + '&text=' + item.waMsg + '" class="hover-lift" style="display:flex; align-items:center; justify-content:center; width:38px; height:38px; background:#f0fff4; color:#276749; border-radius:8px; text-decoration:none; font-size:18px; border:1px solid #bbf7d0;"><i class="fa-brands fa-whatsapp"></i></a></div></td></tr>';
    });
  }
  contentDiv.innerHTML = html + '</tbody></table></div>';
  var dateBox = document.getElementById('digipay-date-input');
  if (dateBox && window.globalDigipayDate && window.globalDigipayDate !== 'Loading...' && window.globalDigipayDate !== 'Not Set') dateBox.value = window.globalDigipayDate;
}

function filterDpDists() {
  var distVals = getMultiValsLower('dp-dist-filter');
  var monVals = getMultiVals('dp-month-filter').map(function(m) { return m.toUpperCase(); });
  var count = 0;
  document.querySelectorAll(".dp-row").forEach(function(r) {
    var dOk = hasMultiMatch(distVals, r.getAttribute("data-dist"));
    var mTxt = (r.cells && r.cells[1]) ? r.cells[1].innerText.toUpperCase() : "";
    var mOk = (monVals.length === 0) || monVals.some(function(m) { return mTxt.indexOf(m) !== -1; });
    r.style.display = (dOk && mOk) ? "" : "none";
    if (dOk && mOk) count++;
  });
  if (document.getElementById("dynamic-bottom-count")) document.getElementById("dynamic-bottom-count").innerText = count;
}

function saveFollowUpRemark(rowNum, empName) {
  var inputVal = document.getElementById('remark-in-' + rowNum).value.trim();
  if (!inputVal) { showBeautifulToast("Please enter a comment before saving!", true); return; }
  var d = new Date(), newRem = empName + ": " + inputVal + " (" + d.getDate() + "/" + (d.getMonth() + 1) + ")";
  var existingDiv = document.getElementById('remark-text-' + rowNum), exTxt = existingDiv.innerText.trim();
  var finalRem = (exTxt && exTxt !== "No comment yet" && exTxt !== "Saving to Sheet...") ? (exTxt + " | " + newRem) : newRem;
  existingDiv.innerText = "Saving to Sheet...";

  google.script.run.withSuccessHandler(function(res) {
    if (res && res.success) {
      existingDiv.innerHTML = '<span style="color:#2b6cb0;">' + finalRem + '</span>';
      document.getElementById('remark-in-' + rowNum).value = '';
      [cachedAdminData, cachedData].forEach(function(obj) {
        if (obj && obj.allVLEs) obj.allVLEs.forEach(function(v) { if (v.row === rowNum) v.digipayRemark = finalRem; });
      });
      showBeautifulToast("Remark saved successfully!", false);
    } else showBeautifulToast("Error saving remark!", true);
  }).updateFollowUpRemarkBackend(rowNum, finalRem);
}

function saveDigipayDate() {
  var d = document.getElementById('digipay-date-input').value;
  if (!d) { showBeautifulToast("దయచేసి సరైన తేదీని సెలెక్ట్ చేయండి!", true); return; }
  window.globalDigipayDate = d;
  google.script.run.withSuccessHandler(function() {
    showBeautifulToast('తేదీ విజయవంతంగా అప్‌డేట్ చేయబడింది!', false);
  }).saveGlobalDate(d);
}

function renderMissingLeadsTab() {
  var contentDiv = document.getElementById('dynamic-content');
  contentDiv.innerHTML = '<div class="dash-header">' + getHeaderWithSync() + '</div><div style="text-align:center; padding:100px 20px;"><div class="spin-loader"></div><b style="color:#4a5568;">Loading Archived Leads...</b></div>';

  google.script.run.withSuccessHandler(function(resStr) {
    var res = typeof resStr === 'string' ? safeParseJSON(resStr) : resStr;
    if (!res || !res.success) { contentDiv.innerHTML = "Error loading data."; return; }
    currentExportData = [["CSC ID", "VLE Name", "District", "Mandal", "Total Past Txns"]];
    currentExportFilename = "Archived_Missing_Leads";
    res.data.forEach(function(c) { currentExportData.push([c.vleId, c.vleName, c.district, c.mandal, c.totalTxns]); });

    var html = '<div class="dash-header">' + getHeaderWithSync() + '</div>' +
      '<div class="section-headline" style="border-color:#718096; color:#4a5568;"><div class="title-text"><i class="fa-solid fa-box-archive" style="margin-right:10px;"></i> Archived Missing Leads</div><button onclick="exportGlobalCSV()" class="btn-action-gray" style="background:#2b6cb0; color:#fff; border:none;"><i class="fa-solid fa-download"></i> Export Leads</button></div>' +
      '<div style="background:#fff; padding:20px; border-radius:12px; margin-bottom:25px; border:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:15px;"><div><div style="font-size:12px; font-weight:800; color:#718096;">TOTAL UNASSIGNED OLD LEADS</div><div style="font-size:32px; font-weight:900; color:#1e3c72;">' + res.data.length + ' <span style="font-size:14px; color:#a0aec0;">VLEs</span></div></div></div>';

    if (res.data.length === 0) {
      html += '<div style="text-align:center; padding:40px; background:#fff; border-radius:15px; color:#a0aec0; font-weight:bold; border:2px dashed #cbd5e1;">No pending archived leads left! 🎉</div>';
    } else {
      html += '<div class="cards-grid">' + res.data.map(function(c) {
        return '<div class="modern-card hover-lift" style="border-top:4px solid #a0aec0;"><div class="card-top"><div class="c-header"><div class="c-name" style="font-size:15px;">' + c.vleName + '</div></div><div style="font-size:11px; color:#64748b; font-weight:bold; background:#edf2f7; display:inline-block; padding:4px 10px; border-radius:20px; margin-bottom:10px;">ID: ' + c.vleId + '</div><div class="c-loc"><i class="fa-solid fa-location-dot"></i> ' + c.district + ' › ' + c.mandal + '</div><div style="font-size:12px; font-weight:800; color:#e53e3e; margin-top:10px; background:#fff5f5; padding:8px; border-radius:8px; border:1px solid #fed7d7;"><i class="fa-solid fa-chart-line"></i> Total Past Txns: ' + Number(c.totalTxns).toLocaleString('en-IN') + '</div></div><div class="card-bottom"><button onclick="assignMissingVleBtn(' + c.row + ', \'' + c.vleId + '\', \'' + String(c.vleName || "").replace(/'/g, "\\'") + '\', \'' + c.district + '\', \'' + c.mandal + '\')" class="btn-primary" style="background:linear-gradient(135deg,#4a5568,#2d3748);"><i class="fa-solid fa-thumbtack"></i> Assign &amp; Track</button></div></div>';
      }).join('') + '</div>';
    }
    contentDiv.innerHTML = html;
  }).getMissingHistoricalData();
}

function assignMissingVleBtn(row, id, name, dist, mandal) {
  showModalAlert("Assign Old Lead", "ఈ VLE ని మాస్టర్ షీట్ కి యాడ్ చేసుకుని, మీకు అసైన్ చేయమంటారా?", false, function() {
    document.getElementById('full-screen-loader').style.display = 'flex';
    google.script.run.withSuccessHandler(function(msg) {
      document.getElementById('full-screen-loader').style.display = 'none';
      showModalAlert(msg.indexOf('Success') > -1 ? "Assigned" : "Error", msg, msg.indexOf('Success') === -1);
      if (msg.indexOf('Success') > -1) renderMissingLeadsTab();
    }).assignMissingVle(row, id, name, dist, mandal, currentEmp);
  });
}

// ============================================================
// 9. 1GP - 1CSC MAPPING & MONTH-TO-MONTH ANALYSIS (MULTI-SELECT)
// ============================================================
var gpMasterData = [];
var gpFilteredData = [];
var currentCardStatus = "";
var currentActivityStatus = "ALL";
var isGPMappingLoading = false;
window.gpMonthCache = window.gpMonthCache || {};
window.gpCompareBaseMonth = window.gpCompareBaseMonth || "";
window.gpAvailableMonths = window.gpAvailableMonths || [];

function buildGPMonthTxnMap(dataList, usePrevField) {
  var map = {};
  (dataList || []).forEach(function(r) {
    var val = parseInt(usePrevField ? r.txnPrev : r.txnCurrent, 10) || 0;
    if (r.row !== undefined && r.row !== null && r.row !== "") map["ROW_" + r.row] = val;
    if (r.cscId) map["CSC_" + String(r.cscId).trim() + "_" + String(r.gp || "").trim().toUpperCase()] = val;
  });
  return map;
}

function getGPTxnFromMap(map, r) {
  if (!map) return parseInt(r.txnPrev, 10) || 0;
  if (r.row !== undefined && map["ROW_" + r.row] !== undefined) return map["ROW_" + r.row];
  var k = "CSC_" + String(r.cscId || "").trim() + "_" + String(r.gp || "").trim().toUpperCase();
  return map[k] !== undefined ? map[k] : 0;
}

function loadGPMapping(isSilent) {
  if (isGPMappingLoading) return;
  isGPMappingLoading = true;
  var mainLoader = document.getElementById('full-screen-loader');
  if (!isSilent && mainLoader) mainLoader.style.display = 'flex';
  var selectedMonth = document.getElementById('gp-month-filter') ? document.getElementById('gp-month-filter').value : "";

  google.script.run.withSuccessHandler(function(res) {
    isGPMappingLoading = false;
    if (mainLoader) mainLoader.style.display = 'none';
    if (res && res.success) {
      if (!res.data || res.data.length === 0) { alert("Sheet nundi 0 Rows vachayi!"); return; }
      if (Array.isArray(res.months) && res.months.length > 0) window.gpAvailableMonths = res.months.slice();
      var mSel = document.getElementById('gp-month-filter');
      if (mSel && mSel.options.length <= 1) mSel.innerHTML = res.months.map(function(m) { return '<option value="' + m + '">' + m + '</option>'; }).join('');
      if (mSel && res.selectedMonth) mSel.value = res.selectedMonth;

      gpMasterData = res.data; gpFilteredData = res.data;
      window.gpCurrentMonthName = res.selectedMonth; window.gpPrevMonthName = res.prevMonth;
      if (res.selectedMonth) window.gpMonthCache[res.selectedMonth] = buildGPMonthTxnMap(res.data, false);
      if (res.prevMonth && !window.gpMonthCache[res.prevMonth]) window.gpMonthCache[res.prevMonth] = buildGPMonthTxnMap(res.data, true);

      populateDistrictFilter();
      filterGPTable();
      if (document.getElementById('analysis-modal') && document.getElementById('analysis-modal').style.display === 'flex') renderAnalysisTable();
    } else alert("Backend Error: " + (res ? res.error : "Unknown Error"));
  }).withFailureHandler(function(err) {
    isGPMappingLoading = false;
    if (mainLoader) mainLoader.style.display = 'none';
    alert("Server Error: " + err.message);
  }).getGPMappingData(selectedMonth);
}

function getGPFullVleHistory(r, baseMonthLabel, baseTxnVal) {
  var res = { fyTxns: 0, fyAmt: 0, lastTxnMonth: "No Record", pastLabel: "This FY", pastTxns: 0 };
  var cscIdStr = String(r.cscId || "").trim(), vleObj = null;
  var pools = [];
  if (cachedData && Array.isArray(cachedData.allVLEs)) pools.push(cachedData.allVLEs);
  if (cachedAdminData && Array.isArray(cachedAdminData.allVLEs)) pools.push(cachedAdminData.allVLEs);
  for (var p = 0; p < pools.length && !vleObj; p++) {
    vleObj = pools[p].find(function(x) { return x && String(x.vleId || "").trim() === cscIdStr; });
  }

  if (vleObj) {
    var fySt = getTxnStatsForMonth(vleObj, "FY");
    res.fyTxns = (Number(fySt.csc) || 0) + (Number(fySt.irctc) || 0) + (Number(fySt.ins) || 0);
    var rj = safeParseJSON(vleObj.serviceDetails);
    if (rj && Array.isArray(rj.services)) rj.services.forEach(function(s) { res.fyAmt += (Number(s.fyAmt) || 0); });
    var mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], nowD = new Date();
    for (var m = 0; m < 12; m++) {
      var md = new Date(nowD.getFullYear(), nowD.getMonth() - m, 1), mStr = mNames[md.getMonth()] + " " + md.getFullYear();
      var st = getTxnStatsForMonth(vleObj, mStr);
      if (((Number(st.csc) || 0) + (Number(st.irctc) || 0) + (Number(st.ins) || 0)) > 0) { res.lastTxnMonth = mStr; break; }
    }
    if (res.lastTxnMonth === "No Record") {
      try {
        var h = JSON.parse(vleObj.historicalData || "{}");
        ['FY26', 'FY25', 'FY24', 'FY23', 'FY22', 'FY21'].some(function(k) { if ((Number(h[k]) || 0) > 0) { res.lastTxnMonth = k; return true; } return false; });
      } catch (e) {}
    }
  }

  var f27 = parseInt(r.txn3, 10) || 0, f26 = parseInt(r.txn2, 10) || 0, f25 = parseInt(r.txn1, 10) || 0, prevT = parseInt(r.txnPrev, 10) || 0, baseT = parseInt(baseTxnVal, 10) || 0;
  if (res.fyTxns === 0 && f27 > 0) res.fyTxns = f27;
  if (res.lastTxnMonth === "No Record") {
    if (prevT > 0 && window.gpPrevMonthName) res.lastTxnMonth = window.gpPrevMonthName;
    else if (baseT > 0 && baseMonthLabel) res.lastTxnMonth = baseMonthLabel;
    else if (f27 > 0) res.lastTxnMonth = "This FY"; else if (f26 > 0) res.lastTxnMonth = "FY26"; else if (f25 > 0) res.lastTxnMonth = "FY25";
  }
  if (res.fyTxns > 0) { res.pastLabel = "This FY"; res.pastTxns = res.fyTxns; }
  else if (baseT > 0 && baseMonthLabel) { res.pastLabel = baseMonthLabel; res.pastTxns = baseT; }
  else if (prevT > 0 && window.gpPrevMonthName) { res.pastLabel = window.gpPrevMonthName; res.pastTxns = prevT; }
  else if (f26 > 0) { res.pastLabel = "FY26"; res.pastTxns = f26; }
  else if (f25 > 0) { res.pastLabel = "FY25"; res.pastTxns = f25; }
  return res;
}

function renderGPTable() {
  var tableArea = document.getElementById('gp-table-area');
  if (!tableArea) return;
  var isDropped = (currentActivityStatus === "DROPPED"), isInactive = (currentActivityStatus === "INACTIVE");
  var baseMonthLabel = (isDropped && window.gpCompareBaseMonth) ? window.gpCompareBaseMonth : window.gpPrevMonthName;
  var baseTxnMap = (isDropped && window.gpCompareBaseMonth && window.gpMonthCache) ? window.gpMonthCache[window.gpCompareBaseMonth] : null;

  var bannerHtml = "";
  if (isDropped || isInactive) {
    var distLbl = getMultiLabel('gp-district-filter', 'All Districts');
    var mLblVal = getMultiLabel('gp-mandal-filter', '');
    var mandalLbl = mLblVal ? (" › " + mLblVal) : "";
    bannerHtml = '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:' + (isDropped ? '#fff7ed' : '#fef2f2') + '; border:2px solid ' + (isDropped ? '#fb923c' : '#f87171') + '; padding:12px 16px; border-radius:12px; margin-bottom:12px;">' +
      '<div><div style="font-size:14px; font-weight:800; color:' + (isDropped ? '#9a3412' : '#991b1b') + ';">' + (isDropped ? ('Dropped Follow-up: ' + baseMonthLabel + ' Active &rarr; ' + window.gpCurrentMonthName + ' Inactive (0 Txns)') : ('Inactive VLEs Follow-up (' + window.gpCurrentMonthName + ' - 0 Txns)')) + '</div><div style="font-size:12px; margin-top:2px;">Filter: <b>' + distLbl + mandalLbl + '</b> | మొత్తం <b>' + gpFilteredData.length + '</b> VLEs</div></div>' +
      '<div style="display:flex; gap:8px; flex-wrap:wrap;"><button onclick="sendAllGPDroppedWaAlerts()" style="background:#16a34a; color:#fff; border:none; padding:9px 15px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer;"><i class="fa-brands fa-whatsapp" style="margin-right:5px;"></i>Send All Alerts (Auto WA)</button>' + (isDropped ? '<button onclick="clearGPDroppedMode()" style="background:#64748b; color:#fff; border:none; padding:9px 14px; border-radius:8px; font-size:12px; font-weight:700; cursor:pointer;">Clear Follow-up</button>' : '') + '</div></div>';
  }

  if (!gpFilteredData || gpFilteredData.length === 0) {
    tableArea.innerHTML = bannerHtml + '<div style="text-align:center; padding:40px; background:#fff; border-radius:15px; color:#a0aec0; font-weight:bold; border:1px dashed #cbd5e1;">ఈ ఫిల్టర్ కింద ఎలాంటి డేటా లేదు.</div>';
    return;
  }

  var html = bannerHtml + '<div class="table-responsive-wrapper custom-scrollbar"><table class="excel-table" style="min-width:800px;"><thead><tr><th style="width:30px;">S.No</th><th>District</th><th>Mandal</th><th>Grama Panchayat</th><th>Status</th><th>CSC ID</th><th>VLE Name</th><th>FY25</th><th>FY26</th><th>FY27</th><th style="color:' + (isDropped ? '#c2410c' : '#64748b') + ';">' + (isDropped ? 'Base' : 'Prev') + '<br><span style="font-size:9px;">(' + baseMonthLabel + ')</span></th><th style="color:#10b981;">Current<br><span style="font-size:9px;">(' + window.gpCurrentMonthName + ')</span></th><th style="width:85px;">Action</th></tr></thead><tbody>';

  gpFilteredData.forEach(function(r, idx) {
    var statusBadge = r.status === "MAPPED" ? '<span style="color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:4px; font-weight:bold; font-size:10px;">MAPPED</span>' : '<span style="color:#b91c1c; background:#fee2e2; padding:2px 6px; border-radius:4px; font-weight:bold; font-size:10px;">PENDING</span>';
    var currT = parseInt(r.txnCurrent, 10) || 0, prevT = baseTxnMap ? getGPTxnFromMap(baseTxnMap, r) : (parseInt(r.txnPrev, 10) || 0);
    var histInfo = (r.status === "MAPPED" && currT === 0) ? getGPFullVleHistory(r, baseMonthLabel, prevT) : null;
    var safeName = (r.vleName || '').replace(/'/g, "\\'"), safeMob = (r.mobile && r.mobile !== "-") ? r.mobile : "";

    var actHtml = '<div style="display:flex; flex-direction:column; gap:4px;">';
    if (r.status === "MAPPED") {
      actHtml += '<a href="tel:+91' + safeMob + '" style="background:#2563eb; color:#fff; padding:5px; border-radius:5px; font-size:11px; font-weight:800; text-decoration:none;"><i class="fa-solid fa-phone"></i> Call</a>';
      if (currT === 0 && histInfo) {
        actHtml += '<button onclick="openDropoutWaModal(\'' + safeMob + '\', \'' + safeName + '\', \'' + String(histInfo.pastLabel).replace(/'/g, "\\'") + '\', ' + histInfo.pastTxns + ', ' + (histInfo.fyAmt || 0) + ', \'ఈ నెలలో (' + window.gpCurrentMonthName + ')\', \'' + String(histInfo.lastTxnMonth || "").replace(/'/g, "\\'") + '\')" style="background:' + (histInfo.pastTxns === 0 ? '#e11d48' : '#059669') + '; color:#fff; border:none; padding:5px; border-radius:5px; font-size:11px; font-weight:800; cursor:pointer;"><i class="fa-brands fa-whatsapp"></i> ' + (histInfo.pastTxns === 0 ? 'Msg (0)' : 'Msg (Alert)') + '</button>';
      } else {
        actHtml += '<button onclick="openWaModal(\'' + safeMob + '\', \'' + safeName + '\', false, false, \'\', 0, 0, \'\', 0)" style="background:#16a34a; color:#fff; border:none; padding:5px; border-radius:5px; font-size:11px; font-weight:800; cursor:pointer;"><i class="fa-brands fa-whatsapp"></i> WhatsApp</button>';
      }
    }
    actHtml += '<button onclick="openGPModal(' + r.row + ', \'' + (r.gp || '').replace(/'/g, "\\'") + '\', \'' + (r.cscId || '') + '\', \'' + safeName + '\', \'' + (r.mobile || '') + '\')" style="background:#ea580c; color:#fff; border:none; padding:5px; border-radius:5px; font-size:11px; font-weight:800; cursor:pointer;"><i class="fa-solid fa-pen"></i> Update</button></div>';

    html += '<tr style="background:' + (idx % 2 === 0 ? '#fff' : '#f8fafc') + ';"><td>' + (idx + 1) + '</td><td>' + (r.district || '-') + '</td><td>' + (r.mandal || '-') + '</td><td><b style="color:#1e3c72;">' + (r.gp || '-') + '</b></td><td>' + statusBadge + '</td><td><b style="color:#0f766e;">' + (r.cscId || '-') + '</b></td><td>' + (r.vleName || '-') + (histInfo && histInfo.lastTxnMonth ? '<br><span style="background:#fff7ed; color:#c2410c; border:1px solid #fed7aa; padding:1px 6px; border-radius:5px; font-size:9px; font-weight:700;">Last Txn: ' + histInfo.lastTxnMonth + '</span>' : '') + '</td><td>' + (r.txn1 || '-') + '</td><td>' + (r.txn2 || '-') + '</td><td>' + (r.txn3 || '-') + '</td><td style="' + (isDropped ? 'background:#fff7ed;' : '') + '"><b style="color:' + (isDropped ? '#c2410c' : '#64748b') + ';">' + (r.status === "MAPPED" ? prevT : "-") + '</b></td><td><b style="color:' + (currT > 0 ? '#15803d' : '#b91c1c') + ';">' + (r.status === "MAPPED" ? currT : "-") + '</b></td><td>' + actHtml + '</td></tr>';
  });
  tableArea.innerHTML = html + '</tbody></table></div>';
}

function clearGPDroppedMode() { currentActivityStatus = "ALL"; currentCardStatus = ""; window.gpCompareBaseMonth = ""; filterGPTable(); }

function sendAllGPDroppedWaAlerts() {
  var isDropped = (currentActivityStatus === "DROPPED");
  var baseLabel = (isDropped && window.gpCompareBaseMonth) ? window.gpCompareBaseMonth : (window.gpPrevMonthName || "గత నెల");
  var currLabel = window.gpCurrentMonthName || "ఈ నెల";
  var baseMap = (isDropped && window.gpMonthCache && window.gpCompareBaseMonth) ? window.gpMonthCache[window.gpCompareBaseMonth] : null;
  var seen = {}, uniqueList = [];
  (gpFilteredData || []).forEach(function(r) {
    if (r.status !== "MAPPED" || (parseInt(r.txnCurrent, 10) || 0) > 0) return;
    var k = r.cscId ? String(r.cscId).trim() : ("ROW_" + r.row);
    if (!seen[k]) { seen[k] = true; uniqueList.push(r); }
  });
  if (uniqueList.length === 0) { showToast("పంపడానికి Inactive VLEs ఎవరూ లేరు!"); return; }

  showModalAlert("GP Inactive Follow-up Alerts", "ఫిల్టర్ చేసిన " + uniqueList.length + " Inactive VLE(s) కు WhatsApp Desktop లో ఆటోమేటిక్‌గా మెసేజెస్ పంపాలా?", false, function() {
    var payload = uniqueList.map(function(r) {
      var mob = String(r.mobile && r.mobile !== "-" ? r.mobile : "").replace(/\D/g, "");
      if (mob.length > 10) mob = mob.slice(-10);
      var h = getGPFullVleHistory(r, baseLabel, baseMap ? getGPTxnFromMap(baseMap, r) : (parseInt(r.txnPrev, 10) || 0));
      var aStr = h.fyAmt > 0 ? " మరియు ₹" + Number(h.fyAmt).toLocaleString('en-IN') + " వ్యాపారం" : "";
      var lStr = (h.lastTxnMonth && h.lastTxnMonth !== "No Record") ? " (చివరి ట్రాన్సాక్షన్: *" + h.lastTxnMonth + "*)" : "";
      var body = h.pastTxns > 0 ? "మీరు " + h.pastLabel + " లో *" + h.pastTxns + "* లావాదేవీలు" + aStr + " చేశారు" + lStr + ". కానీ ఈ నెలలో (*" + currLabel + "*) మీ సెంటర్ నుండి ఇంకా ఎలాంటి ట్రాన్సాక్షన్స్ జరగలేదని గమనించాము." : "గత కొంత కాలంగా మీ సెంటర్ నుండి ఇంకా ఎలాంటి ట్రాన్సాక్షన్స్ జరగలేదని గమనించాము" + lStr + ".";
      return { vleId: r.cscId || "", name: r.vleName || "VLE", mandal: r.mandal || "", mobile: mob.length === 10 ? mob : String(r.mobile || "").trim(), msg: "నమస్కారం *" + (r.vleName || "VLE") + "* గారు,\n\n" + body + "\n\nదయచేసి వెంటనే కనీసం ఒక ట్రాన్సాక్షన్ చేసి మీ ఐడీ ని యాక్టివ్ గా ఉంచుకోగలరు. ట్రాన్సాక్షన్ చేసిన వెంటనే *స్క్రీన్ షాట్ మాకు షేర్ చేయవలెను*.\n\n*గమనిక: లేనిచో మీ ఐడీ డీయాక్టివేట్ అయ్యే ప్రమాదం ఉంది.*\n\nRegards,\n*" + currentEmp + "*\nDistrict Manager, CSC\nVisakhapatnam" };
    });
    var blob = new Blob([JSON.stringify(payload)], { type: "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = "csc_wa_batch_" + Date.now() + ".json";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 2000);
    showToast(payload.length + " Inactive VLEs బ్యాచ్ పంపబడింది! WhatsApp లో ఆటో-సెండ్ అవుతోంది...");
  });
}

function resetGPFilters() {
  if (document.getElementById('gp-search')) document.getElementById('gp-search').value = "";
  clearMultiSelect(['gp-district-filter', 'gp-mandal-filter']);
  if (document.getElementById('gp-mandal-filter')) document.getElementById('gp-mandal-filter').innerHTML = '<option value="">All Mandals</option>';
  currentCardStatus = ""; currentActivityStatus = "ALL"; window.gpCompareBaseMonth = "";
  filterGPTable();
}

function populateDistrictFilter() {
  var distSel = document.getElementById('gp-district-filter');
  if (!distSel) return;
  var prevVals = getMultiVals('gp-district-filter'), uD = [];
  gpMasterData.forEach(function(r) { if (r.district && uD.indexOf(r.district) === -1) uD.push(r.district); });
  uD.sort();
  distSel.innerHTML = '<option value="">All Districts</option>' + uD.map(function(d) { return '<option value="' + d + '">' + d + '</option>'; }).join('');
  if (prevVals.length > 0) setMultiSelectVal(distSel, prevVals);
  else if (typeof distSel._msSyncUI === 'function') distSel._msSyncUI();
}

function onDistrictChange() {
  var distVals = getMultiValsLower('gp-district-filter');
  var mSel = document.getElementById('gp-mandal-filter'), uM = [];
  gpMasterData.forEach(function(r) {
    if (hasMultiMatch(distVals, r.district) && r.mandal && uM.indexOf(r.mandal) === -1) uM.push(r.mandal);
  });
  uM.sort();
  mSel.innerHTML = '<option value="">All Mandals</option>' + uM.map(function(m) { return '<option value="' + m + '">' + m + '</option>'; }).join('');
  if (typeof mSel._msSyncUI === 'function') mSel._msSyncUI();
  filterGPTable();
}

function setCardFilter(status) { currentCardStatus = status; currentActivityStatus = "ALL"; window.gpCompareBaseMonth = ""; filterGPTable(); }
function setActivityFilter(status) { currentActivityStatus = status; currentCardStatus = "MAPPED"; if (status !== "DROPPED") window.gpCompareBaseMonth = ""; filterGPTable(); }

function filterGPTable() {
  if (!gpMasterData) return;
  var sVal = document.getElementById('gp-search') ? document.getElementById('gp-search').value.trim().toLowerCase() : "";
  var distVals = getMultiValsLower('gp-district-filter');
  var mandalVals = getMultiValsLower('gp-mandal-filter');

  var baseF = gpMasterData.filter(function(r) {
    var mS = !sVal || (r.gp && r.gp.toLowerCase().indexOf(sVal) > -1) || (r.cscId && String(r.cscId).toLowerCase().indexOf(sVal) > -1) || (r.vleName && r.vleName.toLowerCase().indexOf(sVal) > -1);
    return mS && hasMultiMatch(distVals, r.district) && hasMultiMatch(mandalVals, r.mandal);
  });

  updateGPCards(baseF);
  var baseMap = (currentActivityStatus === "DROPPED" && window.gpCompareBaseMonth && window.gpMonthCache) ? window.gpMonthCache[window.gpCompareBaseMonth] : null;
  gpFilteredData = baseF.filter(function(r) {
    if (currentCardStatus && r.status !== currentCardStatus) return false;
    var currT = parseInt(r.txnCurrent, 10) || 0;
    if (currentActivityStatus === "ACTIVE") return currT > 0;
    if (currentActivityStatus === "INACTIVE") return currT === 0;
    if (currentActivityStatus === "DROPPED") return (baseMap ? getGPTxnFromMap(baseMap, r) : (parseInt(r.txnPrev, 10) || 0)) > 0 && currT === 0;
    return true;
  });

  if (currentActivityStatus === "DROPPED") {
    gpFilteredData.sort(function(a, b) {
      return (baseMap ? getGPTxnFromMap(baseMap, b) : (parseInt(b.txnPrev, 10) || 0)) - (baseMap ? getGPTxnFromMap(baseMap, a) : (parseInt(a.txnPrev, 10) || 0));
    });
  }
  highlightSelectedGPCard();
  renderGPTable();
}

function updateGPCards(list) {
  var mGP = 0, pGP = 0, tV = 0, aV = 0, iV = 0, seen = {};
  (list || []).forEach(function(r) {
    if (r.status === "MAPPED") {
      mGP++;
      if (r.cscId && !seen[r.cscId]) { seen[r.cscId] = true; tV++; if ((parseInt(r.txnCurrent, 10) || 0) > 0) aV++; else iV++; }
    } else pGP++;
  });
  if (document.getElementById('gp-total')) document.getElementById('gp-total').innerText = (list || []).length;
  if (document.getElementById('gp-mapped')) document.getElementById('gp-mapped').innerText = mGP;
  if (document.getElementById('gp-pending')) document.getElementById('gp-pending').innerText = pGP;
  if (document.getElementById('stat-total')) document.getElementById('stat-total').innerText = tV;
  if (document.getElementById('stat-active')) document.getElementById('stat-active').innerText = aV;
  if (document.getElementById('stat-inactive')) document.getElementById('stat-inactive').innerText = iV;
}

function highlightSelectedGPCard() {
  ['gp-total', 'gp-mapped', 'gp-pending', 'stat-total', 'stat-active', 'stat-inactive'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el && el.parentElement) { el.parentElement.style.transform = 'scale(1)'; el.parentElement.style.border = 'none'; }
  });
  var actId = (!currentCardStatus && currentActivityStatus === 'ALL') ? 'gp-total'
    : (currentCardStatus === 'MAPPED' && currentActivityStatus === 'ALL' ? 'gp-mapped'
    : (currentCardStatus === 'PENDING' ? 'gp-pending'
    : (currentActivityStatus === 'ACTIVE' ? 'stat-active' : 'stat-inactive')));
  var el = document.getElementById(actId);
  if (el && el.parentElement) { el.parentElement.style.transform = 'scale(1.02)'; el.parentElement.style.border = '2px solid #3182ce'; }
}

function syncAnalysisMonthDropdowns() {
  var mainSel = document.getElementById('gp-month-filter'), mCurr = document.getElementById('modal-month-filter'), mBase = document.getElementById('modal-base-month-filter');
  var months = [];
  if (mainSel && mainSel.options.length > 0) { for (var i = 0; i < mainSel.options.length; i++) if (mainSel.options[i].value) months.push(mainSel.options[i].value); }
  else if (window.gpAvailableMonths) months = window.gpAvailableMonths.slice();
  if (months.length === 0) return;

  var opts = months.map(function(m) { return '<option value="' + m + '">' + m + '</option>'; }).join('');
  if (mCurr && mCurr.options.length === 0) { mCurr.innerHTML = opts; if (window.gpCurrentMonthName) mCurr.value = window.gpCurrentMonthName; }
  if (mBase && mBase.options.length === 0) { mBase.innerHTML = opts; mBase.value = window.gpCompareBaseMonth || window.gpPrevMonthName || months[0]; }
}

function openGPDroppedFollowup(mandalName, distName, baseMonth) {
  if (document.getElementById('gp-search')) document.getElementById('gp-search').value = "";
  window.gpCompareBaseMonth = baseMonth || window.gpPrevMonthName || "";
  currentCardStatus = "MAPPED"; currentActivityStatus = "DROPPED";
  var modalDists = (distName === '__MODAL_SEL__') ? getMultiVals('modal-district-filter') : (distName ? [distName] : []);
  closeAnalysisModal();
  if (modalDists.length > 0) setMultiSelectVal('gp-district-filter', modalDists); else clearMultiSelect('gp-district-filter');
  onDistrictChange();
  if (mandalName) setMultiSelectVal('gp-mandal-filter', [mandalName]); else clearMultiSelect('gp-mandal-filter');
  filterGPTable();
  setTimeout(function() { var t = document.getElementById('gp-table-area'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 150);
}

function renderAnalysisTable() {
  var tbody = document.getElementById('analysis-table-body');
  if (!tbody) return;
  syncAnalysisMonthDropdowns();
  var selMonth = document.getElementById('modal-month-filter') ? document.getElementById('modal-month-filter').value : (window.gpCurrentMonthName || "");
  var baseMonth = document.getElementById('modal-base-month-filter') ? document.getElementById('modal-base-month-filter').value : (window.gpPrevMonthName || "");
  var mainSel = document.getElementById('gp-month-filter');

  if (mainSel && selMonth && mainSel.value !== selMonth) {
    mainSel.value = selMonth;
    tbody.innerHTML = '<tr><td colspan="9" style="padding:60px;"><i class="fa-solid fa-circle-notch fa-spin" style="font-size:30px; color:#3b82f6;"></i><br><b>Fetching data for ' + selMonth + '...</b></td></tr>';
    loadGPMapping(true); return;
  }

  if (baseMonth && (!window.gpMonthCache || !window.gpMonthCache[baseMonth])) {
    tbody.innerHTML = '<tr><td colspan="9" style="padding:60px;"><i class="fa-solid fa-circle-notch fa-spin" style="font-size:30px; color:#ea580c;"></i><br><b>Comparing with ' + baseMonth + '...</b></td></tr>';
    if (window._fetchingBaseMonth === baseMonth) return;
    window._fetchingBaseMonth = baseMonth;
    google.script.run.withSuccessHandler(function(res) {
      window._fetchingBaseMonth = "";
      if (res && res.success && res.data) { window.gpMonthCache[baseMonth] = buildGPMonthTxnMap(res.data, false); renderAnalysisTable(); }
      else tbody.innerHTML = '<tr><td colspan="9" style="padding:30px; color:#ef4444; font-weight:bold;">' + baseMonth + ' డేటా లోడ్ అవ్వలేదు.</td></tr>';
    }).withFailureHandler(function(err) { window._fetchingBaseMonth = ""; tbody.innerHTML = '<tr><td colspan="9" style="padding:30px; color:#ef4444;">Error: ' + err.message + '</td></tr>'; }).getGPMappingData(baseMonth);
    return;
  }

  var prevM = baseMonth || window.gpPrevMonthName || "Base Month", currM = window.gpCurrentMonthName || selMonth;
  var baseTxnMap = (window.gpMonthCache && baseMonth) ? window.gpMonthCache[baseMonth] : null;
  if (document.getElementById('modal-active-header')) document.getElementById('modal-active-header').innerText = "Current Active (" + currM + ")";
  if (document.getElementById('modal-prev-month-header')) document.getElementById('modal-prev-month-header').innerText = "Base Active (" + prevM + ")";
  if (document.getElementById('modal-dropped-header')) document.getElementById('modal-dropped-header').innerText = "Dropped (" + prevM + " → 0)";

  var distVals = getMultiValsLower('modal-district-filter');
  var dataAn = distVals.length > 0 ? gpMasterData.filter(function(r) { return hasMultiMatch(distVals, r.district); }) : gpMasterData;
  var stats = {};

  dataAn.forEach(function(r) {
    if (!r.mandal) return;
    if (!stats[r.mandal]) stats[r.mandal] = { district: r.district || "", total: 0, mapped: 0, activeCurr: 0, activePrev: 0, dropped: 0, inactive: 0 };
    stats[r.mandal].total++;
    if (r.status === "MAPPED") {
      stats[r.mandal].mapped++;
      var cT = parseInt(r.txnCurrent, 10) || 0, pT = baseTxnMap ? getGPTxnFromMap(baseTxnMap, r) : (parseInt(r.txnPrev, 10) || 0);
      if (cT > 0) stats[r.mandal].activeCurr++; else stats[r.mandal].inactive++;
      if (pT > 0) stats[r.mandal].activePrev++;
      if (pT > 0 && cT === 0) stats[r.mandal].dropped++;
    }
  });

  var gT = { total: 0, mapped: 0, activeCurr: 0, activePrev: 0, dropped: 0, inactive: 0 };
  var safeBase = prevM.replace(/'/g, "\\'");

  var rowsHtml = Object.keys(stats).sort().map(function(m) {
    var s = stats[m];
    gT.total += s.total; gT.mapped += s.mapped; gT.activeCurr += s.activeCurr; gT.activePrev += s.activePrev; gT.dropped += s.dropped; gT.inactive += s.inactive;
    var pct = s.mapped > 0 ? Math.round((s.activeCurr / s.mapped) * 100) : 0, gr = s.activeCurr - s.activePrev;
    var grHtml = gr > 0 ? '<span style="color:#10b981; font-weight:bold;">▲ +' + gr + '</span>' : (gr < 0 ? '<span style="color:#ef4444; font-weight:bold;">▼ ' + gr + '</span>' : '-');
    var drpHtml = s.dropped > 0 ? '<button onclick="openGPDroppedFollowup(\'' + m.replace(/'/g, "\\'") + '\', \'' + (s.district || '').replace(/'/g, "\\'") + '\', \'' + safeBase + '\')" style="background:#ea580c; color:#fff; border:none; padding:4px 10px; border-radius:20px; font-weight:800; font-size:12px; cursor:pointer;">' + s.dropped + ' ↗</button>' : '<span style="color:#94a3b8;">0</span>';
    return '<tr style="border-bottom:1px solid #f1f5f9;"><td style="padding:10px 8px; text-align:left !important; font-weight:bold; color:#3b82f6;">' + m + '</td><td style="padding:10px 8px; font-weight:bold;">' + s.total + '</td><td style="padding:10px 8px; color:#166534; font-weight:bold; background:#f0fdf4;">' + s.mapped + '</td><td style="padding:10px 8px; color:#64748b; font-weight:bold; background:#f8fafc;">' + s.activePrev + '</td><td style="padding:10px 8px; color:#10b981; font-weight:bold; background:#ecfdf5;">' + s.activeCurr + '</td><td style="padding:10px 8px; background:#fffbeb;">' + grHtml + '</td><td style="padding:10px 8px; background:#fff7ed;">' + drpHtml + '</td><td style="padding:10px 8px; color:#ef4444; font-weight:bold; background:#fef2f2;">' + s.inactive + '</td><td style="padding:10px 8px; color:#0284c7; font-weight:bold; background:#f0f9ff;">' + pct + '%</td></tr>';
  }).join('');

  var gPct = gT.mapped > 0 ? Math.round((gT.activeCurr / gT.mapped) * 100) : 0, gGr = gT.activeCurr - gT.activePrev;
  rowsHtml += '<tr style="background:#1e293b; color:#fff;"><td style="padding:11px 8px; text-align:left !important; font-weight:bold;">GRAND TOTAL</td><td style="font-weight:bold;">' + gT.total + '</td><td style="font-weight:bold;">' + gT.mapped + '</td><td style="color:#cbd5e1; font-weight:bold;">' + gT.activePrev + '</td><td style="color:#34d399; font-weight:bold;">' + gT.activeCurr + '</td><td style="font-weight:bold;">' + (gGr > 0 ? '<span style="color:#10b981;">▲ +' + gGr + '</span>' : (gGr < 0 ? '<span style="color:#ef4444;">▼ ' + gGr + '</span>' : '-')) + '</td><td>' + (gT.dropped > 0 ? '<button onclick="openGPDroppedFollowup(\'\', \'__MODAL_SEL__\', \'' + safeBase + '\')" style="background:#f97316; color:#fff; border:1px solid #fed7aa; padding:4px 12px; border-radius:20px; font-weight:800; font-size:12px; cursor:pointer;">' + gT.dropped + ' Follow-up</button>' : '0') + '</td><td style="color:#fca5a5; font-weight:bold;">' + gT.inactive + '</td><td style="color:#7dd3fc; font-weight:bold;">' + gPct + '%</td></tr>';
  tbody.innerHTML = rowsHtml;
}

function exportGPTable() {
  var csv = ["District,Mandal,Grama Panchayath,Status,CSC ID,VLE Name,Mobile No,Txn 24-25,Txn 25-26,Txn 26-27," + (window.gpCurrentMonthName || "Current Month")];
  gpFilteredData.forEach(function(r) {
    csv.push(['"' + r.district + '"', '"' + r.mandal + '"', '"' + r.gp + '"', '"' + r.status + '"', '"' + (r.cscId || '') + '"', '"' + (r.vleName || '') + '"', '"' + (r.mobile || '') + '"', '"' + r.txn1 + '"', '"' + r.txn2 + '"', '"' + r.txn3 + '"', '"' + r.txnCurrent + '"'].join(","));
  });
  var link = document.createElement("a");
  link.setAttribute("href", encodeURI("data:text/csv;charset=utf-8," + csv.join("\n")));
  link.setAttribute("download", "GP_Mapping_" + (window.gpCurrentMonthName || "Report").replace(/\s+/g, "_") + ".csv");
  document.body.appendChild(link); link.click(); document.body.removeChild(link);
}

function openAnalysisModal() {
  var distSel = document.getElementById('modal-district-filter');
  if (distSel && distSel.options.length <= 1) {
    var dList = [];
    gpMasterData.forEach(function(r) { if (r.district && dList.indexOf(r.district) === -1) dList.push(r.district); });
    dList.sort().forEach(function(d) { distSel.innerHTML += '<option value="' + d + '">' + d + '</option>'; });
  }
  syncAnalysisMonthDropdowns();
  var gpDists = getMultiVals('gp-district-filter');
  if (gpDists.length > 0) setMultiSelectVal('modal-district-filter', gpDists); else clearMultiSelect('modal-district-filter');
  if (document.getElementById('gp-month-filter') && document.getElementById('modal-month-filter')) document.getElementById('modal-month-filter').value = document.getElementById('gp-month-filter').value;
  renderAnalysisTable();
  document.getElementById('analysis-modal').style.display = 'flex';
}

function closeAnalysisModal() { if (document.getElementById('analysis-modal')) document.getElementById('analysis-modal').style.display = 'none'; }

function downloadAnalysisImage() {
  var btn = document.getElementById('export-img-btn'), orig = btn.innerHTML;
  btn.innerHTML = '⏳ Processing...'; btn.disabled = true;
  var distTxt = getMultiLabel('modal-district-filter', 'Visakhapatnam Old');
  var off = document.createElement('div');
  off.style.cssText = 'position:absolute; top:-9999px; left:-9999px; width:1000px; background:#fff; padding:40px; border:2px solid #cbd5e1;';
  off.innerHTML = '<h2 style="text-align:center; color:#1e293b; margin-bottom:25px; padding-bottom:15px; border-bottom:3px solid #3b82f6; text-transform:uppercase;">1GP 1CSC Mapping - Mandal-wise Analysis (' + distTxt + ' | ' + (window.gpCurrentMonthName || '') + ')</h2>';
  var clone = document.getElementById('analysis-table-container').querySelector('table').cloneNode(true);
  if (clone.querySelector('thead')) clone.querySelector('thead').style.position = 'static';
  clone.querySelectorAll('th').forEach(function(th) { th.style.cssText = 'border:1px solid #94a3b8; background:#1e293b; color:#fff; padding:12px; text-transform:uppercase;'; });
  clone.querySelectorAll('td').forEach(function(td) { td.style.border = '1px solid #cbd5e1'; td.style.padding = '10px'; });
  off.appendChild(clone); document.body.appendChild(off);

  setTimeout(function() {
    html2canvas(off, { scale: 2, backgroundColor: "#ffffff" }).then(function(canvas) {
      var link = document.createElement('a');
      link.download = distTxt.replace(/[^a-zA-Z0-9]+/g, '_') + '_1GP_1CSC_Analysis.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
      document.body.removeChild(off); btn.innerHTML = orig; btn.disabled = false;
    }).catch(function() { document.body.removeChild(off); btn.innerHTML = orig; btn.disabled = false; });
  }, 300);
}

function openGPModal(row, gpName, cscId, vleName, mobile) {
  document.getElementById('modal-row-id').value = row;
  document.getElementById('modal-gp-name').innerText = gpName + " (Gram Panchayat)";
  document.getElementById('modal-csc-id').value = cscId === "-" ? "" : cscId;
  document.getElementById('gp-vle-name').value = vleName === "-" ? "" : vleName;
  document.getElementById('modal-mobile').value = mobile === "-" ? "" : mobile;
  document.getElementById('gp-update-modal').style.display = 'flex';
}

function closeGPModal() { document.getElementById('gp-update-modal').style.display = 'none'; }

function saveGPUpdate() {
  var btn = document.getElementById('btn-save-gp');
  btn.innerHTML = "Saving... ⏳"; btn.disabled = true;
  google.script.run.withSuccessHandler(function(res) {
    btn.innerHTML = "Save Data"; btn.disabled = false;
    if (res && res.success) { closeGPModal(); showModalAlert("Success", "GP Mapping Updated Successfully!", false); loadGPMapping(); }
    else showModalAlert("Mapping Failed", (res && res.error) || "Failed", true);
  }).updateGPMapping(
    document.getElementById('modal-row-id').value,
    document.getElementById('modal-csc-id').value.trim(),
    document.getElementById('gp-vle-name').value.trim(),
    document.getElementById('modal-mobile').value.trim()
  );
}

if (typeof makeItFast === 'function') {
  filterCenters = makeItFast(filterCenters, 250);
}
