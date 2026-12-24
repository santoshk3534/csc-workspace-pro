// ============================================================
// 1. ADMIN TABS ROUTER & EXECUTIVE DASHBOARD
// ============================================================
function hasMultiVleTypeMatchAdmin(selArr, rawVleType, includeSbiInRegular) {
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

function applyStatusFilter(status) {
  currentAreaStatusFilter = status;
  filterAreaReports();
}

function renderAdminTab() {
  try {
    if (!cachedAdminData) return;
    var contentDiv = document.getElementById('dynamic-content');
    if (!contentDiv) return;
    var html = '';
    window.myActiveTab = currentTab;

    if (currentTab === 'admin-overview') {
      html += '<div class="dash-header">' + getHeaderWithSync() + '</div>';
      html += '<div class="section-headline headline-admin" style="border-color: #3182ce; color: #2b6cb0;"><i class="fa-solid fa-chart-line" style="margin-right:10px;"></i> Executive Dashboard</div>';
      html += '<div class="admin-cards-grid">';

      ["Santosh Kumar", "Allu Jagadeesh", "Kada Siva"].forEach(function(emp) {
        var d = cachedAdminData.empSummary[emp];
        if (!d) return;
        var pct = Math.min(100, (d.completed / d.target) * 100);
        var showDone = (d.completed > d.target) ? '<span style="color:#15803d;">' + d.completed + '</span>' : d.completed;

        var empUniqueDates = [];
        if (cachedAdminData.allCompleted) {
          cachedAdminData.allCompleted.forEach(function(cv) {
            if (cv.assignedTo === emp && cv.lastVisit && empUniqueDates.indexOf(cv.lastVisit) === -1) {
              empUniqueDates.push(cv.lastVisit);
            }
          });
        }
        var vDays = empUniqueDates.length;

        html += '<div class="admin-emp-card" style="box-shadow: 0 4px 15px rgba(30,60,114,0.05); border: 1px solid #edf2f7; padding: 25px;">' +
          '<div style="display:flex; align-items:center; margin-bottom:20px;">' +
            '<div style="width:55px; height:55px; background:linear-gradient(135deg, #ebf4ff 0%, #d1e8ff 100%); color:#3182ce; border-radius:15px; display:flex; align-items:center; justify-content:center; font-size:24px; margin-right:15px;"><i class="fa-solid fa-user-tie"></i></div>' +
            '<div style="flex-grow:1;"><div style="font-weight:900; color:#1e293b; font-size:18px;">' + emp + '</div>' +
              '<div style="background:#e2e8f0; border-radius:50px; height:8px; width:100%; margin-top:8px; overflow:hidden;"><div style="background:linear-gradient(90deg, #48bb78, #38a169); height:100%; width:' + pct + '%;"></div></div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex; justify-content:space-between; background:#f8fafc; padding:15px; border-radius:12px; margin-bottom:25px; border:1px solid #f1f5f9;">' +
            '<div style="text-align:center;"><div style="font-size:11px; color:#64748b; font-weight:800; margin-bottom:5px;">TARGET</div><div style="font-size:22px; font-weight:900; color:#1e3c72;">' + d.target + '</div></div>' +
            '<div style="text-align:center;"><div style="font-size:11px; color:#64748b; font-weight:800; margin-bottom:5px;">DONE</div><div style="font-size:22px; font-weight:900; color:#38a169;">' + showDone + '</div></div>' +
            '<div style="text-align:center;"><div style="font-size:11px; color:#64748b; font-weight:800; margin-bottom:5px;">PENDING</div><div style="font-size:22px; font-weight:900; color:#e53e3e;">' + d.pending + '</div></div>' +
            '<div style="text-align:center;"><div style="font-size:11px; color:#64748b; font-weight:800; margin-bottom:5px;">VISIT DAYS</div><div style="font-size:22px; font-weight:900; color:#805ad5;">' + vDays + '</div></div>' +
            '<div style="text-align:center;"><div style="font-size:11px; color:#64748b; font-weight:800; margin-bottom:5px;">BOOKED</div><div style="font-size:22px; font-weight:900; color:#3182ce;">' + d.booked + '</div></div>' +
          '</div>' +
          '<div style="display:grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">' +
            '<div style="background:#fff; padding:15px; border-radius:15px; border:1px solid rgba(72,187,120,0.2); position:relative; overflow:hidden;"><div style="position:absolute; right:-10px; bottom:-10px; font-size:50px; color:rgba(72,187,120,0.08);"><i class="fa-solid fa-check-double"></i></div><div style="font-size:10px; font-weight:800; color:#2f855a; margin-bottom:5px;">VISITED</div><div style="font-size:26px; font-weight:900; color:#276749; text-align:center;">' + d.visited + '</div></div>' +
            '<div style="background:#fff; padding:15px; border-radius:15px; border:1px solid rgba(237,137,54,0.2); position:relative; overflow:hidden;"><div style="position:absolute; right:-10px; bottom:-10px; font-size:50px; color:rgba(237,137,54,0.08);"><i class="fa-solid fa-lock"></i></div><div style="font-size:10px; font-weight:800; color:#c05621; margin-bottom:5px;">TODAY CLOSED</div><div style="font-size:26px; font-weight:900; color:#975a16; text-align:center;">' + d.todayClosed + '</div></div>' +
            '<div style="background:#fff; padding:15px; border-radius:15px; border:1px solid rgba(49,130,206,0.2); position:relative; overflow:hidden;"><div style="position:absolute; right:-10px; bottom:-10px; font-size:50px; color:rgba(49,130,206,0.08);"><i class="fa-solid fa-map-pin"></i></div><div style="font-size:10px; font-weight:800; color:#2b6cb0; margin-bottom:5px;">ADDR CHANGED</div><div style="font-size:26px; font-weight:900; color:#2b6cb0; text-align:center;">' + d.addressChanged + '</div></div>' +
            '<div style="background:#fff; padding:15px; border-radius:15px; border:1px solid rgba(229,62,62,0.2); position:relative; overflow:hidden;"><div style="position:absolute; right:-10px; bottom:-10px; font-size:50px; color:rgba(229,62,62,0.08);"><i class="fa-solid fa-ban"></i></div><div style="font-size:10px; font-weight:800; color:#c53030; margin-bottom:5px;">PERM. CLOSED</div><div style="font-size:26px; font-weight:900; color:#9b2c2c; text-align:center;">' + d.permanentlyClosed + '</div></div>' +
          '</div></div>';
      });
      html += '</div>';
      contentDiv.innerHTML = html;

    } else if (currentTab === 'admin-location') {
      html += '<div class="dash-header">' + getHeaderWithSync() + '</div>';
      html += '<div class="section-headline headline-search" style="border-color: #2b6cb0; color: #2c5282;"><div class="title-text"><i class="fa-solid fa-table-list" style="margin-right:10px;"></i> Field Visits Data</div><button onclick="exportGlobalCSV()" class="btn-action-gray"><i class="fa-solid fa-download"></i> Export Data</button></div>';
      var uniqueDistricts = [];
      if (cachedAdminData.allCompleted) {
        cachedAdminData.allCompleted.forEach(function(v) { if (v.district && uniqueDistricts.indexOf(v.district) === -1) uniqueDistricts.push(v.district); });
      }
      uniqueDistricts.sort();

      html += '<div style="background:#fff; padding:20px; border-radius:20px; box-shadow:0 8px 25px rgba(30,60,114,0.03); border:1px solid #edf2f7; margin-bottom:30px; display:flex; align-items:center; gap:15px; flex-wrap:wrap;">';
      html += '<div style="flex-grow:1;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">DISTRICT</label><select id="districtSelect" onchange="updateMandalFilter()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- District --</option>';
      uniqueDistricts.forEach(function(d) { html += '<option value="' + d + '">' + d + '</option>'; });
      html += '</select></div><div style="flex-grow:1;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MANDAL</label><select id="mandalSelect" onchange="currentAreaStatusFilter=\'All\'; filterAreaReports()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- Mandal --</option></select></div>';
      html += '<button onclick="resetFilters(\'admin-location\')" class="btn-action-gray" style="margin-top:20px;"><i class="fa-solid fa-rotate-right"></i> Reset</button></div>';
      html += '<div id="area-results-area"><div style="text-align:center; padding:40px; color:#94a3b8; font-weight:600;">Select District (and optional Mandal) to view records.</div></div>';
      contentDiv.innerHTML = html;
      currentExportData = [];

    } else if (currentTab === 'team-performance') {
      renderTeamPerformance();

    } else if (currentTab === 'admin-directory') {
      html += '<div class="dash-header">' + getHeaderWithSync() + '</div>';
      html += '<div class="section-headline headline-master"><div class="title-text"><i class="fa-solid fa-address-book" style="margin-right:10px;"></i> Master VLE Directory</div><button onclick="exportGlobalCSV()" class="btn-action-gray"><i class="fa-solid fa-download"></i> Export Data</button></div>';

      html += '<div style="background:#fff; border-radius:15px; padding:20px; box-shadow:0 4px 15px rgba(30,60,114,0.03); border:1px solid #edf2f7; margin-bottom:25px;">';
      html += '<h3 style="font-size:15px; color:#1e3c72; margin-top:0; margin-bottom:15px;"><i class="fa-solid fa-file-csv" style="color:#2b6cb0;"></i> Upload CSV Data</h3>';
      html += '<div style="display:flex; gap:15px; align-items:center; flex-wrap:wrap;">';
      html += '<select id="uploadTypeSelect" onchange="toggleUploadMonth()" class="modern-search" style="padding:10px; border-radius:8px; font-weight:800; color:#4a5568; width:auto;"><option value="MASTER">Master Data</option><option value="DIGIPAY">Digipay Data</option><option value="YEARLY_DETAILS">Upload Yearly Data</option></select>';
      html += '<select id="uploadYearSelect" class="modern-search" style="display:none; padding:10px; border-radius:8px; font-weight:800; color:#d69e2e; width:auto;"><option value="FY21">2020-21 (FY21)</option><option value="FY22">2021-22 (FY22)</option><option value="FY23">2022-23 (FY23)</option><option value="FY24">2023-24 (FY24)</option><option value="FY25">2024-25 (FY25)</option><option value="FY26">2025-26 (FY26)</option></select>';
      html += '<select id="uploadMonthSelect" class="modern-search" style="display:none; padding:10px; border-radius:8px; font-weight:800; color:#2b6cb0; width:auto;">';
      var mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      var cD = new Date();
      for (var i = 0; i < 6; i++) {
        var tD = new Date(cD.getFullYear(), cD.getMonth() - i, 1);
        var mStr = mNames[tD.getMonth()] + " " + tD.getFullYear();
        html += '<option value="' + mStr + '">' + mStr + '</option>';
      }
      html += '</select>';
      html += '<div style="padding: 10px 12px; background: #fff5f5; border-left: 5px solid #e53e3e; border-radius: 6px; display: inline-block;">';
      html += '<span style="font-weight: bold; color: #e53e3e; display: block; margin-bottom: 5px; font-size: 12px;">⚠️ గమనిక: ఇది కేవలం డిజిపే రిపోర్ట్ తేదీ మాత్రమే! (CSC కి కాదు)</span>';
      html += '<input type="date" id="digipay-date-input" style="padding:7px; border-radius:6px; border:1px solid #e53e3e; font-weight:bold; color:#e53e3e; outline:none; cursor:pointer;">';
      html += '<button onclick="saveDigipayDate()" style="margin-left:8px; padding:7px 14px; border-radius:6px; border:none; background:#e53e3e; color:#fff; font-weight:bold; cursor:pointer;"><i class="fa-solid fa-floppy-disk"></i> Set Date</button>';
      html += '</div>';
      html += '<input type="file" id="txnCsvFile" accept=".csv" style="padding:8px; border:1px solid #cbd5e1; border-radius:8px; flex-grow:1; font-weight:600; font-size:13px;">';
      html += '<button onclick="processCSVUpload()" class="btn-primary" style="width:auto; padding:10px 20px; margin:0; border-radius:8px; font-size:13px;"><i class="fa-solid fa-cloud-arrow-up"></i> Upload Data</button></div></div>';

      var dirDists = [], dirPins = [];
      if (cachedAdminData && cachedAdminData.allVLEs) {
        cachedAdminData.allVLEs.forEach(function(v) {
          if (v.district && dirDists.indexOf(v.district) === -1) dirDists.push(v.district);
          if (v.pincode && dirPins.indexOf(v.pincode) === -1) dirPins.push(v.pincode);
        });
      }
      dirDists.sort(); dirPins.sort();

      html += '<div id="global-stats-container"></div>';
      html += '<div style="background:#fff; padding:15px 20px; border-radius:15px; box-shadow:0 4px 15px rgba(30,60,114,0.03); border:1px solid #edf2f7; margin-bottom:25px; display:flex; gap:10px; flex-wrap:wrap; align-items:flex-end;">';
      html += '<div style="flex-grow:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">DISTRICT</label><select id="dirDistrictSelect" onchange="updateDirMandalFilter()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- District --</option>';
      dirDists.forEach(function(d) { html += '<option value="' + d + '">' + d + '</option>'; });
      html += '</select></div>';
      html += '<div style="flex-grow:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MANDAL</label><select id="dirMandalSelect" onchange="filterDirectoryTable()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- Select Mandal --</option></select></div>';
      html += '<div style="flex-grow:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">VLE TYPE</label><select id="dirVleTypeSelect" onchange="filterDirectoryTable()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Types --</option><option value="REGULAR">Regular</option><option value="SBI CSP">SBI CSP</option><option value="PACS">PACS</option><option value="FPO">FPO</option><option value="GSWS">GSWS</option><option value="DIGILAKSHMI">Digilakshmi</option></select></div>';
      html += '<div style="flex-grow:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">PINCODE</label><select id="dirPincodeSelect" onchange="filterDirectoryTable()" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Pincodes --</option>';
      dirPins.forEach(function(p) { html += '<option value="' + p + '">' + p + '</option>'; });
      html += '</select></div>';
      html += '<div style="flex-grow:1; min-width:140px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MONTH TXNS</label>' + getMonthDropdownHtml('dirMonthSelect', 'filterDirectoryTable()', cachedAdminData.allVLEs) + '</div>';
      html += '<input type="hidden" id="dirCategorySelect" value="ALL">';
      html += '<div style="flex-grow:2; min-width:180px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">SEARCH VLE</label><div style="position:relative;"><i class="fa-solid fa-magnifying-glass search-icon" style="top:11px; left:12px; font-size:14px;"></i><input type="text" id="dirSearchBox" class="modern-search" style="padding:10px 10px 10px 35px; border-radius:8px; font-size:13px;" placeholder="Name, ID..." onkeyup="filterDirectoryTable()"></div></div>';
      html += '<button onclick="resetFilters(\'admin-dir\')" class="btn-action-gray" style="padding:10px 15px; border-radius:8px;"><i class="fa-solid fa-rotate-right"></i></button></div>';
      html += '<div id="directory-table-area"></div>';
      contentDiv.innerHTML = html;
      filterDirectoryTable();

    } else if (currentTab === 'service-rankings') { renderServiceRankings(true); }
    else if (currentTab === 'premium-vles') { renderPremiumVlesTab(true); }
    else if (currentTab === 'service-performance') { renderServicePerformanceTab(); }
    else if (currentTab === 'mandal-performance') { renderMandalPerformanceTab(true); }
    else if (currentTab === 'dropped-vles') { renderDroppedVlesTab(); }
  } catch (err) {
    if (document.getElementById('dynamic-content')) {
      document.getElementById('dynamic-content').innerHTML = "<div style='color:red; padding:20px; font-weight:bold;'>Display Error: " + err.message + "</div>";
    }
  }
}

// ============================================================
// 2. ADMIN FIELD VISITS & MASTER DIRECTORY (MULTI-SELECT)
// ============================================================
function updateMandalFilter() {
  currentAreaStatusFilter = 'All';
  var distVals = getMultiValsLower('districtSelect');
  var mandalSelect = document.getElementById('mandalSelect');
  var validMandals = [];
  if (distVals.length > 0 && cachedAdminData && cachedAdminData.allCompleted) {
    cachedAdminData.allCompleted.forEach(function(vle) {
      if (hasMultiMatch(distVals, vle.district) && vle.mandal && validMandals.indexOf(vle.mandal) === -1) validMandals.push(vle.mandal);
    });
  }
  validMandals.sort();
  mandalSelect.innerHTML = '<option value="">-- Select Mandal --</option>' + validMandals.map(function(m) {
    return '<option value="' + m + '">' + m + '</option>';
  }).join('');
  if (typeof mandalSelect._msSyncUI === 'function') mandalSelect._msSyncUI();
  filterAreaReports();
}

function filterAreaReports() {
  var resDiv = document.getElementById('area-results-area');
  if (!resDiv || !cachedAdminData || !cachedAdminData.allCompleted) return;

  var distVals = getMultiValsLower('districtSelect');
  var mandalVals = getMultiValsLower('mandalSelect');
  currentExportData = [["S.No", "VLE ID", "VLE Name", "District", "Mandal", "Village", "Status", "Assigned To"]];
  currentExportFilename = "Field_Visits_Report";

  if (distVals.length === 0 && mandalVals.length === 0) {
    resDiv.innerHTML = '<div style="text-align:center; padding:40px 20px; background:#fff; border-radius:15px; color:#94a3b8; font-weight:600; border:1px dashed #cbd5e1;"><i class="fa-solid fa-hand-pointer" style="font-size:30px; margin-bottom:10px;"></i><br>Select District (and optional Mandal) to view records.</div>';
    return;
  }

  var locFiltered = cachedAdminData.allCompleted.filter(function(v) {
    return hasMultiMatch(distVals, v.district) && hasMultiMatch(mandalVals, v.mandal);
  });

  var vCount = 0, tcCount = 0, acCount = 0, pcCount = 0;
  locFiltered.forEach(function(v) {
    if (v.remarks === 'Visited') vCount++;
    else if (v.remarks === 'Today Closed') tcCount++;
    else if (v.remarks === 'Address Changed') acCount++;
    else if (v.remarks === 'Permanently Closed') pcCount++;
  });

  var tableData = (currentAreaStatusFilter === "All") ? locFiltered : locFiltered.filter(function(v) { return v.remarks === currentAreaStatusFilter; });
  var getBoxStyle = function(type, g1, g2, sh) {
    return 'flex:1; min-width:90px; background:' + (currentAreaStatusFilter === type ? 'linear-gradient(135deg,' + g1 + ',' + g2 + '); box-shadow:0 8px 20px ' + sh + '; transform:translateY(-4px); color:#fff;' : '#fff; border:1px solid #edf2f7; color:#4a5568;') + ' padding:12px 5px; border-radius:16px; cursor:pointer; text-align:center; transition:0.3s; font-weight:800;';
  };

  var html = '<div style="display:flex; flex-wrap:wrap; gap:12px; margin-bottom:25px;">' +
    '<div onclick="applyStatusFilter(\'All\')" style="' + getBoxStyle('All', '#3182ce', '#63b3ed', 'rgba(49,130,206,0.3)') + '"><div style="font-size:24px; font-weight:900;">' + locFiltered.length + '</div><div style="font-size:10px; margin-top:2px;">ALL</div></div>' +
    '<div onclick="applyStatusFilter(\'Visited\')" style="' + getBoxStyle('Visited', '#2f855a', '#48bb78', 'rgba(72,187,120,0.3)') + '"><div style="font-size:24px; font-weight:900;">' + vCount + '</div><div style="font-size:10px; margin-top:2px;">VISITED</div></div>' +
    '<div onclick="applyStatusFilter(\'Today Closed\')" style="' + getBoxStyle('Today Closed', '#c05621', '#ed8936', 'rgba(237,137,54,0.3)') + '"><div style="font-size:24px; font-weight:900;">' + tcCount + '</div><div style="font-size:10px; margin-top:2px;">CLOSED</div></div>' +
    '<div onclick="applyStatusFilter(\'Address Changed\')" style="' + getBoxStyle('Address Changed', '#2b6cb0', '#4299e1', 'rgba(49,130,206,0.3)') + '"><div style="font-size:24px; font-weight:900;">' + acCount + '</div><div style="font-size:10px; margin-top:2px;">ADDR CHG</div></div>' +
    '<div onclick="applyStatusFilter(\'Permanently Closed\')" style="' + getBoxStyle('Permanently Closed', '#c53030', '#f56565', 'rgba(229,62,62,0.3)') + '"><div style="font-size:24px; font-weight:900;">' + pcCount + '</div><div style="font-size:10px; margin-top:2px;">PERM CLSD</div></div></div>';

  if (tableData.length === 0) {
    resDiv.innerHTML = html + '<div style="text-align:center; padding:30px; background:#fff; border-radius:15px; border:1px dashed #cbd5e1; color:#64748b; font-weight:600;">No records found.</div>';
    return;
  }

  html += '<div class="table-responsive-wrapper"><table class="excel-table"><thead><tr><th style="width:40px; text-align:center;">S.No</th><th>VLE Details</th><th>Transactions Summary</th><th>Location</th><th style="text-align:center;">Verification</th><th style="text-align:center;">Action</th></tr></thead><tbody>';
  tableData.forEach(function(c, index) {
    currentExportData.push([index + 1, c.vleId, c.vleName, c.district, c.mandal, c.village, c.remarks, c.assignedTo]);
    var statBadge = '<span style="color:' + (c.remarks === "Visited" ? "#15803d" : (c.remarks === "Today Closed" ? "#b7791f" : "#b91c1c")) + '; font-weight:700;">' + c.remarks + '</span>';
    var txSummary = getTableTxnSummary(c, 'FY'), pBadges = getPremiumBadges(c.premium), sBadge = getVleTypeBadge(c.vleType), lvHtml = getLastVisitHtml(c);
    var locStr = c.district + ' › ' + c.mandal + (c.village ? (' › ' + c.village) : '');
    var mapLink = (c.lat && c.lng) ? '<div style="margin-top:5px;"><a href="https://www.google.com/maps/search/?api=1&query=' + c.lat + ',' + c.lng + '" target="_blank" style="display:inline-flex; align-items:center; gap:4px; background:#ebf8ff; color:#2b6cb0; padding:4px 8px; border-radius:6px; text-decoration:none; font-weight:bold; border:1px solid #bee3f8; font-size:11px; width:max-content;"><i class="fa-solid fa-location-dot" style="font-size:14px; color:#ea4335;"></i> Map</a></div>' : '';
    var fullAddr = (c.address || "") + (c.pincode && String(c.address || "").indexOf(c.pincode) === -1 ? " - " + c.pincode : "");
    locStr += (fullAddr ? '<div style="font-size:11px; color:#4a5568; margin-top:5px; line-height:1.4;"><i class="fa-solid fa-map-pin" style="color:#e53e3e;"></i> ' + fullAddr + '</div>' : '') + mapLink;

    html += '<tr class="hover-row" style="background-color:' + (index % 2 === 0 ? '#ffffff' : '#f8fafc') + ';"><td style="text-align:center; color:#64748b;">' + (index + 1) + '</td>' +
      '<td><b style="color:#1e293b; font-size:13px;">' + c.vleName + '</b>' + getOperatorBadge(c.opData) + '<br><span style="font-size:11px; color:#64748b; cursor:pointer;" onclick="copyText(\'' + c.vleId + '\')">ID: ' + c.vleId + ' <i class="fa-regular fa-copy"></i></span>' +
      (c.creationDate ? '<br><span style="font-size:10px; color:#718096;"><i class="fa-solid fa-calendar-plus"></i> ' + c.creationDate + '</span>' : '') +
      ((pBadges || sBadge) ? '<br><div style="margin-top:4px;">' + sBadge + pBadges + '</div>' : '') +
      (Number(c.recoveryPending) > 0 ? '<br><span style="background:#fee2e2; color:#b91c1c; font-size:10px; font-weight:800; padding:2px 6px; border-radius:4px; display:inline-block; margin-top:2px;">Recovery: ₹' + Number(c.recoveryPending).toLocaleString('en-IN') + '</span>' : '') +
      '</td><td>' + txSummary + '</td><td>' + locStr + ' <br><span style="color:#94a3b8; font-size:11px;">(' + c.district + ')</span>' + lvHtml + '</td>' +
      '<td style="text-align:center;">' + statBadge + '<br><span style="color:#94a3b8; font-size:10px;">' + c.assignedTo + '</span></td>' +
      '<td style="text-align:center;"><button onclick="openServiceModal(\'' + c.vleId + '\')" class="btn-action-gray"><i class="fa-solid fa-chart-bar" style="margin-right:4px;"></i> View Txns</button></td></tr>';
  });
  resDiv.innerHTML = html + '</tbody></table></div>';
}

function updateDirMandalFilter() {
  var distVals = getMultiValsLower('dirDistrictSelect');
  var mandalSelect = document.getElementById('dirMandalSelect');
  var validMandals = [];
  if (distVals.length > 0 && cachedAdminData && cachedAdminData.allVLEs) {
    cachedAdminData.allVLEs.forEach(function(vle) {
      if (hasMultiMatch(distVals, vle.district) && vle.mandal && validMandals.indexOf(vle.mandal) === -1) validMandals.push(vle.mandal);
    });
  }
  validMandals.sort();
  mandalSelect.innerHTML = '<option value="">-- Select Mandal --</option>' + validMandals.map(function(m) {
    return '<option value="' + m + '">' + m + '</option>';
  }).join('');
  if (typeof mandalSelect._msSyncUI === 'function') mandalSelect._msSyncUI();
  filterDirectoryTable();
}

var currentPageAdminDir = 1;

function changePageAdminDir(dir) {
  currentPageAdminDir += dir;
  renderAdminDirectoryTable();
  var el = document.getElementById('directory-table-area');
  if (el) el.scrollIntoView({ behavior: "smooth" });
}

function filterDirectoryTable(resetPage) {
  if (resetPage !== false) currentPageAdminDir = 1;
  var monDd = document.getElementById('dirMonthSelect');
  if (!window.autoSetAdminMonth && monDd) {
    var liveM = getLiveMonthLabel().toLowerCase();
    for (var oi = 0; oi < monDd.options.length; oi++) {
      if (monDd.options[oi].value.toLowerCase() === liveM) { monDd.value = monDd.options[oi].value; break; }
    }
    window.autoSetAdminMonth = true;
  }

  var distVals = getMultiValsLower('dirDistrictSelect');
  var mandalVals = getMultiValsLower('dirMandalSelect');
  var pincodeDd = document.getElementById('dirPincodeSelect');

  if (pincodeDd && cachedAdminData && cachedAdminData.allVLEs) {
    var validPins = [];
    cachedAdminData.allVLEs.forEach(function(v) {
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

  var searchVal = document.getElementById('dirSearchBox') ? document.getElementById('dirSearchBox').value.trim().toLowerCase() : "";
  var catVal = document.getElementById('dirCategorySelect') ? document.getElementById('dirCategorySelect').value : "ALL";
  var monthVal = monDd ? monDd.value : "FY";
  var vleTypeVals = getMultiVals('dirVleTypeSelect');
  var pincodeVals = getMultiValsLower('dirPincodeSelect');
  var resDiv = document.getElementById('directory-table-area');
  if (!resDiv || !cachedAdminData || !cachedAdminData.allVLEs) return;

  var globalTotal = 0, globalActive = 0, globalInactive = 0;
  cachedAdminData.allVLEs.forEach(function(v) {
    globalTotal++;
    var s = getTxnStatsForMonth(v, monthVal);
    if (((Number(s.csc) || 0) + (Number(s.irctc) || 0) + (Number(s.ins) || 0)) > 0) globalActive++; else globalInactive++;
  });

  var statTotal = 0, statActive = 0, statInactive = 0, statDigiAct = 0, statDigiInact = 0, stat3YInact = 0;
  var areaFilteredList = [];
  var gradeMonth = (monthVal === 'FY') ? getCurrentMonthStr() : monthVal;

  cachedAdminData.allVLEs.forEach(function(v) {
    if (isDroppedFilterActive) {
      var h5 = safeParseJSON(v.historicalData), isDrp = false;
      if (h5 && h5.FY21 !== undefined) {
        var past5 = (Number(h5.FY21) || 0) + (Number(h5.FY22) || 0) + (Number(h5.FY23) || 0) + (Number(h5.FY24) || 0) + (Number(h5.FY25) || 0);
        var liveS = getTxnStatsForMonth(v, 'FY');
        var liveCur = (Number(liveS.csc) || 0) + (Number(liveS.irctc) || 0) + (Number(liveS.ins) || 0);
        if (past5 >= 100 && (Number(h5.FY26) || 0) === 0 && liveCur === 0) isDrp = true;
      }
      if (!isDrp) return;
    }

    if (!hasMultiMatch(distVals, v.district)) return;
    if (!hasMultiMatch(mandalVals, v.mandal)) return;
    if (searchVal && (v.vleName + " " + v.vleId + " " + v.mandal + " " + v.district + " " + v.village).toLowerCase().indexOf(searchVal) === -1) return;
    if (!hasMultiMatch(pincodeVals, v.pincode)) return;
    if (!hasMultiVleTypeMatchAdmin(vleTypeVals, v.vleType, false)) return;

    statTotal++;
    var s = getTxnStatsForMonth(v, monthVal);
    var mTotal = (Number(s.csc) || 0) + (Number(s.irctc) || 0) + (Number(s.ins) || 0);
    if (mTotal > 0) statActive++; else statInactive++;
    if (Number(s.digi) > 0) statDigiAct++; else statDigiInact++;

    var is3Y = false, hist = safeParseJSON(v.historicalData);
    if (hist) {
      var ls = getTxnStatsForMonth(v, 'FY');
      var combFY27 = (hist.FY27 || 0) + (Number(ls.csc) || 0) + (Number(ls.irctc) || 0) + (Number(ls.ins) || 0);
      if (combFY27 === 0 && (hist.FY26 || 0) === 0 && (hist.FY25 || 0) === 0) is3Y = true;
    }
    if (is3Y) stat3YInact++;

    if (catVal === "ZERO_TXN" && mTotal > 0) return;
    if (catVal === "ACTIVE" && mTotal === 0) return;
    if (catVal === "DIGIPAY_ACTIVE" && Number(s.digi) === 0) return;
    if (catVal === "DIGIPAY_INACTIVE" && Number(s.digi) > 0) return;
    if (catVal === "3Y_INACTIVE" && !is3Y) return;
    areaFilteredList.push(v);
  });

  var isGlobalIdle = (distVals.length === 0 && mandalVals.length === 0 && !searchVal && vleTypeVals.length === 0 && pincodeVals.length === 0 && catVal === "ALL" && !globalShowAllFlag);
  var gradeChartHtml = generateGradeSummaryChartHtml(isGlobalIdle ? cachedAdminData.allVLEs : areaFilteredList, monthVal);

  var activeGrade = window.activeGradeFilter || 'ALL';
  var finalFilteredList = areaFilteredList.filter(function(c) {
    var gm = Number(getTxnStatsForMonth(c, gradeMonth).csc) || 0;
    var g = gm > 500 ? 'A+' : (gm >= 251 ? 'A' : (gm >= 101 ? 'B' : (gm >= 21 ? 'C' : (gm >= 1 ? 'D' : 'Z'))));
    return activeGrade === 'ALL' || g === activeGrade;
  });

  if (isGlobalIdle) {
    var gHtml = '<div style="display:flex; flex-wrap:wrap; gap:15px; margin-bottom:20px; width:100%;">' +
      '<div onclick="window.activeGradeFilter=\'ALL\'; globalShowAllFlag=true; document.getElementById(\'dirCategorySelect\').value=\'ALL\'; filterDirectoryTable()" class="hover-lift" style="cursor:pointer; flex:1; min-width:120px; background:#fff; padding:15px; border-radius:15px; text-align:center; border:1px solid #edf2f7; border-top:4px solid #3182ce;"><div style="font-size:11px; font-weight:800; margin-bottom:5px; color:#64748b;"><i class="fa-solid fa-globe"></i> ALL DISTRICTS TOTAL</div><div style="font-size:28px; font-weight:900; color:#1e3c72;">' + globalTotal + '</div></div>' +
      '<div onclick="window.activeGradeFilter=\'ALL\'; globalShowAllFlag=true; document.getElementById(\'dirCategorySelect\').value=\'ACTIVE\'; filterDirectoryTable()" class="hover-lift" style="cursor:pointer; flex:1; min-width:120px; background:#fff; padding:15px; border-radius:15px; text-align:center; border:1px solid #edf2f7; border-top:4px solid #38a169;"><div style="font-size:11px; font-weight:800; margin-bottom:5px; color:#64748b;"><i class="fa-solid fa-check-circle"></i> GLOBAL ACTIVE</div><div style="font-size:28px; font-weight:900; color:#38a169;">' + globalActive + '</div></div>' +
      '<div onclick="window.activeGradeFilter=\'ALL\'; globalShowAllFlag=true; document.getElementById(\'dirCategorySelect\').value=\'ZERO_TXN\'; filterDirectoryTable()" class="hover-lift" style="cursor:pointer; flex:1; min-width:120px; background:#fff; padding:15px; border-radius:15px; text-align:center; border:1px solid #edf2f7; border-top:4px solid #e53e3e;"><div style="font-size:11px; font-weight:800; margin-bottom:5px; color:#64748b;"><i class="fa-solid fa-times-circle"></i> GLOBAL INACTIVE</div><div style="font-size:28px; font-weight:900; color:#e53e3e;">' + globalInactive + '</div></div></div>';
    resDiv.innerHTML = gradeChartHtml + gHtml + '<div style="text-align:center; padding:40px; color:#94a3b8; background:#fff; border-radius:15px; border:1px dashed #cbd5e1;">Select Area to filter, or click on Global Stats above.</div>';
    currentExportData = [["S.No", "VLE ID", "VLE Name", "Mobile", "District", "Mandal", "Village", "CSC Txn", "DigiPay Txn", "IRCTC", "Insurance", "VLE Type", "Status"]];
    currentExportFilename = "Admin_ALL_DISTRICTS_TOTAL_" + monthVal.replace(/\s+/g, '_');
    cachedAdminData.allVLEs.forEach(function(c, idx) {
      var s = getTxnStatsForMonth(c, monthVal);
      currentExportData.push([idx + 1, c.vleId, c.vleName, c.mobile, c.district, c.mandal, c.village, s.csc, s.digi, c.irctcId, c.insReg, c.vleType, c.status || "Available"]);
    });
    return;
  }

  var areaLabel = (getMultiLabel('dirMandalSelect') || getMultiLabel('dirDistrictSelect') || getMultiLabel('dirPincodeSelect') || getMultiLabel('dirVleTypeSelect') || (searchVal ? "SEARCH RESULT" : "GLOBAL")).toUpperCase();
  var mkStatBox = function(key, icon, title, val, g1, g2, topCol) {
    var act = (catVal === key);
    return '<div onclick="window.activeGradeFilter=\'ALL\'; document.getElementById(\'dirCategorySelect\').value=\'' + key + '\'; filterDirectoryTable()" class="hover-lift" style="cursor:pointer; flex:1; min-width:120px; background:' + (act ? 'linear-gradient(135deg,' + g1 + ',' + g2 + ')' : '#fff') + '; color:' + (act ? '#fff' : '#4a5568') + '; padding:15px; border-radius:15px; text-align:center; border:' + (act ? 'none' : '1px solid #edf2f7') + '; border-top:' + (act ? 'none' : '4px solid ' + topCol) + ';"><div style="font-size:11px; font-weight:800; margin-bottom:5px; opacity:0.9;"><i class="' + icon + '"></i> ' + areaLabel + ' ' + title + '</div><div style="font-size:28px; font-weight:900;">' + val + '</div></div>';
  };
  var statsHtml = '<div style="display:flex; flex-wrap:wrap; gap:15px; margin-bottom:20px; width:100%;">' +
    mkStatBox('ALL', 'fa-solid fa-location-crosshairs', 'CSC TOTAL', statTotal, '#1e3c72', '#2a5298', '#3182ce') +
    mkStatBox('ACTIVE', 'fa-solid fa-user-check', 'CSC ACTIVE', statActive, '#276749', '#2f855a', '#38a169') +
    mkStatBox('ZERO_TXN', 'fa-solid fa-user-xmark', 'CSC INACTIVE', statInactive, '#9b2c2c', '#c53030', '#e53e3e') +
    mkStatBox('DIGIPAY_ACTIVE', 'fa-solid fa-wallet', 'DIGIPAY ACTIVE', statDigiAct, '#6b46c1', '#805ad5', '#805ad5') +
    mkStatBox('DIGIPAY_INACTIVE', 'fa-solid fa-wallet', 'DIGIPAY INACTIVE', statDigiInact, '#b7791f', '#d69e2e', '#d69e2e') +
    mkStatBox('3Y_INACTIVE', 'fa-solid fa-skull-crossbones', '3Y INACTIVE', stat3YInact, '#1a202c', '#2d3748', '#1a202c') + '</div>';

  if (finalFilteredList.length === 0) {
    resDiv.innerHTML = gradeChartHtml + statsHtml + '<div style="text-align:center; padding:30px; background:#fff; border-radius:15px; color:#718096; font-weight:600;">No matching records found!</div>';
    return;
  }

  finalFilteredList.sort(function(a, b) {
    var sA = getTxnStatsForMonth(a, monthVal), sB = getTxnStatsForMonth(b, monthVal);
    return (catVal === 'DIGIPAY_ACTIVE' || catVal === 'DIGIPAY_INACTIVE') ? ((Number(sB.digi) || 0) - (Number(sA.digi) || 0)) : ((Number(sB.csc) || 0) - (Number(sA.csc) || 0));
  });

  currentExportData = [["S.No", "VLE ID", "VLE Name", "Mobile", "District", "Mandal", "Village", "CSC Txn", "DigiPay Txn", "IRCTC", "Insurance", "VLE Type", "Status"]];
  currentExportFilename = "Admin_" + areaLabel.replace(/[^a-zA-Z0-9]+/g, '_') + "_" + catVal + "_" + monthVal.replace(/\s+/g, '_');
  finalFilteredList.forEach(function(c, idx) {
    var s = getTxnStatsForMonth(c, monthVal);
    currentExportData.push([idx + 1, c.vleId, c.vleName, c.mobile, c.district, c.mandal, c.village, s.csc, s.digi, c.irctcId, c.insReg, c.vleType, c.status || "Available"]);
  });

  window.adminGradeChartHtml = gradeChartHtml;
  window.adminStatsHtml = statsHtml;
  window.currentAdminDirList = finalFilteredList;
  window.currentAdminMonthVal = monthVal;
  window.currentAdminGradeMonthVal = gradeMonth;
  renderAdminDirectoryTable();
}

function renderAdminDirectoryTable() {
  var resDiv = document.getElementById('directory-table-area');
  if (!resDiv || !window.currentAdminDirList || window.currentAdminDirList.length === 0) return;

  var perPage = 50;
  var totalPages = Math.ceil(window.currentAdminDirList.length / perPage);
  currentPageAdminDir = Math.max(1, Math.min(currentPageAdminDir, totalPages));
  var startIdx = (currentPageAdminDir - 1) * perPage;
  var pageItems = window.currentAdminDirList.slice(startIdx, startIdx + perPage);

  var html = window.adminGradeChartHtml + window.adminStatsHtml;
  html += '<div class="table-responsive-wrapper custom-scrollbar"><table class="excel-table" id="adminTableData"><thead><tr><th style="width:40px; text-align:center;">S.No</th><th>VLE Details</th><th style="text-align:center;">Grade</th><th>Transactions Summary</th><th>Location</th><th style="text-align:center;">Verification</th><th style="text-align:center;">Action</th></tr></thead><tbody>';

  pageItems.forEach(function(c, i) {
    var idx = startIdx + i;
    var s = getTxnStatsForMonth(c, window.currentAdminMonthVal);
    var isZero = ((Number(s.csc) || 0) + (Number(s.irctc) || 0) + (Number(s.ins) || 0)) === 0;
    var statBadge = c.status === "Visited"
      ? '<span style="color:' + (c.remarks === "Visited" ? "#15803d" : (c.remarks === "Today Closed" ? "#b7791f" : "#b91c1c")) + '; font-weight:700;">' + c.remarks + '</span>'
      : (c.status === "Booked" ? '<span style="color:#2b6cb0; font-weight:700;">Booked</span>' : '<span style="color:#4a5568; font-weight:700;">Available</span>');

    var pBadges = getPremiumBadges(c.premium), sBadge = getVleTypeBadge(c.vleType), lvHtml = getLastVisitHtml(c);
    var locStr = c.district + ' › ' + c.mandal + (c.village ? ' › ' + c.village : '');
    var mapLink = (c.lat && c.lng) ? '<div style="margin-top:5px;"><a href="https://www.google.com/maps/search/?api=1&query=' + c.lat + ',' + c.lng + '" target="_blank" style="display:inline-flex; align-items:center; gap:4px; background:#ebf8ff; color:#2b6cb0; padding:4px 8px; border-radius:6px; text-decoration:none; font-weight:bold; border:1px solid #bee3f8; font-size:11px; width:max-content;"><i class="fa-solid fa-location-dot" style="font-size:14px; color:#ea4335;"></i> Map</a></div>' : '';
    var fullAddr = (c.address || "") + (c.pincode && String(c.address || "").indexOf(c.pincode) === -1 ? " - " + c.pincode : "");
    locStr += (fullAddr ? '<div style="font-size:11px; color:#4a5568; margin-top:5px; line-height:1.4;"><i class="fa-solid fa-map-pin" style="color:#e53e3e;"></i> ' + fullAddr + '</div>' : '') + mapLink;

    var safeName = String(c.vleName || "").replace(/'/g, "\\'");
    var gradeTxns = Number(getTxnStatsForMonth(c, window.currentAdminGradeMonthVal).csc) || 0;

    html += '<tr class="hover-row" style="background-color:' + (idx % 2 === 0 ? '#ffffff' : '#f8fafc') + ';"><td style="text-align:center; color:#64748b;">' + (idx + 1) + '</td>' +
      '<td><b style="color:#1e293b; font-size:13px;">' + c.vleName + '</b><br><span style="font-size:11px; color:#64748b; cursor:pointer;" onclick="copyText(\'' + c.vleId + '\')">ID: ' + c.vleId + ' <i class="fa-regular fa-copy"></i></span>' +
      (c.creationDate ? '<br><span style="font-size:10px; color:#718096;"><i class="fa-solid fa-calendar-plus"></i> ' + c.creationDate + '</span>' : '') +
      ((pBadges || sBadge) ? '<br><div style="margin-top:4px;">' + sBadge + pBadges + '</div>' : '') +
      (Number(c.recoveryPending) > 0 ? '<br><span style="background:#fee2e2; color:#b91c1c; font-size:10px; font-weight:800; padding:2px 6px; border-radius:4px; display:inline-block; margin-top:2px;">Recovery: ₹' + Number(c.recoveryPending).toLocaleString('en-IN') + '/-</span>' : '') +
      '</td><td style="text-align:center;">' + getVleGradeBadgeHtml(gradeTxns) + '</td><td>' + getTableTxnSummary(c, window.currentAdminMonthVal) + '</td>' +
      '<td>' + locStr + ' <br><span style="color:#94a3b8; font-size:11px;">(' + c.district + ')</span>' + lvHtml + '</td>' +
      '<td style="text-align:center;">' + statBadge + '<br><span style="color:#94a3b8; font-size:10px;">' + c.assignedTo + '</span></td>' +
      '<td style="text-align:center;">' +
        '<a href="tel:+91' + c.mobile + '" target="_self" class="btn-wa-small" style="background:#ebf4ff; color:#1e3c72; border-color:#d1e3ff; padding:5px 10px; margin-bottom:4px; display:inline-flex; width:100%; justify-content:center;"><i class="fa-solid fa-phone"></i> Call</a><br>' +
        '<button onclick="openWaModal(\'' + c.mobile + '\', \'' + safeName + '\', ' + isZero + ', false, \'\', 0, 0, \'' + window.currentAdminMonthVal + '\', ' + c.recoveryPending + ')" class="btn-wa-small" style="padding:5px 10px; margin-bottom:4px; display:inline-flex; width:100%; justify-content:center;"><i class="fa-brands fa-whatsapp"></i> Message</button><br>' +
        '<button onclick="openServiceModal(\'' + c.vleId + '\')" class="btn-action-gray" style="padding:5px 10px; display:inline-flex; width:100%; justify-content:center;"><i class="fa-solid fa-chart-bar"></i> View Txns</button>' +
      '</td></tr>';
  });
  html += '</tbody></table></div>';

  if (totalPages > 1) {
    html += '<div style="display:flex; justify-content:center; align-items:center; gap:15px; margin-top:20px; padding:15px; background:#fff; border-radius:12px; border:1px solid #e2e8f0;">' +
      '<button onclick="changePageAdminDir(-1)" class="btn-action-gray" style="padding:8px 15px; background:#f1f5f9; color:#1e293b;' + (currentPageAdminDir === 1 ? ' opacity:0.5; pointer-events:none;' : '') + '"><i class="fa-solid fa-chevron-left"></i> Prev Page</button>' +
      '<div style="font-weight:900; color:#1e3c72; font-size:14px;">Page <span style="background:#ebf4ff; padding:2px 8px; border-radius:6px; color:#2b6cb0;">' + currentPageAdminDir + '</span> of ' + totalPages + ' <span style="font-size:12px; color:#a0aec0; font-weight:600; margin-left:10px;">(' + window.currentAdminDirList.length + ' Total VLEs)</span></div>' +
      '<button onclick="changePageAdminDir(1)" class="btn-action-gray" style="padding:8px 15px; background:#f1f5f9; color:#1e293b;' + (currentPageAdminDir === totalPages ? ' opacity:0.5; pointer-events:none;' : '') + '">Next Page <i class="fa-solid fa-chevron-right"></i></button></div>';
  }
  resDiv.innerHTML = html;
}

// ============================================================
// 3. CSV UPLOAD CONTROLS & 4. TEAM PERFORMANCE REPORT
// ============================================================
function toggleUploadMonth() {
  var ut = document.getElementById('uploadTypeSelect');
  var ms = document.getElementById('uploadMonthSelect');
  var ys = document.getElementById('uploadYearSelect');
  if (!ut) return;
  if (ms) ms.style.display = (ut.value === 'DIGIPAY') ? 'inline-block' : 'none';
  if (ys) ys.style.display = (ut.value === 'YEARLY_DETAILS') ? 'inline-block' : 'none';
}

function processCSVUpload() {
  var fileInput = document.getElementById('txnCsvFile');
  var uType = document.getElementById('uploadTypeSelect') ? document.getElementById('uploadTypeSelect').value : "MASTER";
  var tMonth = document.getElementById('uploadMonthSelect') ? document.getElementById('uploadMonthSelect').value : "";
  var tYear = document.getElementById('uploadYearSelect') ? document.getElementById('uploadYearSelect').value : "FY21";
  if (!fileInput || fileInput.files.length === 0) { showModalAlert("Upload Error", "Please select a CSV file first!", true); return; }

  var reader = new FileReader();
  document.getElementById('full-screen-loader').style.display = 'flex';
  reader.onload = function(e) {
    var targetPeriod = (uType === "YEARLY_DETAILS") ? tYear : tMonth;
    google.script.run
      .withSuccessHandler(function(statusMsg) {
        document.getElementById('full-screen-loader').style.display = 'none';
        if (typeof statusMsg === 'string' && statusMsg.indexOf('<') !== -1) showModalAlert("Browser Blocked", "Please Open in Chrome Browser.", true);
        else if (statusMsg.indexOf("Error") !== -1) showModalAlert("Sync Failed", statusMsg, true);
        else showModalAlert("Sync Success", statusMsg, false);
        loadDashboard(currentEmp, false);
      })
      .withFailureHandler(function(err) {
        document.getElementById('full-screen-loader').style.display = 'none';
        showModalAlert("Network Error", "Failed to upload: " + err.message, true);
        loadDashboard(currentEmp, false);
      })
      .processCSVUpload(e.target.result, uType, targetPeriod);
  };
  reader.readAsText(fileInput.files[0]);
}

function renderTeamPerformance() {
  var contentDiv = document.getElementById('dynamic-content');
  var monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var curD = new Date(), options = '<option value="All Time">All Time</option>';
  var tempD = new Date(curD.getFullYear(), curD.getMonth(), 1);
  while (tempD.getFullYear() > 2026 || (tempD.getFullYear() === 2026 && tempD.getMonth() >= 3)) {
    var mName = monthNames[tempD.getMonth()] + " " + tempD.getFullYear();
    options += '<option value="' + mName + '">' + mName + '</option>';
    tempD.setMonth(tempD.getMonth() - 1);
  }

  contentDiv.innerHTML = '<div class="dash-header">' + getHeaderWithSync() + '</div>' +
    '<div class="section-headline headline-overview" style="border-color: #3182ce; color: #2c5282;"><div class="title-text"><i class="fa-solid fa-users-gear" style="margin-right:10px;"></i> Team Performance Report</div><button onclick="exportGlobalCSV()" class="btn-action-gray"><i class="fa-solid fa-download"></i> Export Data</button></div>' +
    '<div style="background:#fff; padding:20px; border-radius:15px; border:1px solid #edf2f7; margin-bottom:25px; display:flex; gap:15px; align-items:center;">' +
      '<label style="font-weight:900; color:#4a5568; font-size:12px;">SELECT MONTH:</label>' +
      '<select id="teamPerfMonthSelect" onchange="fetchAdminTeamData()" class="modern-search" style="margin:0; width:auto; padding:10px 15px;">' + options + '</select></div>' +
    '<div id="team-perf-results"></div>';
  fetchAdminTeamData();
}

function fetchAdminTeamData() {
  var month = document.getElementById('teamPerfMonthSelect').value;
  var resDiv = document.getElementById('team-perf-results');
  resDiv.innerHTML = '<div style="display:flex; justify-content:center; padding:40px 20px;">' + getSyncLoaderHtml() + '</div>';

  google.script.run
    .withSuccessHandler(function(resStr) {
      var res = (typeof resStr === 'string') ? safeParseJSON(resStr) : resStr;
      if (!res || !res.success || !res.data || res.data.length === 0) {
        resDiv.innerHTML = '<div style="text-align:center; padding:40px; background:#fff; border-radius:15px; border:1px dashed #cbd5e1; color:#64748b; font-weight:600;">No visits found for ' + month + '</div>';
        return;
      }
      var empStats = {};
      res.data.forEach(function(v) {
        var name = v.assignedTo || "Unknown";
        if (!empStats[name]) empStats[name] = { total: 0, visited: 0, closed: 0, addr: 0, perm: 0 };
        empStats[name].total++;
        var rem = (v.remarks || "").trim();
        if (rem === 'Visited') empStats[name].visited++;
        else if (rem === 'Today Closed') empStats[name].closed++;
        else if (rem === 'Address Changed') empStats[name].addr++;
        else if (rem === 'Permanently Closed') empStats[name].perm++;
      });

      currentExportData = [["Employee Name", "Total Visits", "Visited", "Today Closed", "Address Changed", "Permanently Closed"]];
      currentExportFilename = "Team_Performance_" + month.replace(/\s+/g, "_");

      var html = '<div class="table-responsive-wrapper custom-scrollbar"><table class="excel-table"><thead><tr><th>Employee Name</th><th style="text-align:center;">Total Visits</th><th style="text-align:center;">Visited</th><th style="text-align:center;">Today Closed</th><th style="text-align:center;">Addr Changed</th><th style="text-align:center;">Perm Closed</th></tr></thead><tbody>';
      Object.keys(empStats).forEach(function(name, idx) {
        var s = empStats[name];
        currentExportData.push([name, s.total, s.visited, s.closed, s.addr, s.perm]);
        html += '<tr style="background-color:' + (idx % 2 === 0 ? '#fff' : '#f8fafc') + ';"><td><b style="color:#1e3c72;">' + name + '</b></td><td style="text-align:center; font-weight:900;">' + s.total + '</td><td style="text-align:center; color:#2f855a; font-weight:800;">' + s.visited + '</td><td style="text-align:center; color:#c05621; font-weight:800;">' + s.closed + '</td><td style="text-align:center; color:#2b6cb0; font-weight:800;">' + s.addr + '</td><td style="text-align:center; color:#c53030; font-weight:800;">' + s.perm + '</td></tr>';
      });
      resDiv.innerHTML = html + '</tbody></table></div>';
    })
    .withFailureHandler(function() {
      resDiv.innerHTML = "<div style='color:red; padding:20px; font-weight:bold; text-align:center;'>Network Error: Please check your connection.</div>";
    })
    .getAdminTeamHistory(month);
}

// ============================================================
// 5. DISTRICT SERVICE PERFORMANCE & 6. MANDAL PERFORMANCE (MULTI-SELECT)
// ============================================================
function renderServicePerformanceTab() {
  var contentDiv = document.getElementById('dynamic-content');
  var sourceVLEs = globalIsAdminMode ? (cachedAdminData ? cachedAdminData.allVLEs : null) : ((cachedData && cachedData.allVLEs) || globalAvailable || null);
  if (!sourceVLEs) return;

  contentDiv.innerHTML = '<div class="dash-header">' + getHeaderWithSync() + '</div>' +
    '<div class="section-headline headline-overview" style="border-color: #805ad5; color: #553c9a;"><div class="title-text"><i class="fa-solid fa-chart-column" style="margin-right:10px;"></i> District Service Performance</div><div style="display:flex; gap:10px;"><button onclick="downloadReportAsImage()" class="btn-action-gray" style="background:#2b6cb0; color:white; border:none; padding:10px 15px;"><i class="fa-solid fa-camera"></i> Download Image</button><button onclick="exportGlobalCSV()" class="btn-action-gray" style="padding:10px 15px;"><i class="fa-solid fa-file-csv"></i> Export CSV</button></div></div>' +
    '<div style="background:#fff; padding:20px; border-radius:15px; border:1px solid #edf2f7; margin-bottom:25px; display:flex; gap:15px; align-items:center; flex-wrap:wrap;">' +
      '<label style="font-weight:900; color:#4a5568; font-size:12px;">DISTRICT:</label>' +
      '<select id="perfDistSelect" onchange="generateServicePerformanceReport()" style="padding:8px 12px; border-radius:8px; border:1px solid #cbd5e1; font-weight:bold; color:#1e293b;"><option value="ALL">All Districts</option><option value="Visakhapatnam">Visakhapatnam</option><option value="Anakapalli">Anakapalli</option><option value="Alluri Sitharama Raju">Alluri Sitharama Raju</option></select>' +
      '<label style="font-weight:900; color:#4a5568; font-size:12px;">MONTH:</label><div style="min-width:160px;">' + getMonthDropdownHtml('perfMonthSelect', 'generateServicePerformanceReport()', sourceVLEs) + '</div>' +
    '</div><div id="service-perf-results"></div>';
  generateServicePerformanceReport();
}

function generateServicePerformanceReport() {
  var monthVal = document.getElementById('perfMonthSelect').value;
  var distVals = getMultiValsLower('perfDistSelect');
  var resDiv = document.getElementById('service-perf-results');
  var sourceVLEs = globalIsAdminMode ? (cachedAdminData ? cachedAdminData.allVLEs : []) : ((cachedData && cachedData.allVLEs) || globalAvailable || []);
  var serviceMap = {}, uniqueVleTracker = {};

  sourceVLEs.forEach(function(v) {
    if (!hasMultiMatch(distVals, v.district)) return;
    var rawJson = safeParseJSON(v.serviceDetails);
    if (!rawJson || !rawJson.services) return;
    var searchMonth = monthVal;
    if (monthVal !== 'FY' && rawJson.months) {
      rawJson.months.forEach(function(rm) { if (rm.toLowerCase() === monthVal.toLowerCase()) searchMonth = rm; });
    }
    rawJson.services.forEach(function(item) {
      var txn = (monthVal === 'FY') ? item.fyTxn : (item.monthData && item.monthData[searchMonth] ? item.monthData[searchMonth].txn : 0);
      var amt = (monthVal === 'FY') ? item.fyAmt : (item.monthData && item.monthData[searchMonth] ? item.monthData[searchMonth].amt : 0);
      if (txn > 0 || amt > 0) {
        uniqueVleTracker[v.vleId] = true;
        if (!serviceMap[item.service]) serviceMap[item.service] = { activeVles: 0, totalTxns: 0, totalAmt: 0, vleSet: {} };
        serviceMap[item.service].totalTxns += txn;
        serviceMap[item.service].totalAmt += amt;
        if (!serviceMap[item.service].vleSet[v.vleId]) { serviceMap[item.service].vleSet[v.vleId] = true; serviceMap[item.service].activeVles++; }
      }
    });
  });

  var sorted = Object.keys(serviceMap).map(function(k) {
    return { name: k, vles: serviceMap[k].activeVles, txns: serviceMap[k].totalTxns, amt: serviceMap[k].totalAmt };
  }).sort(function(a, b) { return b.txns - a.txns; });

  currentExportData = [["S.No", "Service Name", "Participating VLEs", "Total Transactions", "Total Amount (₹)"]];
  currentExportFilename = "Service_Performance_" + (monthVal === 'FY' ? "Yearly" : monthVal);

  if (sorted.length === 0) {
    resDiv.innerHTML = '<div style="text-align:center; padding:40px; background:#fff; border-radius:15px; border:1px dashed #cbd5e1; color:#94a3b8; font-weight:600;">No transactions found for selected month.</div>';
    return;
  }

  var displayMonth = monthVal === 'FY' ? 'Total Financial Year' : monthVal.toUpperCase();
  var displayDist = getMultiLabel('perfDistSelect', 'Visakhapatnam Old');
  var html = '<div id="print-image-area" style="background:#fff; padding:25px; border-radius:15px; border:1px solid #edf2f7;">' +
    '<div id="temp-image-header" style="display:none; text-align:center; margin-bottom:20px; padding-bottom:15px; border-bottom:2px dashed #e2e8f0;"><h2 style="color:#1e3c72; margin:0 0 8px 0; font-size:28px; font-weight:900;">CSC ' + displayDist + ' - Service Performance</h2><p style="color:#38a169; margin:0; font-weight:900; font-size:16px;">Report for: ' + displayMonth + '</p></div>' +
    '<div class="table-responsive-wrapper custom-scrollbar" style="border:none; box-shadow:none; padding:0;"><table class="excel-table"><thead><tr><th style="width:50px; text-align:center;">S.No</th><th>Service Category</th><th style="text-align:center;">Participating VLEs</th><th style="text-align:center;">Total Txns</th><th style="text-align:right;">Total Amount (₹)</th></tr></thead><tbody>';

  var grandTxns = 0, grandAmt = 0;
  sorted.forEach(function(s, idx) {
    currentExportData.push([idx + 1, s.name, s.vles, s.txns, s.amt]);
    grandTxns += s.txns; grandAmt += s.amt;
    html += '<tr class="hover-row" style="background-color:' + (idx % 2 === 0 ? '#fff' : '#f8fafc') + ';"><td style="text-align:center; color:#64748b; font-weight:bold;">' + (idx + 1) + '</td><td><b style="color:#1e293b; font-size:14px;">' + s.name + '</b></td><td style="text-align:center;"><span style="background:#ebf4ff; color:#2b6cb0; padding:6px 12px; border-radius:8px; font-weight:900;">' + s.vles + ' <span style="font-size:10px; font-weight:700;">VLEs</span></span></td><td style="text-align:center;"><span style="color:#15803d; font-weight:900; font-size:16px;">' + s.txns + '</span></td><td style="text-align:right; font-weight:800; color:#4a5568;">₹ ' + Number(s.amt).toLocaleString('en-IN') + '</td></tr>';
  });

  html += '<tr style="background:linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color:white;"><td colspan="2" style="text-align:right; font-weight:900; font-size:14px; padding:15px;">DISTRICT GRAND TOTAL:</td><td style="text-align:center; font-weight:900; font-size:18px;">' + Object.keys(uniqueVleTracker).length + ' <span style="font-size:11px; font-weight:normal;">VLEs</span></td><td style="text-align:center; font-weight:900; font-size:18px;">' + grandTxns + '</td><td style="text-align:right; font-weight:900; font-size:16px;">₹ ' + Number(grandAmt).toLocaleString('en-IN') + '</td></tr></tbody></table></div></div>';
  resDiv.innerHTML = html;
}

function downloadReportAsImage() {
  var targetDiv = document.getElementById('print-image-area');
  if (!targetDiv) { showToast("No report found to download!"); return; }
  var header = document.getElementById('temp-image-header');
  var wrapper = targetDiv.querySelector('.table-responsive-wrapper');
  var origW = targetDiv.style.width;
  if (header) header.style.display = 'block';
  if (wrapper) wrapper.style.overflow = 'visible';
  targetDiv.style.width = targetDiv.scrollWidth + 'px';
  var loader = document.getElementById('full-screen-loader');
  if (loader) loader.style.display = 'flex';

  html2canvas(targetDiv, { scale: 3, useCORS: true, backgroundColor: '#ffffff' }).then(function(canvas) {
    if (header) header.style.display = 'none';
    if (wrapper) wrapper.style.overflow = 'auto';
    targetDiv.style.width = origW;
    if (loader) loader.style.display = 'none';
    var link = document.createElement('a');
    link.download = 'CSC_Visakhapatnam_Report_' + document.getElementById('perfMonthSelect').value.replace(/\s+/g, '_') + '.jpg';
    link.href = canvas.toDataURL('image/jpeg', 1.0);
    link.click();
    showToast("HD Image Downloaded Successfully! 📸");
  }).catch(function(err) {
    if (header) header.style.display = 'none';
    if (wrapper) wrapper.style.overflow = 'auto';
    targetDiv.style.width = origW;
    if (loader) loader.style.display = 'none';
    alert("Image Error: " + err.message);
  });
}

function renderMandalPerformanceTab(isAdmin) {
  var contentDiv = document.getElementById('dynamic-content');
  var srcData = isAdmin ? cachedAdminData.allVLEs : cachedData.allVLEs;
  if (!srcData) return;

  var adminFlag = isAdmin ? 'true' : 'false';
  var uniqueDists = [];
  srcData.forEach(function(v) { if (v.district && uniqueDists.indexOf(v.district.trim()) === -1) uniqueDists.push(v.district.trim()); });
  uniqueDists.sort();

  var html = '<div class="dash-header">' + getHeaderWithSync() + '</div>' +
    '<div class="section-headline headline-overview" style="border-color: #319795; color: #234e52;"><div class="title-text"><i class="fa-solid fa-map-location-dot" style="margin-right:10px;"></i> Mandal Performance Report</div><div style="display:flex; gap:10px;"><button onclick="downloadMandalReportAsImage()" class="btn-action-gray" style="background:#2b6cb0; color:white; border:none; padding:10px 15px;"><i class="fa-solid fa-camera"></i> Download Image</button><button onclick="exportGlobalCSV()" class="btn-action-gray" style="background:#319795; color:white; border:none; padding:10px 15px;"><i class="fa-solid fa-file-csv"></i> Export CSV</button></div></div>' +
    '<div style="background:#fff; padding:15px 20px; border-radius:15px; border:1px solid #edf2f7; margin-bottom:20px; display:flex; gap:15px; flex-wrap:wrap; border-left:4px solid #319795; align-items:flex-end;">' +
      '<div style="flex:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MONTH</label>' + getMonthDropdownHtml('mandalPerfMonthSelect', 'generateMandalPerformanceReport(' + adminFlag + ')', srcData) + '</div>' +
      '<div style="flex:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">DISTRICT</label><select id="mandalPerfDistSelect" onchange="updateMandalPerfDistrictFilter(' + adminFlag + ')" class="modern-search" style="padding:10px; border-radius:8px;"><option value="ALL">-- All Districts --</option>' +
        uniqueDists.map(function(d) { return '<option value="' + d + '">' + d + '</option>'; }).join('') + '</select></div>' +
      '<div style="flex:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MANDAL</label><select id="mandalPerfMandalSelect" onchange="generateMandalPerformanceReport(' + adminFlag + ')" class="modern-search" style="padding:10px; border-radius:8px;"><option value="ALL">-- All Mandals --</option></select></div>' +
      '<div style="flex:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">VLE TYPE</label><select id="mandalPerfVleTypeSelect" onchange="generateMandalPerformanceReport(' + adminFlag + ')" class="modern-search" style="padding:10px; border-radius:8px;"><option value="ALL">-- All Types --</option><option value="REGULAR">Regular</option><option value="SBI CSP">SBI CSP</option><option value="PACS">PACS</option><option value="FPO">FPO</option><option value="GSWS">GSWS</option><option value="DIGILAKSHMI">Digilakshmi</option></select></div>' +
      '<div style="flex:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">SORT BY</label><select id="mandalPerfSortSelect" onchange="generateMandalPerformanceReport(' + adminFlag + ')" class="modern-search" style="padding:10px; border-radius:8px;"><option value="CSC_ACTIVE_DESC">Highest CSC Active</option><option value="DIGI_ACTIVE_DESC">Highest DigiPay Active</option><option value="MANDAL_AZ">Mandal (A to Z)</option></select></div>' +
      '<button onclick="resetMandalPerfFilters(' + adminFlag + ')" class="btn-action-gray" style="padding:10px 15px; border-radius:8px; height:42px;"><i class="fa-solid fa-rotate-right"></i></button>' +
    '</div><div id="mandal-perf-results"></div>';

  contentDiv.innerHTML = html;
  generateMandalPerformanceReport(isAdmin);
}

function resetMandalPerfFilters(isAdmin) {
  if (document.getElementById('mandalPerfMonthSelect')) document.getElementById('mandalPerfMonthSelect').value = 'FY';
  clearMultiSelect(['mandalPerfDistSelect', 'mandalPerfMandalSelect', 'mandalPerfVleTypeSelect']);
  if (document.getElementById('mandalPerfMandalSelect')) document.getElementById('mandalPerfMandalSelect').innerHTML = '<option value="ALL">-- All Mandals --</option>';
  if (document.getElementById('mandalPerfSortSelect')) document.getElementById('mandalPerfSortSelect').value = 'CSC_ACTIVE_DESC';
  generateMandalPerformanceReport(isAdmin);
}

function updateMandalPerfDistrictFilter(isAdmin) {
  var distVals = getMultiValsLower('mandalPerfDistSelect');
  var mandalSel = document.getElementById('mandalPerfMandalSelect');
  var srcData = isAdmin ? cachedAdminData.allVLEs : cachedData.allVLEs;
  var validMandals = [];
  (srcData || []).forEach(function(v) {
    if (hasMultiMatch(distVals, v.district) && v.mandal && validMandals.indexOf(v.mandal.trim()) === -1) {
      validMandals.push(v.mandal.trim());
    }
  });
  validMandals.sort();
  mandalSel.innerHTML = '<option value="ALL">-- All Mandals --</option>' + validMandals.map(function(m) { return '<option value="' + m + '">' + m + '</option>'; }).join('');
  if (typeof mandalSel._msSyncUI === 'function') mandalSel._msSyncUI();
  generateMandalPerformanceReport(isAdmin);
}

function generateMandalPerformanceReport(isAdmin) {
  var monthVal = document.getElementById('mandalPerfMonthSelect').value;
  var distVals = getMultiValsLower('mandalPerfDistSelect');
  var mandalVals = getMultiValsLower('mandalPerfMandalSelect');
  var vleTypeVals = getMultiVals('mandalPerfVleTypeSelect');
  var sortVal = document.getElementById('mandalPerfSortSelect') ? document.getElementById('mandalPerfSortSelect').value : "CSC_ACTIVE_DESC";
  var resDiv = document.getElementById('mandal-perf-results');
  var srcData = isAdmin ? cachedAdminData.allVLEs : cachedData.allVLEs;
  if (!srcData) return;

  var mandalStats = {};
  srcData.forEach(function(v) {
    if (!hasMultiMatch(distVals, v.district)) return;
    if (!hasMultiMatch(mandalVals, v.mandal)) return;
    if (!hasMultiVleTypeMatchAdmin(vleTypeVals, v.vleType, false)) return;

    var key = v.district.trim() + "|" + v.mandal.trim();
    if (!mandalStats[key]) mandalStats[key] = { district: v.district.trim(), mandal: v.mandal.trim(), totalVles: 0, cscActive: 0, digiActive: 0, totalCscTxns: 0, totalDigiTxns: 0 };
    mandalStats[key].totalVles++;
    var s = getTxnStatsForMonth(v, monthVal);
    var cscTxns = Number(s.csc) || 0, digiTxns = Number(s.digi) || 0;
    if (cscTxns > 0) mandalStats[key].cscActive++;
    if (digiTxns > 0) mandalStats[key].digiActive++;
    mandalStats[key].totalCscTxns += cscTxns;
    mandalStats[key].totalDigiTxns += digiTxns;
  });

  var sorted = Object.keys(mandalStats).map(function(k) { return mandalStats[k]; }).sort(function(a, b) {
    if (sortVal === "MANDAL_AZ") return a.district.localeCompare(b.district) || a.mandal.localeCompare(b.mandal);
    if (sortVal === "DIGI_ACTIVE_DESC") return (b.digiActive - a.digiActive) || (b.totalDigiTxns - a.totalDigiTxns);
    return (b.cscActive - a.cscActive) || (b.totalCscTxns - a.totalCscTxns);
  });

  var dispDist = getMultiLabel('mandalPerfDistSelect', 'All Districts');
  var dispMandal = getMultiLabel('mandalPerfMandalSelect', 'ALL');
  currentExportData = [["S.No", "District", "Mandal", "Total VLEs", "CSC Active VLEs", "CSC Total Txns", "DigiPay Active VLEs", "DigiPay Total Txns"]];
  currentExportFilename = "Mandal_Perf_" + dispDist.replace(/[^a-zA-Z0-9]+/g, "_") + "_" + dispMandal.replace(/[^a-zA-Z0-9]+/g, "_") + "_" + monthVal.replace(/\s+/g, "_");

  if (sorted.length === 0) {
    resDiv.innerHTML = '<div style="text-align:center; padding:40px; background:#fff; border-radius:15px; border:1px dashed #cbd5e1; color:#94a3b8; font-weight:600;">No data found for selected filters.</div>';
    return;
  }

  var dispMonth = monthVal === 'FY' ? 'Total Financial Year' : monthVal.toUpperCase();
  var html = '<div id="print-mandal-image-area" style="background:#fff; padding:20px; border-radius:15px; border:1px solid #edf2f7;">' +
    '<div id="temp-mandal-image-header" style="display:none; text-align:center; margin-bottom:20px; padding-bottom:15px; border-bottom:2px dashed #e2e8f0;"><h2 style="color:#1e3c72; margin:0 0 8px 0; font-size:28px; font-weight:900;">CSC Mandal Performance - ' + dispDist + '</h2><p style="color:#319795; margin:0; font-weight:900; font-size:16px;">Report for: ' + dispMonth + '</p></div>' +
    '<div class="table-responsive-wrapper custom-scrollbar" style="border:none; box-shadow:none; padding:0;"><table class="excel-table"><thead><tr><th style="width:50px; text-align:center;">S.No</th><th>District</th><th>Mandal Name</th><th style="text-align:center;">Total VLEs</th><th style="text-align:center;">CSC Active VLEs</th><th style="text-align:center;">CSC Total Txns</th><th style="text-align:center;">DigiPay Active VLEs</th><th style="text-align:center;">DigiPay Total Txns</th></tr></thead><tbody>';

  var gV = 0, gCA = 0, gDA = 0, gCT = 0, gDT = 0;
  sorted.forEach(function(s, idx) {
    currentExportData.push([idx + 1, s.district, s.mandal, s.totalVles, s.cscActive, s.totalCscTxns, s.digiActive, s.totalDigiTxns]);
    gV += s.totalVles; gCA += s.cscActive; gDA += s.digiActive; gCT += s.totalCscTxns; gDT += s.totalDigiTxns;
    html += '<tr class="hover-row" style="background-color:' + (idx % 2 === 0 ? '#fff' : '#f8fafc') + ';"><td style="text-align:center; color:#64748b; font-weight:bold;">' + (idx + 1) + '</td><td><b style="color:#718096; font-size:12px;">' + s.district + '</b></td><td><b style="color:#1e3c72; font-size:14px;">' + s.mandal + '</b></td><td style="text-align:center;"><span style="background:#edf2f7; color:#4a5568; padding:4px 10px; border-radius:6px; font-weight:800;">' + s.totalVles + '</span></td><td style="text-align:center;"><span style="color:#15803d; font-weight:900; font-size:15px;">' + s.cscActive + '</span></td><td style="text-align:center;"><span style="color:#2f855a; font-weight:800; font-size:13px;">' + s.totalCscTxns.toLocaleString('en-IN') + '</span></td><td style="text-align:center;"><span style="color:#dd6b20; font-weight:900; font-size:15px;">' + s.digiActive + '</span></td><td style="text-align:center;"><span style="color:#c05621; font-weight:800; font-size:13px;">' + s.totalDigiTxns.toLocaleString('en-IN') + '</span></td></tr>';
  });

  html += '<tr style="background:linear-gradient(135deg, #234e52 0%, #319795 100%); color:white;"><td colspan="3" style="text-align:right; font-weight:900; font-size:14px; padding:15px;">GRAND TOTAL:</td><td style="text-align:center; font-weight:900; font-size:18px;">' + gV + '</td><td style="text-align:center; font-weight:900; font-size:18px;">' + gCA + '</td><td style="text-align:center; font-weight:900; font-size:16px;">' + gCT.toLocaleString('en-IN') + '</td><td style="text-align:center; font-weight:900; font-size:18px;">' + gDA + '</td><td style="text-align:center; font-weight:900; font-size:16px;">' + gDT.toLocaleString('en-IN') + '</td></tr></tbody></table></div></div>';
  resDiv.innerHTML = html;
}

function downloadMandalReportAsImage() {
  var targetDiv = document.getElementById('print-mandal-image-area');
  if (!targetDiv) { showToast("No report found to download!"); return; }
  var header = document.getElementById('temp-mandal-image-header');
  var wrapper = targetDiv.querySelector('.table-responsive-wrapper');
  var origW = targetDiv.style.width;
  if (header) header.style.display = 'block';
  if (wrapper) wrapper.style.overflow = 'visible';
  targetDiv.style.width = targetDiv.scrollWidth + 'px';
  var loader = document.getElementById('full-screen-loader');
  if (loader) loader.style.display = 'flex';

  html2canvas(targetDiv, { scale: 3, useCORS: true, backgroundColor: '#ffffff' }).then(function(canvas) {
    if (header) header.style.display = 'none';
    if (wrapper) wrapper.style.overflow = 'auto';
    targetDiv.style.width = origW;
    if (loader) loader.style.display = 'none';
    var distTag = getMultiLabel('mandalPerfDistSelect', 'ALL').replace(/[^a-zA-Z0-9]+/g, '_');
    var link = document.createElement('a');
    link.download = 'CSC_Mandal_Performance_' + distTag + '_' + document.getElementById('mandalPerfMonthSelect').value.replace(/\s+/g, '_') + '.jpg';
    link.href = canvas.toDataURL('image/jpeg', 1.0);
    link.click();
    showToast("HD Image Downloaded Successfully! 📸");
  }).catch(function(err) {
    if (header) header.style.display = 'none';
    if (wrapper) wrapper.style.overflow = 'auto';
    targetDiv.style.width = origW;
    if (loader) loader.style.display = 'none';
    alert("Image Error: " + err.message);
  });
}

// ============================================================
// 7. PREMIUM SERVICES DIRECTORY (MULTI-SELECT, GRADES & BULK WA)
// ============================================================
function renderPremiumVlesTab(isAdmin) {
  var contentDiv = document.getElementById('dynamic-content');
  var srcData = isAdmin ? cachedAdminData.allVLEs : cachedData.allVLEs;
  if (!srcData) return;

  var adminFlag = isAdmin ? 'true' : 'false';
  var uniqueDists = [];
  srcData.forEach(function(v) {
    if (v.district && uniqueDists.indexOf(v.district) === -1) uniqueDists.push(v.district);
  });
  uniqueDists.sort();

  var mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var currD = new Date();
  var mOpts = '';
  for (var i = 0; i < 6; i++) {
    var tD = new Date(currD.getFullYear(), currD.getMonth() - i, 1);
    var mStr = mNames[tD.getMonth()] + " " + tD.getFullYear();
    mOpts += '<option value="' + mStr + '"' + (i === 0 ? ' selected' : '') + '>' + (i === 0 ? mStr + ' (Current)' : mStr) + '</option>';
  }
  mOpts += '<option value="FY">Total FY</option>';

  var html = '<div class="dash-header">' + getHeaderWithSync() + '</div>';
  html += '<div class="section-headline"><div class="title-text"><i class="fa-solid fa-crown" style="margin-right:10px;"></i> Premium Services Directory</div><div style="display:flex; gap:10px;"><button onclick="openAddVleModal()" class="btn-action-gray" style="background:#38a169; color:white; border:none;"><i class="fa-solid fa-plus"></i> Add New VLE</button><button onclick="exportGlobalCSV()" class="btn-action-gray"><i class="fa-solid fa-download"></i> Export</button></div></div>';

  html += '<div style="background:#fff; padding:15px 20px; border-radius:15px; box-shadow:0 4px 15px rgba(30,60,114,0.03); border:1px solid #edf2f7; margin-bottom:20px; display:flex; gap:15px; flex-wrap:wrap; border-left:4px solid #3182ce; align-items:flex-end;">' +
    '<div style="flex:1; min-width:150px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MONTH FILTER</label><select id="premMonthSelect" onchange="renderPremiumBoxes(' + adminFlag + ')" class="modern-search" style="padding:10px; border-radius:8px; font-weight:bold; color:#2b6cb0;">' + mOpts + '</select></div>' +
    '<div style="flex:1; min-width:150px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">DISTRICT FILTER</label><select id="premDistrictSelect" onchange="updatePremMandalFilter(' + adminFlag + ')" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Districts --</option>' +
      uniqueDists.map(function(d) { return '<option value="' + d + '">' + d + '</option>'; }).join('') + '</select></div>' +
    '<div style="flex:1; min-width:150px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MANDAL FILTER</label><select id="premMandalSelect" onchange="renderPremiumBoxes(' + adminFlag + ')" class="modern-search" style="padding:10px; border-radius:8px;"><option value="">-- All Mandals --</option></select></div>' +
    '<div style="flex-grow:0;"><button onclick="resetPremFilters(' + adminFlag + ')" class="btn-action-gray" style="padding:10px 15px; border-radius:8px; height:42px;"><i class="fa-solid fa-rotate-right"></i></button></div>' +
  '</div>';

  html += '<div id="premium-boxes-area"></div>';
  html += '<div id="premium-stats-container" style="position: sticky; top: 0; z-index: 1000; background: #f8f9fc; padding-top: 10px; padding-bottom: 5px;"></div>';

  html += '<div style="background:#fff; padding:20px; border-radius:15px; box-shadow:0 4px 15px rgba(30,60,114,0.03); border:1px solid #edf2f7; margin-bottom:25px; display:flex; gap:15px; align-items:flex-end; flex-wrap:wrap; border-left:4px solid #d69e2e;">' +
    '<input type="hidden" id="premiumServiceFilterSelect" value="">' +
    '<input type="hidden" id="premiumStatusFilterSelect" value="ALL">' +
    '<div style="flex-grow:1; min-width:250px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">SEARCH VLE</label><div style="position:relative;"><i class="fa-solid fa-magnifying-glass search-icon" style="top:11px; left:12px; font-size:14px;"></i><input type="text" id="premiumSearchBox" class="modern-search" style="padding:10px 10px 10px 35px; border-radius:8px; font-size:13px;" placeholder="Name, ID, Mandal, District..." onkeyup="filterPremiumTable(' + adminFlag + ')"></div></div>' +
    '<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">' +
      '<button onclick="filterOnlyPendingRecovery()" class="btn-action-gray" style="height:40px; padding:0 15px; border-radius:8px; background-color:#e53e3e !important; color:#fff !important; font-weight:900; border:none; cursor:pointer;"><i class="fa-solid fa-money-bill-wave"></i> Pending Recovery</button>' +
      '<select id="waServiceDropdown" style="padding:0 12px; border-radius:8px; border:1px solid #d1d5db; font-weight:bold; background:#fff; color:#1e293b; cursor:pointer; outline:none; height:40px;">' +
        '<option value="GENERAL">-- Any Service (General) --</option><option value="UCL">UCL (PAC Message)</option><option value="SISHU">Sishu Aadhaar</option><option value="ESTAMP">E-Stamp</option><option value="IRCTC">IRCTC / Tours</option><option value="INSURANCE">Insurance</option>' +
      '</select>' +
      '<button onclick="handleDynamicBulkSend()" class="btn-action-gray hide-on-mobile" style="height:40px; padding:0 15px; border-radius:8px; background-color:#25D366 !important; color:#fff !important; font-weight:900; border:none; cursor:pointer;"><i class="fa-brands fa-whatsapp"></i> Send All Alerts</button>' +
    '</div>' +
    '<button onclick="document.getElementById(\'premiumServiceFilterSelect\').value=\'\'; document.getElementById(\'premiumStatusFilterSelect\').value=\'ALL\'; document.getElementById(\'premiumSearchBox\').value=\'\'; filterPremiumTable(' + adminFlag + ');" class="btn-action-gray" style="padding:10px 15px; border-radius:8px;"><i class="fa-solid fa-rotate-right"></i> Clear</button>' +
  '</div>';

  html += '<div style="font-weight:800; color:#1e3c72; font-size:16px; margin-bottom:15px;" id="premium-count-title">Viewing All Premium VLEs</div>';
  html += '<div id="premium-vle-list-area"></div>';
  contentDiv.innerHTML = html;
  renderPremiumBoxes(isAdmin);
}

function resetPremFilters(isAdmin) {
  var mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var currD = new Date();
  if (document.getElementById('premMonthSelect')) document.getElementById('premMonthSelect').value = mNames[currD.getMonth()] + " " + currD.getFullYear();
  clearMultiSelect(['premDistrictSelect', 'premMandalSelect']);
  if (document.getElementById('premMandalSelect')) document.getElementById('premMandalSelect').innerHTML = '<option value="">-- All Mandals --</option>';
  renderPremiumBoxes(isAdmin);
}

function updatePremMandalFilter(isAdmin) {
  var distVals = getMultiValsLower('premDistrictSelect');
  var mandalSelect = document.getElementById('premMandalSelect');
  var srcData = isAdmin ? cachedAdminData.allVLEs : cachedData.allVLEs;
  var validMandals = [];
  if (distVals.length > 0 && srcData) {
    srcData.forEach(function(vle) {
      if (hasMultiMatch(distVals, vle.district) && vle.mandal && validMandals.indexOf(vle.mandal) === -1) validMandals.push(vle.mandal);
    });
  }
  validMandals.sort();
  mandalSelect.innerHTML = '<option value="">-- All Mandals --</option>' + validMandals.map(function(m) { return '<option value="' + m + '">' + m + '</option>'; }).join('');
  if (typeof mandalSelect._msSyncUI === 'function') mandalSelect._msSyncUI();
  renderPremiumBoxes(isAdmin);
}

function renderPremiumBoxes(isAdmin) {
  var distVals = getMultiValsLower('premDistrictSelect');
  var mandalVals = getMultiValsLower('premMandalSelect');
  var selSrv = document.getElementById('premiumServiceFilterSelect') ? document.getElementById('premiumServiceFilterSelect').value.trim() : "";
  var srcData = isAdmin ? cachedAdminData.allVLEs : cachedData.allVLEs;
  var pServices = {}, tAll = 0, tShishu = 0, tEstamp = 0, tUcl = 0;

  srcData.forEach(function(v) {
    if (!hasMultiMatch(distVals, v.district)) return;
    if (!hasMultiMatch(mandalVals, v.mandal)) return;
    if (!v.premium || v.premium.trim() === "") return;

    tAll++;
    var upPrem = v.premium.toUpperCase();
    if (upPrem.indexOf("SISHU") !== -1 || upPrem.indexOf("SHISHU") !== -1) tShishu++;
    if (upPrem.indexOf("ESTAMP") !== -1 || upPrem.indexOf("E-STAMP") !== -1) tEstamp++;
    if (upPrem.indexOf("UCL") !== -1) tUcl++;

    var exactCombo = v.premium.split(/[,&]/).map(function(s) { return s.trim().toUpperCase().replace(/\s+/g, ' '); }).filter(Boolean).sort().join(" + ");
    if (exactCombo) pServices[exactCombo] = (pServices[exactCombo] || 0) + 1;
  });

  var adminFlag = isAdmin ? 'true' : 'false';
  var mkTopCard = function(key, title, count, icon, accent, softBg) {
    var isSel = (selSrv === key);
    return '<div onclick="document.getElementById(\'premiumServiceFilterSelect\').value=\'' + key + '\'; document.getElementById(\'premiumStatusFilterSelect\').value=\'ALL\'; renderPremiumBoxes(' + adminFlag + ');" class="hover-lift" style="background:' + (isSel ? softBg : '#ffffff') + '; border:' + (isSel ? ('2px solid ' + accent) : '1px solid #e2e8f0') + '; border-top:4px solid ' + accent + '; padding:16px 18px; border-radius:14px; cursor:pointer; display:flex; flex-direction:column; gap:8px; box-shadow:' + (isSel ? '0 8px 20px rgba(30,58,138,0.12)' : '0 2px 8px rgba(15,23,42,0.04)') + ';">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">' +
        '<span style="font-size:11px; font-weight:800; color:#475569; letter-spacing:0.4px; text-transform:uppercase;">' + title + '</span>' +
        '<span style="width:32px; height:32px; border-radius:9px; background:' + softBg + '; color:' + accent + '; display:inline-flex; align-items:center; justify-content:center; font-size:14px;"><i class="fa-solid ' + icon + '"></i></span>' +
      '</div>' +
      '<div style="font-size:28px; font-weight:900; color:#0f172a; line-height:1;">' + count + ' <span style="font-size:12px; font-weight:700; color:#64748b;">VLEs</span></div>' +
    '</div>';
  };

  var html = '<div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(195px, 1fr)); gap: 14px; margin-bottom: 14px;">' +
    mkTopCard('', 'All Premium VLEs', tAll, 'fa-crown', '#1e3a8a', '#eff6ff') +
    (tShishu > 0 ? mkTopCard('TOTAL_SHISHU', 'Total Sishu Aadhaar', tShishu, 'fa-child-reaching', '#2563eb', '#eff6ff') : '') +
    (tEstamp > 0 ? mkTopCard('TOTAL_ESTAMP', 'Total E-Stamp', tEstamp, 'fa-stamp', '#d97706', '#fffbeb') : '') +
    (tUcl > 0 ? mkTopCard('TOTAL_UCL', 'Total UCL', tUcl, 'fa-fingerprint', '#dc2626', '#fef2f2') : '') +
  '</div>';

  // Clean Category / Combination Breakdown Pill Strip (replaces loud rainbow boxes)
  var sortedKeys = Object.keys(pServices).sort();
  var pureKeys = sortedKeys.filter(function(s) { return s.indexOf("+") === -1; });
  var comboKeys = sortedKeys.filter(function(s) { return s.indexOf("+") !== -1; });
  var orderedKeys = pureKeys.concat(comboKeys);

  if (orderedKeys.length > 0) {
    html += '<div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:12px 16px; margin-bottom:20px; display:flex; align-items:center; flex-wrap:wrap; gap:8px;">' +
      '<span style="font-size:11px; font-weight:800; color:#64748b; text-transform:uppercase; margin-right:6px;"><i class="fa-solid fa-filter" style="color:#1d4ed8; margin-right:4px;"></i> Breakdown:</span>';

    orderedKeys.forEach(function(s) {
      var isCombo = s.indexOf("+") !== -1;
      var label = isCombo ? s : (s.indexOf("SISHU") !== -1 || s.indexOf("SHISHU") !== -1 ? "Purely Sishu Aadhaar" : (s.indexOf("ESTAMP") !== -1 || s.indexOf("E-STAMP") !== -1 ? "Purely E-Stamp" : (s.indexOf("UCL") !== -1 ? "Purely UCL" : s)));
      var isSel = (selSrv === s);
      var dotCol = isCombo ? '#7c3aed' : (s.indexOf("UCL") !== -1 ? '#dc2626' : (s.indexOf("STAMP") !== -1 ? '#d97706' : '#2563eb'));

      html += '<button type="button" onclick="document.getElementById(\'premiumServiceFilterSelect\').value=decodeURIComponent(\'' + encodeURIComponent(s) + '\'); document.getElementById(\'premiumStatusFilterSelect\').value=\'ALL\'; renderPremiumBoxes(' + adminFlag + ');" style="padding:7px 12px; border-radius:25px; font-family:inherit; font-size:12px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:7px; transition:0.18s; ' +
        (isSel
          ? 'background:#1d4ed8; color:#ffffff; border:1.5px solid #1e3a8a; box-shadow:0 3px 10px rgba(29,78,216,0.25);'
          : 'background:#f8fafc; color:#1e293b; border:1px solid #cbd5e1;') + '">' +
        '<span style="width:8px; height:8px; border-radius:50%; background:' + (isSel ? '#fde047' : dotCol) + ';"></span>' +
        '<span>' + label + '</span>' +
        '<span style="background:' + (isSel ? 'rgba(255,255,255,0.22)' : '#e2e8f0') + '; color:' + (isSel ? '#ffffff' : '#0f172a') + '; padding:1px 8px; border-radius:12px; font-size:11px; font-weight:900;">' + pServices[s] + '</span>' +
      '</button>';
    });
    html += '</div>';
  }

  document.getElementById('premium-boxes-area').innerHTML = html;
  filterPremiumTable(isAdmin);
}

function getSpecificServiceTxns(vle, mth, serviceKey) {
  var total = 0;
  var rawJson = safeParseJSON(vle.serviceDetails);

  if (rawJson) {
    var searchMonth = mth;
    if (mth !== 'FY' && rawJson.months && Array.isArray(rawJson.months)) {
      rawJson.months.forEach(function(rm) { if (rm && rm.toLowerCase() === mth.toLowerCase()) searchMonth = rm; });
    }
    var isMatch = function(item) {
      var srvStr = String(item.service || item.serviceName || item.name || "").toUpperCase().trim();
      var prodStr = String(item.product || item.productName || item.prod || item.subService || "").toUpperCase().trim();
      var fullStr = (srvStr + " " + prodStr).trim();
      if (!fullStr || fullStr.indexOf("NO TRANSACTIONS") > -1) return false;
      if (serviceKey === "UCL") return prodStr.indexOf("UCL DEMOGRAPHIC UPDATE PAC") > -1 || fullStr.indexOf("UCL DEMOGRAPHIC UPDATE PAC") > -1 || (fullStr.indexOf("UCL") > -1 && fullStr.indexOf("PAC") > -1);
      if (serviceKey === "ESTAMP") return fullStr.indexOf("ESTAMP") > -1 || fullStr.indexOf("E-STAMP") > -1 || fullStr.indexOf("E STAMP") > -1;
      if (serviceKey === "INSURANCE") return fullStr.indexOf("INSURANCE") > -1;
      return false;
    };

    var foundViaRoot = false;
    if (Array.isArray(rawJson.services) && rawJson.services.some(function(s) { return s && s.monthData; })) {
      foundViaRoot = true;
      rawJson.services.forEach(function(s) {
        if (!s || !isMatch(s)) return;
        if (mth === 'FY') {
          var fyT = Number(s.fyTxn || s.fyTxns || s.txns || s.count || 0);
          total += (fyT === 0 && Number(s.fyAmt || 0) > 0) ? 1 : fyT;
        } else if (s.monthData && s.monthData[searchMonth]) {
          var md = s.monthData[searchMonth];
          var mT = Number(md.txns || md.txn || md.count || md.cnt || md.t || 0);
          total += (mT === 0 && Number(md.amt || md.amount || 0) > 0) ? 1 : mT;
        }
      });
    }

    if (!foundViaRoot) {
      var list = (mth === 'FY' && rawJson.fy && Array.isArray(rawJson.fy.services))
        ? rawJson.fy.services
        : (rawJson.monthly && rawJson.monthly[searchMonth] && Array.isArray(rawJson.monthly[searchMonth].services) ? rawJson.monthly[searchMonth].services : null);
      if (list) {
        list.forEach(function(s) {
          if (!s || !isMatch(s)) return;
          var cnt = Number(s.txns || s.txn || s.count || s.fyTxn || 0);
          total += (cnt === 0 && Number(s.amt || s.amount || s.fyAmt || 0) > 0) ? 1 : cnt;
        });
      }
    }
  }

  if (serviceKey === "INSURANCE") {
    var stIns = Number(getTxnStatsForMonth(vle, mth).ins) || 0;
    if (stIns > total) total = stIns;
  }
  return total;
}

function filterPremiumTable(isAdmin) {
  var distVals = getMultiValsLower('premDistrictSelect');
  var mandalVals = getMultiValsLower('premMandalSelect');
  var selSrv = document.getElementById('premiumServiceFilterSelect') ? document.getElementById('premiumServiceFilterSelect').value.trim() : "";
  var searchVal = document.getElementById('premiumSearchBox') ? document.getElementById('premiumSearchBox').value.trim().toLowerCase() : "";
  var statusFilter = document.getElementById('premiumStatusFilterSelect') ? document.getElementById('premiumStatusFilterSelect').value : "ALL";
  var selMonth = document.getElementById('premMonthSelect') ? document.getElementById('premMonthSelect').value : getLiveMonthLabel();

  var resDiv = document.getElementById('premium-vle-list-area');
  var titleDiv = document.getElementById('premium-count-title');
  var srcData = isAdmin ? ((cachedAdminData && cachedAdminData.allVLEs) || []) : ((cachedData && cachedData.allVLEs) || []);
  if (srcData.length === 0) { if (resDiv) resDiv.innerHTML = '<div style="padding:20px; text-align:center;">డేటా అందుబాటులో లేదు.</div>'; return; }

  var selSrvUp = selSrv.toUpperCase(), activeServiceMode = "", activeServiceLabel = "";
  if (selSrvUp === "TOTAL_UCL" || selSrvUp === "UCL") { activeServiceMode = "UCL"; activeServiceLabel = "UCL PAC"; }
  else if (selSrvUp === "TOTAL_ESTAMP" || selSrvUp === "E-STAMP" || selSrvUp === "ESTAMP") { activeServiceMode = "ESTAMP"; activeServiceLabel = "E-Stamp"; }
  else if (selSrvUp === "TOTAL_INSURANCE" || selSrvUp === "INSURANCE") { activeServiceMode = "INSURANCE"; activeServiceLabel = "Insurance"; }

  if (window._lastPremSrv !== selSrv) {
    window._lastPremSrv = selSrv;
    var waDrop = document.getElementById('waServiceDropdown');
    if (waDrop) {
      if (activeServiceMode) waDrop.value = activeServiceMode;
      else if (selSrvUp === "TOTAL_SHISHU" || selSrvUp.indexOf("SHISHU") > -1 || selSrvUp.indexOf("SISHU") > -1) waDrop.value = "SISHU";
      else if (selSrvUp === "") waDrop.value = "GENERAL";
    }
  }

  var preStatusData = srcData.filter(function(c) {
    if (!hasMultiMatch(distVals, c.district)) return false;
    if (!hasMultiMatch(mandalVals, c.mandal)) return false;
    if (!c.premium || c.premium.trim() === "") return false;
    var up = c.premium.toUpperCase();
    if (selSrv === "TOTAL_SHISHU") { if (up.indexOf("SHISHU") === -1 && up.indexOf("SISHU") === -1) return false; }
    else if (selSrv === "TOTAL_ESTAMP") { if (up.indexOf("ESTAMP") === -1 && up.indexOf("E-STAMP") === -1) return false; }
    else if (selSrv === "TOTAL_UCL") { if (up.indexOf("UCL") === -1) return false; }
    else if (selSrv === "TOTAL_INSURANCE") { if (up.indexOf("INSURANCE") === -1 && up.indexOf("INS") === -1) return false; }
    else if (selSrv !== "") {
      var combo = c.premium.split(/[,&]/).map(function(s) { return s.trim().toUpperCase().replace(/\s+/g, ' '); }).filter(Boolean).sort().join(" + ");
      if (combo !== selSrv) return false;
    }
    if (searchVal && (c.vleName + " " + c.vleId + " " + c.mandal + " " + c.district).toLowerCase().indexOf(searchVal) === -1) return false;
    return true;
  });

  var getCheckTxns = function(c) {
    return activeServiceMode ? getSpecificServiceTxns(c, selMonth, activeServiceMode) : (Number(getTxnStatsForMonth(c, selMonth).csc) || 0);
  };

  var activeCount = 0, inactiveCount = 0, zeroCscCount = 0;
  var gradeCounts = { Aplus: 0, A: 0, B: 0, C: 0, D: 0, Z: 0 };

  preStatusData.forEach(function(c) {
    var txns = getCheckTxns(c), cscTx = Number(getTxnStatsForMonth(c, selMonth).csc) || 0;
    if (txns === 0) { inactiveCount++; gradeCounts.Z++; if (cscTx === 0) zeroCscCount++; }
    else {
      activeCount++;
      if (txns >= 501) gradeCounts.Aplus++; else if (txns >= 251) gradeCounts.A++; else if (txns >= 101) gradeCounts.B++; else if (txns >= 21) gradeCounts.C++; else gradeCounts.D++;
    }
  });

  var adminFlag = isAdmin ? 'true' : 'false';
  var boxCols = activeServiceMode ? 4 : 3;
  var otherCscAct = Math.max(0, inactiveCount - zeroCscCount);

  var gradeTheme = {
    Aplus: { lbl: 'A+ (>500)', bg: '#dcfce7', bdr: '#86efac', col: '#15803d' },
    A:     { lbl: 'A (251-500)', bg: '#ecfdf5', bdr: '#6ee7b7', col: '#047857' },
    B:     { lbl: 'B (101-250)', bg: '#eff6ff', bdr: '#93c5fd', col: '#1d4ed8' },
    C:     { lbl: 'C (21-100)', bg: '#fefce8', bdr: '#fde047', col: '#a16207' },
    D:     { lbl: 'D (1-20)', bg: '#fff7ed', bdr: '#fdba74', col: '#c2410c' },
    Z:     { lbl: 'Z (0 Txns)', bg: '#fef2f2', bdr: '#fca5a5', col: '#b91c1c' }
  };

  var mkPremStat = function(key, title, val, subTxt, icon, accent, softBg) {
    var isSel = (statusFilter === key);
    return '<div onclick="document.getElementById(\'premiumStatusFilterSelect\').value=\'' + key + '\'; filterPremiumTable(' + adminFlag + ');" class="hover-lift" style="background:' + (isSel ? softBg : '#ffffff') + '; border:' + (isSel ? ('2px solid ' + accent) : '1px solid #e2e8f0') + '; border-top:4px solid ' + accent + '; padding:14px 16px; border-radius:14px; cursor:pointer; display:flex; flex-direction:column; gap:6px; box-shadow:' + (isSel ? '0 8px 18px rgba(15,23,42,0.1)' : '0 2px 6px rgba(15,23,42,0.04)') + ';">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">' +
        '<span style="font-size:10.5px; font-weight:800; color:#475569; text-transform:uppercase;">' + title + '</span>' +
        '<span style="width:28px; height:28px; border-radius:8px; background:' + softBg + '; color:' + accent + '; display:inline-flex; align-items:center; justify-content:center; font-size:12px;"><i class="fa-solid ' + icon + '"></i></span>' +
      '</div>' +
      '<div style="font-size:26px; font-weight:900; color:' + (isSel ? accent : '#0f172a') + '; line-height:1.05;">' + val + '</div>' +
      (subTxt ? '<div style="font-size:10.5px; font-weight:700; color:#64748b;">' + subTxt + '</div>' : '') +
    '</div>';
  };

  var statsHtml = '<div style="margin-bottom:18px;">' +
    '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(110px, 1fr)); gap:10px; margin-bottom:12px;">' +
      ['Aplus', 'A', 'B', 'C', 'D', 'Z'].map(function(g) {
        var gt = gradeTheme[g], isSel = (statusFilter === g);
        return '<div onclick="document.getElementById(\'premiumStatusFilterSelect\').value=\'' + g + '\'; filterPremiumTable(' + adminFlag + ');" class="hover-lift" style="background:' + gt.bg + '; padding:10px 8px; text-align:center; border-radius:12px; cursor:pointer; border:' + (isSel ? ('2.5px solid ' + gt.col) : ('1px solid ' + gt.bdr)) + ';"><div style="font-size:20px; font-weight:900; color:' + gt.col + ';">' + gradeCounts[g] + '</div><div style="font-size:10.5px; color:#334155; font-weight:800; margin-top:2px;">' + gt.lbl + '</div></div>';
      }).join('') +
    '</div>' +
    '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(165px, 1fr)); gap:12px;">' +
      mkPremStat('ALL', 'Total Selected', preStatusData.length, 'In current filter', 'fa-layer-group', '#1e3a8a', '#eff6ff') +
      mkPremStat('ACTIVE', 'Active' + (activeServiceLabel ? ' (' + activeServiceLabel + ')' : ''), activeCount, selMonth + ' performing', 'fa-circle-check', '#16a34a', '#f0fdf4') +
      mkPremStat('INACTIVE', 'Inactive' + (activeServiceLabel ? ' (' + activeServiceLabel + ')' : ''), inactiveCount, activeServiceMode ? ('Other CSC Active: ' + otherCscAct + ' • 0 CSC: ' + zeroCscCount) : '0 txns in ' + selMonth, 'fa-circle-xmark', '#dc2626', '#fef2f2') +
      (activeServiceMode ? mkPremStat('ZERO_CSC', '0 CSC Txns (Fully Inactive)', zeroCscCount, activeServiceLabel + ' &amp; CSC రెండూ 0', 'fa-ban', '#be123c', '#fff1f2') : '') +
    '</div></div>';

  var statsCont = document.getElementById('premium-stats-container');
  if (statsCont) { statsCont.innerHTML = selSrv ? statsHtml : ""; statsCont.style.display = selSrv ? "block" : "none"; }

  var tableData = [];
  preStatusData.forEach(function(c) {
    var s = getTxnStatsForMonth(c, selMonth), txns = getCheckTxns(c), cscTx = Number(s.csc) || 0;
    if (statusFilter === "RECOVERY" && Number(c.recoveryPending) <= 0) return;
    else if (statusFilter === "ACTIVE" && txns === 0) return;
    else if (statusFilter === "INACTIVE" && txns > 0) return;
    else if (statusFilter === "ZERO_CSC" && (txns > 0 || cscTx > 0)) return;
    else if (statusFilter === "Aplus" && txns < 501) return;
    else if (statusFilter === "A" && (txns < 251 || txns >= 501)) return;
    else if (statusFilter === "B" && (txns < 101 || txns >= 251)) return;
    else if (statusFilter === "C" && (txns < 21 || txns >= 101)) return;
    else if (statusFilter === "D" && (txns < 1 || txns >= 21)) return;
    else if (statusFilter === "Z" && txns !== 0) return;

    c.sortTxns = txns; c._selMonth = selMonth; c._cscTxns = cscTx; c._digiTxns = Number(s.digi) || 0; c._serviceTxns = txns;
    tableData.push(c);
  });

  tableData.sort(function(a, b) { return b.sortTxns - a.sortTxns; });
  window.currentPremiumList = tableData;

  if (titleDiv) {
    var sText = selSrv === "" ? "All Premium VLEs" : "COMBINATION: " + selSrv;
    if (statusFilter !== "ALL") sText += " <span style='color:#38a169;'>(" + statusFilter + " in " + selMonth + ")</span>";
    titleDiv.innerHTML = "Viewing: <span style='color:#dd6b20;'>" + sText + "</span> <span style='background:#edf2f7; padding:4px 10px; border-radius:20px; font-size:13px; margin-left:10px;'>" + tableData.length + " VLEs Found</span>";
  }

  var exportHeaders = ["S.No", "VLE ID", "VLE Name", "District", "Mandal", "Premium Services", "CSC Txns", "DigiPay Txns", "IRCTC Reg", "Ins Reg"];
  if (activeServiceLabel) exportHeaders.splice(6, 0, activeServiceLabel + " Txns");
  currentExportData = [exportHeaders];
  currentExportFilename = "Premium_VLEs_Report" + (activeServiceMode ? "_" + activeServiceMode : "");

  if (tableData.length === 0) {
    if (resDiv) resDiv.innerHTML = '<div style="text-align:center; padding:40px; color:#94a3b8; font-weight:600; background:#fff; border-radius:15px; border:2px dashed #cbd5e1;">No VLEs found.</div>';
    return;
  }

  var html = '<div class="table-responsive-wrapper custom-scrollbar"><table class="excel-table"><thead><tr><th style="width:40px; text-align:center;">S.No</th><th>VLE Details</th><th>Premium Services</th><th>Transactions Summary (' + selMonth + ')</th><th>Location</th><th style="text-align:center;">Action</th></tr></thead><tbody>';
  tableData.forEach(function(c, idx) {
    var safeName = String(c.vleName || "").replace(/'/g, "\\'");
    var s = getTxnStatsForMonth(c, selMonth);
    var isZero = ((Number(s.csc) || 0) + (Number(s.digi) || 0)) === 0;
    var locStr = c.district + ' › ' + c.mandal;
    var mapLink = (c.lat && c.lng) ? '<div style="margin-top:5px;"><a href="https://www.google.com/maps/search/?api=1&query=' + c.lat + ',' + c.lng + '" target="_blank" style="display:inline-flex; align-items:center; gap:4px; background:#ebf8ff; color:#2b6cb0; padding:4px 8px; border-radius:6px; text-decoration:none; font-weight:bold; border:1px solid #bee3f8; font-size:11px;"><i class="fa-solid fa-location-dot" style="font-size:14px; color:#ea4335;"></i> Map</a></div>' : '';
    var fullAddr = (c.address || "") + (c.pincode && String(c.address || "").indexOf(c.pincode) === -1 ? " - " + c.pincode : "");
    locStr += (fullAddr ? '<div style="font-size:11px; color:#4a5568; margin-top:5px;">' + fullAddr + '</div>' : '') + mapLink;

    var txSummary = getTableTxnSummary(c, selMonth).replace('border:1px solid #edf2f7;', 'border:none; box-shadow:none; background:transparent;');
    if (activeServiceLabel) {
      var spT = c._serviceTxns || 0;
      txSummary = '<div style="text-align:center; margin-bottom:6px;"><span style="display:inline-block; background:' + (spT > 0 ? '#dcfce7' : '#fee2e2') + '; color:' + (spT > 0 ? '#15803d' : '#b91c1c') + '; border:1px solid ' + (spT > 0 ? '#86efac' : '#fca5a5') + '; padding:3px 10px; border-radius:8px; font-size:11px; font-weight:800;">' + activeServiceLabel + ': ' + spT + ' Txns</span></div>' + txSummary;
    }

    var recHtml = Number(c.recoveryPending) > 0 ? '<br><span style="background:#fee2e2; color:#b91c1c; font-size:11px; font-weight:bold; padding:2px 6px; border-radius:4px; display:inline-block; margin-top:4px;">Recovery: ₹' + Number(c.recoveryPending).toLocaleString('en-IN') + '</span>' : '';
    var expRow = [idx + 1, c.vleId, c.vleName, c.district, c.mandal, c.premium, s.csc, s.digi, c.irctcId, c.insReg];
    if (activeServiceLabel) expRow.splice(6, 0, c._serviceTxns || 0);
    currentExportData.push(expRow);

    html += '<tr class="hover-row" style="background-color:' + (idx % 2 === 0 ? '#fff' : '#f8fafc') + ';"><td style="text-align:center; color:#64748b; font-weight:bold;">' + (idx + 1) + '</td>' +
      '<td><b style="color:#1e293b; font-size:14px;">' + c.vleName + '</b>' + getOperatorBadge(c.opData) + recHtml + '<br><span style="font-size:12px; color:#64748b; cursor:pointer;" onclick="copyText(\'' + c.vleId + '\')">ID: ' + c.vleId + '</span></td>' +
      '<td><div style="display:flex; flex-wrap:wrap; gap:5px; max-width:250px;">' + getPremiumBadges(c.premium) + '</div></td>' +
      '<td>' + txSummary + '</td><td><b style="color:#4a5568;">' + locStr + '</b>' + getLastVisitHtml(c) + '</td>' +
      '<td style="text-align:center;">' +
        '<button onclick="openEditModal(\'' + c.vleId + '\')" class="btn-action-gray" style="padding:6px 12px; margin-bottom:5px; display:inline-flex; width:100%; justify-content:center;"><i class="fa-solid fa-pen"></i> Edit</button><br>' +
        '<a href="tel:+91' + c.mobile + '" class="btn-wa-small" style="background:#ebf4ff; color:#1e3c72; border-color:#d1e3ff; padding:6px 12px; margin-bottom:5px; display:inline-flex; width:100%; justify-content:center;"><i class="fa-solid fa-phone"></i> Call</a><br>' +
        '<button onclick="openWaModal(\'' + c.mobile + '\', \'' + safeName + '\', ' + isZero + ', false, \'\', 0, 0, \'\', ' + c.recoveryPending + ')" class="btn-wa-small" style="padding:6px 12px; margin-bottom:5px; display:inline-flex; width:100%; justify-content:center;"><i class="fa-brands fa-whatsapp"></i> Msg</button><br>' +
        '<button onclick="openServiceModalEmp(\'' + c.vleId + '\')" class="btn-action-gray" style="padding:6px 12px; display:inline-flex; width:100%; justify-content:center;"><i class="fa-solid fa-chart-bar"></i> Txns</button>' +
      '</td></tr>';
  });
  if (resDiv) resDiv.innerHTML = html + '</tbody></table></div>';
}

function filterOnlyPendingRecovery() {
  if (document.getElementById('premiumStatusFilterSelect')) document.getElementById('premiumStatusFilterSelect').value = 'RECOVERY';
  if (document.getElementById('premiumServiceFilterSelect')) document.getElementById('premiumServiceFilterSelect').value = '';
  if (document.getElementById('premiumSearchBox')) document.getElementById('premiumSearchBox').value = '';
  filterPremiumTable(globalIsAdminMode);
}

function sendAllRecoveryWaAlerts() {
  var stF = document.getElementById('premiumStatusFilterSelect') ? document.getElementById('premiumStatusFilterSelect').value : "";
  if (stF !== "RECOVERY") { showToast("Please click 'Pending Recovery' button first!"); return; }
  var recoveryList = (window.currentPremiumList || []).filter(function(v) { return Number(v.recoveryPending) > 0; });
  if (recoveryList.length === 0) { showToast("No pending recovery VLEs found!"); return; }

  showModalAlert("Batch Recovery Alerts", "ఫిల్టర్ చేసిన " + recoveryList.length + " VLE(s) కు WhatsApp Desktop లో ఆటోమేటిక్‌గా Recovery మెసేజెస్ పంపాలా?", false, function() {
    var payload = recoveryList.map(function(v) {
      var mob = String(v.mobile || "").replace(/\D/g, "");
      if (mob.length > 10) mob = mob.slice(-10);
      return {
        vleId: v.vleId || "", name: v.vleName || "VLE", mandal: v.mandal || "",
        mobile: mob.length === 10 ? mob : String(v.mobile || "").trim(),
        msg: "నమస్కారం *" + v.vleName + "* గారు,\n\nమీ CSC ID (*" + (v.vleId || "") + "*) పై *₹" + (Number(v.recoveryPending) || 0).toLocaleString('en-IN') + "* రికవరీ అమౌంట్ పెండింగ్‌లో ఉన్నదని గమనించాము.\n\nదయచేసి ఆ పెండింగ్ అమౌంట్‌ని వెంటనే జమ చేసి, పేమెంట్ చేసిన *రశీదు / స్క్రీన్ షాట్ మాకు షేర్ చేయవలెను*.\n\n*గమనిక: ఆలస్యం అయినచో మీ సర్వీసులు నిలిపివేయబడే అవకాశం ఉంది.*\n\nRegards,\n*" + currentEmp + "*\nDistrict Manager, CSC\nVisakhapatnam"
      };
    });
    var blob = new Blob([JSON.stringify(payload)], { type: "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = "csc_wa_batch_" + Date.now() + ".json";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 2000);
    showToast(payload.length + " Recovery అలర్ట్స్ బ్యాచ్ పంపబడింది! WhatsApp లో ఆటో-సెండ్ అవుతోంది...");
  });
}

function handleDynamicBulkSend() {
  var stF = document.getElementById('premiumStatusFilterSelect') ? document.getElementById('premiumStatusFilterSelect').value : "";
  if (stF === "RECOVERY") sendAllRecoveryWaAlerts();
  else if (stF === "INACTIVE" || stF === "ZERO_CSC") sendAllDropoutWaAlerts();
  else showToast("Please select either 'INACTIVE' box or 'Pending Recovery' button first to send alerts!");
}

// ============================================================
// 8. APPRECIATION POSTER & SUCCESS STORY PDF GENERATOR
// ============================================================
function openAppreciationPoster(name, id, dist, mandal, service, txns, amt, month) {
  document.getElementById('vle-photo-upload').value = "";
  document.getElementById('poster-vle-name').innerText = name;
  document.getElementById('poster-vle-id').innerText = "CSC ID: " + id;
  document.getElementById('poster-vle-loc').innerHTML = '<i class="fa-solid fa-location-dot" style="color:#e53e3e;"></i> ' + dist + " › " + mandal;
  document.getElementById('poster-month').innerText = "Top Performance • " + (month === 'FY' ? "Financial Year 2025-26" : month.toUpperCase());
  document.getElementById('poster-service-name').innerText = service.toUpperCase();
  document.getElementById('poster-txns').innerText = Number(txns).toLocaleString('en-IN');

  var amtBlock = document.getElementById('poster-amt-block');
  if (Number(amt) > 0) { document.getElementById('poster-amt').innerText = "₹" + Number(amt).toLocaleString('en-IN'); amtBlock.style.display = "block"; }
  else amtBlock.style.display = "none";

  document.getElementById('logo-csc').src = "https://i.ibb.co/6R7rG5yw/Common-Service-Centres-logo.png";
  document.getElementById('logo-di').src = "https://i.ibb.co/9mVkhnkF/Screenshot-2026-08-03-103320.png";
  document.getElementById('poster-vle-photo').src = "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
  document.getElementById('poster-modal').style.display = 'flex';
}

function previewVlePhoto(event) {
  if (!event.target.files[0]) return;
  var reader = new FileReader();
  reader.onload = function() { document.getElementById('poster-vle-photo').src = reader.result; };
  reader.readAsDataURL(event.target.files[0]);
}

function downloadPosterImage(e) {
  var targetDiv = document.getElementById('capture-poster-area');
  var btn = e.currentTarget, origTxt = btn.innerHTML;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generating HD Poster...';
  btn.disabled = true;
  window.scrollTo(0, 0);
  var modal = document.getElementById('poster-modal');
  if (modal) modal.scrollTop = 0;

  setTimeout(function() {
    html2canvas(targetDiv, { scale: 3, useCORS: true, allowTaint: true, scrollY: 0, backgroundColor: '#ffffff' }).then(function(canvas) {
      var link = document.createElement('a');
      link.download = 'CSC_Appreciation_' + document.getElementById('poster-vle-name').innerText.replace(/\s+/g, '_') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 1.0);
      link.click();
      btn.innerHTML = origTxt; btn.disabled = false;
      showBeautifulToast("HD Poster Downloaded Successfully! 🎉", false);
    }).catch(function() {
      btn.innerHTML = origTxt; btn.disabled = false;
      alert("Poster Generation Failed. Please try again.");
    });
  }, 800);
}

function downloadSuccessStory(vleId) {
  var srcData = (cachedData && cachedData.allVLEs) || (cachedAdminData && cachedAdminData.allVLEs);
  if (!srcData) return;
  var v = srcData.find(function(item) { return item.vleId === vleId; });
  if (!v) { showBeautifulToast("VLE Data Not Found!", true); return; }

  var loader = document.getElementById('full-screen-loader');
  if (loader) { loader.style.display = 'flex'; loader.style.zIndex = '99999'; }

  var selectedPeriod = window.currentMonthVal || window.currentAdminMonthVal || 'FY';
  var periodText = (selectedPeriod === 'FY') ? "the current financial year" : ("the period of " + selectedPeriod);
  var isMatch = function(p1, p2) { return p1.toLowerCase().replace(/[^a-z0-9]/g, '') === p2.toLowerCase().replace(/[^a-z0-9]/g, ''); };

  var csc = 0, digi = 0, irctc = 0, ins = 0, block3 = "";
  if (v.serviceDetails && v.serviceDetails !== "{}" && v.serviceDetails !== "[]") {
    try {
      var sd = JSON.parse(v.serviceDetails);
      if (selectedPeriod === 'FY' && sd.fy) {
        csc = Number(sd.fy.cscTx) || 0; digi = Number(sd.fy.digipayTx) || 0; irctc = Number(sd.fy.irctcTx) || 0; ins = Number(sd.fy.insTx) || 0;
      } else if (sd.monthly) {
        var mKey = Object.keys(sd.monthly).find(function(k) { return isMatch(k, selectedPeriod); });
        if (mKey) { csc = Number(sd.monthly[mKey].cscTx) || 0; digi = Number(sd.monthly[mKey].digipayTx) || 0; irctc = Number(sd.monthly[mKey].irctcTx) || 0; ins = Number(sd.monthly[mKey].insTx) || 0; }
      }
      var prodList = [];
      (sd.services || []).forEach(function(srv) {
        var tC = 0, tA = 0;
        if (selectedPeriod === 'FY') { tC = parseFloat(srv.fyTxn) || 0; tA = parseFloat(srv.fyAmt) || 0; }
        else if (srv.monthData) {
          var smKey = Object.keys(srv.monthData).find(function(k) { return isMatch(k, selectedPeriod); });
          if (smKey) { tC = parseFloat(srv.monthData[smKey].txn) || 0; tA = parseFloat(srv.monthData[smKey].amt) || 0; }
        }
        if (tC > 0) prodList.push({ name: srv.product, srvName: srv.service, txns: tC, amt: tA });
      });
      prodList.sort(function(a, b) { return b.txns - a.txns; });
      var top5 = prodList.slice(0, 5);
      if (top5.length > 0) {
        block3 = "<div style='background:#f8fafc; padding:12px 18px; border-radius:6px; border-left:5px solid #10b981; margin-bottom:12px; position:relative; z-index:10;'><h4 style='color:#047857; margin:0 0 6px 0; font-size:15px;'>Outstanding Product Performance</h4><p style='margin:0 0 8px 0; font-size:13.5px; color:#334155;'>Key products delivered during <b>" + periodText + "</b>:</p><ul style='margin:0; padding-left:18px; font-size:13.5px; color:#0f172a; line-height:1.6;'>" +
          top5.map(function(p) {
            return "<li><b>" + (p.name ? p.name.replace(/_/g, ' ') : "Service Product") + "</b> <span style='color:#64748b; font-size:12px;'>(" + p.srvName + ")</span> : <span style='color:#059669; font-weight:900;'>" + p.txns.toLocaleString('en-IN') + " Txns</span>" + (p.amt > 0 ? " <span style='color:#0284c7; font-size:12.5px; font-weight:bold;'>(₹ " + p.amt.toLocaleString('en-IN') + ")</span>" : "") + "</li>";
          }).join('') + "</ul></div>";
      }
    } catch (e) {}
  }

  var totalTxns = csc + digi + irctc + ins;
  var fullAddress = [v.village, v.mandal, v.district].filter(Boolean).join(", ");
  var joinDateText = v.creationDate ? v.creationDate.trim() : "recently";
  var cscLogo = "https://i.ibb.co/6R7rG5yw/Common-Service-Centres-logo.png";
  var diLogo = "https://i.ibb.co/9mVkhnkF/Screenshot-2026-08-03-103320.png";

  var block4 = "";
  if (v.premium && v.premium.trim() !== "") {
    var pUp = v.premium.toUpperCase();
    var pDesc = pUp.indexOf("SISHU") > -1 || pUp.indexOf("SHISHU") > -1 ? "Providing crucial child Aadhaar enrollment services through <b>Sishu Aadhaar</b>."
      : (pUp.indexOf("UCL") > -1 ? "Specializing in demographic updates through <b>UCL (Update Client Lite)</b>."
      : (pUp.indexOf("STAMP") > -1 ? "Providing essential documentation services through <b>E-Stamp papers</b>."
      : "Going above and beyond standard offerings with specialized premium services."));
    block4 = "<div style='background:#f0f9ff; padding:12px 18px; border-left:5px solid #0284c7; margin-bottom:12px; border-radius:6px; position:relative; z-index:10;'><h4 style='margin:0 0 6px 0; color:#0369a1; font-size:15px;'>Specialized Premium Service: " + v.premium + "</h4><p style='margin:0; text-align:justify; line-height:1.5; font-size:13.5px; color:#0f172a;'>" + pDesc + "</p></div>";
  }

  var block2 = "";
  if (totalTxns > 0) {
    block2 = "<div style='position:relative; z-index:10;'><p style='text-align:justify; line-height:1.5; font-size:14.5px; color:#334155; margin-bottom:10px;'>During <b>" + periodText + "</b>, this center successfully completed <b>" + totalTxns.toLocaleString('en-IN') + " transactions</b>:</p><div style='margin-left:10px;'>" +
      (csc > 0 ? "<div style='margin-bottom:8px;'><h4 style='color:#1e3c72; margin:0 0 2px 0; font-size:15px;'>E-Governance &amp; B2C Services (" + csc.toLocaleString('en-IN') + " Txns)</h4><p style='font-size:13.5px; color:#475569; margin:0;'>Acting as the primary touchpoint for essential G2C and B2C services.</p></div>" : "") +
      (digi > 0 ? "<div style='margin-bottom:8px;'><h4 style='color:#d69e2e; margin:0 0 2px 0; font-size:15px;'>Financial Inclusion via DigiPay (" + digi.toLocaleString('en-IN') + " Txns)</h4><p style='font-size:13.5px; color:#475569; margin:0;'>Facilitating seamless rural banking via AEPS and Micro-ATM.</p></div>" : "") +
      (irctc > 0 ? "<div style='margin-bottom:8px;'><h4 style='color:#e53e3e; margin:0 0 2px 0; font-size:15px;'>IRCTC Ticketing Services (" + irctc.toLocaleString('en-IN') + " Txns)</h4><p style='font-size:13.5px; color:#475569; margin:0;'>Providing fast and reliable train ticket booking services.</p></div>" : "") +
      (ins > 0 ? "<div style='margin-bottom:8px;'><h4 style='color:#38a169; margin:0 0 2px 0; font-size:15px;'>Insurance Services (" + ins.toLocaleString('en-IN') + " Txns)</h4><p style='font-size:13.5px; color:#475569; margin:0;'>Safeguarding families with timely insurance enrollment.</p></div>" : "") +
    "</div></div>";
  }

  var htmlFlow = "<div id='pdf-master' style='width:800px; height:1130px; background:#fff; position:relative; padding:25px; box-sizing:border-box; border:8px solid #1e3c72; font-family:sans-serif; display:flex; flex-direction:column;'>" +
    "<div style='flex-grow:1; border:3px solid #d69e2e; padding:20px; box-sizing:border-box; position:relative; display:flex; flex-direction:column;'>" +
      "<div style='display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; padding:10px 15px; background:#fff; border:1px solid #f1f5f9;'><img src='" + cscLogo + "' crossorigin='anonymous' style='height:50px; object-fit:contain;'><img src='" + diLogo + "' crossorigin='anonymous' style='height:50px; object-fit:contain; mix-blend-mode:darken;'></div>" +
      "<div style='text-align:center; margin-bottom:12px;'><div style='display:inline-block; background:#1e3c72; color:#ecc94b; border:2px solid #ecc94b; padding:6px 25px; font-size:20px; font-weight:900; letter-spacing:3px; border-radius:4px;'>SUCCESS STORY</div><div style='font-size:11px; font-weight:900; color:#1e3c72; letter-spacing:4px; margin-top:5px;'>DIGITAL EMPOWERMENT INITIATIVE</div></div>" +
      "<div style='text-align:center; margin-bottom:12px; background:#f8fafc; padding:10px; border-top:3px solid #d69e2e; border-bottom:3px solid #d69e2e;'><div style='font-size:22px; font-weight:900; color:#1e3c72; text-transform:uppercase;'>" + v.vleName + "</div><div style='margin-top:5px;'><span style='font-size:12px; font-weight:900; color:#0369a1; background:#e0f2fe; padding:4px 12px; border-radius:12px;'>CSC ID: " + v.vleId + "</span></div></div>" +
      "<p style='text-align:justify; line-height:1.5; font-size:14.5px; color:#334155; margin-bottom:12px;'>Meet <b>" + v.vleName + "</b>, an inspiring Village Level Entrepreneur (VLE) operating a dynamic Common Service Centre in <b>" + fullAddress + "</b>. Joining the Digital India initiative on <b>" + joinDateText + "</b>, they have transformed their center into a crucial hub for digital empowerment.</p>" +
      block2 + block3 + block4 +
      "<div style='margin-top:auto; padding-top:12px; border-top:2px dashed #cbd5e1;'><p style='font-size:13.5px; color:#334155; margin:0 0 6px 0;'>The remarkable commitment shown by <b>" + v.vleName + "</b> highlights the true spirit of the CSC ecosystem. <b>Team CSC Visakhapatnam</b> expresses its deepest gratitude for their outstanding performance.</p></div>" +
      "<div style='text-align:right; margin-top:15px;'><div style='width:180px; height:3px; background:#d69e2e; margin:0 0 6px auto;'></div><div style='font-size:16px; font-weight:900; color:#1e3c72;'>TEAM CSC</div><div style='font-size:10px; font-weight:900; color:#718096; letter-spacing:4px; margin-top:2px;'>VISAKHAPATNAM</div></div>" +
    "</div></div>";

  var tempDiv = document.createElement('div');
  tempDiv.style.cssText = 'position:absolute; top:0; left:0; z-index:-9999; display:flex;';
  tempDiv.innerHTML = htmlFlow;
  document.body.appendChild(tempDiv);
  window.scrollTo(0, 0);

  setTimeout(function() {
    html2canvas(document.getElementById('pdf-master'), { scale: 2, useCORS: true, backgroundColor: '#ffffff' }).then(function(canvas) {
      var pdf = new window.jspdf.jsPDF('p', 'mm', 'a4');
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, 210, 297);
      pdf.save("Success_Story_" + v.vleName.replace(/\s+/g, '_') + ".pdf");
      document.body.removeChild(tempDiv);
      if (loader) loader.style.display = 'none';
      showBeautifulToast("Success Story Generated Successfully! 🎉", false);
    }).catch(function(err) {
      if (document.body.contains(tempDiv)) document.body.removeChild(tempDiv);
      if (loader) loader.style.display = 'none';
      alert("Error: " + err.message);
    });
  }, 150);
}

// ============================================================
// 9. SERVICE RANKINGS / TOP PERFORMERS (MULTI-SELECT & HD REPORT)
// ============================================================
window._rankSubFilter = 'ALL';
window._rankIsAdmin = false;
window._lastRankingCompareData = null;

function getPrevMonthStrForRank(monthStr) {
  if (!monthStr || monthStr === 'FY') return '';
  var parts = monthStr.trim().split(/\s+/);
  if (parts.length !== 2) return '';
  var mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var idx = -1;
  for (var i = 0; i < 12; i++) {
    if (mNames[i].toLowerCase() === parts[0].toLowerCase().slice(0, 3)) { idx = i; break; }
  }
  var yr = parseInt(parts[1], 10);
  if (idx === -1 || isNaN(yr)) return '';
  idx--;
  if (idx < 0) { idx = 11; yr--; }
  return mNames[idx] + " " + yr;
}

function syncRankCompareDropdown(autoPickPrev) {
  var mainSel = document.getElementById('rankingMonthSelect');
  var cmpSel = document.getElementById('rankingCompareMonthSelect');
  if (!mainSel || !cmpSel) return;

  if (cmpSel.options.length <= 1) {
    var optHtml = '<option value="OFF">-- No Compare --</option>';
    for (var i = 0; i < mainSel.options.length; i++) {
      var val = mainSel.options[i].value;
      var txt = mainSel.options[i].text;
      if (val && val !== 'FY') optHtml += '<option value="' + val + '">' + txt + '</option>';
    }
    cmpSel.innerHTML = optHtml;
  }

  if (autoPickPrev) {
    var curVal = mainSel.value;
    if (!curVal || curVal === 'FY') { cmpSel.value = 'OFF'; return; }
    var prevTarget = getPrevMonthStrForRank(curVal).toLowerCase();
    var matched = '';
    for (var j = 0; j < cmpSel.options.length; j++) {
      if (cmpSel.options[j].value.toLowerCase() === prevTarget) { matched = cmpSel.options[j].value; break; }
    }
    cmpSel.value = matched || 'OFF';
  }
}

function onRankMonthChange(isAdmin) {
  syncRankCompareDropdown(true);
  generateRankings(isAdmin);
}

function setRankingSubFilter(filterType) {
  window._rankSubFilter = filterType;
  generateRankings(window._rankIsAdmin);
}

function resetRankingFilters(isAdmin) {
  clearMultiSelect(['rankDistrictSelect', 'rankMandalSelect']);
  if (document.getElementById('rankingServiceSelect')) document.getElementById('rankingServiceSelect').value = '';
  window._rankSubFilter = 'ALL';
  syncRankCompareDropdown(true);
  generateRankings(isAdmin);
}

function getVleServiceMonthStats(rawJson, srv, mVal) {
  var txn = 0, amt = 0;
  if (!rawJson || !mVal || mVal === 'OFF') return { txn: 0, amt: 0 };

  if (rawJson.months && Array.isArray(rawJson.services)) {
    var searchMonth = mVal;
    if (mVal !== 'FY') {
      rawJson.months.forEach(function(rm) { if (rm && rm.toLowerCase() === mVal.toLowerCase()) searchMonth = rm; });
    }
    rawJson.services.forEach(function(item) {
      if (item && item.service === srv) {
        if (mVal === 'FY') {
          txn += Number(item.fyTxn) || 0;
          amt += Number(item.fyAmt) || 0;
        } else if (item.monthData && item.monthData[searchMonth]) {
          var md = item.monthData[searchMonth];
          txn += Number(md.txn !== undefined ? md.txn : md.txns) || 0;
          amt += Number(md.amt !== undefined ? md.amt : md.amount) || 0;
        }
      }
    });
  } else if (Array.isArray(rawJson)) {
    rawJson.forEach(function(item) {
      if (item && item.service === srv) {
        txn += Number(item.txns || item.txn) || 0;
        amt += Number(item.amount || item.amt) || 0;
      }
    });
  }
  return { txn: txn, amt: amt };
}

function renderServiceRankings(isAdmin) {
  window._rankIsAdmin = !!isAdmin;
  window._rankSubFilter = 'ALL';
  window._lastRankingCompareData = null;

  var contentDiv = document.getElementById('dynamic-content');
  var srcData = isAdmin ? cachedAdminData.allVLEs : cachedData.allVLEs;
  if (!srcData || srcData.length === 0) { contentDiv.innerHTML = "<div>No data available for rankings.</div>"; return; }

  var uniqueServices = [], uniqueDistricts = [];
  srcData.forEach(function(v) {
    if (v.district && uniqueDistricts.indexOf(v.district) === -1) uniqueDistricts.push(v.district);
    var rawJson = safeParseJSON(v.serviceDetails);
    var list = (rawJson && rawJson.services) ? rawJson.services : (Array.isArray(rawJson) ? rawJson : []);
    list.forEach(function(s) { if (s.service && uniqueServices.indexOf(s.service) === -1) uniqueServices.push(s.service); });
  });
  uniqueServices.sort();
  uniqueDistricts.sort();

  var admStr = isAdmin ? 'true' : 'false';
  var html = '<div class="dash-header">' + getHeaderWithSync() + '</div>' +
    '<div class="section-headline headline-search" style="border-color: #f6ad55; color: #dd6b20; flex-wrap:wrap; gap:10px;">' +
      '<div class="title-text"><i class="fa-solid fa-trophy" style="margin-right:10px;"></i> Top Performers</div>' +
      '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
        '<button onclick="downloadRankingCompareImage()" class="btn-action-gray" style="background:linear-gradient(135deg,#6366f1,#4f46e5); color:#fff; border:none; font-weight:700;"><i class="fa-solid fa-chart-column"></i> Compare Report (HD)</button>' +
        '<button onclick="exportGlobalCSV()" class="btn-action-gray"><i class="fa-solid fa-download"></i> Export Data</button>' +
      '</div></div>' +
    '<div style="background:#fff; padding:18px 20px; border-radius:15px; box-shadow:0 4px 15px rgba(30,60,114,0.03); border:1px solid #edf2f7; margin-bottom:20px; display:flex; gap:12px; align-items:flex-end; flex-wrap:wrap;">' +
      '<div style="flex:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">DISTRICT</label><select id="rankDistrictSelect" onchange="generateRankings(' + admStr + ')" class="modern-search" style="padding:10px; border-radius:8px; width:100%;"><option value="">-- All Districts --</option>' +
        uniqueDistricts.map(function(d) { return '<option value="' + d + '">' + d + '</option>'; }).join('') + '</select></div>' +
      '<div style="flex:1; min-width:130px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">MANDAL</label><select id="rankMandalSelect" onchange="generateRankings(' + admStr + ')" class="modern-search" style="padding:10px; border-radius:8px; width:100%;"><option value="">-- All Mandals --</option></select></div>' +
      '<div style="flex:1; min-width:135px;"><label style="font-weight:800; color:#2b6cb0; font-size:11px; margin-bottom:5px; display:block;">MONTH TXNS</label>' + getMonthDropdownHtml('rankingMonthSelect', 'onRankMonthChange(' + admStr + ')', srcData) + '</div>' +
      '<div style="flex:1; min-width:140px;"><label style="font-weight:800; color:#c2410c; font-size:11px; margin-bottom:5px; display:block;">COMPARE WITH</label><select id="rankingCompareMonthSelect" onchange="generateRankings(' + admStr + ')" class="modern-search" style="padding:10px; border-radius:8px; width:100%; border:1px solid #fed7aa; background-color:#fff7ed; color:#9a3412; font-weight:700;"><option value="OFF">-- No Compare --</option></select></div>' +
      '<div style="flex:2; min-width:210px;"><label style="font-weight:800; color:#4a5568; font-size:11px; margin-bottom:5px; display:block;">SERVICE</label><select id="rankingServiceSelect" onchange="generateRankings(' + admStr + ')" class="modern-search" style="padding:10px; border-radius:8px; width:100%;"><option value="">-- Choose a Service --</option>' +
        uniqueServices.map(function(s) { return '<option value="' + s + '">' + s + '</option>'; }).join('') + '</select></div>' +
      '<button onclick="resetRankingFilters(' + admStr + ')" class="btn-action-gray" title="Reset Filters" style="padding:10px 14px; border-radius:8px;"><i class="fa-solid fa-rotate-right"></i></button>' +
    '</div><div id="ranking-results-area"><div style="text-align:center; padding:40px; background:#fff; border-radius:15px; color:#94a3b8; font-weight:600; border:1px dashed #cbd5e1;">Select a service to view Top VLEs &amp; Month-on-Month Comparison.</div></div>';

  contentDiv.innerHTML = html;
  syncRankCompareDropdown(true);
  currentExportData = [];
}

function buildGrowthPillHtml(currVal, prevVal, isCurrency, compareMonth) {
  var diff = currVal - prevVal;
  var pctText = prevVal > 0 ? (' (' + (diff > 0 ? '+' : '') + Math.round((diff / prevVal) * 100) + '%)') : (currVal > 0 ? ' (NEW)' : '');
  var absStr = isCurrency ? ('₹' + Number(Math.abs(Math.round(diff))).toLocaleString('en-IN')) : Number(Math.abs(diff)).toLocaleString('en-IN');
  var shortCmp = compareMonth ? compareMonth.split(' ')[0] : 'Prev';

  if (diff > 0) return '<div style="margin-top:6px;"><span style="display:inline-block; background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:2px 8px; border-radius:20px; font-size:11px; font-weight:800;">▲ +' + absStr + pctText + ' vs ' + shortCmp + '</span></div>';
  if (diff < 0) return '<div style="margin-top:6px;"><span style="display:inline-block; background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5; padding:2px 8px; border-radius:20px; font-size:11px; font-weight:800;">▼ -' + absStr + pctText + ' vs ' + shortCmp + '</span></div>';
  return '<div style="margin-top:6px;"><span style="display:inline-block; background:#f1f5f9; color:#475569; border:1px solid #cbd5e1; padding:2px 8px; border-radius:20px; font-size:11px; font-weight:700;">— Same as ' + shortCmp + '</span></div>';
}

function sendRankingDroppedWaAlerts() {
  var d = window._lastRankingCompareData;
  if (!d || !d.droppedOnlyList || d.droppedOnlyList.length === 0) { showToast("పంపడానికి Dropped VLEs ఎవరూ లేరు!"); return; }
  var list = d.droppedOnlyList;

  showModalAlert("Dropped Top Performers Alert", d.compareMonth + " లో " + d.service + " చేసి " + d.month + " లో 0 ఉన్న " + list.length + " VLE(s) కు ఆటోమేటిక్‌గా WhatsApp మెసేజ్ పంపాలా?", false, function() {
    var payload = list.map(function(r) {
      var mob = String(r.mobile || "").replace(/\D/g, "");
      if (mob.length > 10) mob = mob.slice(-10);
      var amtPart = r.prevAmt > 0 ? (" మరియు ₹" + Number(Math.round(r.prevAmt)).toLocaleString('en-IN') + " వ్యాపారం") : "";
      return {
        vleId: r.vleId || "", name: r.vleName || "VLE", mandal: r.mandal || "",
        mobile: mob.length === 10 ? mob : String(r.mobile || "").trim(),
        msg: "నమస్కారం *" + r.vleName + "* గారు,\n\nమీరు *" + d.compareMonth + "* లో *" + d.service + "* సర్వీస్ లో *" + r.prevTxn + "* లావాదేవీలు" + amtPart + " చేసి మంచి ప్రదర్శన కనబరిచారు. కానీ *" + d.month + "* లో ఈ సర్వీస్ లో ఇంకా ఎలాంటి ట్రాన్సాక్షన్స్ జరగలేదని గమనించాము.\n\nదయచేసి వెంటనే *" + d.service + "* సర్వీస్ లో ట్రాన్సాక్షన్స్ ప్రారంభించి *స్క్రీన్ షాట్ మాకు షేర్ చేయవలెను*.\n\nRegards,\n*" + currentEmp + "*\nDistrict Manager, CSC\nVisakhapatnam"
      };
    });
    var blob = new Blob([JSON.stringify(payload)], { type: "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = "csc_wa_batch_" + Date.now() + ".json";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 2000);
    showToast(payload.length + " Dropped VLEs బ్యాచ్ పంపబడింది! WhatsApp లో ఆటో-సెండ్ అవుతోంది...");
  });
}

function generateRankings(isAdmin) {
  window._rankIsAdmin = !!isAdmin;
  var srv = document.getElementById('rankingServiceSelect') ? document.getElementById('rankingServiceSelect').value : "";
  var monthVal = document.getElementById('rankingMonthSelect') ? document.getElementById('rankingMonthSelect').value : "";
  var cmpDd = document.getElementById('rankingCompareMonthSelect');
  var compareVal = cmpDd ? cmpDd.value : "OFF";
  if (compareVal === monthVal || monthVal === 'FY') compareVal = "OFF";
  var isCompare = !!(compareVal && compareVal !== "OFF");

  var distVals = getMultiValsLower('rankDistrictSelect');
  var mandalDd = document.getElementById('rankMandalSelect');
  var resDiv = document.getElementById('ranking-results-area');
  var srcData = isAdmin ? cachedAdminData.allVLEs : cachedData.allVLEs;

  if (mandalDd && srcData) {
    var validMandals = [];
    srcData.forEach(function(v) {
      if (hasMultiMatch(distVals, v.district) && v.mandal && validMandals.indexOf(v.mandal) === -1) validMandals.push(v.mandal);
    });
    validMandals.sort();
    var prevSig = mandalDd.getAttribute('data-mandal-sig') || '';
    var newSig = validMandals.join('|');
    if (prevSig !== newSig) {
      mandalDd.setAttribute('data-mandal-sig', newSig);
      mandalDd.innerHTML = '<option value="">-- All Mandals --</option>' + validMandals.map(function(m) {
        return '<option value="' + m + '">' + m + '</option>';
      }).join('');
      if (typeof mandalDd._msSyncUI === 'function') mandalDd._msSyncUI();
    }
  }

  var mandalVals = getMultiValsLower('rankMandalSelect');
  var distLabel = getMultiLabel('rankDistrictSelect', 'All Districts');
  var mandalLabel = getMultiLabel('rankMandalSelect', '');

  if (!srv) {
    window._lastRankingCompareData = null;
    resDiv.innerHTML = '<div style="text-align:center; padding:40px; color:#94a3b8; background:#fff; border-radius:15px; border:1px dashed #cbd5e1;">Select a service to view Top VLEs &amp; Month-on-Month Comparison.</div>';
    return;
  }

  var isIns = srv.toUpperCase().indexOf("INSURANCE") !== -1;
  var allCombined = [];
  var currActiveCount = 0, currTotalTxns = 0, currTotalAmt = 0;
  var prevActiveCount = 0, prevTotalTxns = 0, prevTotalAmt = 0;

  srcData.forEach(function(v) {
    if (!hasMultiMatch(distVals, v.district)) return;
    if (!hasMultiMatch(mandalVals, v.mandal)) return;
    var rawJson = safeParseJSON(v.serviceDetails);
    var cur = getVleServiceMonthStats(rawJson, srv, monthVal);
    var prv = isCompare ? getVleServiceMonthStats(rawJson, srv, compareVal) : { txn: 0, amt: 0 };
    var hasCurr = cur.txn > 0 || cur.amt > 0;
    var hasPrev = isCompare && (prv.txn > 0 || prv.amt > 0);
    if (hasCurr) { currActiveCount++; currTotalTxns += cur.txn; currTotalAmt += cur.amt; }
    if (hasPrev) { prevActiveCount++; prevTotalTxns += prv.txn; prevTotalAmt += prv.amt; }
    if (hasCurr || hasPrev) {
      allCombined.push({
        vleId: v.vleId, vleName: v.vleName, district: v.district || "", mandal: v.mandal || "", mobile: v.mobile || "",
        txn: cur.txn, amt: cur.amt, prevTxn: prv.txn, prevAmt: prv.amt,
        txnDiff: cur.txn - prv.txn, amtDiff: cur.amt - prv.amt,
        metricDiff: isIns ? (cur.amt - prv.amt) : (cur.txn - prv.txn),
        currRank: 0, prevRank: 0, badge: getVleTypeBadge(v.vleType), opData: v.opData
      });
    }
  });

  var currSorted = allCombined.filter(function(x) { return x.txn > 0 || x.amt > 0; }).sort(function(a, b) { return isIns ? (b.amt - a.amt) : (b.txn - a.txn); });
  currSorted.forEach(function(item, i) { item.currRank = i + 1; });

  if (isCompare) {
    var prevSorted = allCombined.filter(function(x) { return x.prevTxn > 0 || x.prevAmt > 0; }).sort(function(a, b) { return isIns ? (b.prevAmt - a.prevAmt) : (b.prevTxn - a.prevTxn); });
    prevSorted.forEach(function(item, i) { item.prevRank = i + 1; });
  }

  if (allCombined.length === 0) {
    window._lastRankingCompareData = null;
    resDiv.innerHTML = '<div style="text-align:center; padding:30px; background:#fff; border-radius:15px; color:#718096; font-weight:600;">No VLEs found for this service in selected location/month.</div>';
    return;
  }

  var risersList = allCombined.filter(function(x) { return isCompare && x.metricDiff > 0; }).sort(function(a, b) { return b.metricDiff - a.metricDiff; });
  var droppedOnlyList = allCombined.filter(function(x) { return isCompare && (x.prevTxn > 0 || x.prevAmt > 0) && x.txn === 0 && x.amt === 0; }).sort(function(a, b) { return isIns ? (b.prevAmt - a.prevAmt) : (b.prevTxn - a.prevTxn); });
  var fallersList = allCombined.filter(function(x) { return isCompare && (x.txn > 0 || x.amt > 0) && x.metricDiff < 0; }).sort(function(a, b) { return a.metricDiff - b.metricDiff; });
  var allFallersForReport = allCombined.filter(function(x) { return isCompare && x.metricDiff < 0; }).sort(function(a, b) { return a.metricDiff - b.metricDiff; });
  var newEntriesList = allCombined.filter(function(x) { return isCompare && x.prevTxn === 0 && x.prevAmt === 0 && (x.txn > 0 || x.amt > 0); }).sort(function(a, b) { return isIns ? (b.amt - a.amt) : (b.txn - a.txn); });

  if (!isCompare) window._rankSubFilter = 'ALL';
  var activeSub = window._rankSubFilter || 'ALL';
  var displayList = currSorted;
  if (isCompare) {
    if (activeSub === 'DROPPED') displayList = droppedOnlyList;
    else if (activeSub === 'RISERS') displayList = risersList;
    else if (activeSub === 'FALLERS') displayList = fallersList;
    else if (activeSub === 'NEW') displayList = newEntriesList;
  }

  window._lastRankingCompareData = {
    service: srv, month: monthVal, compareMonth: isCompare ? compareVal : '', isCompare: isCompare, isIns: isIns,
    location: mandalLabel ? (distLabel + ' › ' + mandalLabel) : distLabel,
    currVles: currActiveCount, prevVles: prevActiveCount, currTxns: currTotalTxns, prevTxns: prevTotalTxns,
    currAmt: currTotalAmt, prevAmt: prevTotalAmt, topPerformers: currSorted.slice(0, 10),
    topRisers: risersList.slice(0, 5), topFallers: allFallersForReport.slice(0, 5), droppedOnlyList: droppedOnlyList
  };

  currentExportFilename = "Rankings_" + srv.replace(/\s+/g, "_") + "_" + (activeSub !== 'ALL' ? (activeSub + "_") : "") + monthVal.replace(/\s+/g, "_") + (isCompare ? ("_vs_" + compareVal.replace(/\s+/g, "_")) : "");
  currentExportData = isCompare
    ? [["Rank", "Prev Rank", "Rank Change", "VLE ID", "VLE Name", "District", "Mandal", "Service", "Prev Txns (" + compareVal + ")", "Curr Txns (" + monthVal + ")", "Txn Growth", "Prev Amt", "Curr Amt", "Amt Growth"]]
    : [["Rank", "VLE ID", "VLE Name", "District", "Mandal", "Service", "Txns", "Amount"]];

  var html = '<div style="display:flex; gap:15px; margin-bottom:15px; flex-wrap:wrap;">' +
    '<div style="flex:1; min-width:190px; background:#f8fafc; border:1px solid #e2e8f0; border-left:4px solid #3b82f6; padding:15px 18px; border-radius:12px;"><div style="font-size:11px; color:#64748b; font-weight:800; text-transform:uppercase;">Selected Service</div><div style="font-size:15px; color:#0f172a; font-weight:800; margin-top:4px;">' + srv + '</div><div style="margin-top:6px;"><span style="display:inline-block; background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; padding:2px 8px; border-radius:20px; font-size:11px; font-weight:700;">' + (isCompare ? (monthVal + ' vs ' + compareVal) : monthVal) + '</span></div></div>' +
    '<div style="flex:1; min-width:175px; background:#f0fdf4; border:1px solid #bbf7d0; border-left:4px solid #10b981; padding:15px 18px; border-radius:12px;"><div style="font-size:11px; color:#047857; font-weight:800; text-transform:uppercase;">Active VLEs</div><div style="font-size:24px; color:#059669; font-weight:900; margin-top:2px;">' + currActiveCount + ' <span style="font-size:12px; font-weight:700; color:#10b981;">Members</span></div>' +
      (isCompare ? ('<div onclick="setRankingSubFilter(\'DROPPED\')" style="cursor:pointer;">' + buildGrowthPillHtml(currActiveCount, prevActiveCount, false, compareVal) + '</div>' + (droppedOnlyList.length > 0 ? '<div onclick="setRankingSubFilter(\'DROPPED\')" style="margin-top:4px; font-size:11px; font-weight:800; color:#b91c1c; cursor:pointer; text-decoration:underline;">Dropped (0 Txns): ' + droppedOnlyList.length + ' &rarr;</div>' : '')) : '') + '</div>' +
    '<div style="flex:1; min-width:175px; background:#fffbeb; border:1px solid #fef08a; border-left:4px solid #eab308; padding:15px 18px; border-radius:12px;"><div style="font-size:11px; color:#a16207; font-weight:800; text-transform:uppercase;">Total Transactions</div><div style="font-size:24px; color:#ca8a04; font-weight:900; margin-top:2px;">' + Number(currTotalTxns).toLocaleString('en-IN') + ' <span style="font-size:12px; font-weight:700; color:#eab308;">Txns</span></div>' + (isCompare ? buildGrowthPillHtml(currTotalTxns, prevTotalTxns, false, compareVal) : '') + '</div>' +
    '<div style="flex:1; min-width:175px; background:#eff6ff; border:1px solid #bfdbfe; border-left:4px solid #2563eb; padding:15px 18px; border-radius:12px;"><div style="font-size:11px; color:#1d4ed8; font-weight:800; text-transform:uppercase;">Total Amount</div><div style="font-size:24px; color:#2563eb; font-weight:900; margin-top:2px;">₹' + Number(Math.round(currTotalAmt)).toLocaleString('en-IN') + '</div>' + (isCompare ? buildGrowthPillHtml(currTotalAmt, prevTotalAmt, true, compareVal) : '') + '</div></div>';

  if (isCompare) {
    var makePill = function(key, icon, label, cnt, actBg, actBdr, col) {
      var isA = (activeSub === key);
      return '<button onclick="setRankingSubFilter(\'' + key + '\')" style="padding:8px 14px; border-radius:25px; font-size:12px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:6px; ' + (isA ? ('background:' + actBg + '; color:#fff; border:2px solid ' + actBdr + ';') : ('background:#fff; color:' + col + '; border:1px solid #cbd5e1;')) + '"><i class="' + icon + '"></i> ' + label + ' <span style="background:' + (isA ? 'rgba(255,255,255,0.25)' : '#f1f5f9') + '; color:' + (isA ? '#fff' : '#334155') + '; padding:1px 7px; border-radius:12px; font-size:11px;">' + cnt + '</span></button>';
    };
    html += '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px; background:#f8fafc; padding:10px 14px; border-radius:12px; border:1px solid #e2e8f0;"><div style="display:flex; gap:8px; flex-wrap:wrap;">' +
      makePill('ALL', 'fa-solid fa-trophy', 'All Top', currSorted.length, '#2563eb', '#1d4ed8', '#1e40af') +
      makePill('DROPPED', 'fa-solid fa-user-xmark', 'Dropped (0 Txns)', droppedOnlyList.length, '#dc2626', '#991b1b', '#b91c1c') +
      makePill('RISERS', 'fa-solid fa-arrow-trend-up', 'Top Risers', risersList.length, '#16a34a', '#15803d', '#15803d') +
      makePill('FALLERS', 'fa-solid fa-arrow-trend-down', 'Low Txns', fallersList.length, '#d97706', '#b45309', '#b45309') +
      makePill('NEW', 'fa-solid fa-star', 'New Entries', newEntriesList.length, '#7c3aed', '#6d28d9', '#6d28d9') +
      '</div>' + (activeSub === 'DROPPED' && droppedOnlyList.length > 0 ? '<button onclick="sendRankingDroppedWaAlerts()" style="background:#16a34a; color:#fff; border:none; padding:8px 14px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer;"><i class="fa-brands fa-whatsapp" style="margin-right:5px;"></i>Send Dropped Alerts (' + droppedOnlyList.length + ')</button>' : '') + '</div>';
  }

  if (displayList.length === 0) {
    resDiv.innerHTML = html + '<div style="text-align:center; padding:35px; background:#fff; border-radius:14px; color:#64748b; font-weight:700; border:1px dashed #cbd5e1;">ఈ ఫిల్టర్‌లో VLEs ఎవరూ లేరు.</div>';
    return;
  }

  html += '<div class="table-responsive-wrapper custom-scrollbar"><table class="excel-table"><thead><tr><th style="width:75px; text-align:center;">Rank</th><th>VLE Details</th><th>Location</th>' +
    (isCompare ? ('<th style="text-align:center; color:#64748b;">Prev (' + compareVal + ')</th><th style="text-align:center; color:#1e3c72;">Current (' + monthVal + ')</th><th style="text-align:center; width:155px;">Growth</th>') : '<th style="text-align:center;">Txns / Amount</th>') +
    '<th style="text-align:center; width:130px;">Action</th></tr></thead><tbody>';

  var maxMetricVal = displayList.reduce(function(mx, it) { return Math.max(mx, isIns ? Math.max(it.amt, it.prevAmt) : Math.max(it.txn, it.prevTxn)); }, 1);

  displayList.forEach(function(r, idx) {
    var rankNum = r.currRank > 0 ? r.currRank : '-';
    if (isCompare) {
      var rcTxt = r.currRank === 0 ? 'DROPPED' : (r.prevRank === 0 ? 'NEW' : ((r.prevRank - r.currRank > 0 ? '+' : '') + (r.prevRank - r.currRank)));
      currentExportData.push([rankNum, r.prevRank || '-', rcTxt, r.vleId, r.vleName, r.district, r.mandal, srv, r.prevTxn, r.txn, r.txnDiff, r.prevAmt, r.amt, r.amtDiff]);
    } else {
      currentExportData.push([idx + 1, r.vleId, r.vleName, r.district, r.mandal, srv, r.txn, r.amt]);
    }

    var medal = r.currRank === 1 ? '🥇' : (r.currRank === 2 ? '🥈' : (r.currRank === 3 ? '🥉' : (r.currRank > 0 ? r.currRank : '—')));
    var bg = (r.txn === 0 && r.amt === 0) ? '#fff5f5' : ((activeSub === 'ALL' && r.currRank > 0 && r.currRank <= 3) ? '#fffff0' : (idx % 2 === 0 ? '#fff' : '#f8fafc'));

    var rankBadge = '';
    if (isCompare) {
      if (r.currRank === 0) rankBadge = '<div style="margin-top:3px;"><span style="background:#fee2e2; color:#b91c1c; padding:1px 6px; border-radius:6px; font-size:9px; font-weight:800;">DROPPED</span></div>';
      else if (r.prevRank === 0) rankBadge = '<div style="margin-top:3px;"><span style="background:#ede9fe; color:#6d28d9; padding:1px 6px; border-radius:6px; font-size:9px; font-weight:800;">★ NEW</span></div>';
      else {
        var rd = r.prevRank - r.currRank;
        rankBadge = rd > 0 ? '<div style="margin-top:3px;"><span style="background:#dcfce7; color:#15803d; padding:1px 6px; border-radius:6px; font-size:10px; font-weight:800;">▲ +' + rd + '</span></div>'
          : (rd < 0 ? '<div style="margin-top:3px;"><span style="background:#fee2e2; color:#b91c1c; padding:1px 6px; border-radius:6px; font-size:10px; font-weight:800;">▼ ' + rd + '</span></div>' : '<div style="margin-top:3px;"><span style="color:#94a3b8; font-size:10px;">—</span></div>');
      }
    }

    var safeSrv = srv.replace(/'/g, "\\'"), safeName = String(r.vleName || '').replace(/'/g, "\\'");
    var txShow = '<span style="color:' + (r.txn > 0 ? '#1e3c72' : '#dc2626') + '; font-size:16px; font-weight:900;">' + r.txn + '</span> <span style="font-size:11px; color:#64748b; font-weight:700;">Txns</span>' + (r.amt > 0 ? '<br><span style="color:#38a169; font-size:12px; font-weight:800;">₹' + Number(Math.round(r.amt)).toLocaleString('en-IN') + '</span>' : '');

    html += '<tr style="background-color:' + bg + ';"><td style="text-align:center; font-size:19px; font-weight:800; color:' + (r.currRank > 0 && r.currRank <= 3 ? '#d69e2e' : '#64748b') + ';">' + medal + rankBadge + '</td>' +
      '<td><b style="color:#1e293b; font-size:14px;">' + r.vleName + '</b>' + getOperatorBadge(r.opData) + '<br><span style="font-size:11px; color:#64748b; cursor:pointer;" onclick="copyText(\'' + r.vleId + '\')">ID: ' + r.vleId + '</span><div style="margin-top:4px;">' + r.badge + '</div></td>' +
      '<td>' + r.district + ' › ' + r.mandal + '</td>';

    if (isCompare) {
      var prevShow = '<span style="color:#475569; font-size:14px; font-weight:800;">' + r.prevTxn + '</span> <span style="font-size:10px; color:#94a3b8;">Txns</span>' + (r.prevAmt > 0 ? '<br><span style="color:#64748b; font-size:11px; font-weight:700;">₹' + Number(Math.round(r.prevAmt)).toLocaleString('en-IN') + '</span>' : '');
      var dVal = isIns ? r.amtDiff : r.txnDiff, pBase = isIns ? r.prevAmt : r.prevTxn, cBase = isIns ? r.amt : r.txn;
      var dStr = isIns ? ('₹' + Number(Math.abs(Math.round(dVal))).toLocaleString('en-IN')) : Number(Math.abs(dVal)).toLocaleString('en-IN');
      var pPct = pBase > 0 ? (' (' + (dVal > 0 ? '+' : '') + Math.round((dVal / pBase) * 100) + '%)') : (cBase > 0 ? ' (NEW)' : '');
      var gPill = (r.txn === 0 && r.amt === 0) ? '<span style="display:inline-block; background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5; padding:3px 9px; border-radius:20px; font-size:11px; font-weight:800;">▼ -' + dStr + ' (0 Txns)</span>'
        : (dVal > 0 ? '<span style="display:inline-block; background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:3px 9px; border-radius:20px; font-size:11px; font-weight:800;">▲ +' + dStr + pPct + '</span>'
        : (dVal < 0 ? '<span style="display:inline-block; background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5; padding:3px 9px; border-radius:20px; font-size:11px; font-weight:800;">▼ -' + dStr + pPct + '</span>'
        : '<span style="display:inline-block; background:#f1f5f9; color:#475569; padding:3px 9px; border-radius:20px; font-size:11px; font-weight:700;">— No Change</span>'));
      var pBarW = Math.min(100, Math.round((pBase / maxMetricVal) * 100));
      var cBarW = Math.min(100, Math.round((cBase / maxMetricVal) * 100));
      html += '<td style="text-align:center; background:#f8fafc;">' + prevShow + '</td><td style="text-align:center;">' + txShow + '</td>' +
        '<td style="text-align:center;">' + gPill + '<div style="margin-top:6px; padding:0 6px;"><div style="height:4px; background:#e2e8f0; border-radius:4px; overflow:hidden; margin-bottom:3px;"><div style="width:' + pBarW + '%; height:100%; background:#94a3b8;"></div></div><div style="height:5px; background:#e2e8f0; border-radius:4px; overflow:hidden;"><div style="width:' + cBarW + '%; height:100%; background:' + (dVal >= 0 ? '#10b981' : '#ef4444') + ';"></div></div></div></td>';
    } else {
      html += '<td style="text-align:center;">' + txShow + '</td>';
    }

    html += '<td style="text-align:center; width:130px;">' + ((r.txn > 0 || r.amt > 0)
      ? ('<button onclick="openWaModal(\'' + r.mobile + '\', \'' + safeName + '\', false, true, \'' + safeSrv + '\', ' + r.txn + ', ' + r.amt + ', \'' + monthVal + '\')" class="btn-wa-small" style="width:100%; margin-bottom:6px; justify-content:center; border-radius:8px;"><i class="fa-brands fa-whatsapp"></i> Appreciate</button><br><button onclick="openAppreciationPoster(\'' + safeName + '\', \'' + r.vleId + '\', \'' + r.district.replace(/'/g, "\\'") + '\', \'' + r.mandal.replace(/'/g, "\\'") + '\', \'' + safeSrv + '\', ' + r.txn + ', ' + r.amt + ', \'' + monthVal + '\')" class="btn-action-gray" style="background:#2b6cb0; color:white; width:100%; border:none; justify-content:center; border-radius:8px; font-weight:bold;"><i class="fa-solid fa-image"></i> Poster</button>')
      : ('<a href="tel:+91' + r.mobile + '" class="btn-wa-small" style="background:#ebf4ff; color:#1e3c72; border-color:#d1e3ff; width:100%; margin-bottom:6px; justify-content:center; border-radius:8px; text-decoration:none;"><i class="fa-solid fa-phone"></i> Call</a><br><button onclick="openDropoutWaModal(\'' + r.mobile + '\', \'' + safeName + '\', \'' + compareVal + ' (' + safeSrv + ')\', ' + r.prevTxn + ', ' + Math.round(r.prevAmt) + ', \'ఈ నెలలో (' + monthVal + ')\', \'' + compareVal + '\')" class="btn-wa-small" style="background:#dc2626; color:#fff; border:none; width:100%; justify-content:center; border-radius:8px;"><i class="fa-brands fa-whatsapp"></i> Follow-up</button>')) + '</td></tr>';
  });

  resDiv.innerHTML = html + '</tbody></table></div>';
}

function downloadRankingCompareImage() {
  var d = window._lastRankingCompareData;
  if (!d) { showToast("ముందుగా ఒక Service సెలెక్ట్ చేయండి!"); return; }

  var W = 1200, H = d.isCompare ? 900 : 860;
  var canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  var ctx = canvas.getContext('2d');

  var drawRR = function(x, y, w, h, r, fill, stroke) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  };
  var fitTxt = function(txt, maxW) {
    var s = String(txt || '');
    while (s.length > 3 && ctx.measureText(s).width > maxW) s = s.slice(0, -1);
    return s.length < String(txt || '').length ? (s + '...') : s;
  };

  ctx.fillStyle = '#f1f5f9'; ctx.fillRect(0, 0, W, H);
  var grad = ctx.createLinearGradient(0, 0, W, 130);
  grad.addColorStop(0, '#0f172a'); grad.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, 125);

  ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 16px Segoe UI, Arial, sans-serif';
  ctx.fillText('CSC WORKSPACE PRO  •  PERFORMANCE COMPARISON REPORT', 40, 38);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 30px Segoe UI, Arial, sans-serif';
  ctx.fillText(fitTxt(d.service, 780), 40, 78);
  ctx.fillStyle = '#cbd5e1'; ctx.font = '600 15px Segoe UI, Arial, sans-serif';
  ctx.fillText('Location: ' + d.location, 40, 106);

  drawRR(W - 330, 34, 290, 56, 12, 'rgba(255,255,255,0.14)', 'rgba(255,255,255,0.28)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a'; ctx.font = 'bold 12px Segoe UI, Arial, sans-serif';
  ctx.fillText(d.isCompare ? 'COMPARISON PERIOD' : 'REPORT PERIOD', W - 185, 55);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 18px Segoe UI, Arial, sans-serif';
  ctx.fillText(d.isCompare ? (d.compareMonth + '  →  ' + d.month) : d.month, W - 185, 79);
  ctx.textAlign = 'left';

  [
    { title: 'ACTIVE VLES', curr: d.currVles, prev: d.prevVles, isAmt: false, accent: '#10b981' },
    { title: 'TOTAL TRANSACTIONS', curr: d.currTxns, prev: d.prevTxns, isAmt: false, accent: '#f59e0b' },
    { title: 'TOTAL BUSINESS AMOUNT', curr: Math.round(d.currAmt), prev: Math.round(d.prevAmt), isAmt: true, accent: '#2563eb' }
  ].forEach(function(k, idx) {
    var cx = 40 + idx * 380, cy = 148;
    drawRR(cx, cy, 360, 122, 14, '#ffffff', '#e2e8f0');
    drawRR(cx, cy, 8, 122, 4, k.accent, null);
    ctx.fillStyle = '#64748b'; ctx.font = 'bold 13px Segoe UI, Arial, sans-serif'; ctx.fillText(k.title, cx + 24, cy + 30);
    ctx.fillStyle = '#0f172a'; ctx.font = '900 32px Segoe UI, Arial, sans-serif';
    ctx.fillText((k.isAmt ? '₹' : '') + Number(k.curr).toLocaleString('en-IN'), cx + 24, cy + 72);
    if (d.isCompare) {
      var diff = k.curr - k.prev, pct = k.prev > 0 ? Math.round((diff / k.prev) * 100) : (k.curr > 0 ? 100 : 0);
      ctx.fillStyle = diff >= 0 ? '#15803d' : '#b91c1c'; ctx.font = 'bold 13px Segoe UI, Arial, sans-serif';
      ctx.fillText((diff >= 0 ? '▲ +' : '▼ -') + (k.isAmt ? '₹' : '') + Number(Math.abs(diff)).toLocaleString('en-IN') + ' (' + (pct > 0 ? '+' : '') + pct + '%)  |  Prev: ' + (k.isAmt ? '₹' : '') + Number(k.prev).toLocaleString('en-IN'), cx + 24, cy + 104);
    }
  });

  if (d.isCompare) {
    drawRR(40, 290, 1120, 165, 14, '#ffffff', '#e2e8f0');
    ctx.fillStyle = '#1e293b'; ctx.font = 'bold 16px Segoe UI, Arial, sans-serif';
    ctx.fillText('MONTH-ON-MONTH VISUAL COMPARISON', 64, 322);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(W - 360, 309, 14, 14);
    ctx.fillStyle = '#475569'; ctx.font = 'bold 13px Segoe UI, Arial, sans-serif'; ctx.fillText(d.compareMonth, W - 340, 321);
    ctx.fillStyle = '#2563eb'; ctx.fillRect(W - 210, 309, 14, 14);
    ctx.fillStyle = '#1e3a8a'; ctx.fillText(d.month, W - 190, 321);

    [
      { label: 'Active VLEs', prev: d.prevVles, curr: d.currVles, isAmt: false },
      { label: 'Transactions', prev: d.prevTxns, curr: d.currTxns, isAmt: false },
      { label: 'Amount (₹)', prev: Math.round(d.prevAmt), curr: Math.round(d.currAmt), isAmt: true }
    ].forEach(function(bm, bi) {
      var by = 344 + bi * 35, maxV = Math.max(bm.prev, bm.curr, 1);
      ctx.fillStyle = '#334155'; ctx.font = 'bold 13px Segoe UI, Arial, sans-serif'; ctx.fillText(bm.label, 64, by + 16);
      drawRR(210, by, 680, 10, 5, '#f1f5f9', null); drawRR(210, by, Math.max(6, Math.round((bm.prev / maxV) * 680)), 10, 5, '#94a3b8', null);
      drawRR(210, by + 13, 680, 11, 5, '#f1f5f9', null); drawRR(210, by + 13, Math.max(6, Math.round((bm.curr / maxV) * 680)), 11, 5, bm.curr >= bm.prev ? '#10b981' : '#ef4444', null);
      ctx.fillStyle = '#475569'; ctx.font = 'bold 12px Segoe UI, Arial, sans-serif';
      ctx.fillText((bm.isAmt ? '₹' : '') + bm.prev.toLocaleString('en-IN') + '  →  ' + (bm.isAmt ? '₹' : '') + bm.curr.toLocaleString('en-IN'), 910, by + 17);
    });

    var drawListCard = function(x, y, w, h, title, color, bgHead, rows, isRiser) {
      drawRR(x, y, w, h, 14, '#ffffff', '#e2e8f0'); drawRR(x, y, w, 46, 12, bgHead, null);
      ctx.fillStyle = color; ctx.font = 'bold 16px Segoe UI, Arial, sans-serif'; ctx.fillText(title, x + 20, y + 29);
      if (!rows || rows.length === 0) { ctx.fillStyle = '#94a3b8'; ctx.font = '600 14px Segoe UI, Arial, sans-serif'; ctx.fillText('No VLEs in this category.', x + 20, y + 95); return; }
      rows.forEach(function(r, idx) {
        var ry = y + 62 + idx * 62;
        if (idx > 0) { ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 16, ry - 10); ctx.lineTo(x + w - 16, ry - 10); ctx.stroke(); }
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 14px Segoe UI, Arial, sans-serif'; ctx.fillText((idx + 1) + '. ' + fitTxt(r.vleName, 290), x + 20, ry + 12);
        ctx.fillStyle = '#64748b'; ctx.font = '600 12px Segoe UI, Arial, sans-serif'; ctx.fillText(fitTxt(r.mandal + ' (' + r.vleId + ')', 290), x + 36, ry + 32);
        var pV = d.isIns ? ('₹' + Math.round(r.prevAmt).toLocaleString('en-IN')) : r.prevTxn;
        var cV = d.isIns ? ('₹' + Math.round(r.amt).toLocaleString('en-IN')) : r.txn;
        var df = d.isIns ? Math.round(r.amtDiff) : r.txnDiff;
        ctx.textAlign = 'right';
        ctx.fillStyle = '#334155'; ctx.font = 'bold 13px Segoe UI, Arial, sans-serif'; ctx.fillText(pV + ' → ' + cV, x + w - 20, ry + 12);
        ctx.fillStyle = isRiser ? '#15803d' : '#b91c1c'; ctx.font = '900 14px Segoe UI, Arial, sans-serif';
        ctx.fillText((isRiser ? '▲ +' : '▼ ') + (d.isIns ? '₹' : '') + Math.abs(df).toLocaleString('en-IN'), x + w - 20, ry + 33);
        ctx.textAlign = 'left';
      });
    };
    drawListCard(40, 475, 548, 375, '▲ TOP 5 RISERS (HIGHEST GROWTH)', '#15803d', '#dcfce7', d.topRisers, true);
    drawListCard(612, 475, 548, 375, '▼ TOP 5 FALLERS / DROPPED (FOLLOW-UP)', '#b91c1c', '#fee2e2', d.topFallers, false);
  } else {
    drawRR(40, 290, 1120, 520, 14, '#ffffff', '#e2e8f0'); drawRR(40, 290, 1120, 46, 12, '#fef3c7', null);
    ctx.fillStyle = '#b45309'; ctx.font = 'bold 16px Segoe UI, Arial, sans-serif'; ctx.fillText('🏆 TOP 10 PERFORMERS (' + d.month + ')', 64, 319);
    d.topPerformers.forEach(function(r, idx) {
      var rx = 60 + (idx < 5 ? 0 : 1) * 545, ry = 358 + (idx % 5) * 86;
      drawRR(rx, ry, 525, 72, 10, '#f8fafc', '#e2e8f0');
      ctx.fillStyle = idx < 3 ? '#d97706' : '#475569'; ctx.font = '900 20px Segoe UI, Arial, sans-serif'; ctx.fillText('#' + (idx + 1), rx + 16, ry + 42);
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 15px Segoe UI, Arial, sans-serif'; ctx.fillText(fitTxt(r.vleName, 295), rx + 65, ry + 30);
      ctx.fillStyle = '#64748b'; ctx.font = '600 12px Segoe UI, Arial, sans-serif'; ctx.fillText(fitTxt(r.district + ' › ' + r.mandal, 295), rx + 65, ry + 52);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#1e3a8a'; ctx.font = '900 16px Segoe UI, Arial, sans-serif'; ctx.fillText(r.txn + ' Txns', rx + 508, ry + 32);
      ctx.fillStyle = '#15803d'; ctx.font = 'bold 13px Segoe UI, Arial, sans-serif'; ctx.fillText('₹' + Math.round(r.amt).toLocaleString('en-IN'), rx + 508, ry + 53);
      ctx.textAlign = 'left';
    });
  }

  ctx.fillStyle = '#64748b'; ctx.font = '600 13px Segoe UI, Arial, sans-serif';
  ctx.fillText('Generated on ' + new Date().toLocaleString('en-IN') + '  •  CSC e-Governance Services India Ltd', 40, H - 18);

  var link = document.createElement('a');
  link.download = 'CSC_TopPerformers_' + d.service.replace(/\s+/g, '_') + '_' + d.month.replace(/\s+/g, '_') + '.png';
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link); link.click(); document.body.removeChild(link);
  showToast("HD Comparison Report Image డౌన్‌లోడ్ అయింది!");
}

// Smooth search debounce for Admin tables
if (typeof makeItFast === 'function') {
  renderAdminDirectoryTable = makeItFast(renderAdminDirectoryTable, 300);
  filterPremiumTable = makeItFast(filterPremiumTable, 250);
}
