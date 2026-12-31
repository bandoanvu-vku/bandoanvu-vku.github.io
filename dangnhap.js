/* Đăng nhập và phân quyền cho mọi trang của Ban Đoàn vụ.
   Mọi dữ liệu đều cần đăng nhập bằng tài khoản Google có trong sheet "Tài khoản dashboard".
   Trang dùng:
     BDV.nguoi()            -> { email, ten, vaiTro: 'quanLy' | 'thanhVien', nhom: [...] } hoặc null
     BDV.duocXem(ma)        -> true nếu xem được nhóm (ma = '4t' | 'nghiep-vu' | 'csdl-csvc' | 'noi-vu')
     BDV.goi(action, req)   -> Promise dữ liệu; lỗi có .canDangNhap hoặc .khongQuyen
     BDV.veCong(el, lyDo)   -> vẽ khung "Đăng nhập để xem" có nút Google vào el
   và lắng nghe sự kiện 'bdv-nguoi' trên document (đăng nhập / đăng xuất / đổi quyền). */
(function () {
  if (window.BDV) return;
  var CLIENT_ID = '416137728937-0o67vc9pdrhfvftgutl145ic7va4bafr.apps.googleusercontent.com';
  var API = 'https://script.google.com/macros/s/AKfycbyvfVC6D4z7dpvqTRXENomrqmEMnoeqY4Y2Al5ApP32yQWwjJunsJZJYJ4PqCtaptfd/exec';
  var K_NG = 'bdv.nguoi', K_PH = 'bdv.phien';

  function doc(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function ghi(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function xoaBanLuu() {
    try {
      Object.keys(localStorage).forEach(function (k) { if (/^bdv(4t)?\./.test(k)) localStorage.removeItem(k); });
    } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Mở sẵn kết nối tới máy chủ Apps Script (và nơi nó chuyển hướng) để lần gọi đầu nhanh hơn
  ['https://script.google.com', 'https://script.googleusercontent.com'].forEach(function (h) {
    var l = document.createElement('link'); l.rel = 'preconnect'; l.href = h; l.crossOrigin = 'anonymous'; document.head.appendChild(l);
  });

  var nguoi = doc(K_NG), phien = doc(K_PH);
  // Quản lý xem thử giao diện thành viên của một nhóm (chỉ xem): nhớ trong trình duyệt
  var K_XN = 'bdv.xemNhu', xemNhu = doc(K_XN) || '';
  function hieuLuc() {
    if (nguoi && nguoi.vaiTro === 'quanLy' && xemNhu) return Object.assign({}, nguoi, { vaiTro: 'thanhVien', nhom: [xemNhu], xemNhu: xemNhu });
    return nguoi;
  }
  if (!phien || !phien.t || !(phien.het * 1000 > Date.now() + 60000) || !nguoi || !nguoi.ten) { nguoi = null; phien = null; }
  var choDangNhap = false;

  /* ---------- giao diện ---------- */
  var st = document.createElement('style');
  st.textContent =
    '.bdv-tk{flex:none;margin-left:auto;display:flex;align-items:center;gap:8px;font-size:13.5px;color:var(--muted,#5d6b80)}' +
    '.bdv-tk b{color:var(--text,#17202e);font-weight:600;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.bdv-tk .vt{font-size:11.5px;font-weight:600;border-radius:999px;padding:1px 8px;background:var(--accent-soft,#e6eefc);color:var(--accent,#1a56c4);white-space:nowrap}' +
    '.bdv-tk button{font:inherit;cursor:pointer;border-radius:8px;padding:5px 11px;min-height:32px}' +
    '.bdv-tk .dn{background:var(--accent,#1a56c4);border:1px solid var(--accent,#1a56c4);color:var(--on-accent,#fff);font-weight:600}' +
    '.bdv-tk .dx{background:none;border:1px solid var(--line,#dfe4ec);color:var(--muted,#5d6b80)}' +
    '.bdv-tk .dx:hover{border-color:var(--accent,#1a56c4);color:var(--accent,#1a56c4)}' +
    '@media (max-width:640px){.bdv-menu>div{position:relative}.bdv-tk{position:absolute;right:16px;top:5px}.bdv-tk b{max-width:110px}.bdv-tk .vt{display:none}}' +
    '.bdv-dn{position:fixed;inset:0;z-index:10;background:rgba(10,15,25,.45);display:none;align-items:center;justify-content:center;padding:16px}' +
    '.bdv-dn.mo{display:flex}' +
    '.bdv-dn>div,.bdv-cong{background:var(--card,#fff);color:var(--text,#17202e);border-radius:14px;max-width:400px;width:100%;padding:22px 22px 18px}' +
    '.bdv-dn>div{box-shadow:0 10px 40px rgba(0,0,0,.25)}' +
    '.bdv-cong{margin:28px auto;border:1px solid var(--line,#dfe4ec);text-align:center}' +
    '.bdv-dn h2,.bdv-cong h2{margin:0 0 6px;font-size:18px;color:var(--text,#17202e)}' +
    '.bdv-dn p,.bdv-cong p{margin:0 0 16px;font-size:14px;color:var(--muted,#5d6b80);line-height:1.5}' +
    '.bdv-g{min-height:44px;display:flex;justify-content:center}' +
    '.bdv-loi{color:var(--bad,#b3261e);font-size:13.5px;margin:12px 0 0;display:none;line-height:1.45;overflow-wrap:anywhere}' +
    '.bdv-dn .dong{display:block;margin:14px 0 0 auto;background:none;border:1px solid var(--line,#dfe4ec);border-radius:8px;padding:6px 14px;font:inherit;color:var(--muted,#5d6b80);cursor:pointer}' +
    '.bdv-cong .nho{font-size:12.5px;margin:14px 0 0}';
  document.head.appendChild(st);

  var hop = document.createElement('div');
  hop.className = 'bdv-dn';
  hop.setAttribute('role', 'dialog');
  hop.setAttribute('aria-modal', 'true');
  hop.innerHTML = '<div><h2>Đăng nhập</h2><p>Dùng tài khoản Google đã đăng ký với Ban Đoàn vụ.</p><div class="bdv-g"></div>' +
    '<div class="bdv-loi"></div><button type="button" class="dong">Để sau</button></div>';
  function ganHop() { if (!hop.parentNode && document.body) document.body.appendChild(hop); }
  ganHop();
  if (!hop.parentNode) document.addEventListener('DOMContentLoaded', ganHop);
  hop.addEventListener('click', function (e) { if (e.target === hop || e.target.className === 'dong') hop.className = 'bdv-dn'; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hop.className = 'bdv-dn'; });

  function hienLoi(m) {
    [].forEach.call(document.querySelectorAll('.bdv-loi'), function (l) { l.textContent = m || ''; l.style.display = m ? 'block' : 'none'; });
  }
  function veNutGoogle(el) {
    el.textContent = 'Đang tải nút đăng nhập Google…';
    sanSang().then(function (ok) {
      if (!ok) { el.textContent = 'Không tải được Google. Kiểm tra mạng rồi tải lại trang.'; return; }
      el.innerHTML = '';
      google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', locale: 'vi', width: 280 });
    });
  }
  function moHop() {
    ganHop();
    hienLoi('');
    hop.className = 'bdv-dn mo';
    veNutGoogle(hop.querySelector('.bdv-g'));
  }
  function veCong(el, lyDo) {
    el.innerHTML = '<div class="bdv-cong"><h2>Đăng nhập để xem</h2><p>' + esc(lyDo ||
      'Dashboard chỉ dành cho thành viên Ban Đoàn vụ. Đăng nhập bằng tài khoản Google bạn đã đăng ký với Ban.') + '</p>' +
      '<div class="bdv-g"></div><div class="bdv-loi"></div>' +
      '<p class="nho">Chưa đăng ký email? Nhờ quản lý thêm email của bạn vào sheet tài khoản. <a href="/bao-mat/">Quyền riêng tư</a></p></div>';
    veNutGoogle(el.querySelector('.bdv-g'));
    try { sanSang().then(function (ok) { if (ok) google.accounts.id.prompt(); }); } catch (e) {}
  }

  function veNut() {
    var o = document.querySelector('.bdv-menu > div');
    if (!o) return;
    var el = o.querySelector('.bdv-tk');
    if (!el) { el = document.createElement('div'); el.className = 'bdv-tk'; o.appendChild(el); }
    el.innerHTML = nguoi
      ? '<b title="' + esc(nguoi.email) + '">' + esc(nguoi.ten) + '</b>' + (nguoi.vaiTro === 'quanLy' ? '<span class="vt">Quản lý</span>' : '') +
        '<button type="button" class="dx">Đăng xuất</button>'
      : '<button type="button" class="dn">Đăng nhập</button>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.bdv-tk button');
    if (!b) return;
    if (b.className === 'dn') moHop(); else dangXuat();
  });
  function bao() {
    veNut();
    try { document.dispatchEvent(new CustomEvent('bdv-nguoi', { detail: hieuLuc() })); } catch (e) {}
  }

  /* ---------- Google Identity Services ---------- */
  var hua = null;
  function sanSang() {
    if (hua) return hua;
    hua = new Promise(function (xong) {
      var s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = function () {
        try {
          google.accounts.id.initialize({
            client_id: CLIENT_ID, callback: nhanTheBai, auto_select: true,
            cancel_on_tap_outside: true, use_fedcm_for_prompt: true, itp_support: true, context: 'signin'
          });
          xong(true);
        } catch (e) { xong(false); }
      };
      s.onerror = function () { hua = null; xong(false); };
      document.head.appendChild(s);
    });
    return hua;
  }
  function guiLen(body) {
    return fetch(API, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (x) { if (!x.ok) throw new Error('Máy chủ trả về lỗi ' + x.status); return x.json(); });
  }
  function nhanTheBai(r) {
    if (!r || !r.credential || choDangNhap) return;
    choDangNhap = true;
    hienLoi('');
    [].forEach.call(document.querySelectorAll('.bdv-g'), function (g) { g.style.opacity = '.5'; });
    guiLen({ action: 'dangNhap', idToken: r.credential })
      .then(function (o) {
        if (!o.ok) throw new Error(o.error || 'Có lỗi xảy ra.');
        if (!nguoi || nguoi.email !== o.data.nguoi.email) xoaBanLuu();
        phien = { t: o.data.phien, het: o.data.het }; ghi(K_PH, phien);
        nguoi = o.data.nguoi; ghi(K_NG, nguoi);
        hop.className = 'bdv-dn';
        bao();
      })
      .catch(function (e) {
        hienLoi(e && e.message ? e.message : String(e));
        try { google.accounts.id.disableAutoSelect(); } catch (er) {}
      })
      .then(function () {
        choDangNhap = false;
        [].forEach.call(document.querySelectorAll('.bdv-g'), function (g) { g.style.opacity = ''; });
      });
  }

  function dangXuat() {
    nguoi = null; phien = null;
    xoaBanLuu();
    try { if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); } catch (e) {}
    bao();
  }

  /* ---------- bộ nhớ đệm trên trình duyệt (hiện ngay dữ liệu lần trước, cập nhật ngầm) ---------- */
  // Chỉ các thao tác đọc mới được lưu; mọi thao tác ghi thành công sẽ xoá toàn bộ bộ đệm. Đăng xuất / đổi tài khoản cũng xoá (xoaBanLuu).
  var DOC = ['data', 'nhom', 'tongquan', 'cuaToi', 'lichTruc', 'thongKe', 'hoSo', 'taiLieu', 'camNang', 'cnXanh', 'kiemKe', 'hopNhom', 'hopThang',
    'congVan', 'muonTra', 'phanHoi', 'hienTrang', 'doanVu', 'nghiepVu', 'pheDuyet', 'caiDat', 'giaoViecDs', 'duyetViecDs', 'giao4tDs', 'lichThanhVien', 'quanLyTruc', 'hoanCanh', 'vppKiemKe', 'vppGdn', 'veSinh', 'chuongTrinh', 'dieuHanh', 'goiNhieu', 'congVanDi', 'thuSoTongHop'];
  var K_C = 'bdv.c.', HAN_C = 3 * 86400000;
  function khoaC(action, req) {
    var r = {}; Object.keys(req || {}).sort().forEach(function (k) { if (k !== 'moi') r[k] = req[k]; });
    // Năm học lấy thẳng từ localStorage (menu.js ghi khi đổi năm) — không dùng window.BDV_NAM_HOC vì có trang gọi trước khi menu.js nạp xong (khoá lệch → không trúng bộ đệm)
    var nam = ''; try { nam = localStorage.getItem('bdv.namHoc') || ''; } catch (e) {}
    return K_C + action + '|' + nam + '|' + (nguoi && nguoi.vaiTro === 'quanLy' ? xemNhu : '') + '|' + JSON.stringify(r);
  }
  function xoaC() { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(K_C) === 0) localStorage.removeItem(k); }); } catch (e) {} }
  function docC(k) { var o = doc(k); return o && o.luc && Date.now() - o.luc < HAN_C ? o : null; }
  function ghiC(k, d) {
    var v = JSON.stringify({ luc: Date.now(), d: d });
    try { localStorage.setItem(k, v); } catch (e) {
      // Đầy bộ nhớ: bỏ các bản cũ nhất rồi thử lại một lần
      try {
        Object.keys(localStorage).filter(function (x) { return x.indexOf(K_C) === 0; })
          .map(function (x) { var o = doc(x); return [x, o && o.luc || 0]; }).sort(function (a, b) { return a[1] - b[1]; })
          .slice(0, 8).forEach(function (x) { localStorage.removeItem(x[0]); });
        localStorage.setItem(k, v);
      } catch (e2) {}
    }
  }
  /* BDV.tai(action, req, ve): gọi ve(duLieu, true) ngay nếu có bản lưu lần trước, rồi gọi ve(duLieu, false) khi máy chủ trả bản mới
     (bỏ qua nếu giống hệt bản đã hiện). Trả Promise dữ liệu mới. */
  function tai(action, req, ve) {
    var k = DOC.indexOf(action) > -1 && nguoi ? khoaC(action, req) : null, cu = k && !(req && req.moi) ? docC(k) : null, chuoiCu = '';
    if (cu && ve) { chuoiCu = JSON.stringify(cu.d); try { ve(cu.d, true); } catch (e) { setTimeout(function () { throw e; }); } }
    return goi(action, req).then(function (d) {
      var s = JSON.stringify(d);
      if (k) ghiC(k, d);
      if (ve && s !== chuoiCu) ve(d, false);
      return d;
    });
  }

  /* BDV.taiNhieu([[action, req], …]): đọc nhiều action trong MỘT lần gọi máy chủ (goiNhieu) rồi lưu từng kết quả vào bộ đệm
     như BDV.tai — lần sau mở trang đó sẽ hiện ngay. Trả Promise mảng kết quả ({ok, data} | {ok:false, error}). */
  var KHOA_CU = { cuaToi: function () { return 'bdv.cuatoi.data'; }, tongquan: function () { return 'bdv.tq.data'; },
    data: function () { return 'bdv4t.data'; }, nhom: function (r) { return r.n ? 'bdv.' + r.n + '.data' : ''; } };
  function taiNhieu(ds) {
    if (!ds.length) return Promise.resolve([]);
    return goi('goiNhieu', { ds: ds }).then(function (o) {
      (o.kq || []).forEach(function (x, i) {
        if (!x || !x.ok) return;
        var a = ds[i][0], r = ds[i][1] || {};
        if (DOC.indexOf(a) > -1) ghiC(khoaC(a, r), x.data);
        var k = KHOA_CU[a] && KHOA_CU[a](r); // các trang còn đọc bộ đệm riêng (Trang chủ, trang nhóm, 4T)
        if (k) { try { localStorage.setItem(k, JSON.stringify(x.data)); } catch (e) {} }
      });
      return o.kq || [];
    });
  }
  // Danh sách trang hay mở theo vai trò (req phải giống hệt lúc trang tự tải, để trúng bộ đệm)
  function dsTaiSan() {
    var n = hieuLuc(); if (!n) return [];
    var ql = n.vaiTro === 'quanLy', p = location.pathname, ds;
    if (ql) ds = [['dieuHanh', {}], ['pheDuyet', {}], ['duyetViecDs', {}], ['lichTruc', {}], ['chuongTrinh', {}], ['giaoViecDs', {}], ['giao4tDs', {}], ['hopThang', {}]];
    else {
      ds = [['cuaToi', {}], ['lichTruc', {}], ['tongquan', {}], ['chuongTrinh', {}]];
      (n.nhom || []).forEach(function (m) { ds.push(m === '4t' ? ['data', {}] : ['nhom', { n: m }]); ds.push(['hopNhom', { nhom: m }]); });
    }
    var boQua = { '/': ['dieuHanh'], '/cua-toi/': ['cuaToi', 'tongquan'], '/4t/': ['data'], '/lich-truc/': ['lichTruc'], '/phe-duyet/': ['pheDuyet', 'duyetViecDs'],
      '/giao-viec/': ['giaoViecDs', 'giao4tDs'], '/chuong-trinh/': ['chuongTrinh'], '/hop-nhom/': ['hopThang'] }[p] || [];
    return ds.filter(function (x) {
      if (boQua.indexOf(x[0]) > -1 || (x[0] === 'nhom' && p === '/' + x[1].n + '/')) return false;
      var o = docC(khoaC(x[0], x[1])); return !o || Date.now() - o.luc > 300000; // bản lưu còn mới (< 5 phút) thì thôi
    }).slice(0, 10);
  }

  function goi(action, req) {
    if (!phien || !(phien.het * 1000 > Date.now())) {
      var e0 = new Error('Bạn cần đăng nhập để xem dashboard.'); e0.canDangNhap = true;
      if (nguoi) { nguoi = null; phien = null; ghi(K_NG, null); ghi(K_PH, null); bao(); }
      return Promise.reject(e0);
    }
    req = req || {};
    if (action !== 'toi' && nguoi && nguoi.vaiTro === 'quanLy' && xemNhu) req = Object.assign({}, req, { xemNhu: xemNhu });
    return guiLen({ action: action, req: req, token: phien.t }).then(function (o) {
      if (o.ok) {
        if (DOC.indexOf(action) === -1 && action !== 'toi') xoaC(); // vừa ghi: bộ đệm có thể đã cũ
        return o.data;
      }
      var e = new Error(o.error || 'Có lỗi xảy ra.');
      e.canDangNhap = !!o.canDangNhap; e.khongQuyen = !!o.khongQuyen;
      if (e.canDangNhap) { nguoi = null; phien = null; ghi(K_NG, null); ghi(K_PH, null); bao(); }
      throw e;
    });
  }

  window.BDV = {
    API: API,
    nguoi: hieuLuc,
    nguoiThat: function () { return nguoi; },
    xemNhu: function () { return nguoi && nguoi.vaiTro === 'quanLy' ? xemNhu : ''; },
    // ma = mã nhóm để xem như thành viên nhóm đó, '' = về giao diện quản lý. Tải lại trang để mọi phần dùng đúng chế độ.
    datXemNhu: function (ma) {
      xemNhu = ma || ''; ghi(K_XN, xemNhu || null);
      var chiQl = /^\/(phe-duyet|thong-ke|cai-dat|giao-viec|duyet-viec)\/$/.test(location.pathname) || location.pathname === '/';
      if (xemNhu && chiQl) location.href = '/cua-toi/'; else if (!xemNhu && location.pathname === '/cua-toi/') location.href = '/'; else location.reload();
    },
    laQuanLy: function () { var n = hieuLuc(); return !!n && n.vaiTro === 'quanLy'; },
    duocXem: function (ma) { var n = hieuLuc(); return !!n && (n.vaiTro === 'quanLy' || (n.nhom || []).indexOf(ma) > -1); },
    goi: goi,
    tai: tai,
    taiNhieu: taiNhieu,
    xoaBoDem: xoaC,
    veCong: veCong,
    moDangNhap: moHop,
    dangXuat: dangXuat,
    veNut: veNut
  };

  veNut();
  // Cập nhật lại vai trò / nhóm (quản lý có thể vừa sửa sheet tài khoản)
  if (phien) {
    goi('toi').then(function (nd) {
      if (JSON.stringify(nd) !== JSON.stringify(nguoi)) { nguoi = nd; ghi(K_NG, nguoi); bao(); }
    }).catch(function () {});
  }
  // Tải sẵn ngầm (1 lần gọi máy chủ cho cả gói) dữ liệu các trang hay mở theo vai trò → bấm sang trang đó hiện ngay, rồi cập nhật lại ngầm
  setTimeout(function () {
    if (!nguoi || document.hidden) return;
    taiNhieu(dsTaiSan()).catch(function () {});
  }, 4000);
  var nap = function () { setTimeout(sanSang, nguoi ? 2500 : 300); };
  if (document.readyState === 'complete') nap(); else window.addEventListener('load', nap);
})();
