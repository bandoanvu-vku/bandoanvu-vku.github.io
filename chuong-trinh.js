/* Mục Chương trình dùng chung (máy chủ 20-chuong-trinh.gs + 21-4t-chuong-trinh.gs).
 * BDVCT.gan(el, { che: 'dayDu' | 'nhom' | 'danhGia', nhom: mã nhóm, hash: true })
 *   dayDu  = Danh sách + Kế hoạch chưa tạo + Đóng góp (trang /chuong-trinh/, tab Chương trình ở Giao việc)
 *   nhom   = Danh sách (+ Kế hoạch chưa tạo nếu được tạo) — tab Chương trình ở trang mỗi nhóm
 *   danhGia = chỉ bảng Đóng góp — tab Đánh giá ở trang Nội vụ
 */
(function () {
  if (window.BDVCT) return;
  var T = window.T || {
    $: function (id) { return document.getElementById(id); },
    esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
    toast: function (m, err) {
      var t = document.getElementById('bdvctToast'); if (!t) { t = document.createElement('div'); t.id = 'bdvctToast'; t.setAttribute('role', 'status');
        t.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);max-width:calc(100vw - 32px);padding:10px 16px;border-radius:10px;font-size:14px;z-index:70;display:none;color:#fff'; document.body.appendChild(t); }
      t.textContent = m; t.style.background = err ? '#b3261e' : '#1F3B6B'; t.style.display = 'block'; clearTimeout(t._h); t._h = setTimeout(function () { t.style.display = 'none'; }, err ? 7000 : 2800);
    },
    tai: function (app, action, req, nhan) {
      var daVe = false;
      return BDV.tai(action, req || {}, function (d, cu) { daVe = true; nhan(d, cu); }).catch(function (e) {
        if (daVe) T.toast('Chưa cập nhật được: ' + (e && e.message ? e.message : e), true);
        else app.innerHTML = '<div class="panel empty">Không tải được: ' + T.esc(e && e.message ? e.message : e) + '</div>';
      });
    }
  };
  var CSS_CHUNG = '.bdvct { --bg: #f4f6fa; --card: #ffffff; --line: #dfe4ec; --text: #17202e; --muted: #5d6b80; --accent: #1a56c4; --accent-soft: #e8f0fd;\n  --bad: #b3261e; --bad-soft: #fde7e5; --warn: #9a5b00; --warn-soft: #fdf0d5; --track: #e9edf3; --ok: #1baf7a; }\n.bdvct * { box-sizing: border-box; }\n.bdvct h2 { font-size: 16px; margin: 0 0 2px; }\n.bdvct .sub { color: var(--muted); font-size: 13px; }\n.bdvct .top { display: flex; gap: 12px 20px; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; margin-bottom: 14px; }\n.bdvct .ghost { background: none; border: 1px solid var(--line); border-radius: 8px; padding: 7px 12px; min-height: 38px; }\n.bdvct .ghost:hover { border-color: var(--accent); color: var(--accent); }\n.bdvct .ghost.sm { padding: 4px 10px; min-height: 32px; font-size: 13px; } .ghost.bad { color: var(--bad); }\n.bdvct .btn { border: 1px solid var(--accent); background: var(--accent); color: #fff; border-radius: 10px; padding: 8px 16px; font-weight: 600; font-size: 14px; min-height: 40px; }\n.bdvct .btn:disabled { opacity: .55; cursor: default; }\n.bdvct .panel { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 16px; margin-bottom: 14px; min-width: 0; }\n.bdvct .ph { display: flex; gap: 8px 14px; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; }\n.bdvct .empty { color: var(--muted); text-align: center; padding: 22px 8px; font-size: 14px; }\n.bdvct .note { font-size: 12.5px; color: var(--muted); }\n.bdvct .foot { margin-top: 8px; font-size: 12.5px; color: var(--muted); }\n.bdvct .busy { opacity: .5; pointer-events: none; }\n.bdvct .pill { border-radius: 999px; padding: 1px 9px; font-size: 12px; font-weight: 600; white-space: nowrap; background: var(--track); }\n.bdvct .form label { display: block; font-size: 13px; color: var(--muted); margin: 12px 0 4px; }\n.bdvct .form input, .bdvct .form select, .bdvct .form textarea { width: 100%; border: 1px solid var(--line); border-radius: 8px; padding: 8px 10px; background: var(--card); }\n.bdvct .form input:focus, .bdvct .form select:focus, .bdvct .form textarea:focus { outline: 2px solid var(--accent); outline-offset: -1px; border-color: transparent; }\n.bdvct .form input[readonly] { background: var(--track); color: var(--muted); }\n.bdvct .form textarea { min-height: 120px; resize: vertical; line-height: 1.5; }\n.bdvct .form .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; }\n.bdvct .form .acts { display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px; flex-wrap: wrap; }\n@media (max-width: 560px) { .bdvct .form .row2 { grid-template-columns: 1fr; } }\n';
  var CSS = CSS_CHUNG + '  .bdvct .tabs { display: flex; gap: 2px; overflow-x: auto; border-bottom: 1px solid var(--line); margin: 0 0 14px; }\n  .bdvct .tabs a { flex: none; padding: 9px 14px 8px; font-size: 14.5px; color: var(--muted); text-decoration: none; border-bottom: 3px solid transparent; margin-bottom: -1px; white-space: nowrap; }\n  .bdvct .tabs a[aria-selected=true] { color: var(--accent); border-bottom-color: var(--accent); font-weight: 600; }\n  .bdvct .ct-bar { display: flex; gap: 8px 12px; align-items: center; flex-wrap: wrap; margin-bottom: 12px; }\n  .bdvct .ct-bar input[type=search], .bdvct .ct-bar select { border: 1px solid var(--line); border-radius: 8px; padding: 7px 10px; background: var(--card); min-height: 38px; }\n  .bdvct .ct-bar input[type=search] { flex: 1 1 220px; }\n  .bdvct .ct-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; }\n  .bdvct .ct-the { display: block; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 14px; color: inherit; text-decoration: none; }\n  .bdvct .ct-the:hover { border-color: var(--accent); }\n  .bdvct .ct-the h3 { font-size: 15px; margin: 0 0 4px; line-height: 1.35; }\n  .bdvct .ct-s { font-size: 12.5px; color: var(--muted); }\n  .bdvct .ct-tien { height: 6px; border-radius: 99px; background: var(--track); overflow: hidden; margin: 10px 0 6px; }\n  .bdvct .ct-tien i { display: block; height: 100%; background: var(--ok); }\n  .bdvct .ct-nhomct { display: flex; gap: 4px 10px; flex-wrap: wrap; font-size: 12.5px; color: var(--muted); }\n  .bdvct .pill.ok { background: rgba(27,175,122,.14); color: #0f7a54; } .bdvct .pill.bad { background: var(--bad-soft); color: var(--bad); }\n  .bdvct .pill.cho { background: var(--warn-soft); color: var(--warn); } .bdvct .pill.mo { background: var(--accent-soft); color: var(--accent); }\n  .bdvct .pill.huy { color: var(--muted); text-decoration: line-through; }\n  .bdvct select.pill { border: 0; font: inherit; font-size: 12px; font-weight: 600; padding: 3px 22px 3px 10px; border-radius: 99px; cursor: pointer; appearance: none; -webkit-appearance: none;\n    background-image: linear-gradient(45deg, transparent 50%, currentColor 50%), linear-gradient(135deg, currentColor 50%, transparent 50%);\n    background-position: right 10px center, right 6px center; background-size: 4px 4px; background-repeat: no-repeat; }\n  html body .bdvct select.pill { width: auto; min-height: 0; height: auto; border: 0; box-shadow: none; line-height: 1.4; padding: 3px 22px 3px 10px;\n    background-image: linear-gradient(45deg, transparent 50%, currentColor 50%), linear-gradient(135deg, currentColor 50%, transparent 50%);\n    background-position: right 10px center, right 6px center; background-size: 4px 4px; background-repeat: no-repeat; }\n  html body .bdvct select.pill.cho { background-color: var(--warn-soft); color: var(--warn); } html body .bdvct select.pill.mo { background-color: var(--accent-soft); color: var(--accent); }\n  html body .bdvct select.pill.ok { background-color: rgba(27,175,122,.14); color: #0f7a54; } html body .bdvct select.pill.huy { background-color: var(--track); color: var(--muted); text-decoration: none; }\n  .bdvct .ct-ttw { position: relative; display: inline-block; } .bdvct .ct-ttw i { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); font-style: normal; font-size: 10px; pointer-events: none; }\n  .bdvct .ct-ttw.cho i { color: var(--warn); } .bdvct .ct-ttw.mo i { color: var(--accent); } .bdvct .ct-ttw.ok i { color: #0f7a54; } .bdvct .ct-ttw.huy i { color: var(--muted); }\n  .bdvct .ct-the { cursor: pointer; }\n  .bdvct table { width: 100%; border-collapse: collapse; font-size: 14px; }\n  .bdvct th, .bdvct td { padding: 9px 10px; text-align: left; border-bottom: 1px solid var(--line); vertical-align: top; }\n  .bdvct th { font-size: 12.5px; color: var(--muted); font-weight: 600; }\n  .bdvct tr:last-child td { border-bottom: 0; }\n  .bdvct .ct-tblw { overflow-x: auto; }\n  .bdvct .ct-dl { display: grid; grid-template-columns: max-content 1fr; gap: 4px 14px; font-size: 14px; margin: 10px 0 0; }\n  .bdvct .ct-dl dt { color: var(--muted); } .bdvct .ct-dl dd { margin: 0; }\n  .bdvct .ct-vb { display: flex; gap: 6px 10px; align-items: baseline; padding: 7px 0; border-top: 1px solid var(--line); font-size: 14px; flex-wrap: wrap; }\n  .bdvct .ct-vb:first-child { border-top: 0; }\n  .bdvct .ct-vb b { white-space: nowrap; }\n  .bdvct .ct-khoi { margin-top: 6px; }\n  .bdvct .ct-khoi > .ct-dau { display: flex; gap: 8px; align-items: center; justify-content: space-between; flex-wrap: wrap; margin-bottom: 8px; }\n  .bdvct .ct-khoi > .ct-dau h3 { font-size: 15px; margin: 0; }\n  .bdvct .ct-cot3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }\n  .bdvct .ct-cot { background: var(--bg); border-radius: 10px; padding: 8px; min-width: 0; }\n  .bdvct .ct-cot > .ct-t { font-size: 12px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; margin: 2px 4px 6px; }\n  .bdvct .ct-viec { background: var(--card); border: 1px solid var(--line); border-radius: 9px; padding: 9px 10px; margin-bottom: 7px; font-size: 13.5px; }\n  .bdvct .ct-viec.xong { opacity: .75; } .bdvct .ct-viec.xong .ct-ten { text-decoration: line-through; }\n  .bdvct .ct-viec.huy { opacity: .5; }\n  .bdvct .ct-viec .ct-ten { font-weight: 600; line-height: 1.35; }\n  .bdvct .ct-viec .ct-ng { display: flex; gap: 4px; flex-wrap: wrap; margin: 6px 0 4px; }\n  .bdvct .ct-chip { font-size: 12px; background: var(--accent-soft); color: var(--accent); border-radius: 99px; padding: 1px 8px; }\n  .bdvct .ct-chip.toi { background: var(--accent); color: #fff; }\n  .bdvct .ct-chip.trong { background: var(--warn-soft); color: var(--warn); }\n  .bdvct .ct-viec .ct-hd { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-top: 6px; }\n  .bdvct .ct-viec select { border: 1px solid var(--line); border-radius: 7px; padding: 3px 6px; font-size: 12.5px; background: var(--card); }\n  .bdvct .ct-lk { font-size: 12.5px; background: none; border: 0; padding: 2px 0; color: var(--accent); cursor: pointer; text-decoration: underline; }\n  .bdvct .ct-lk.bad { color: var(--bad); }\n  .bdvct .ct-chon { max-height: 220px; overflow: auto; border: 1px solid var(--line); border-radius: 8px; padding: 6px 10px; }\n  .bdvct .ct-chon label { display: flex !important; gap: 8px; align-items: center; margin: 3px 0 !important; color: var(--text) !important; font-size: 14px !important; }\n  .bdvct .ct-chon .ct-nh { font-size: 12px; color: var(--muted); margin: 8px 0 2px; font-weight: 600; }\n  .bdvct .form .ct-chk { display: flex; gap: 6px 14px; flex-wrap: wrap; }\n  .bdvct .form .ct-chk label { display: flex; gap: 6px; align-items: center; margin: 4px 0; color: var(--text); font-size: 14px; }\n  .bdvct .form .ct-chk input, .bdvct .ct-chon input { width: auto; }\n  .bdvct .ct-chips { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 6px; }\n  .bdvct .ct-chips .ct-chip button { border: 0; background: none; color: inherit; padding: 0 0 0 4px; cursor: pointer; }\n  .bdvct .ct-so { display: flex; gap: 14px; flex-wrap: wrap; margin: 4px 0 2px; }\n  .bdvct .ct-so div { font-size: 13px; color: var(--muted); } .bdvct .ct-so b { display: block; font-size: 20px; color: var(--text); }\n  .bdvct .ct-mo-rong td { background: var(--bg); }\n  .bdvct .cg-kpi { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px; }\n  .bdvct .cg-o { background: var(--card); border: 1px solid var(--line); border-left: 4px solid var(--line); border-radius: 12px; padding: 12px 14px; }\n  .bdvct .cg-o b { display: block; font-size: 24px; line-height: 1.1; } .bdvct .cg-o span { font-size: 12.5px; color: var(--muted); }\n  .bdvct .cg-o.xanh { border-left-color: var(--accent); } .bdvct .cg-o.xanh b { color: var(--accent); }\n  .bdvct .cg-o.vang { border-left-color: #e0a100; } .bdvct .cg-o.vang b { color: var(--warn); }\n  .bdvct .cg-the { background: var(--card); border: 1px solid var(--line); border-radius: 14px; margin-bottom: 14px; overflow: hidden; box-shadow: 0 1px 2px rgba(20,40,80,.04); }\n  .bdvct .cg-dau { display: flex; gap: 14px; align-items: flex-start; padding: 14px 16px; }\n  .bdvct .cg-lich { flex: none; width: 58px; text-align: center; border-radius: 10px; background: var(--accent-soft); color: var(--accent); padding: 6px 0; }\n  .bdvct .cg-lich b { display: block; font-size: 22px; line-height: 1.1; } .bdvct .cg-lich span { font-size: 11.5px; }\n  .bdvct .cg-lich.gap { background: var(--bad-soft); color: var(--bad); }\n  .bdvct .cg-tt { flex: 1 1 auto; min-width: 0; } .bdvct .cg-ten { font-size: 16px; font-weight: 700; color: var(--text); text-decoration: none; line-height: 1.35; } .bdvct .cg-ten:hover { color: var(--accent); }\n  .bdvct .cg-tien { display: flex; gap: 10px; align-items: center; margin-top: 8px; } .bdvct .cg-tien .ct-tien { flex: 1 1 auto; margin: 0; max-width: 360px; } .bdvct .cg-tien span { font-size: 12.5px; color: var(--muted); white-space: nowrap; }\n  .bdvct .cg-nhs { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; } .bdvct .cg-nh { font-size: 12px; background: var(--track); color: var(--muted); border-radius: 99px; padding: 2px 9px; } .bdvct .cg-nh.minh { background: var(--accent-soft); color: var(--accent); }\n  .bdvct .cg-mo { flex: none; font-size: 13px; white-space: nowrap; }\n  .bdvct .cg-khu { border-top: 1px solid var(--line); padding: 10px 16px 12px; background: var(--bg); } .bdvct .cg-khu.cho { background: #fffaf0; }\n  .bdvct .cg-kt { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); margin-bottom: 6px; } .bdvct .cg-khu.cho .cg-kt { color: var(--warn); }\n  .bdvct .cg-v { display: flex; gap: 10px; align-items: center; justify-content: space-between; background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px; margin-bottom: 6px; }\n  .bdvct .cg-vt { min-width: 0; } .bdvct .cg-vten { font-weight: 600; font-size: 14px; }\n  .bdvct .cg-nut { min-height: 34px; padding: 5px 14px; font-size: 13px; flex: none; }\n  .bdvct .cg-them { font-size: 13px; } .bdvct .cg-cuoi { margin: 4px 0 12px; font-size: 14px; }\n  .bdvct .cg-dgt { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 12px 16px; } .bdvct .cg-dgt .panel { border: 0; padding: 0; margin: 0; }\n  @media (max-width: 640px) { .bdvct .cg-kpi { grid-template-columns: 1fr 1fr 1fr; gap: 6px; } .bdvct .cg-o { padding: 10px; } .bdvct .cg-o b { font-size: 20px; } .bdvct .cg-mo { display: none; } .bdvct .cg-dau { gap: 10px; padding: 12px; } }\n  .bdvct .ct-chip.ct-toi { background: var(--accent); color: #fff; }\n  .bdvct details > summary { cursor: pointer; } .bdvct .ct-khac { margin-top: 8px; border-top: 1px solid var(--line); padding-top: 8px; } .bdvct .ct-khac > summary { font-weight: 600; font-size: 14px; }\n  @media (max-width: 760px) { .bdvct .ct-cot3 { grid-template-columns: 1fr; } }\n\n  .bdvct .dlg-ct { position: fixed; inset: 0; background: rgba(15,30,60,.35); display: none; align-items: flex-start; justify-content: center; padding: 40px 12px; z-index: 60; overflow: auto; }\n  .bdvct .dlg-ct.mo { display: flex; }\n  .bdvct .dlg-ct > div { background: var(--card, #fff); border-radius: 14px; padding: 18px 20px; width: min(620px, 100%); box-shadow: 0 12px 40px rgba(0,0,0,.18); }\n';
  function cssMot() { if (document.getElementById('bdvctCss')) return; var s = document.createElement('style'); s.id = 'bdvctCss'; s.textContent = CSS; document.head.appendChild(s); }
  window.BDVCT = { gan: function (app, opts) {
  opts = opts || {}; cssMot(); app.classList.add('bdvct');
  var st = { ma: '', tab: '' };
  if (opts.hash) { var h0 = decodeURIComponent(location.hash.slice(1)); if (/^CT\d+$/.test(h0)) st.ma = h0; else st.tab = h0; }
  var dlgCu = document.getElementById('bdvctDlg'); if (dlgCu) dlgCu.remove();
  var dlgBoc = document.createElement('div'); dlgBoc.id = 'bdvctDlg'; dlgBoc.className = 'bdvct'; dlgBoc.innerHTML = '<div class="dlg-ct" role="dialog" aria-modal="true"><div></div></div>'; document.body.appendChild(dlgBoc);
  var dlg = dlgBoc.firstChild, dlgNd = dlg.firstChild;
  function diaChi() { if (opts.hash) try { history.replaceState(null, '', '#' + (st.ma || st.tab)); } catch (e) {} }
  function moCt(ma) { st.ma = ma; st.tab = ''; diaChi(); ve(); try { app.scrollIntoView({ block: 'start' }); } catch (e) {} }
  var TEN = { chung: 'Việc chung', '4t': 'Truyền thông - Thông tin', 'nghiep-vu': 'Nghiệp vụ', 'csdl-csvc': 'CSDL - CSVC', 'noi-vu': 'Nội vụ' };
  var TEN_NGAN = { chung: 'Chung', '4t': '4T', 'nghiep-vu': 'Nghiệp vụ', 'csdl-csvc': 'CSDL', 'noi-vu': 'Nội vụ' };
  var esc = T.esc, D = null, loc = { tt: 'dang', q: '' }, hienHuy = false, moDong = {}, gl = { nhom: '' };
  function dm(iso) { if (!iso) return ''; var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function ngayD(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function lopTt(t) { return t === 'Hoàn thành' || t === 'Hoàn tất' ? 'ok' : t === 'Đã huỷ' ? 'huy' : t === 'Đang làm' || t === 'Đã tổ chức' ? 'mo' : 'cho'; }
  function ttCt(c) {
    if (!D.quyen.taoCt) return '<span class="pill ' + lopTt(c.trangThai) + '">' + esc(c.trangThai) + '</span>';
    return '<span class="ct-ttw ' + lopTt(c.trangThai) + '"><select class="pill ' + lopTt(c.trangThai) + '" data-ttct="' + esc(c.ma) + '" aria-label="Đổi trạng thái chương trình">' +
      D.cfg.tt.map(function (t) { return '<option' + (t === c.trangThai ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select><i aria-hidden="true">▾</i></span>';
  }
  function url(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }

  function tai() { T.tai(app, 'chuongTrinh', {}, function (d) { D = d; ve(); }); }
  function gui(req, msg) {
    app.classList.add('busy');
    return BDV.goi('luuChuongTrinh', req).then(function (d) { D = d; dongDlg(); ve(); T.toast(msg || 'Đã lưu'); })
      .catch(function (e) { T.toast(e && e.message ? e.message : String(e), true); throw e; })
      .finally(function () { app.classList.remove('busy'); });
  }

  /* ---------- khung trang ---------- */
  function ve() {
    if (!D) return;
    var h = st.ma || st.tab;
    var ct = D.ds.filter(function (c) { return c.ma === h; })[0];
    if (opts.che === 'danhGia') { app.innerHTML = '<div id="nd"></div>'; veDongGop(app.querySelector('#nd')); return; }
    if (laGon() && !ct && h !== 'tat-ca') { app.innerHTML = '<div id="nd"></div>'; veGon(app.querySelector('#nd')); return; }
    var tabs = [['', 'Danh sách']].concat(D.quyen.taoCt ? [['ke-hoach', 'Kế hoạch chưa tạo (' + D.keHoach.length + ')']] : []).concat(opts.che === 'nhom' && D.xemTatCa ? [] : [['dong-gop', D.xemTatCa ? 'Đóng góp thành viên' : 'Đóng góp của tôi']]);
    var tab = ct ? '' : (tabs.some(function (t) { return t[0] === h; }) ? h : '');
    var html = laGon() ? '<div class="tabs" hidden style="display:none !important"></div>' : '<div class="tabs" role="tablist">' + tabs.map(function (t) { return '<a role="tab" href="#" data-tabct="' + t[0] + '" aria-selected="' + (t[0] === tab && !ct) + '">' + esc(t[1]) + '</a>'; }).join('') + '</div>';
    if (D.loiTl) html += '<div class="panel note">Chưa đọc được Timeline 4T: ' + esc(D.loiTl) + '</div>';
    if (D.loiVb) html += '<div class="panel note">Chưa đọc được sổ công văn đi: ' + esc(D.loiVb) + '</div>';
    app.innerHTML = html + '<div id="nd"></div>';
    var nd = app.querySelector('#nd');
    if (laGon() && !ct) { app.querySelector('.tabs').outerHTML = '<div style="margin-bottom:10px"><a href="#" data-tabct="">← Thu gọn</a></div>'; veDs(nd); return; }
    if (ct) veChiTiet(nd, ct); else if (tab === 'ke-hoach') veKeHoach(nd); else if (tab === 'dong-gop') veDongGop(nd); else veDs(nd);
  }

  /* ---------- thu gọn cho thành viên (Trâm, 24/12/2026): chỉ chương trình đang chuẩn bị + việc nhận được ---------- */
  function laGon() { return opts.che === 'nhom' && !D.quyen.taoCt && !D.xemTatCa; }
  function nhanDuoc(v, c) {
    return !v.nguoi.length && v.trangThai !== 'Đã huỷ' && v.trangThai !== 'Hoàn thành' && c.trangThai !== 'Đã huỷ' &&
      (v.thuoc === 'chung' || D.quyen.cuaToi.indexOf(v.thuoc) > -1);
  }
  function veGon(nd) {
    var ds = D.ds.filter(function (c) { return c.trangThai === 'Đang chuẩn bị'; })
      .sort(function (a, b) { return (a.ngay || '9999') < (b.ngay || '9999') ? -1 : (a.ngay || '9999') > (b.ngay || '9999') ? 1 : 0; });
    var tongToi = 0, tongNhan = 0;
    var the = ds.map(function (c) {
      var n = demViec(c), pt = n.tong ? Math.round(n.xong / n.tong * 100) : 0, nh = c.viec.filter(function (v) { return nhanDuoc(v, c); });
      nh.sort(function (a, b) { return (a.thuoc === 'chung') - (b.thuoc === 'chung'); });
      var cuaToi = c.viec.filter(function (v) { return v.trangThai !== 'Đã huỷ' && v.trangThai !== 'Hoàn thành' && v.nguoi.indexOf(D.toi) > -1; });
      tongToi += n.toi; tongNhan += nh.length;
      var con = c.ngay ? Math.round((ngayD(c.ngay) - ngayD(D.homNay)) / 864e5) : null;
      var p = c.ngay ? c.ngay.split('-') : null;
      var lich = '<div class="cg-lich' + (con !== null && con <= 3 ? ' gap' : '') + '">' + (p ? '<b>' + p[2] + '</b><span>Th' + (+p[1]) + '</span>' : '<b>?</b><span>chưa rõ</span>') + '</div>';
      var khi = con === null ? 'Chưa có ngày tổ chức' : con === 0 ? 'Diễn ra hôm nay' : con > 0 ? 'Còn ' + con + ' ngày' : 'Đã qua ' + (-con) + ' ngày';
      var theoNhom = D.cfg.thuoc.map(function (t) { var v = c.viec.filter(function (x) { return x.thuoc === t && x.trangThai !== 'Đã huỷ'; });
        if (!v.length) return ''; var x = v.filter(function (y) { return y.trangThai === 'Hoàn thành'; }).length;
        return '<span class="cg-nh' + (D.quyen.cuaToi.indexOf(t) > -1 ? ' minh' : '') + '">' + TEN_NGAN[t] + ' <b>' + x + '/' + v.length + '</b></span>'; }).join('');
      var dong = function (v, nut) {
        return '<div class="cg-v"><div class="cg-vt"><div class="cg-vten">' + esc(v.ten) + '</div><div class="ct-s">' + TEN_NGAN[v.thuoc] + ' · ' + esc(v.gd) + ' chương trình' +
          (v.han ? ' · hạn ' + esc(dm(v.han).slice(0, 5)) : '') + '</div></div>' + nut + '</div>';
      };
      return '<div class="cg-the">' +
        '<div class="cg-dau">' + lich + '<div class="cg-tt"><a href="#" data-moct="' + esc(c.ma) + '" class="cg-ten">' + esc(c.ten) + '</a>' +
          '<div class="ct-s">' + esc(khi) + (c.so ? ' · ' + esc(c.so) : '') + (c.phuTrach ? ' · Phụ trách: ' + esc(c.phuTrach) : '') + '</div>' +
          '<div class="cg-tien"><div class="ct-tien"><i style="width:' + pt + '%"></i></div><span><b>' + pt + '%</b> · ' + n.xong + '/' + n.tong + ' việc</span></div>' +
          (theoNhom ? '<div class="cg-nhs">' + theoNhom + '</div>' : '') + '</div>' +
          '<a href="#" class="cg-mo" data-moct="' + esc(c.ma) + '">Xem chi tiết →</a></div>' +
        (cuaToi.length ? '<div class="cg-khu"><div class="cg-kt">Việc của bạn · ' + cuaToi.length + '</div>' + cuaToi.map(function (v) {
          return dong(v, '<span class="pill ' + lopTt(v.trangThai) + '">' + esc(v.trangThai) + '</span>'); }).join('') + '</div>' : '') +
        (nh.length ? '<div class="cg-khu cho"><div class="cg-kt">Cần người nhận · ' + nh.length + '</div>' + nh.slice(0, 4).map(function (v) {
          return dong(v, D.quyen.xemThu ? '<span class="ct-s">chưa có người</span>' : '<button type="button" class="btn cg-nut" data-act="nhan" data-id="' + esc(v.id) + '">' + (v.gdn ? 'Nhận nhiệm vụ' : 'Nhận việc') + '</button>'); }).join('') +
          (nh.length > 4 ? '<a href="#" class="cg-them" data-moct="' + esc(c.ma) + '">+ ' + (nh.length - 4) + ' việc khác cần người nhận</a>' : '') + '</div>' : '') +
        (!cuaToi.length && !nh.length ? '<div class="cg-khu"><div class="ct-s">Bạn chưa có việc trong chương trình này và không còn việc trống của nhóm bạn.</div></div>' : '') + '</div>';
    }).join('');
    var o = function (so, nhan, lop) { return '<div class="cg-o' + (lop ? ' ' + lop : '') + '"><b>' + so + '</b><span>' + nhan + '</span></div>'; };
    nd.innerHTML = '<div class="cg-kpi">' + o(ds.length, 'chương trình đang chuẩn bị') + o(tongToi, 'việc của bạn chưa xong', tongToi ? 'xanh' : '') +
        o(tongNhan, 'việc bạn có thể nhận', tongNhan ? 'vang' : '') + '</div>' +
      (ds.length ? the : '<div class="panel empty">Hiện không có chương trình nào đang chuẩn bị.</div>') +
      '<div class="cg-cuoi"><a href="#" data-tabct="tat-ca">Xem tất cả chương trình (cả đã tổ chức) →</a></div>' +
      '<details class="cg-dgt"><summary><b>Đóng góp của tôi</b> <span class="ct-s">— số việc bạn đã làm trong các chương trình</span></summary><div id="ctDgt" style="margin-top:10px"></div></details>';
    veDongGop(nd.querySelector('#ctDgt'));
  }

  /* ---------- danh sách ---------- */
  function viecTl(c) { var o = []; (c.tl || []).forEach(function (h) { h.viec.forEach(function (v) { if (v.nguoi || v.xong) o.push(v); }); }); return o; }
  function demViec(c) {
    var v = c.viec.filter(function (x) { return x.trangThai !== 'Đã huỷ'; }), t = viecTl(c);
    return { tong: v.length + t.length, xong: v.filter(function (x) { return x.trangThai === 'Hoàn thành'; }).length + t.filter(function (x) { return x.xong; }).length,
      trong: v.filter(function (x) { return !x.nguoi.length; }).length,
      toi: v.filter(function (x) { return x.nguoi.indexOf(D.toi) > -1 && x.trangThai !== 'Hoàn thành'; }).length + t.filter(function (x) { return x.nguoi === D.toi && !x.xong; }).length };
  }
  function veDs(nd) {
    var q = loc.q.trim().toLowerCase();
    var ds = D.ds.filter(function (c) {
      if (loc.tt === 'dang' && c.trangThai !== 'Đang chuẩn bị') return false;
      if (loc.tt === 'xong' && ['Đã tổ chức', 'Hoàn tất'].indexOf(c.trangThai) === -1) return false;
      if (loc.tt === 'toi' && !c.viec.some(function (v) { return v.trangThai !== 'Đã huỷ' && v.nguoi.indexOf(D.toi) > -1; })) return false;
      if (loc.tt !== 'huy' && c.trangThai === 'Đã huỷ') return false;
      if (loc.tt === 'huy' && c.trangThai !== 'Đã huỷ') return false;
      return !q || (c.ten + ' ' + c.so).toLowerCase().indexOf(q) > -1;
    });
    var seg = [['dang', 'Đang chuẩn bị'], ['xong', 'Đã tổ chức'], ['toi', 'Có việc của tôi'], ['tat', 'Tất cả'], ['huy', 'Đã huỷ']];
    nd.innerHTML = '<div class="ct-bar"><div class="seg" role="group">' + seg.map(function (s) { return '<button type="button" data-loc="' + s[0] + '" aria-pressed="' + (loc.tt === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div>' +
      '<input type="search" id="ctQ" placeholder="Tìm tên, số kế hoạch…" value="' + esc(loc.q) + '" aria-label="Tìm">' +
      (D.quyen.taoCt ? '<button type="button" class="btn" data-act="taoTrong">+ Tạo chương trình</button>' : '') + '</div>' +
      (ds.length ? '<div class="ct-grid">' + ds.map(theCt).join('') + '</div>'
        : '<div class="panel empty">' + (D.ds.length ? 'Không có chương trình nào khớp.' : 'Chưa có chương trình nào.' + (D.quyen.taoCt ? ' Vào tab "Kế hoạch chưa tạo" để tạo từ kế hoạch trong sổ công văn đi.' : '')) + '</div>');
  }
  function theCt(c) {
    var n = demViec(c), pt = n.tong ? Math.round(n.xong / n.tong * 100) : 0, ngay = c.ngay ? dm(c.ngay) + (c.denNgay && c.denNgay !== c.ngay ? ' – ' + dm(c.denNgay) : '') : 'Chưa có ngày tổ chức';
    var theoNhom = D.cfg.thuoc.map(function (t) { var v = c.viec.filter(function (x) { return x.thuoc === t && x.trangThai !== 'Đã huỷ'; }), tl = t === '4t' ? viecTl(c) : [];
      if (!v.length && !tl.length) return '';
      return '<span>' + TEN_NGAN[t] + ' ' + (v.filter(function (x) { return x.trangThai === 'Hoàn thành'; }).length + tl.filter(function (x) { return x.xong; }).length) + '/' + (v.length + tl.length) + '</span>'; }).join('');
    return '<div class="ct-the" role="link" tabindex="0" data-mo="' + esc(c.ma) + '"><div style="display:flex;justify-content:space-between;gap:8px"><h3>' + esc(c.ten) + '</h3><span>' + ttCt(c) + '</span></div>' +
      '<div class="ct-s">' + (c.so ? esc(c.so) + ' · ' : '') + esc(ngay) + (c.phuTrach ? ' · Phụ trách: ' + esc(c.phuTrach) : '') + '</div>' +
      '<div class="ct-tien"><i style="width:' + pt + '%"></i></div>' +
      '<div class="ct-s">' + n.xong + '/' + n.tong + ' việc xong' + (n.trong ? ' · <b style="color:var(--warn)">' + n.trong + ' chưa có người</b>' : '') + (n.toi ? ' · <b style="color:var(--accent)">' + n.toi + ' việc của bạn</b>' : '') + '</div>' +
      (theoNhom ? '<div class="ct-nhomct" style="margin-top:4px">' + theoNhom + '</div>' : '') + '</div>';
  }

  /* ---------- kế hoạch chưa tạo ---------- */
  function veKeHoach(nd) {
    nd.innerHTML = '<div class="panel"><h2>Kế hoạch trong sổ công văn đi chưa có chương trình</h2><div class="sub">Nhận ra theo số hiệu "-KH/" hoặc trích yếu bắt đầu bằng "KH / Kế hoạch". Bấm "Tạo chương trình" để đưa lên dashboard và chia việc.</div>' +
      (D.keHoach.length ? '<div class="ct-tblw"><table style="margin-top:8px"><thead><tr><th>Số</th><th>Ngày</th><th>Trích yếu</th><th></th></tr></thead><tbody>' + D.keHoach.map(function (k, i) {
        var u = url(k.pdf) || url(k.docs);
        return '<tr><td><b>' + esc(k.so) + '</b></td><td>' + esc(dm(k.ngay)) + '</td><td>' + esc(k.trichYeu) + (u ? ' · <a href="' + esc(u) + '" target="_blank" rel="noopener">' + (url(k.pdf) ? 'PDF' : 'Docs') + '</a>' : '') + '</td>' +
          '<td><button type="button" class="ghost sm" data-act="taoKh" data-i="' + i + '">Tạo chương trình</button></td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty">Mọi kế hoạch đã có chương trình.</div>') + '</div>';
  }

  /* ---------- form chương trình ---------- */
  var vbChon = [];
  function formCt(c, kh) {
    c = c || {}; kh = kh || {};
    vbChon = (c.vanBan || []).slice();
    var so = c.so || kh.so || '', mau = !c.ma;
    var dsVb = D.tatVb.map(function (x) { return '<option value="' + esc(x.so) + '">' + esc(dm(x.ngay) + ' · ' + x.trichYeu.slice(0, 90)) + '</option>'; }).join('');
    moDlg('<h2>' + (c.ma ? 'Sửa chương trình' : 'Tạo chương trình') + '</h2><form class="form" id="fCt">' +
      '<label>Tên chương trình</label><input name="ten" required maxlength="250" value="' + esc(c.ten || kh.goiY || '') + '">' +
      '<div class="row2"><div><label>Số kế hoạch</label><input name="so" list="dsVb" value="' + esc(so) + '" placeholder="vd 147-KH/ĐTN"></div>' +
      '<div><label>Ngày kế hoạch</label><input type="date" name="ngayKh" value="' + esc(c.ngayKh || kh.ngay || '') + '"></div></div>' +
      '<div class="row2"><div><label>Ngày tổ chức</label><input type="date" name="ngay" value="' + esc(c.ngay || '') + '"></div>' +
      '<div><label>Đến ngày (nếu nhiều ngày)</label><input type="date" name="denNgay" value="' + esc(c.denNgay || '') + '"></div></div>' +
      '<div class="row2"><div><label>Phụ trách chương trình</label><input name="phuTrach" list="dsTv" maxlength="120" value="' + esc(c.phuTrach || '') + '"></div>' +
      (c.ma ? '<div><label>Trạng thái</label><select name="trangThai">' + D.cfg.tt.map(function (t) { return '<option' + (t === c.trangThai ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' : '<div></div>') + '</div>' +
      '<label>Văn bản liên quan (tờ trình, thông báo…)</label><div style="display:flex;gap:6px"><input id="vbMoi" list="dsVb" placeholder="Gõ số hoặc chọn từ sổ công văn đi"><button type="button" class="ghost" data-act="themVb">Thêm</button></div>' +
      '<div class="ct-chips" id="vbChips"></div>' +
      '<label>Ghi chú</label><textarea name="ghiChu" maxlength="1000" style="min-height:70px">' + esc(c.ghiChu || '') + '</textarea>' +
      (mau ? '<label>Đổ sẵn mẫu đầu việc của</label><div class="ct-chk">' + D.cfg.thuoc.map(function (t) {
        return '<label title="' + esc((D.mau[t] || []).map(function (m) { return m[0] + ': ' + m[1]; }).join('\n')) + '"><input type="checkbox" name="mau" value="' + t + '"' + (t !== 'chung' && (D.mau[t] || []).length ? ' checked' : '') + ((D.mau[t] || []).length ? '' : ' disabled') + '> ' + TEN[t] + ((D.mau[t] || []).length ? ' (' + D.mau[t].length + ')' : t === '4t' ? ' (lấy từ Timeline)' : '') + '</label>';
      }).join('') + '</div><div class="note">Mẫu chỉ là gợi ý; sau khi tạo, các nhóm sửa / thêm / huỷ việc theo từng chương trình.</div>' : '') +
      '<datalist id="dsVb">' + dsVb + '</datalist><datalist id="dsTv">' + D.tv.map(function (p) { return '<option value="' + esc(p.ten) + '">'; }).join('') + '</datalist>' +
      '<div class="acts"><button type="button" class="ghost" data-act="dong">Huỷ bỏ</button><button class="btn">' + (c.ma ? 'Lưu' : 'Tạo chương trình') + '</button></div></form>');
    veVbChips();
    dlgNd.querySelector('#fCt').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target;
      var req = { viec: c.ma ? 'sua' : 'tao', ma: c.ma, ten: f.ten.value, so: f.so.value.trim(), ngayKh: f.ngayKh.value, ngay: f.ngay.value, denNgay: f.denNgay.value,
        phuTrach: f.phuTrach.value, ghiChu: f.ghiChu.value, vanBan: vbChon, trangThai: f.trangThai ? f.trangThai.value : '', link: c.link || '',
        mau: [].map.call(f.querySelectorAll('input[name=mau]:checked'), function (x) { return x.value; }) };
      if (req.ngay && req.denNgay && req.denNgay < req.ngay) { T.toast('"Đến ngày" phải sau ngày tổ chức.', true); return; }
      gui(req, c.ma ? 'Đã lưu chương trình' : 'Đã tạo chương trình').then(function () {
        if (!c.ma) { var moi = D.ds.filter(function (x) { return x.ten === req.ten; }).sort(function (a, b) { return a.ma < b.ma ? 1 : -1; })[0]; if (moi) moCt(moi.ma); }
      }).catch(function () {});
    });
  }
  function veVbChips() {
    var el = dlgNd.querySelector('#vbChips'); if (!el) return;
    el.innerHTML = vbChon.map(function (s, i) { return '<span class="ct-chip">' + esc(s) + '<button type="button" data-act="boVb" data-i="' + i + '" aria-label="Bỏ">×</button></span>'; }).join('');
  }

  /* ---------- chi tiết ---------- */
  function coQuyen(thuoc) { return D.quyen.nhom.indexOf(thuoc) > -1; }
  function veChiTiet(nd, c) {
    var n = demViec(c), pt = n.tong ? Math.round(n.xong / n.tong * 100) : 0;
    var h = '<div style="margin-bottom:10px"><a href="#" data-tabct="">← Danh sách chương trình</a></div>' +
      '<div class="panel"><div class="ph"><div><h2 style="font-size:19px">' + esc(c.ten) + '</h2><div class="ct-s">' + esc(c.ma) + (c.taoBoi ? ' · tạo bởi ' + esc(c.taoBoi) + ' lúc ' + esc(c.taoLuc) : '') + '</div></div>' +
      '<div style="display:flex;gap:8px;align-items:center">' + ttCt(c) +
      (D.quyen.taoCt ? '<button type="button" class="ghost sm" data-act="suaCt">Sửa</button>' : '') + '</div></div>' +
      '<dl class="ct-dl"><dt>Ngày tổ chức</dt><dd>' + (c.ngay ? esc(dm(c.ngay)) + (c.denNgay && c.denNgay !== c.ngay ? ' – ' + esc(dm(c.denNgay)) : '') : '<span class="ct-s">Chưa có</span>') + '</dd>' +
      '<dt>Phụ trách</dt><dd>' + (c.phuTrach ? esc(c.phuTrach) : '<span class="ct-s">Chưa ghi</span>') + '</dd>' +
      (c.ghiChu ? '<dt>Ghi chú</dt><dd style="white-space:pre-line">' + esc(c.ghiChu) + '</dd>' : '') + '</dl>' +
      '<div class="ct-so" style="margin-top:12px"><div><b>' + n.xong + '/' + n.tong + '</b>việc xong (' + pt + '%)</div><div><b>' + n.trong + '</b>việc chưa có người</div>' +
      (n.toi ? '<div><b>' + n.toi + '</b>việc của bạn chưa xong</div>' : '') + '</div><div class="ct-tien"><i style="width:' + pt + '%"></i></div></div>';
    var gon = laGon();
    h += (gon ? '<details class="panel"><summary><b>Văn bản (' + c.vb.length + ')</b></summary><div style="margin-top:8px">' : '<div class="panel"><h2>Văn bản</h2>') + (c.vb.length ? c.vb.map(function (x, i) {
      var u = url(x.pdf), ud = url(x.docs);
      return '<div class="ct-vb"><b>' + esc(x.so) + '</b>' + (i === 0 && c.so ? '<span class="pill mo">Kế hoạch</span>' : '') + '<span class="ct-s">' + esc(dm(x.ngay)) + '</span><span style="flex:1 1 240px">' + esc(x.trichYeu) + '</span>' +
        (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">PDF</a>' : '') + (ud ? '<a href="' + esc(ud) + '" target="_blank" rel="noopener">Docs</a>' : '') + (!u && !ud ? '<span class="ct-s">Chưa có file</span>' : '') + '</div>';
    }).join('') : '<div class="empty">Chưa gắn văn bản nào.</div>') + (gon ? '</div></details>' : '</div>');
    var huy = c.viec.filter(function (v) { return v.trangThai === 'Đã huỷ'; }).length;
    h += '<div class="panel"><div class="ph"><div><h2>Đầu việc</h2><div class="sub">Việc chung: ai cũng nhận được · việc của nhóm: thành viên nhóm nhận, nhóm tự thêm / giao / huỷ</div></div>' +
      (huy ? '<label class="ct-s" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="ctHienHuy"' + (hienHuy ? ' checked' : '') + '> Hiện ' + huy + ' việc đã huỷ</label>' : '') + '</div>';
    var thuTu = opts.nhom && D.cfg.thuoc.indexOf(opts.nhom) > -1 ? [opts.nhom].concat(D.cfg.thuoc.filter(function (x) { return x !== opts.nhom; })) : D.cfg.thuoc;
    thuTu.forEach(function (t) {
      var ds = c.viec.filter(function (v) { return v.thuoc === t && (hienHuy || v.trangThai !== 'Đã huỷ'); });
      var them = coQuyen(t) && c.trangThai !== 'Đã huỷ', tl = t === '4t' ? (c.tl || []) : [];
      if (!ds.length && !them && !tl.length) return;
      var vt = t === '4t' ? viecTl(c) : [];
      var xong = ds.filter(function (v) { return v.trangThai === 'Hoàn thành'; }).length + vt.filter(function (v) { return v.xong; }).length, tong = ds.filter(function (v) { return v.trangThai !== 'Đã huỷ'; }).length + vt.length;
      var khac = gon && t !== 'chung' && D.quyen.cuaToi.indexOf(t) === -1;
      if (khac) h += '<details class="ct-khac"><summary>' + TEN[t] + ' <span class="ct-s">' + xong + '/' + tong + ' việc xong</span></summary>';
      h += '<div class="ct-khoi"><div class="ct-dau"><h3>' + TEN[t] + ' <span class="ct-s">' + xong + '/' + tong + '</span></h3>' +
        (them ? '<button type="button" class="ghost sm" data-act="themViec" data-t="' + t + '">+ Thêm việc</button>' : '') + '</div>' + (t === '4t' ? khoiTl(tl) : '') + (ds.length || them ? '<div class="ct-cot3">' +
        D.cfg.gd.map(function (g) {
          var v = ds.filter(function (x) { return x.gd === g; });
          return '<div class="ct-cot"><div class="ct-t">' + g + ' chương trình</div>' + (v.length ? v.map(function (x) { return theViec(x, c); }).join('') : '<div class="ct-s" style="padding:4px">—</div>') + '</div>';
        }).join('') + '</div>' : '') + '</div>' + (khac ? '</details>' : '');
    });
    nd.innerHTML = h + '</div>';
  }
  function khoiTl(tl) {
    var h = '<div class="ct-cot" style="margin-bottom:10px"><div class="ct-t">Truyền thông trên Timeline (' + tl.length + ' hoạt động)</div>';
    if (!tl.length) return h + '<div class="ct-s" style="padding:2px 4px 4px">Chưa có hoạt động Timeline nào gắn với chương trình này. Phụ trách chính 4T gắn ở trang <a href="/4t/">Truyền thông - Thông tin</a> hoặc khi giao việc 4T.</div></div>';
    return h + tl.map(function (a) {
      var co = a.viec.filter(function (v) { return v.nguoi || v.xong; });
      return '<div class="ct-viec"><div class="ct-ten">' + esc(a.ten) + ' <span class="ct-s" style="font-weight:400">· ' + (a.ngay ? esc(dm(a.ngay)) : 'chưa có ngày') + (a.viTri ? ' · đăng ' + esc(a.viTri) : '') + ' · tab ' + esc(a.tab) + '</span></div>' +
        '<div class="ct-ng">' + (co.length ? co.map(function (v) { return '<span class="ct-chip' + (v.nguoi === D.toi ? ' ct-toi' : '') + '" title="' + esc(v.ten) + '">' + (v.xong ? '✓ ' : '') + esc(v.ten) + ': ' + esc(v.nguoi || '—') + '</span>'; }).join('') : '<span class="ct-chip ct-trong">Chưa ai nhận việc</span>') + '</div></div>';
    }).join('') + '<div class="ct-s" style="padding:0 4px">Nhận / tick các việc này ở trang <a href="/4t/">Truyền thông - Thông tin</a>.</div></div>';
  }
  function theViec(v, c) {
    var toi = v.nguoi.indexOf(D.toi) > -1, ql = coQuyen(v.thuoc), huy = v.trangThai === 'Đã huỷ', xong = v.trangThai === 'Hoàn thành';
    var duocNhan = !huy && !toi && c.trangThai !== 'Đã huỷ' && (v.thuoc === 'chung' || D.quyen.cuaToi.indexOf(v.thuoc) > -1 || ql) && !D.quyen.xemThu && !(v.gdn && v.nguoi.length);
    var hanCon = v.han && !xong && !huy ? Math.round((ngayD(v.han) - ngayD(D.homNay)) / 864e5) : null;
    var h = '<div class="ct-viec' + (xong ? ' xong' : '') + (huy ? ' huy' : '') + '"><div class="ct-ten">' + esc(v.ten) + '</div>' +
      '<div class="ct-ng">' + (v.nguoi.length ? v.nguoi.map(function (p) { return '<span class="ct-chip' + (p === D.toi ? ' ct-toi' : '') + '">' + esc(p) + '</span>'; }).join('') : '<span class="ct-chip ct-trong">Chưa có người</span>') + '</div>' +
      '<div class="ct-s">' + (v.nguoi.length || v.trangThai !== 'Chưa làm' ? '<span class="pill ' + lopTt(v.trangThai) + '">' + esc(v.trangThai) + '</span>' : '') + (v.han ? ' · hạn ' + esc(dm(v.han).slice(0, 5)) : '') +
      (hanCon !== null && hanCon < 0 ? ' <b style="color:var(--bad)">quá ' + (-hanCon) + ' ngày</b>' : '') +
      (v.gdn && !huy && !xong ? '<br>📝 Làm trước chương trình 4 ngày' + (v.hanMuon ? ', muộn nhất ' + esc(dm(v.hanMuon).slice(0, 5)) : '') + ' · chỉ 1 người nhận' : '') + '</div>' +
      (v.ghiChu ? '<div class="ct-s" style="margin-top:4px;white-space:pre-line">' + esc(v.ghiChu) + '</div>' : '') + '<div class="ct-hd">';
    if (!huy && v.nguoi.length && (toi || ql) && !D.quyen.xemThu) h += '<select data-tt="' + esc(v.id) + '" aria-label="Trạng thái">' + ['Chưa làm', 'Đang làm', 'Hoàn thành'].map(function (t) { return '<option' + (t === v.trangThai ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>';
    if (duocNhan) h += '<button type="button" class="ct-lk" data-act="nhan" data-id="' + esc(v.id) + '">' + (v.gdn ? 'Nhận nhiệm vụ' : 'Nhận việc') + '</button>';
    if (v.gdn && !huy && !xong && !D.quyen.xemThu && (ql || D.quyen.cuaToi.indexOf(v.thuoc) > -1)) h += '<button type="button" class="ct-lk" data-act="khongCan" data-id="' + esc(v.id) + '">Không cần GĐN</button>';
    if (toi && !xong && !huy) h += '<button type="button" class="ct-lk" data-act="boNhan" data-id="' + esc(v.id) + '">Bỏ nhận</button>';
    if (ql && !D.quyen.xemThu) h += (huy ? '' : '<button type="button" class="ct-lk" data-act="suaViec" data-id="' + esc(v.id) + '">Sửa / giao</button>') +
      '<button type="button" class="ct-lk' + (huy ? '' : ' bad') + '" data-act="huyViec" data-id="' + esc(v.id) + '"' + (huy ? ' data-mo="1"' : '') + '>' + (huy ? 'Mở lại' : 'Huỷ') + '</button>';
    return h + '</div></div>';
  }
  function formViec(c, thuoc, v) {
    v = v || {}; var chon = v.nguoi || [];
    var trong = D.tv.filter(function (p) { return thuoc !== 'chung' && p.nhom.indexOf(thuoc) > -1; }), khac = D.tv.filter(function (p) { return trong.indexOf(p) === -1; });
    var o = function (p) { return '<label><input type="checkbox" name="nguoi" value="' + esc(p.ten) + '"' + (chon.indexOf(p.ten) > -1 ? ' checked' : '') + '> ' + esc(p.ten) + '</label>'; };
    moDlg('<h2>' + (v.id ? 'Sửa việc' : 'Thêm việc') + ' · ' + TEN[thuoc] + '</h2><div class="sub">' + esc(c.ten) + '</div><form class="form" id="fV">' +
      '<label>Tên việc</label><input name="tenViec" required maxlength="250" value="' + esc(v.ten || '') + '">' +
      '<div class="row2"><div><label>Giai đoạn</label><select name="gd">' + D.cfg.gd.map(function (g) { return '<option value="' + g + '"' + ((v.gd || 'Trước') === g ? ' selected' : '') + '>' + g + ' chương trình</option>'; }).join('') + '</select></div>' +
      '<div><label>Hạn</label><input type="date" name="han" value="' + esc(v.han || '') + '"></div></div>' +
      (D.quyen.taoCt && v.id ? '<label>Thuộc</label><select name="thuoc">' + D.cfg.thuoc.map(function (t) { return '<option value="' + t + '"' + (t === thuoc ? ' selected' : '') + '>' + TEN[t] + '</option>'; }).join('') + '</select>' : '') +
      '<label>Người làm (có thể để trống cho thành viên tự nhận)</label><div class="ct-chon">' +
      (trong.length ? '<div class="ct-nh">' + TEN[thuoc] + '</div>' + trong.map(o).join('') + '<div class="ct-nh">Thành viên khác</div>' : '') + khac.map(o).join('') + '</div>' +
      '<label>Ghi chú</label><textarea name="ghiChu" maxlength="1000" style="min-height:60px">' + esc(v.ghiChu || '') + '</textarea>' +
      '<div class="acts"><button type="button" class="ghost" data-act="dong">Huỷ bỏ</button><button class="btn">' + (v.id ? 'Lưu' : 'Thêm việc') + '</button></div></form>');
    dlgNd.querySelector('#fV').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target;
      gui({ viec: v.id ? 'suaViec' : 'themViec', ma: c.ma, id: v.id, thuoc: f.thuoc ? f.thuoc.value : thuoc, gd: f.gd.value, tenViec: f.tenViec.value, han: f.han.value, ghiChu: f.ghiChu.value,
        nguoi: [].map.call(f.querySelectorAll('input[name=nguoi]:checked'), function (x) { return x.value; }) }, v.id ? 'Đã lưu việc' : 'Đã thêm việc').catch(function () {});
    });
  }

  /* ---------- đóng góp ---------- */
  function veDongGop(nd) {
    var ds = D.dongGop.filter(function (r) { return !gl.nhom || r.nhom.indexOf(gl.nhom) > -1; });
    var h = '<div class="panel"><h2>' + (D.xemTatCa ? 'Đóng góp của thành viên trong các chương trình' : 'Đóng góp của tôi trong các chương trình') + '</h2>' +
      '<div class="sub">Tính theo đầu việc có ghi tên người làm (không tính việc / chương trình đã huỷ). Việc 4T lấy từ Timeline: hoạt động gắn chương trình / truyền thông riêng của nhóm (cả năm học). Bấm một dòng để xem từng việc.</div>';
    if (D.xemTatCa) h += '<div class="ct-bar" style="margin-top:10px"><select id="ctLocNhom" aria-label="Lọc nhóm"><option value="">Tất cả nhóm</option>' +
      ['4t', 'nghiep-vu', 'csdl-csvc', 'noi-vu'].map(function (m) { return '<option value="' + m + '"' + (gl.nhom === m ? ' selected' : '') + '>' + TEN[m] + '</option>'; }).join('') + '</select></div>';
    if (!ds.length) { nd.innerHTML = h + '<div class="empty">Chưa có dữ liệu.</div></div>'; return; }
    h += '<div class="ct-tblw"><table style="margin-top:8px"><thead><tr><th>Thành viên</th><th>Nhóm</th><th>Chương trình tham gia</th><th>Việc chung (xong / nhận)</th><th>Việc của nhóm (xong / nhận)</th><th>4T trên Timeline: cho chương trình</th><th>4T: truyền thông riêng</th></tr></thead><tbody>';
    ds.forEach(function (r) {
      var mo = !!moDong[r.ten] || !D.xemTatCa;
      h += '<tr data-dong="' + esc(r.ten) + '" style="cursor:pointer"><td><b>' + esc(r.ten) + '</b>' + (r.ngoai ? ' <span class="ct-s">(không có trong sheet tài khoản)</span>' : '') + '</td>' +
        '<td class="ct-s">' + esc(r.nhom.map(function (m) { return TEN_NGAN[m] || m; }).join(', ')) + '</td><td>' + r.soCt + '</td><td>' + r.chung[0] + ' / ' + r.chung[1] + '</td><td>' + r.nhomV[0] + ' / ' + r.nhomV[1] + '</td>' +
        '<td>' + (r.tl ? r.tl[0] + ' / ' + r.tl[1] : '<span class="ct-s">—</span>') + '</td><td>' + (r.rieng4t ? r.rieng4t[0] + ' / ' + r.rieng4t[1] : '<span class="ct-s">—</span>') + '</td></tr>';
      var vr = r.viecRieng || [];
      if (mo) h += '<tr class="ct-mo-rong"><td colspan="7">' + (r.viec.length ? r.viec.map(function (v) {
        return '<div class="ct-vb"><a href="#" data-moct="' + esc(v.ct) + '">' + esc(v.tenCt) + '</a><span>' + esc(v.ten) + '</span><span class="ct-s">' + TEN_NGAN[v.thuoc] + ' · ' + esc(v.gd) + (v.han ? ' · hạn ' + esc(dm(v.han)) : '') + '</span>' +
          '<span class="pill ' + lopTt(v.trangThai) + '">' + esc(v.trangThai) + '</span></div>';
      }).join('') : '') +
        (vr.length ? '<div class="ct-s" style="margin:8px 0 2px;font-weight:600">4T · truyền thông riêng (' + vr.length + ')</div>' + vr.map(function (v) {
          return '<div class="ct-vb"><span class="ct-s">Timeline ' + esc(v.tab) + '</span><span>' + esc(v.ten) + '</span><span class="ct-s">' + (v.han ? 'ngày ' + esc(dm(v.han)) : 'chưa có ngày') + '</span>' +
            '<span class="pill ' + lopTt(v.trangThai) + '">' + esc(v.trangThai) + '</span></div>';
        }).join('') : '') +
        (!r.viec.length && !vr.length ? '<span class="ct-s">Chưa nhận việc nào.</span>' : '') + '</td></tr>';
    });
    nd.innerHTML = h + '</tbody></table></div></div>';
  }

  /* ---------- hộp thoại ---------- */
  function moDlg(html) { dlgNd.innerHTML = html; dlg.classList.add('mo'); var i = dlgNd.querySelector('input,select'); if (i) i.focus(); }
  function dongDlg() { dlg.classList.remove('mo'); dlgNd.innerHTML = ''; }
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) { dongDlg(); return; }
    var b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'dong') dongDlg();
    else if (b.dataset.act === 'themVb') {
      var i = dlgNd.querySelector('#vbMoi'), s = i.value.trim(); if (!s) return;
      if (vbChon.indexOf(s) === -1) vbChon.push(s); i.value = ''; veVbChips();
    } else if (b.dataset.act === 'boVb') { vbChon.splice(+b.dataset.i, 1); veVbChips(); }
  });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') dongDlg();
    if (e.key === 'Enter' && e.target.id === 'vbMoi') { e.preventDefault(); dlgNd.querySelector('[data-act=themVb]').click(); }
  });

  /* ---------- sự kiện trang ---------- */
  function ctHienTai() { return D.ds.filter(function (c) { return c.ma === st.ma; })[0]; }
  function timViec(id) { var c = ctHienTai(); return c ? c.viec.filter(function (v) { return v.id === id; })[0] : null; }
  app.addEventListener('click', function (e) {
    if (!D) return;
    var tb = e.target.closest('[data-tabct]'); if (tb) { e.preventDefault(); st.ma = ''; st.tab = tb.dataset.tabct; diaChi(); ve(); return; }
    var mc = e.target.closest('[data-moct]'); if (mc) { e.preventDefault(); moCt(mc.dataset.moct); return; }
    if (e.target.closest('select')) return;
    var mo = e.target.closest('[data-mo]'); if (mo && !e.target.closest('a,button')) { moCt(mo.dataset.mo); return; }
    var l = e.target.closest('[data-loc]'); if (l) { loc.tt = l.dataset.loc; ve(); return; }
    var r = e.target.closest('tr[data-dong]'); if (r && D.xemTatCa && !e.target.closest('a')) { moDong[r.dataset.dong] = !moDong[r.dataset.dong]; ve(); return; }
    var b = e.target.closest('[data-act]'); if (!b) return;
    var a = b.dataset.act, c = ctHienTai();
    if (a === 'taoTrong') formCt();
    else if (a === 'taoKh') formCt(null, D.keHoach[+b.dataset.i]);
    else if (a === 'suaCt' && c) formCt(c);
    else if (a === 'themViec' && c) formViec(c, b.dataset.t);
    else if (a === 'suaViec' && c) { var v = timViec(b.dataset.id); if (v) formViec(c, v.thuoc, v); }
    else if (a === 'huyViec') { if (b.dataset.mo || confirm('Huỷ việc này? (Có thể mở lại sau)')) gui({ viec: 'huyViec', id: b.dataset.id, moLai: !!b.dataset.mo }, b.dataset.mo ? 'Đã mở lại việc' : 'Đã huỷ việc').catch(function () {}); }
    else if (a === 'nhan') gui({ viec: 'nhan', id: b.dataset.id }, 'Đã nhận việc').catch(function () {});
    else if (a === 'khongCan') gui({ viec: 'khongCan', id: b.dataset.id }, 'Đã ghi: chương trình này không cần giấy đề nghị').catch(function () {});
    else if (a === 'boNhan') gui({ viec: 'boNhan', id: b.dataset.id }, 'Đã bỏ nhận').catch(function () {});
  });
  app.addEventListener('change', function (e) {
    if (!D) return;
    if (e.target.dataset.ttct) {
      var sel = e.target, cu = D.ds.filter(function (c) { return c.ma === sel.dataset.ttct; })[0];
      if (sel.value === 'Đã huỷ' && !confirm('Huỷ chương trình "' + (cu ? cu.ten : '') + '"? Việc của chương trình sẽ không tính vào đóng góp. (Có thể đổi lại trạng thái sau)')) { ve(); return; }
      gui({ viec: 'trangThaiCt', ma: sel.dataset.ttct, trangThai: sel.value }, 'Đã chuyển sang "' + sel.value + '"').catch(function () { ve(); });
      return;
    }
    if (e.target.dataset.tt) gui({ viec: 'trangThai', id: e.target.dataset.tt, trangThai: e.target.value }, 'Đã cập nhật trạng thái').catch(function () { ve(); });
    else if (e.target.id === 'ctHienHuy') { hienHuy = e.target.checked; ve(); }
    else if (e.target.id === 'ctLocNhom') { gl.nhom = e.target.value; ve(); }
  });
  app.addEventListener('input', function (e) {
    if (e.target.id !== 'ctQ') return;
    loc.q = e.target.value; var pos = e.target.selectionStart; ve(); var q = app.querySelector('#ctQ'); if (q) { q.focus(); q.setSelectionRange(pos, pos); }
  });
  app.addEventListener('keydown', function (e) { var mo = e.target.closest && e.target.closest('[data-mo]'); if (mo && e.target === mo && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); moCt(mo.dataset.mo); } });

  tai();
  } };
})();
