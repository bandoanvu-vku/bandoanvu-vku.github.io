/* Các khối hoạt động riêng của nhóm, dùng trong trang nhóm (nhom.js) và trang 4T:
     BDVHD.cnXanh(el)        — Chủ nhật xanh (nhóm CSDL - CSVC): đăng ký / xếp người / xin vắng có người trực thay / 4 đầu việc chuẩn bị mỗi CN
     BDVHD.csvc(el)          — Cơ sở vật chất: hiện trạng tài sản · kiểm kê (đăng ký → duyệt 2 cấp → báo cáo, biểu đồ) · mượn về · cho mượn
     BDVHD.congVan(el)       — Công văn đi / đến (chỉ xem từ sheet): đăng ký ngày + phân công, đánh dấu đã kiểm kê
     BDVHD.hopNhom(el, nhom) — Lịch họp tháng của nhóm
   Mỗi khối tự gọi máy chủ, tự vẽ và tự xử lý bấm nút bên trong el. Gọi lại khi trang vẽ lại: dùng dữ liệu đã có, làm mới nếu cũ hơn 60 giây. */
(function () {
  if (window.BDVHD) return;
  var THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  var css = '.hd{font-size:14px}.hd .khung{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin-bottom:12px}' +
    '.hd h3{margin:0 0 2px;font-size:15px}.hd .mo-ta{font-size:13px;color:var(--muted)}.hd .mo-ta b{color:var(--text)}' +
    '.hd .dong{display:grid;grid-template-columns:96px 1fr auto;gap:6px 14px;align-items:center;padding:11px 0;border-top:1px solid var(--line)}.hd .dong:first-of-type{border-top:0}' +
    '.hd .dong.qua{opacity:.62}.hd .dong.nay{background:var(--accent-soft);margin:0 -16px;padding:11px 16px;border-radius:8px;border-top-color:transparent}' +
    '.hd .ng b{display:block;font-size:15px}.hd .ng span{font-size:12px;color:var(--muted)}' +
    '.hd .cho{display:flex;gap:6px;flex-wrap:wrap;align-items:center}' +
    '.hd .ten{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:2px 10px;font-size:13px;background:var(--track);white-space:nowrap}' +
    '.hd .ten.toi{background:var(--accent);color:var(--on-accent,#fff);font-weight:600}.hd .ten.trong{background:none;border:1px dashed var(--line);color:var(--muted)}' +
    '.hd .ten small{opacity:.75;font-size:11px}.hd .ten button{border:0;background:none;color:inherit;padding:0 2px;font-size:14px;cursor:pointer;opacity:.75}' +
    '.hd .nut{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;align-items:center}' +
    '.hd button.b1{border:1px solid var(--accent);background:var(--accent);color:var(--on-accent,#fff);border-radius:8px;padding:4px 12px;min-height:34px;font-size:13px;font-weight:600;cursor:pointer}' +
    '.hd button.b2{border:1px dashed var(--accent);background:none;color:var(--accent);border-radius:8px;padding:4px 10px;min-height:34px;font-size:13px;cursor:pointer}' +
    '.hd button.b3{border:1px solid var(--line);background:none;color:var(--muted);border-radius:8px;padding:4px 10px;min-height:34px;font-size:13px;cursor:pointer}' +
    '.hd button.do{color:var(--bad)}.hd button:disabled{opacity:.5;cursor:default}' +
    '.hd .pill{border-radius:999px;padding:1px 9px;font-size:12px;font-weight:600;white-space:nowrap}' +
    '.hd .p-mo{background:var(--ok-soft,#e0f3e9);color:var(--ok,#17794a)}.hd .p-khoa{background:var(--idle-soft,#eceff4);color:var(--muted)}.hd .p-cho{background:var(--warn-soft);color:var(--warn)}' +
    '.hd .p-bad{background:var(--bad-soft);color:var(--bad)}' +
    '.hd .form{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;background:var(--bg);border-radius:10px;padding:10px 12px;margin-top:4px}' +
    '.hd .form label{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--muted)}' +
    '.hd .form input,.hd .form select,.hd .form textarea{font:inherit;font-size:13.5px;color:var(--text);background:var(--card);border:1px solid var(--line);border-radius:8px;padding:6px 8px;min-height:34px}' +
    '.hd .form textarea{min-height:60px;width:100%}.hd .form .rong{flex:1 1 220px}.hd .form .ca{flex:1 1 100%}' +
    '.hd .chon{display:flex;gap:4px 12px;flex-wrap:wrap;font-size:13.5px;color:var(--text)}.hd .chon label{flex-direction:row;align-items:center;gap:5px;font-size:13.5px;color:var(--text)}' +
    '.hd .loi{color:var(--bad);font-size:13px;flex:1 1 100%}.hd .canh{background:var(--warn-soft);color:var(--warn);border-radius:10px;padding:8px 12px;margin:8px 0 0;font-size:13.5px}' +
    '.hd .yc{display:grid;grid-template-columns:1fr auto;gap:6px 12px;padding:10px 0;border-top:1px solid var(--line)}.hd .yc:first-of-type{border-top:0}.hd .yc .s{font-size:12.5px;color:var(--muted)}' +
    '.hd .yc input{font:inherit;font-size:13px;border:1px solid var(--line);border-radius:8px;padding:4px 8px;background:var(--card);color:var(--text);width:150px}' +
    '.hd .trong-k{color:var(--muted);text-align:center;padding:14px 8px}.hd details summary{cursor:pointer;color:var(--accent);font-size:13px;margin-top:8px}' +
    '.hd .busy{opacity:.5;pointer-events:none}' +
    '.hd .vc{grid-column:1/-1;background:var(--bg);border-radius:10px;padding:4px 12px;margin-top:2px}' +
    '.hd .vc-i{display:grid;grid-template-columns:22px 1fr auto;gap:4px 10px;align-items:center;padding:7px 0;border-top:1px solid var(--line)}.hd .vc-i:first-child{border-top:0}' +
    '.hd .vc-i .dau{font-size:15px;color:var(--muted)}.hd .vc-i.xong .dau{color:var(--ok,#17794a)}.hd .vc-i.xong .tv{text-decoration:line-through;opacity:.75}' +
    '.hd .vc-i .s{font-size:12.5px;color:var(--muted)}.hd .vc-i .form{margin:2px 0 4px}' +
    '.hd button.vc-nut{border:0;background:none;color:var(--accent);font-size:13px;padding:2px 0;cursor:pointer;font-weight:600}' +
    '.hd .seg{display:inline-flex;border:1px solid var(--line);border-radius:9px;overflow:hidden;margin:10px 0 2px}.hd .seg button{border:0;background:none;padding:6px 14px;font-size:13px;cursor:pointer;color:var(--text);min-height:34px}' +
    '.hd .seg button[aria-pressed=true]{background:var(--accent);color:var(--on-accent,#fff);font-weight:600}' +
    '.hd .p-info{background:var(--accent-soft);color:var(--accent)}.hd .seg .dem{display:inline-block;min-width:18px;border-radius:9px;background:var(--bad);color:#fff;font-size:11px;line-height:18px;padding:0 5px;margin-left:4px}' +
    '.hd .seg{flex-wrap:wrap}.hd .seg-to{margin:0 0 12px}.hd .seg-to button{font-weight:600}' +
    '.hd a.lk{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:8px;padding:5px 10px;font-size:13px;color:var(--accent);text-decoration:none;background:var(--card)}' +
    '.hd .so-kk{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.hd .so-kk span{background:var(--track);border-radius:7px;padding:2px 8px;font-size:12.5px}' +
    '.hd .nhom-t{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin:14px 0 2px}' +
    '.hd .do-ds{display:flex;flex-direction:column;gap:6px;margin-bottom:6px}.hd .do-r{display:flex;gap:6px}.hd .do-r input[data-f=dten]{flex:1 1 auto;min-width:0}.hd .do-r input[data-f=dsl]{width:76px}' +
    '.hd .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:12px}.hd .tile{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:2px}' +
    '.hd .tile span{font-size:12.5px;color:var(--muted)}.hd .tile b{font-size:26px;line-height:1.15}.hd .tile small{font-size:12px;color:var(--muted)}.hd .tile.chinh{border-color:var(--accent);background:var(--accent-soft)}.hd .tile.chinh b{color:var(--accent);font-size:32px}.hd .tile.xau b{color:var(--bad)}' +
    '.hd .quy ol{margin:6px 0 0;padding-left:20px;font-size:13.5px;line-height:1.55}.hd .cv-r{display:grid;grid-template-columns:110px 1fr auto;gap:4px 12px;padding:8px 0;border-top:1px solid var(--line);font-size:13.5px}.hd .khung h3+.cv-r{border-top:0}' +
    '.hd .cv-r b{font-size:13px;word-break:break-word}.hd .cv-r small{display:block;color:var(--muted);font-size:12px}.hd .cv-r em{color:var(--bad);font-style:normal}' +
    '.hd{--c1:#2a78d6;--c2:#eda100;--c3:#6250d6}@media (prefers-color-scheme:dark){.hd{--c1:#3987e5;--c2:#c98500;--c3:#9085e9}}' +
    '.hd .bd{margin:0 0 14px}.hd .bd-t{font-weight:600;font-size:14px;margin-bottom:4px}.hd .bd svg{width:100%;max-width:720px;height:auto;display:block;overflow:visible}.hd .bd-grid{stroke:var(--line);stroke-width:1}.hd .bd-ax{fill:var(--muted);font-size:11px}' +
    '.hd .bd-line{fill:none;stroke:var(--c1);stroke-width:2;stroke-linejoin:round}.hd circle.bd-c1{fill:var(--c1);stroke:var(--card);stroke-width:2}.hd path.bd-c1{fill:var(--c1)}.hd path.bd-c2{fill:var(--c2)}.hd path.bd-c3{fill:var(--c3)}' +
    '.hd .bd-pt:hover circle.bd-c1{r:6}.hd .bd-pt:hover path{opacity:.8}.hd .bd-lg{display:flex;gap:14px;font-size:12.5px;color:var(--muted);margin-bottom:4px}.hd .bd-lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}' +
    '.hd .bd-lg i.bd-c1{background:var(--c1)}.hd .bd-lg i.bd-c2{background:var(--c2)}.hd .bd-lg i.bd-c3{background:var(--c3)}' +
    '.hd .bd-bang{overflow-x:auto}.hd .bd-bang table{border-collapse:collapse;font-size:12.5px;width:100%;margin-top:6px}.hd .bd-bang th,.hd .bd-bang td{border-bottom:1px solid var(--line);padding:5px 6px;text-align:right;white-space:nowrap}.hd .bd-bang th:first-child,.hd .bd-bang td:first-child{text-align:left}' +
    '.hd .ht-loc{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.hd .ht-loc input[type=search],.hd .ht-loc select{font:inherit;font-size:13.5px;color:var(--text);background:var(--card);border:1px solid var(--line);border-radius:8px;padding:6px 9px;min-height:36px}' +
    '.hd .ht-loc input[type=search]{flex:1 1 220px;min-width:0}.hd .ht-loc label{display:flex;gap:6px;align-items:center;font-size:13px;color:var(--text)}' +
    '.hd .ht-bang{overflow-x:auto}.hd .ht-bang table{border-collapse:collapse;width:100%;font-size:13.5px}.hd .ht-bang th{font-size:12px;color:var(--muted);font-weight:600;text-align:left;padding:6px 8px;border-bottom:1px solid var(--line);white-space:nowrap}' +
    '.hd .ht-bang td{padding:7px 8px;border-bottom:1px solid var(--line);vertical-align:top}.hd .ht-bang td.so{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.hd .ht-bang th.so{text-align:right}' +
    '.hd .ht-bang tr.khu td{background:var(--bg);font-weight:700;font-size:12.5px;color:var(--muted);text-transform:uppercase;letter-spacing:.03em;padding:6px 8px}' +
    '.hd .ht-bang .vt{display:block;font-size:12px;color:var(--muted)}.hd .ht-bang .gc{display:block;font-size:12px;color:var(--muted);margin-top:2px}.hd .ht-bang .am{color:var(--bad);font-weight:600}.hd .ht-bang .duong{color:var(--ok,#17794a);font-weight:600}' +
    '.hd .ht-bang tr.sua-r td{background:var(--bg)}.hd .ht-bang tr.khu.cu td{background:var(--track);padding-top:10px}.hd .ht-bang .form{margin:0;background:none;padding:2px 0}.hd .ht-bang input[type=number]{width:90px}.hd .ht-bang td button{white-space:nowrap}' +
    '@media (max-width:640px){.hd .ht-bang .an-dd{display:none}}' +
    '.hd .ht-bd{position:relative}.hd .ht-so{display:flex;gap:10px 32px;flex-wrap:wrap}.hd .ht-so div{display:flex;gap:8px;align-items:baseline}.hd .ht-so b{font-size:26px;line-height:1.1}' +
    '.hd .ht-so span{font-size:13.5px}.hd .ht-so small{display:block;font-size:12px;color:var(--muted)}' +
    '.hd .ht-luoi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:12px}.hd .ht-luoi .khung{margin:0}' +
    '.hd .ht-t{font-weight:600;font-size:13.5px;margin-bottom:8px}.hd .ht-t span{font-weight:400;font-size:12px;color:var(--muted);margin-left:6px}' +
    '.hd{--ht-du:#0ca30c;--ht-thieu:#fab219;--ht-hong:#d03b3b;--ht-cu:#b4bcc8;--ht-co:var(--c1)}@media (prefers-color-scheme:dark){.hd{--ht-cu:#4b5563}}' +
    '.hd .ht-du{background:var(--ht-du);stroke:var(--ht-du)}.hd .ht-thieu{background:var(--ht-thieu);stroke:var(--ht-thieu)}.hd .ht-hong{background:var(--ht-hong);stroke:var(--ht-hong)}.hd .ht-cu{background:var(--ht-cu);stroke:var(--ht-cu)}.hd .ht-co{background:var(--ht-co)}' +
    '.hd .ht-donut{display:flex;gap:18px;align-items:center;flex-wrap:wrap}.hd .ht-donut svg{width:150px;height:150px;flex:none}' +
    '.hd circle.ht-sg{fill:none;stroke-width:22;cursor:pointer;transition:opacity .15s}.hd circle.ht-sg:hover{stroke-width:26}.hd .ht-sg.mo,.hd .ht-kr.mo{opacity:.3}' +
    '.hd .ht-dn{font-size:24px;font-weight:700;fill:var(--text);pointer-events:none}.hd .ht-dl{font-size:11px;fill:var(--muted);pointer-events:none}' +
    '.hd .ht-chu{display:flex;flex-direction:column;gap:4px;flex:1 1 160px}.hd .ht-chu button{border:0;background:none;padding:4px 6px;border-radius:6px;font-size:13px;color:var(--text);cursor:pointer;display:grid;grid-template-columns:12px 1fr auto;gap:8px;align-items:center;text-align:left}' +
    '.hd .ht-chu button:hover{background:var(--bg)}.hd .ht-chu button[aria-pressed=true]{background:var(--accent-soft);font-weight:700}.hd .ht-chu i,.hd .ht-lg i{display:inline-block;width:10px;height:10px;border-radius:3px}' +
    '.hd .ht-lg{display:flex;gap:16px;font-size:12.5px;color:var(--muted);margin-bottom:6px}.hd .ht-lg span{display:inline-flex;align-items:center;gap:6px}' +
    '.hd .ht-khu,.hd .ht-db{display:flex;flex-direction:column;gap:3px}.hd .ht-kr,.hd .ht-dr{display:grid;grid-template-columns:minmax(90px,38%) 1fr;gap:10px;align-items:center;border:0;background:none;padding:3px 0;cursor:pointer;text-align:left;color:var(--text);font-size:13px}' +
    '.hd .ht-dr{grid-template-columns:minmax(90px,38%) 1fr 34px}.hd .ht-kr:hover .ht-kt,.hd .ht-dr:hover .ht-kt{color:var(--accent)}.hd .ht-kt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hd .ht-kb{display:flex;align-items:center;gap:6px}' +
    '.hd .ht-kv{display:flex;gap:2px;height:14px}.hd .ht-kv i{display:block;min-width:3px;flex-basis:0}.hd .ht-kv i:last-child{border-radius:0 4px 4px 0}.hd .ht-kb em,.hd .ht-dr em{font-style:normal;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}' +
    '.hd .ht-dr em{color:var(--bad);font-weight:600;text-align:right}.hd .ht-dt{position:relative;height:16px;margin:0 6px}.hd .ht-dline{position:absolute;top:7px;height:2px;background:var(--line)}' +
    '.hd .ht-dot{position:absolute;top:3px;width:10px;height:10px;border-radius:50%;margin-left:-5px;box-shadow:0 0 0 2px var(--card)}.hd .ht-kkc{background:var(--c1)}.hd .ht-ss{background:var(--card);border:2px solid var(--muted);box-sizing:border-box}' +
    '.hd .ht-lg i.ht-ss{border-radius:50%}.hd .ht-lg i.ht-kkc{border-radius:50%}' +
    '.hd .ht-cot{display:flex;align-items:flex-end;gap:8px;height:150px;padding-top:4px}.hd .ht-c{flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0}' +
    '.hd .ht-c em{font-style:normal;font-size:12px;color:var(--muted);margin-bottom:3px}.hd .ht-cv{display:block;width:100%;max-width:40px;background:var(--c1);border-radius:4px 4px 0 0}.hd .ht-cv.cu{background:var(--ht-thieu)}' +
    '.hd .ht-c small{font-size:11.5px;color:var(--muted);margin-top:4px;white-space:nowrap}.hd .ht-nhac{font-size:12.5px;color:var(--warn);background:var(--warn-soft);border-radius:8px;padding:4px 10px;margin-bottom:8px;display:inline-block}' +
    '.hd .ht-tip{position:absolute;z-index:3;pointer-events:none;background:var(--text);color:var(--card);font-size:12.5px;padding:5px 9px;border-radius:7px;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.18)}' +
    '@media (max-width:760px){.hd .ht-luoi{grid-template-columns:1fr}}' +
    '.hd .dv-ok{color:var(--ok,#17794a);font-weight:700}.hd .dv-no{color:var(--bad);opacity:.75}.hd .ht-bang th.dv-c,.hd .ht-bang td.dv-c{text-align:center;white-space:nowrap}' +
    '.hd .dv-ray{width:100%;background:var(--track);border-radius:0 4px 4px 0}.hd .dv-ray i{border-radius:0 4px 4px 0}.hd{--dv-roi:#eda100}.hd .dv-roi{background:var(--dv-roi)}' +
    '.hd .dv-st{display:flex;flex-direction:column;width:100%;max-width:40px;gap:2px}.hd .dv-st i{display:block;min-height:2px;flex-basis:0}.hd .dv-st i:first-child{border-radius:4px 4px 0 0}' +
    '.hd details+details{margin-top:6px}.hd .khung details summary{margin-top:0}' +
    '.hd .nv-dau{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;font-size:14px}.hd .nv-dau b{font-size:20px}.hd .nv-dau .vt{display:block}' +
    '.hd .nv-thanh{display:flex;gap:2px;height:10px;margin:12px 0 8px}.hd .nv-thanh span:first-child{border-radius:4px 0 0 4px}.hd .nv-thanh span:last-child{border-radius:0 4px 4px 0}.hd .nv-thanh span{min-width:4px;flex-basis:0}' +
    '.hd .nv-ph{display:inline-block;background:var(--c1);opacity:.45}.hd .nv-ph.nv-0{opacity:.3}.hd .nv-ph.nv-1{opacity:.5}.hd .nv-ph.nv-2{opacity:.7}.hd .nv-ph.nv-3{opacity:.85}.hd .nv-ph.xong{background:var(--ht-du,#0ca30c);opacity:1}' +
    '.hd .tso-d>summary{cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.hd .tso-d>summary::-webkit-details-marker{display:none}.hd .tso-d>summary select{width:auto;padding:2px 6px}' +
    '.hd .tso .ht-bang{max-height:420px;overflow:auto;margin-top:10px}.hd .tso tr.tso-chua td{background:#fffaf0}.hd .tso td .lk{display:block;white-space:nowrap}.hd .tso-bar{width:90px;height:6px;border-radius:3px;background:var(--track,#e3e9f3);overflow:hidden}.hd .tso-bar i{display:block;height:100%;background:var(--ht-du,#17794a)}' +
    '.hd .tso-tao{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:10px}.hd .tso-tao label{display:inline-flex;gap:6px;align-items:center;margin:0}.hd .tso-tao input{width:220px}.hd .tso-tao .vt{flex-basis:100%}' +
    '.hd .tso-loi{margin-top:8px;padding:8px 10px;border-radius:8px;background:#fff4e5;border:1px solid #f3c98b;font-size:13px}.hd .tso-lech{margin-top:8px;font-size:12.5px}.hd .tso-the{margin-top:3px}.hd .tso-the a.lk{display:inline}' +
    '.hd .kb-loc{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.hd .kb-loc input[type=search]{flex:1 1 220px;padding:7px 10px;border:1px solid var(--line);border-radius:8px;font:inherit}.hd .kb-loc select{width:auto}.hd .kb-loc label{font-size:13px;display:inline-flex;gap:6px;align-items:center;white-space:nowrap;flex:0 0 auto;margin:0}.hd .kb-loc label input{width:auto;margin:0}' +
    '.hd .kb{display:grid;grid-template-columns:repeat(var(--kb-n),minmax(220px,1fr));gap:10px;overflow-x:auto;padding-bottom:6px;align-items:start}' +
    '.hd .kb-cot{background:var(--bg,#F5F8FD);border:1px solid var(--line);border-radius:12px;padding:8px;min-height:160px;display:flex;flex-direction:column;gap:8px;transition:background .15s,border-color .15s}' +
    '.hd .kb-cot.kb-tren{background:var(--accent-soft,#e6eefc);border:2px dashed var(--accent,#4C86E8)}.hd .kb-cot.kb-cam{opacity:.55}.hd .kb-cot.kb-xau{border-top:4px solid var(--bad,#c0392b)}.hd .kb-cot.kb-xong{border-top:4px solid var(--ht-du,#17794a)}.hd .kb-cot.kb-dang{border-top:4px solid var(--accent,#4C86E8)}' +
    '.hd .kb-dau{display:flex;justify-content:space-between;gap:6px;align-items:baseline;font-size:13px;font-weight:700;padding:2px 4px}.hd .kb-dau em{font-style:normal;font-weight:700;background:var(--card,#fff);border-radius:10px;padding:0 8px;font-size:12px}.hd .kb-dau small{display:block;font-weight:400;color:var(--muted);font-size:11.5px}' +
    '.hd .kb-the{background:var(--card,#fff);border:1px solid var(--line);border-radius:10px;padding:9px 10px;font-size:13px;cursor:grab;box-shadow:0 1px 2px rgba(31,59,107,.06)}.hd .kb-the:hover{border-color:var(--accent,#4C86E8)}.hd .kb-the.kb-keo{opacity:.4}.hd .kb-the.busy{opacity:.5;pointer-events:none}.hd .kb-the[draggable=false]{cursor:default}' +
    '.hd .kb-the b.kb-ten{font-size:14.5px;display:block}.hd .kb-the .vt{display:block;font-size:12px;color:var(--muted)}.hd .kb-ck{display:flex;gap:3px;margin:6px 0 4px}.hd .kb-ck i{flex:1;height:5px;border-radius:3px;background:var(--track,#e3e9f3)}.hd .kb-ck i.co{background:var(--ht-du,#17794a)}' +
    '.hd .kb-chan{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:6px}.hd .kb-chan select{font-size:12px;padding:2px 4px;max-width:150px;width:auto;display:none}.hd .kb-chan button{margin-left:auto;padding:3px 12px;font-size:12px;min-height:0}.hd .kb-trong{font-size:12px;color:var(--muted);text-align:center;padding:14px 4px;border:1px dashed var(--line);border-radius:8px}' +
    '.hd .kb-dt{display:none}@media (hover:none),(max-width:700px){.hd .kb-pc{display:none}.hd .kb-dt{display:inline}.hd .kb-chan select{display:block}.hd .kb{grid-template-columns:repeat(var(--kb-n),minmax(240px,82vw))}}' +
    '.hd .nv-tt{display:flex;gap:4px 14px;flex-wrap:wrap}.hd .nv-tt button{border:0;background:none;padding:3px 6px;border-radius:6px;font-size:13px;color:var(--text);cursor:pointer;display:inline-flex;gap:6px;align-items:center}' +
    '.hd .nv-tt button:hover{background:var(--bg)}.hd .nv-tt button[aria-pressed=true]{background:var(--accent-soft);font-weight:700}.hd .nv-tt i{width:10px;height:10px;border-radius:3px}' +
    '.hd .cd-kpi{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;margin:4px 0 12px}.hd .cd-o{background:var(--card,#fff);border:1px solid var(--line);border-left:4px solid #9fb3d1;border-radius:12px;padding:10px 12px}.hd .cd-o b{display:block;font-size:22px;line-height:1.15}.hd .cd-o b small{font-size:13px;color:var(--muted);font-weight:500}.hd .cd-o span{font-size:12.5px;color:var(--muted)}.hd .cd-o i{display:block;font-style:normal;font-size:11.5px;color:var(--muted);margin-top:2px}.hd .cd-o.xanh{border-left-color:#4c86e8}.hd .cd-o.cam{border-left-color:#e07b39}.hd .cd-o.vang{border-left-color:#e0a100;background:#fffaf0}' +
    '.hd .cd-hai{display:grid;grid-template-columns:1fr 1.2fr;gap:12px}.hd .cd-ly{display:grid;grid-template-columns:150px 1fr 40px;gap:8px;align-items:center;font-size:13px;margin:5px 0}.hd .cd-ly i{height:10px;background:var(--track,#eef2f8);border-radius:6px;overflow:hidden}.hd .cd-ly em{display:block;height:100%;background:#e07b39;border-radius:6px}.hd .cd-ly b{text-align:right}' +
    '.hd .cd-lc{width:100%;font-size:13px;border-collapse:collapse}.hd .cd-lc th,.hd .cd-lc td{padding:5px 6px;border-bottom:1px solid var(--line);text-align:right}.hd .cd-lc th:first-child,.hd .cd-lc td:first-child{text-align:left}' +
    '.hd .cd-bang td,.hd .cd-bang th{white-space:nowrap;vertical-align:middle}.hd .cd-bang td.lc{white-space:normal;min-width:150px;max-width:220px;font-size:12.5px;color:var(--muted)}.hd .cd-bang td.so,.hd .cd-bang th.so{text-align:right;font-variant-numeric:tabular-nums}.hd .cd-k td{background:var(--accent-soft,#eaf1fd)}.hd .cd-k button{border:0;background:none;font:inherit;font-weight:700;color:var(--accent);cursor:pointer;padding:0}.hd .cd-chan{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap}' +
    '@media (max-width:900px){.hd .cd-kpi{grid-template-columns:repeat(3,minmax(0,1fr))}.hd .cd-hai{grid-template-columns:1fr}}' +
    '.hd .pnhac{border-left:4px solid #9fb3d1}.hd .pnhac-sap{border-left-color:#e0a100;background:#fffaf0}.hd .pnhac-den{border-left-color:#d9534f;background:#fff5f5}.hd .pnhac-b{margin:0;padding-left:20px;font-size:13.5px;line-height:1.8}.hd .pnhac-b button{margin-left:6px}' +
    '.hd .nv-qt{margin-top:10px;border-radius:12px;scroll-margin-top:70px;padding:2px 4px}.hd .nv-qt>summary{cursor:pointer;color:var(--accent);font-size:13.5px;font-weight:600}' +
    '.hd .nv-sodo{display:flex;flex-wrap:wrap;align-items:stretch;gap:12px 6px;margin:14px 0 2px}.hd .nv-bc{flex:1 1 120px;max-width:200px;background:#f3f7fd;border:1px solid #d6e2f5;border-radius:10px;padding:10px 10px 8px;position:relative}' +
    '.hd .nv-bc em{position:absolute;top:-8px;left:8px;font-style:normal;font-size:11px;font-weight:700;background:#4c86e8;color:#fff;border-radius:999px;min-width:18px;height:18px;line-height:18px;text-align:center;padding:0 4px}' +
    '.hd .nv-bc i{display:block;font-style:normal;font-size:11px;font-weight:700;color:#4c86e8;margin-top:2px}.hd .nv-bc span{display:block;font-size:13px;color:#1f3b6b;line-height:1.35;margin-top:1px}' +
    '.hd .nv-mui{align-self:center;color:#9fb3d1;font-weight:700}.hd .nv-ct{margin-top:8px}.hd .nv-ct summary{cursor:pointer;font-size:12.5px;color:var(--muted)}' +
    '.hd .nv-nhay{animation:nvNhay 1.4s ease}@keyframes nvNhay{0%,40%{box-shadow:0 0 0 3px rgba(76,134,232,.45)}100%{box-shadow:0 0 0 0 rgba(76,134,232,0)}}' +
    '@media(max-width:640px){.hd .nv-sodo{flex-direction:column}.hd .nv-bc{flex:0 0 auto;max-width:none}.hd .nv-mui{transform:rotate(90deg);align-self:flex-start;margin:-2px 0 -2px 16px}}' +
    '.bdv-sheet .bdv-qt{display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border:1px solid #4c86e8;border-radius:999px;background:#4c86e8;color:#fff;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;line-height:1.3}.bdv-sheet .bdv-qt:hover{background:#3a72d4}' +
    '.hd .nv-qt summary{cursor:pointer;color:var(--accent);font-size:13.5px}.hd .nv-b{margin:8px 0 0}.hd .nv-b b{font-size:13.5px}.hd .nv-b p{margin:2px 0 0;font-size:13px;color:var(--muted);line-height:1.5}' +
    '.hd .nv-ck-o{min-width:160px}.hd .nv-ck-o b{display:block;font-size:12.5px;margin-bottom:2px}.hd .nv-ckd{display:block;font-size:12px;line-height:1.35;padding-left:14px;position:relative;color:var(--muted)}' +
    '.hd .nv-ckd:before{position:absolute;left:0;top:0;font-weight:700}.hd .nv-ckd.co:before{content:"✓";color:var(--ok,#17794a)}.hd .nv-ckd.chua:before{content:"✗";color:var(--bad)}.hd .nv-ckd.co{color:var(--text)}' +
    '.hd .nv-lk{display:flex;gap:6px 14px;flex-wrap:wrap;margin-top:10px;font-size:13px}.hd .form label.nv-ck{flex-direction:row;align-items:center;gap:8px;font-size:13px;color:var(--text);text-align:left}' +
    '.hd .form label.nv-ck input{width:16px;height:16px;min-height:0;margin:0;flex:none}.hd .nv-cks{flex:1 1 100%;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:6px 16px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card)}' +
    '.hd .nv-bang td{overflow-wrap:normal;word-break:normal;min-width:56px}' +
    '.hd .cv-r.nay-r{background:var(--accent-soft);margin:0 -16px;padding:8px 16px;border-radius:8px}.hd .cv-r .cho{justify-content:flex-end}' +
    '@media (max-width:640px){.hd .cv-r{grid-template-columns:1fr}.hd .cv-r .cho{justify-content:flex-start}}' +
    '@media (max-width:640px){.hd .vc-i{grid-template-columns:22px 1fr}.hd .vc-i .nut{grid-column:2}.hd .dong{grid-template-columns:64px 1fr}.hd .nut{grid-column:1/-1;justify-content:flex-start}.hd .yc{grid-template-columns:1fr}}';
  css += '.hd table.bang{width:100%;border-collapse:collapse}.hd table.bang th,.hd table.bang td{padding:7px 8px;border-bottom:1px solid var(--line)}';
  css += '.hd .tien-do{height:8px;border-radius:5px;background:var(--track,#e6ebf3);overflow:hidden}.hd .tien-do i{display:block;height:100%;background:var(--s-done,#1baf7a)}';
  css += '.hd .hdd{grid-column:1/-1;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-top:2px;background:var(--card)}.hd .hdd h4{margin:0 0 6px;font-size:13.5px}' +
    '.hd .hdd .tv{display:flex;flex-wrap:wrap;gap:4px 6px}.hd .hdd .tv span{font-size:12.5px;border-radius:999px;padding:1px 9px;background:var(--track,#e9edf3)}.hd .hdd .tv span.co{background:rgba(27,175,122,.14)}' +
    '.hd .hdd .tv span.vang{background:var(--bad-soft,#fde7e5);color:var(--bad,#b3261e)}.hd .hdd .tre{color:var(--bad,#b3261e);font-weight:700}' +
    '.hd .hdd .hang{display:flex;gap:8px 12px;align-items:center;flex-wrap:wrap;margin-top:8px}.hd .hdd .bc{margin-top:8px;padding:8px 10px;border-radius:8px;background:var(--bg);white-space:pre-line;font-size:13.5px}';
  css += '.vsbd{margin-top:10px}.vsbd-dau{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12.5px;color:#5d6b80;margin-bottom:6px}.vsbd-chu-tb i{display:inline-block;width:0;height:11px;border-left:2px dashed #8a96a8;margin-right:6px;vertical-align:-1px}.vsbd-ds{columns:2 340px;column-gap:28px}.vsbd-h{display:grid;grid-template-columns:minmax(110px,170px) 1fr 86px;gap:8px;align-items:center;padding:3px 4px;border-radius:6px;break-inside:avoid;font-size:13px}.vsbd-h:hover{background:rgba(76,134,232,.08)}.vsbd-h.ban{background:rgba(76,134,232,.12)}.vsbd-h.ban .vsbd-ten{font-weight:700}.vsbd-ten{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vsbd-ray{position:relative;height:12px;background:#EDF1F7;border-radius:4px}.vsbd-cot{position:absolute;left:0;top:0;bottom:0;background:#4C86E8;border-radius:4px;min-width:0}.vsbd-tb{position:absolute;top:-3px;bottom:-3px;border-left:2px dashed #8a96a8}.vsbd-so{font-size:12.5px;white-space:nowrap}.vsbd-so em{font-style:normal;color:#8a5a00;font-size:11.5px}.vsbd-rong{margin-top:8px;color:#5d6b80;font-size:13px}@media(max-width:560px){.vsbd-h{grid-template-columns:110px 1fr 74px}}';
  css += '.hd .dong.dk{grid-template-columns:minmax(150px,200px) 1fr auto}@media (max-width:640px){.hd .dong.dk{grid-template-columns:1fr auto}.hd .dong.dk .cho{grid-column:1/-1;order:3}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function thu(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getDay(); }
  function dm(iso) { var p = iso.split('-'); return p[2] + '/' + p[1]; }
  function thangChu(ym) { return 'Tháng ' + (+ym.slice(5)) + '/' + ym.slice(0, 4); }
  function cuoiThang(ym) { var p = ym.split('-'); return ym + '-' + ('0' + new Date(+p[0], +p[1], 0).getDate()).slice(-2); }
  function bao(m, err) {
    var t = document.getElementById('toast');
    if (!t) { alertLess(m); return; }
    t.textContent = m; t.className = err ? 'err' : ''; t.style.display = 'block';
    clearTimeout(bao.t); bao.t = setTimeout(function () { t.style.display = 'none'; }, err ? 6000 : 2600);
  }
  function alertLess(m) { try { console.log(m); } catch (e) {} }

  // Khung chung: nhớ dữ liệu theo khoá, vẽ ngay nếu có, làm mới khi cũ
  var NHO = {};
  // Đang gõ trong ô nhập của khung này thì không vẽ lại (tránh mất chữ đang gõ); dữ liệu mới dùng ở lần vẽ sau
  function dangNhap(el) { var a = document.activeElement; return !!(a && el.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); }
  function khoi(el, khoa, action, req, ve) {
    var o = NHO[khoa] || (NHO[khoa] = { d: null, luc: 0, mo: {}, dang: false });
    o.el = el; o.ve = function () { if (o.d) ve(o); };
    if (o.d) ve(o); else el.innerHTML = '<div class="hd"><div class="khung trong-k">Đang tải…</div></div>';
    if (!o.dang && (!o.d || Date.now() - o.luc > 60000)) {
      o.dang = true;
      // Có bản lưu trên trình duyệt thì vẽ ngay, máy chủ trả bản mới (khác) thì vẽ lại
      BDV.tai(action, req, function (d, cu) { if (cu && o.d) return; o.d = d; if (!cu) o.luc = Date.now(); if (o.el.isConnected && !(o.d && !cu && dangNhap(o.el))) ve(o); })
        .then(function () { o.dang = false; o.luc = Date.now(); })
        .catch(function (e) { o.dang = false; if (o.el.isConnected && !o.d) o.el.innerHTML = '<div class="hd"><div class="khung trong-k">Không tải được: ' + esc(e && e.message ? e.message : e) + '</div></div>'; });
    }
    return o;
  }
  function gui(o, action, req, el, tb) {
    if (el) el.classList.add('busy');
    return BDV.goi(action, req).then(function (d) { o.d = d; o.luc = Date.now(); o.mo = {}; if (o.el.isConnected) o.ve(); if (tb) bao(tb); return d; })
      .catch(function (e) { if (el) el.classList.remove('busy'); var m = e && e.message ? e.message : String(e); bao(m, true); throw m; });
  }
  function ganSuKien(el, fn) { if (el.dataset.hdGan === '1') { el.__hdFn = fn; return; } el.dataset.hdGan = '1'; el.__hdFn = fn; el.addEventListener('click', function (e) { var b = e.target.closest('button[data-hd]'); if (b && el.__hdFn) el.__hdFn(b, e); }); }

  /* ================= Chủ nhật xanh ================= */
  function cnXanh(el) {
    var o = khoi(el, 'cnx', 'cnXanh', {}, veCnx);
    o.vc = o.vc || {};
    ganSuKien(el, function (b) { suKienCnx(o, b); });
  }
  function nhanTT(c) {
    if (c.qua) return '<span class="pill p-khoa">Đã qua</span>';
    if (c.trangThai === 'mo') return '<span class="pill p-mo">Đang mở đăng ký · đến 17h CN ' + dm(c.dong.slice(0, 10)) + '</span>';
    if (c.trangThai === 'chuaMo') return '<span class="pill p-khoa">Mở đăng ký từ thứ 6 ' + dm(c.mo.slice(0, 10)) + '</span>';
    return '<span class="pill p-khoa">Đã khoá đăng ký</span>';
  }
  function veCnx(o) {
    var d = o.d, toi = d.toi;
    var choCua = function (n) { return d.yeuCau.filter(function (y) { return y.ngay === n && y.ten === toi && y.trangThai === 'Chờ duyệt'; })[0]; };
    var dongCn = function (c) {
      var co = c.nguoi.some(function (x) { return x.ten === toi; }), du = c.nguoi.length >= d.soNguoi, cho = choCua(c.ngay);
      var cho1 = c.nguoi.map(function (x) {
        return '<span class="ten' + (x.ten === toi ? ' toi' : '') + '" title="' + esc(x.vaiTro + (x.ghiChu ? ' · ' + x.ghiChu : '')) + '">' + esc(x.ten) +
          (x.vaiTro === 'Trực thay' ? ' <small>(trực thay)</small>' : '') +
          (d.laPhuTrach && !c.qua ? '<button type="button" data-hd="bo" data-n="' + c.ngay + '" data-ten="' + esc(x.ten) + '" title="Bỏ ' + esc(x.ten) + ' khỏi Chủ nhật này" aria-label="Bỏ ' + esc(x.ten) + '">×</button>' : '') + '</span>';
      }).join('');
      for (var i = c.nguoi.length; i < d.soNguoi; i++) cho1 += '<span class="ten trong">Còn trống</span>';
      var nut = '';
      if (!c.qua) {
        if (!co && !du && c.trangThai === 'mo' && d.laThanhVien) nut += '<button type="button" class="b1" data-hd="dangKy" data-n="' + c.ngay + '">+ Đăng ký</button>';
        if (co && c.trangThai === 'mo') nut += '<button type="button" class="b3" data-hd="huy" data-n="' + c.ngay + '">Huỷ đăng ký</button>';
        if (co && c.trangThai !== 'mo' && !cho) nut += '<button type="button" class="b3" data-hd="moVang" data-n="' + c.ngay + '">Xin vắng</button>';
        if (cho) nut += '<span class="pill p-cho">Đang xin vắng, chờ duyệt</span>';
        if (d.laPhuTrach && !du) nut += '<button type="button" class="b2" data-hd="moXep" data-n="' + c.ngay + '">+ Xếp người</button>';
      }
      var form = '';
      var ranh = d.thanhVien.filter(function (t) { return !c.nguoi.some(function (x) { return x.ten === t; }); });
      if (o.mo[c.ngay] === 'vang') {
        var thay = ranh.filter(function (t) { return t !== toi; });
        form = '<div class="form"><label class="rong">Người trực thay<select data-f="thay"><option value="">Chọn người trực giúp…</option>' + thay.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('') + '</select></label>' +
          '<label class="rong">Lý do<input data-f="lyDo" maxlength="300" placeholder="Ví dụ: về quê, trùng lịch thi"></label>' +
          '<button type="button" class="b1" data-hd="guiVang" data-n="' + c.ngay + '">Gửi xin vắng</button><button type="button" class="b3" data-hd="dong" data-n="' + c.ngay + '">Đóng</button>' +
          '<span class="mo-ta ca">Phụ trách chính duyệt xong thì người trực thay sẽ thay tên bạn trong Chủ nhật này.</span></div>';
      }
      if (o.mo[c.ngay] === 'xep') {
        form = '<div class="form"><label class="rong">Xếp thành viên<select data-f="ten"><option value="">Chọn thành viên…</option>' + ranh.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('') + '</select></label>' +
          '<button type="button" class="b1" data-hd="xep" data-n="' + c.ngay + '">Xếp vào</button><button type="button" class="b3" data-hd="dong" data-n="' + c.ngay + '">Đóng</button></div>';
      }
      var soXong = (c.viec || []).filter(function (v) { return v.xong; }).length, moVc = o.vc[c.ngay] != null ? o.vc[c.ngay] : c.ngay === ganNhat;
      var vcNut = c.viec ? '<button type="button" class="vc-nut" data-hd="vc" data-n="' + c.ngay + '" aria-expanded="' + moVc + '">Chuẩn bị ' + soXong + '/' + c.viec.length + (moVc ? ' ▴' : ' ▾') + '</button>' : '';
      return '<div class="dong' + (c.qua ? ' qua' : '') + (c.ngay >= d.homNay && c.ngay <= addDays(d.homNay, 6) ? ' nay' : '') + '" data-ngay="' + c.ngay + '"><div class="ng"><b>CN ' + dm(c.ngay) + '</b><span>' + c.ngay.slice(0, 4) + '</span></div>' +
        '<div><div class="cho">' + cho1 + '</div><div style="margin-top:5px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">' + nhanTT(c) + vcNut + '</div></div><div class="nut">' + nut + '</div>' + form +
        (moVc && c.viec ? veViecCn(o, c) : '') + '</div>';
    };
    var sap = d.chuNhat.filter(function (c) { return !c.qua; }), qua = d.chuNhat.filter(function (c) { return c.qua; }).reverse();
    var ganNhat = sap.length ? sap[0].ngay : '';
    var yc = d.yeuCau.map(function (y) {
      var cho = y.trangThai === 'Chờ duyệt';
      var b = '';
      if (cho && d.laPhuTrach) b = '<input type="text" data-f="gc" placeholder="Ghi chú (không bắt buộc)"><button type="button" class="b1" data-hd="duyet" data-ok="1" data-id="' + esc(y.id) + '">Duyệt</button><button type="button" class="b3 do" data-hd="duyet" data-ok="0" data-id="' + esc(y.id) + '">Từ chối</button>';
      else if (cho && y.ten === toi) b = '<button type="button" class="b3" data-hd="rut" data-id="' + esc(y.id) + '">Rút yêu cầu</button>';
      else b = '<span class="pill ' + (y.trangThai === 'Đã duyệt' ? 'p-mo' : y.trangThai === 'Chờ duyệt' ? 'p-cho' : 'p-khoa') + '">' + esc(y.trangThai) + '</span>';
      return '<div class="yc"><div><b>' + esc(y.ten) + '</b> xin vắng CN ' + dm(y.ngay) + ' → <b>' + esc(y.thay) + '</b> trực thay' +
        '<div class="s">Lý do: ' + esc(y.lyDo) + ' · gửi ' + esc(y.guiLuc) + (y.nguoiDuyet ? ' · ' + esc(y.nguoiDuyet) + ' xử lý ' + esc(y.duyetLuc) : '') + (y.ghiChuDuyet ? ' · ' + esc(y.ghiChuDuyet) : '') + '</div></div>' +
        '<div class="nut">' + b + '</div></div>';
    }).join('');
    o.el.innerHTML = '<div class="hd"><div class="khung"><h3>Lịch Chủ nhật xanh</h3><div class="mo-ta">Mỗi Chủ nhật ' + d.soNguoi + ' người · đăng ký cùng lúc với lịch trực (00:00 thứ 6 → 17:00 Chủ nhật tuần trước) · ' +
      'Phụ trách chính: <b>' + (d.phuTrach.length ? esc(d.phuTrach.join(', ')) : 'chưa ghi trong tab Mảng công việc') + '</b>' +
      (d.laPhuTrach ? ' · bạn có thể xếp / bỏ người và duyệt xin vắng' : '') + '</div>' +
      '<div style="margin-top:8px">' + sap.map(dongCn).join('') + '</div>' +
      (qua.length ? '<details><summary>Các Chủ nhật đã qua (' + qua.length + ')</summary>' + qua.map(dongCn).join('') + '</details>' : '') + '</div>' +
      '<div class="khung"><h3>Xin vắng & trực thay</h3><div class="mo-ta">Sau khi khoá đăng ký, muốn vắng thì bấm "Xin vắng" ở Chủ nhật đó và chọn người trực giúp.</div>' +
      '<div style="margin-top:6px">' + (yc || '<div class="trong-k">Chưa có yêu cầu nào.</div>') + '</div></div></div>';
  }
  // 4 đầu việc chuẩn bị của một Chủ nhật: Viết thông báo · Liên hệ khu vực trực · Tạo sheet điểm danh · Giám sát thực hiện
  function veViecCn(o, c) {
    var d = o.d, toi = d.toi;
    return '<div class="vc">' + c.viec.map(function (v) {
      var k = 'v:' + c.ngay + ':' + v.i, minh = v.nguoi === toi, sua = minh || d.laPhuTrach, nut = '';
      if (!v.xong) {
        if (!v.nguoi && d.laThanhVien) nut += '<button type="button" class="b2" data-hd="vNhan">Nhận</button>';
        if (d.laPhuTrach) nut += '<button type="button" class="b3" data-hd="vMo" data-k="giao">' + (v.nguoi ? 'Đổi người' : 'Giao') + '</button>';
        if (sua) nut += '<button type="button" class="b1" data-hd="vMo" data-k="xong">✓ Xong</button>';
        if (minh) nut += '<button type="button" class="b3" data-hd="vBo">Bỏ nhận</button>';
      } else if (sua) nut += '<button type="button" class="b3" data-hd="vMoLai">Mở lại</button>';
      var form = '';
      if (o.mo[k] === 'giao') form = '<div class="form ca"><label class="rong">Giao cho<select data-f="ten"><option value="">— Chưa giao —</option>' + d.thanhVien.map(function (t) { return '<option' + (t === v.nguoi ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></label>' +
        '<button type="button" class="b1" data-hd="vGiao">Lưu</button><button type="button" class="b3" data-hd="vDong">Đóng</button></div>';
      if (o.mo[k] === 'xong') form = '<div class="form ca"><label class="rong">' + (v.i === 2 ? 'Link sheet điểm danh (bắt buộc)' : 'Link / ghi chú (không bắt buộc)') + '<input data-f="gc" maxlength="500" value="' + esc(v.ghiChu || '') + '" placeholder="' + (v.i === 0 ? 'Link bài thông báo…' : v.i === 1 ? 'Khu vực, người liên hệ…' : v.i === 2 ? 'https://docs.google.com/…' : 'Số người tham gia, ghi chú…') + '"></label>' +
        '<button type="button" class="b1" data-hd="vXong">Xác nhận xong</button><button type="button" class="b3" data-hd="vDong">Đóng</button></div>';
      return '<div class="vc-i' + (v.xong ? ' xong' : '') + '" data-n="' + c.ngay + '" data-i="' + v.i + '"><span class="dau">' + (v.xong ? '✓' : '○') + '</span>' +
        '<div><span class="tv">' + esc(v.ten) + '</span> · ' + (v.nguoi ? '<span class="ten' + (minh ? ' toi' : '') + '">' + esc(v.nguoi) + '</span>' : '<span class="s">chưa có người nhận</span>') +
        (v.ghiChu ? '<div class="s">' + linkHoa(v.ghiChu) + '</div>' : '') + (v.boi && v.xong ? '<div class="s">' + esc(v.boi) + ' · ' + esc(v.luc) + '</div>' : '') + '</div>' +
        '<div class="nut">' + nut + '</div>' + form + '</div>';
    }).join('') + '</div>';
  }
  function addDays(iso, n) { var p = iso.split('-'); var x = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)); return x.toISOString().slice(0, 10); }
  function suKienCnx(o, b) {
    var k = b.dataset.hd, n = b.dataset.n, dong = b.closest('.dong') || b.closest('.yc');
    if (k === 'vc') { o.vc[n] = b.getAttribute('aria-expanded') !== 'true'; o.ve(); return; }
    if (k.charAt(0) === 'v' && k !== 'vc') {
      var it = b.closest('.vc-i'), ng = it.dataset.n, i = +it.dataset.i, mk = 'v:' + ng + ':' + i, vc0 = o.vc[ng];
      var guiV = function (req, tb) { req.ngay = ng; req.i = i; return gui(o, 'luuViecCnXanh', req, it, tb).then(function () { o.vc[ng] = vc0 == null ? true : vc0; o.ve(); }).catch(function () {}); };
      if (k === 'vMo') { o.mo = {}; o.mo[mk] = b.dataset.k; o.vc[ng] = true; o.ve(); return; }
      if (k === 'vDong') { o.mo = {}; o.ve(); return; }
      if (k === 'vNhan') return guiV({ viec: 'nhan' }, 'Đã nhận việc');
      if (k === 'vBo') return guiV({ viec: 'boNhan' }, 'Đã bỏ nhận');
      if (k === 'vMoLai') return guiV({ viec: 'moLai' }, 'Đã mở lại');
      if (k === 'vGiao') return guiV({ viec: 'giao', ten: it.querySelector('[data-f=ten]').value }, 'Đã lưu người làm');
      if (k === 'vXong') {
        var g = it.querySelector('[data-f=gc]').value.trim();
        if (i === 2 && !/^https?:\/\//.test(g)) { bao('Dán link sheet điểm danh (bắt đầu bằng https://).', true); return; }
        return guiV({ viec: 'xong', ghiChu: g }, 'Đã đánh dấu xong');
      }
    }
    if (k === 'moVang' || k === 'moXep') { o.mo = {}; o.mo[n] = k === 'moVang' ? 'vang' : 'xep'; o.ve(); return; }
    if (k === 'dong') { o.mo = {}; o.ve(); return; }
    if (k === 'dangKy') return gui(o, 'luuCnXanh', { viec: 'dangKy', ngay: n }, dong, 'Đã đăng ký Chủ nhật xanh ' + dm(n)).catch(function () {});
    if (k === 'huy') return gui(o, 'luuCnXanh', { viec: 'huy', ngay: n }, dong, 'Đã huỷ đăng ký').catch(function () {});
    if (k === 'bo') {
      if (b.dataset.chac !== '1') { b.dataset.chac = '1'; b.textContent = 'bỏ?'; setTimeout(function () { if (b.isConnected) { b.dataset.chac = ''; b.textContent = '×'; } }, 3500); return; }
      return gui(o, 'luuCnXanh', { viec: 'bo', ngay: n, ten: b.dataset.ten }, dong, 'Đã bỏ ' + b.dataset.ten).catch(function () {});
    }
    if (k === 'xep') {
      var t = dong.querySelector('[data-f=ten]').value; if (!t) { bao('Chọn thành viên để xếp.', true); return; }
      return gui(o, 'luuCnXanh', { viec: 'xep', ngay: n, ten: t }, dong, 'Đã xếp ' + t).catch(function () {});
    }
    if (k === 'guiVang') {
      var thay = dong.querySelector('[data-f=thay]').value, ly = dong.querySelector('[data-f=lyDo]').value.trim();
      if (!thay) { bao('Chọn người trực thay.', true); return; }
      if (!ly) { bao('Ghi lý do xin vắng.', true); return; }
      return gui(o, 'xinVangCnXanh', { ngay: n, thay: thay, lyDo: ly }, dong, 'Đã gửi xin vắng, chờ phụ trách chính duyệt').catch(function () {});
    }
    if (k === 'rut') return gui(o, 'rutXinVangCnXanh', { id: b.dataset.id }, dong, 'Đã rút yêu cầu').catch(function () {});
    if (k === 'duyet') {
      var gc = dong.querySelector('[data-f=gc]'), ok = b.dataset.ok === '1';
      return gui(o, 'duyetCnXanh', { id: b.dataset.id, dongY: ok, ghiChu: gc ? gc.value : '' }, dong, ok ? 'Đã duyệt, đã đổi người trực' : 'Đã từ chối').catch(function () {});
    }
  }

  /* ================= Kiểm kê CSVC ================= */
  // Hằng tuần (T5/T6) · hằng tháng (7 ngày cuối) · đợt giữa năm (15–31/5) / cuối năm (15–31/12); đăng ký → duyệt 2 cấp → báo cáo
  var TT2 = { CHO_TN: 'Chờ phụ trách duyệt', CHO_QL: 'Chờ quản lý duyệt', DUYET: 'Đã duyệt', TRA_TN: 'Trả lại', TRA_QL: 'Quản lý trả lại', HUY: 'Đã huỷ' };
  var SO_KK = [['tong', 'Tổng số'], ['tot', 'Tốt'], ['hong', 'Hỏng'], ['mat', 'Mất'], ['moi', 'Mới thêm'], ['thanhLy', 'Thanh lý']];
  function pillTT(tt) {
    var c = tt === 'Đã báo cáo' || tt === 'Đã trả' ? 'p-mo' : tt === TT2.DUYET || tt === 'Đang mượn' || tt === 'Đang cho mượn' ? 'p-info'
      : tt === TT2.CHO_TN || tt === TT2.CHO_QL ? 'p-cho' : tt === TT2.TRA_TN || tt === TT2.TRA_QL ? 'p-bad' : 'p-khoa';
    return '<span class="pill ' + c + '">' + esc(tt) + '</span>';
  }
  function formDuyet(id) {
    return '<div class="form"><label class="rong">Ghi chú (bắt buộc khi trả lại)<input data-f="gcd" maxlength="300" placeholder="Việc cần sửa, lý do…"></label>' +
      '<button type="button" class="b1" data-hd="duyet" data-ok="1" data-t="' + esc(id) + '">Duyệt</button><button type="button" class="b3 do" data-hd="duyet" data-ok="0" data-t="' + esc(id) + '">Trả lại</button></div>';
  }
  function duocDuyet(d, tt) { return (tt === TT2.CHO_TN && (d.laTN || d.laQL)) || (tt === TT2.CHO_QL && d.laQL); }
  function kiemKe(el) {
    var o = khoi(el, 'kk', 'kiemKe', {}, veKk);
    ganSuKien(el, function (b) { suKienKk(o, b); });
  }
  function veKk(o) {
    var d = o.d, toi = d.toi;
    if (!d.loai || !d.loai[0].ky[0] || !d.loai[0].ky[0].chonTu) { o.el.innerHTML = '<div class="hd"><div class="khung trong-k">Máy chủ chưa cập nhật bản kiểm kê mới, tải lại trang sau ít phút.</div></div>'; return; }
    o.loai = o.loai || 'thang';
    var dk = d.laPhuTrach || d.laTN || d.laQL;
    var seg = '<div class="seg" role="group" aria-label="Loại kiểm kê">' + d.loai.map(function (x) {
      var cho = x.ky.filter(function (t) { return duocDuyet(d, t.trangThai); }).length;
      return '<button type="button" data-hd="loai" data-t="' + x.ma + '" aria-pressed="' + (x.ma === o.loai) + '">' + esc(x.ten) + (cho ? ' <span class="dem">' + cho + '</span>' : '') + '</button>'; }).join('') +
      '<button type="button" data-hd="loai" data-t="bd" aria-pressed="' + (o.loai === 'bd') + '">Biểu đồ biến động</button></div>';
    var bb = '<div class="cho" style="margin-top:8px">' + (d.lienKet.bbTuanThang ? '<a class="lk" href="' + esc(d.lienKet.bbTuanThang) + '" target="_blank" rel="noopener">Biên bản tuần / tháng ↗</a>' : '') +
      (d.lienKet.bbNam ? '<a class="lk" href="' + esc(d.lienKet.bbNam) + '" target="_blank" rel="noopener">Biên bản tài sản cố định (năm) ↗</a>' : '') + '</div>';
    var dau = '<div class="khung"><h3>Kiểm kê tài sản</h3><div class="mo-ta">Hằng tuần: thứ 5 hoặc thứ 6, tài sản biến động / dùng thường xuyên · Hằng tháng: tuần cuối tháng, toàn bộ tài sản · ' +
      'Hằng năm: đợt giữa năm (15–31/5) và cuối năm (15–31/12).<br>Phụ trách chính: <b>' + (d.phuTrach.length ? esc(d.phuTrach.join(', ')) : 'chưa ghi') + '</b> · Lịch đăng ký được duyệt 2 cấp (phụ trách chính → quản lý; phụ trách chính tự đăng ký thì gửi thẳng quản lý), đến ngày thì nộp báo cáo kèm link biên bản.</div>' +
      (!d.coTN ? '<div class="canh">Mảng Quản lý CSVC chưa ghi phụ trách chính (tab Mảng công việc), nên lịch gửi thẳng quản lý duyệt.</div>' : '') + bb + seg;
    if (o.loai === 'bd') { o.el.innerHTML = '<div class="hd">' + dau + veBieuDo(d) + '</div></div>'; return; }
    var L = d.loai.filter(function (x) { return x.ma === o.loai; })[0] || d.loai[1];
    var the = function (t) {
      var nd = '';
      if (t.ngay) {
        nd = '<b>' + THU[thu(t.ngay)] + ' ' + dm(t.ngay) + (L.ma === 'nam' ? '/' + t.ngay.slice(0, 4) : '') + '</b> · Thực hiện: ' + t.thucHien.map(function (x) { return '<span class="ten' + (x === toi ? ' toi' : '') + '">' + esc(x) + '</span>'; }).join(' ');
        if (t.ghiChu) nd += '<div class="mo-ta" style="margin-top:4px">' + linkHoa(t.ghiChu) + '</div>';
        if (t.trangThai === TT2.TRA_TN || t.trangThai === TT2.TRA_QL) nd += '<div class="canh">' + esc(t.ghiChuDuyet || 'Bị trả lại') + '</div>';
        else if (t.tnDuyet || t.qlDuyet) nd += '<div class="mo-ta">' + [t.tnDuyet && 'Phụ trách: ' + esc(t.tnDuyet), t.qlDuyet && 'Quản lý: ' + esc(t.qlDuyet)].filter(Boolean).join(' · ') + '</div>';
        if (t.trangThai === 'Đã báo cáo') {
          nd += '<div class="so-kk">' + SO_KK.map(function (k) { var v = t.so && t.so[k[0]]; return v == null ? '' : '<span><b>' + v + '</b> ' + k[1].toLowerCase() + '</span>'; }).join('') + '</div>' +
            (t.bienDong ? '<div style="margin-top:4px;white-space:pre-line">' + esc(t.bienDong) + '</div>' : '') + (t.deXuat ? '<div class="mo-ta">Đề xuất: ' + esc(t.deXuat) + '</div>' : '') +
            '<div class="mo-ta">' + (t.bienBan ? '<a href="' + esc(t.bienBan) + '" target="_blank" rel="noopener">Biên bản ↗</a> · ' : '') + 'Báo cáo bởi ' + esc(t.baoCaoBoi || t.boi) + (t.baoCaoLuc ? ' · ' + esc(t.baoCaoLuc) : '') + '</div>';
        }
      } else nd = '<span class="mo-ta">' + (t.qua ? 'Không có lịch kiểm kê trên dashboard.' : dk ? 'Chưa có lịch. Ngày được chọn: ' + dm(t.chonTu) + ' – ' + dm(t.chonDen) + '.' : 'Chưa đăng ký lịch.') + '</span>';
      var nut = '', tt = t.trangThai;
      if (dk && !t.qua && tt !== 'Đã báo cáo') nut += '<button type="button" class="' + (t.ngay ? 'b3' : 'b1') + '" data-hd="moDk" data-t="' + esc(t.ky) + '">' + (!t.ngay ? 'Đăng ký lịch' : tt === TT2.TRA_TN || tt === TT2.TRA_QL ? 'Sửa & gửi lại' : 'Sửa lịch') + '</button>';
      if (duocDuyet(d, tt)) nut += '<button type="button" class="b1" data-hd="moDuyet" data-t="' + esc(t.ky) + '">Xem & duyệt</button>';
      if (tt === TT2.DUYET && t.ngay <= d.homNay && (dk || t.thucHien.indexOf(toi) > -1)) nut += '<button type="button" class="b1" data-hd="moBc" data-t="' + esc(t.ky) + '">Nộp báo cáo</button>';
      if (tt === 'Đã báo cáo' && dk) nut += '<button type="button" class="b3" data-hd="moLai" data-t="' + esc(t.ky) + '">Mở lại</button>';
      var form = '', m = o.mo[t.ky];
      if (m === 'dk') {
        var mac = t.ngay || (t.chonTu < d.homNay ? (d.homNay <= t.chonDen ? d.homNay : '') : t.chonTu);
        form = '<div class="form"><label>Ngày kiểm kê<input type="date" data-f="ngay" min="' + t.chonTu + '" max="' + t.chonDen + '" value="' + mac + '"></label>' +
          '<div class="ca"><div class="mo-ta" style="margin-bottom:4px">Thành viên thực hiện</div><div class="chon">' + d.thanhVien.map(function (x) {
            return '<label><input type="checkbox" data-f="tv" value="' + esc(x) + '"' + (t.thucHien.indexOf(x) > -1 ? ' checked' : '') + '>' + esc(x) + '</label>'; }).join('') + '</div></div>' +
          '<label class="rong">Ghi chú (khu vực, tài sản cần chú ý…)<input data-f="gc" maxlength="500" value="' + esc(t.ghiChu || '') + '"></label>' +
          '<button type="button" class="b1" data-hd="dk" data-t="' + esc(t.ky) + '">' + (d.laQL ? 'Lưu lịch' : 'Gửi duyệt') + '</button><button type="button" class="b3" data-hd="dong">Đóng</button>' +
          '<span class="mo-ta ca">Chỉ chọn được ' + esc(t.luu) + '. ' + (d.laQL ? 'Quản lý đăng ký thì lịch được duyệt luôn.' : d.laTN || !d.coTN ? 'Lịch gửi quản lý duyệt.' : 'Lịch gửi phụ trách chính duyệt, sau đó đến quản lý.') + '</span></div>';
      }
      if (m === 'duyet') form = formDuyet(t.ky);
      if (m === 'bc') {
        var lk = L.ma === 'nam' ? d.lienKet.bbNam : d.lienKet.bbTuanThang;
        form = '<div class="form"><label class="ca">Link biên bản kiểm kê (sheet) — bắt buộc<input data-f="bb" maxlength="500" value="' + esc(t.bienBan || lk || '') + '" placeholder="https://docs.google.com/spreadsheets/…"></label>' +
          SO_KK.map(function (k) { return '<label>' + k[1] + (k[0] === 'tong' ? ' *' : '') + '<input type="number" min="0" step="1" data-so="' + k[0] + '" style="width:92px" value="' + (t.so && t.so[k[0]] != null ? t.so[k[0]] : '') + '"></label>'; }).join('') +
          '<label class="ca">Tóm tắt biến động<textarea data-f="bd" maxlength="1000" placeholder="Món nào hỏng / mất / mới thêm, ở đâu…">' + esc(t.bienDong || '') + '</textarea></label>' +
          '<label class="ca">Đề xuất (sửa chữa, mua bổ sung…)<input data-f="dx" maxlength="500" value="' + esc(t.deXuat || '') + '"></label>' +
          '<button type="button" class="b1" data-hd="bc" data-t="' + esc(t.ky) + '">Nộp báo cáo</button><button type="button" class="b3" data-hd="dong">Đóng</button></div>';
      }
      var ng = L.ma === 'tuan' ? '<b>' + dm(t.tu) + '</b><span>– ' + dm(t.den) + (t.nay ? ' · tuần này' : '') + '</span>'
        : L.ma === 'thang' ? '<b>T' + (+t.ky.slice(5)) + '/' + t.ky.slice(0, 4) + '</b><span>' + (t.nay ? 'tháng này' : '') + '</span>'
        : '<b>' + (/^Giữa/.test(t.ky) ? 'Giữa năm' : 'Cuối năm') + '</b><span>' + t.ky.slice(-4) + '</span>';
      return '<div class="dong' + (t.qua ? ' qua' : '') + (t.nay ? ' nay' : '') + '"><div class="ng">' + ng + '</div>' +
        '<div><div style="margin-bottom:4px">' + (t.ngay ? pillTT(tt) : t.qua ? '<span class="pill p-khoa">Không có lịch</span>' : '<span class="pill p-khoa">Chưa đăng ký</span>') + '</div>' + nd + '</div>' +
        '<div class="nut">' + nut + '</div>' + form + '</div>';
    };
    var sap = L.ky.filter(function (t) { return !t.qua; }).reverse(), qua = L.ky.filter(function (t) { return t.qua; });
    o.el.innerHTML = '<div class="hd">' + dau + '<div style="margin-top:8px">' + (sap.length ? sap.map(the).join('') : '<div class="trong-k">Không có kỳ sắp tới.</div>') + '</div>' +
      (qua.length ? '<details><summary>Các kỳ trước (' + qua.length + ')</summary>' + qua.map(the).join('') + '</details>' : '') + '</div></div>';
  }
  // Biểu đồ từ số liệu báo cáo: tổng số tài sản (đường) theo từng danh mục + hỏng / mất / mới thêm (cột nhóm) mỗi lần kiểm kê
  function veBieuDo(d) {
    var ds = d.bieuDo || [];
    if (!ds.length) return '<div class="trong-k" style="margin-top:10px">Chưa có báo cáo kiểm kê nào có số liệu. Biểu đồ hiện sau khi nộp báo cáo đầu tiên.</div>';
    var duong = function (ten, pts) {
      if (!pts.length) return '';
      var W = 640, H = 170, l = 40, r = 12, t = 14, b = 26, mx = Math.max.apply(null, pts.map(function (p) { return p.so.tong; })) || 1, mn = Math.min.apply(null, pts.map(function (p) { return p.so.tong; }));
      var lo = Math.max(0, Math.floor(mn * 0.9)), hi = Math.ceil(mx * 1.05) || 1;
      var x = function (i) { return pts.length === 1 ? (l + W - r) / 2 : l + i * (W - l - r) / (pts.length - 1); }, y = function (v) { return t + (H - t - b) * (1 - (v - lo) / ((hi - lo) || 1)); };
      var g = [lo, Math.round((lo + hi) / 2), hi].map(function (v) { return '<line x1="' + l + '" x2="' + (W - r) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="bd-grid"/><text x="' + (l - 6) + '" y="' + (y(v) + 4) + '" class="bd-ax" text-anchor="end">' + v + '</text>'; }).join('');
      var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.so.tong).toFixed(1); }).join(' ');
      var dot = pts.map(function (p, i) { return '<g class="bd-pt"><circle cx="' + x(i) + '" cy="' + y(p.so.tong) + '" r="12" fill="transparent"/><circle cx="' + x(i) + '" cy="' + y(p.so.tong) + '" r="4" class="bd-c1"/>' +
        '<title>' + esc(p.nhan) + ' (' + dm(p.ngay) + '): ' + p.so.tong + ' tài sản · hỏng ' + p.so.hong + ' · mất ' + p.so.mat + ' · mới ' + p.so.moi + '</title></g>' +
        (i === 0 || i === pts.length - 1 || pts.length <= 6 ? '<text x="' + x(i) + '" y="' + (H - 8) + '" class="bd-ax" text-anchor="middle">' + dm(p.ngay) + '</text>' : ''); }).join('');
      var cuoi = pts[pts.length - 1];
      return '<div class="bd"><div class="bd-t">' + esc(ten) + ' <span class="mo-ta">· lần gần nhất: <b>' + cuoi.so.tong + '</b> tài sản</span></div>' +
        '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(ten) + '">' + g + '<path d="' + path + '" class="bd-line"/>' + dot + '</svg></div>';
    };
    var cot = function (pts) {
      var W = 640, H = 190, l = 30, r = 8, t = 12, b = 28, mx = 1, S = [['moi', 'Mới thêm', 'bd-c1'], ['hong', 'Hỏng', 'bd-c2'], ['mat', 'Mất', 'bd-c3']];
      pts.forEach(function (p) { S.forEach(function (s) { mx = Math.max(mx, p.so[s[0]] || 0); }); });
      var gw = (W - l - r) / pts.length, bw = Math.min(16, (gw - 10) / 3), y = function (v) { return t + (H - t - b) * (1 - v / mx); };
      var bars = pts.map(function (p, i) {
        var x0 = l + i * gw + (gw - bw * 3 - 4) / 2;
        return S.map(function (s, j) { var v = p.so[s[0]] || 0, yy = y(v), h = H - b - yy;
          return '<g class="bd-pt"><rect x="' + (x0 + j * (bw + 2)) + '" y="' + t + '" width="' + bw + '" height="' + (H - b - t) + '" fill="transparent"/>' +
            (v ? '<path class="' + s[2] + '" d="M' + (x0 + j * (bw + 2)) + ' ' + (H - b) + 'V' + (yy + Math.min(4, h)) + 'q0 -' + Math.min(4, h) + ' ' + Math.min(4, bw / 2) + ' -' + Math.min(4, h) + 'H' + (x0 + j * (bw + 2) + bw - Math.min(4, bw / 2)) + 'q' + Math.min(4, bw / 2) + ' 0 ' + Math.min(4, bw / 2) + ' ' + Math.min(4, h) + 'V' + (H - b) + 'Z"/>' : '') +
            '<title>' + esc(p.nhan) + ' — ' + s[1] + ': ' + v + '</title></g>'; }).join('') +
          (pts.length <= 10 || i % Math.ceil(pts.length / 10) === 0 ? '<text x="' + (l + i * gw + gw / 2) + '" y="' + (H - 9) + '" class="bd-ax" text-anchor="middle">' + dm(p.ngay) + '</text>' : '');
      }).join('');
      return '<div class="bd"><div class="bd-t">Biến động mỗi lần kiểm kê</div><div class="bd-lg">' + S.map(function (s) { return '<span><i class="' + s[2] + '"></i>' + s[1] + '</span>'; }).join('') + '</div>' +
        '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Biến động mỗi lần kiểm kê"><line x1="' + l + '" x2="' + (W - r) + '" y1="' + (H - b) + '" y2="' + (H - b) + '" class="bd-grid"/>' +
        '<text x="' + (l - 6) + '" y="' + (t + 4) + '" class="bd-ax" text-anchor="end">' + mx + '</text>' + bars + '</svg></div>';
    };
    var bang = '<details><summary>Xem dạng bảng</summary><div class="bd-bang"><table><thead><tr><th>Kỳ</th><th>Ngày</th>' + SO_KK.map(function (k) { return '<th>' + k[1] + '</th>'; }).join('') + '</tr></thead><tbody>' +
      ds.slice().reverse().map(function (p) { return '<tr><td>' + esc(p.nhan) + '</td><td>' + dm(p.ngay) + '/' + p.ngay.slice(2, 4) + '</td>' + SO_KK.map(function (k) { return '<td>' + (p.so[k[0]] == null ? '' : p.so[k[0]]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></details>';
    return '<div style="margin-top:10px">' + duong('Tổng số tài sản kho — kiểm kê hằng tháng', ds.filter(function (p) { return p.loai === 'thang'; })) +
      duong('Tổng số tài sản cố định — đợt giữa năm / cuối năm', ds.filter(function (p) { return p.loai === 'nam'; })) + cot(ds.slice(-16)) + bang +
      '<div class="mo-ta">Kiểm kê hằng tuần chỉ tính các món biến động nên không đưa vào đường tổng số; hỏng / mất / mới thêm của mọi lần kiểm kê đều có trong biểu đồ cột.</div></div>';
  }
  function linkHoa(s) { return esc(s).replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>'); }
  function suKienKk(o, b) {
    var k = b.dataset.hd, t = b.dataset.t, dong = b.closest('.dong');
    if (k === 'loai') { o.loai = t; o.mo = {}; o.ve(); return; }
    if (k === 'moDk' || k === 'moDuyet' || k === 'moBc') { o.mo = {}; o.mo[t] = { moDk: 'dk', moDuyet: 'duyet', moBc: 'bc' }[k]; o.ve(); return; }
    if (k === 'dong') { o.mo = {}; o.ve(); return; }
    if (k === 'dk') {
      var ngay = dong.querySelector('[data-f=ngay]').value, tv = [].map.call(dong.querySelectorAll('[data-f=tv]:checked'), function (x) { return x.value; });
      if (!ngay) { bao('Chọn ngày kiểm kê.', true); return; }
      if (!tv.length) { bao('Chọn ít nhất 1 thành viên thực hiện.', true); return; }
      return gui(o, 'luuKiemKe', { viec: 'dangKy', ky: t, ngay: ngay, thucHien: tv, ghiChu: dong.querySelector('[data-f=gc]').value }, dong, o.d.laQL ? 'Đã lưu lịch kiểm kê' : 'Đã gửi lịch kiểm kê để duyệt').catch(function () {});
    }
    if (k === 'duyet') {
      var ok = b.dataset.ok === '1', gc = dong.querySelector('[data-f=gcd]').value.trim();
      if (!ok && !gc) { bao('Ghi lý do / việc cần sửa khi trả lại.', true); return; }
      return gui(o, 'luuKiemKe', { viec: 'duyet', ky: t, dongY: ok, ghiChu: gc }, dong, ok ? 'Đã duyệt' : 'Đã trả lại').catch(function () {});
    }
    if (k === 'bc') {
      var so = {}; [].forEach.call(dong.querySelectorAll('[data-so]'), function (x) { so[x.dataset.so] = x.value === '' ? '' : +x.value; });
      var bbv = dong.querySelector('[data-f=bb]').value.trim();
      if (!/^https?:\/\//.test(bbv)) { bao('Dán link biên bản kiểm kê (bắt đầu bằng https://).', true); return; }
      if (so.tong === '') { bao('Nhập tổng số tài sản kiểm kê.', true); return; }
      return gui(o, 'luuKiemKe', { viec: 'baoCao', ky: t, bienBan: bbv, so: so, bienDong: dong.querySelector('[data-f=bd]').value, deXuat: dong.querySelector('[data-f=dx]').value }, dong, 'Đã nộp báo cáo kiểm kê').catch(function () {});
    }
    if (k === 'moLai') return gui(o, 'luuKiemKe', { viec: 'moLai', ky: t }, dong, 'Đã mở lại').catch(function () {});
  }


  /* ================= Hiện trạng tài sản ================= */
  function hienTrang(el) {
    var o = khoi(el, 'ht', 'hienTrang', {}, veHt);
    o.loc = o.loc || { q: '', nhom: '', khu: '', chuY: false, tt: '' };
    ganSuKien(el, function (b) { suKienHt(o, b); });
    if (el.dataset.htGan !== '1') {
      el.dataset.htGan = '1';
      el.addEventListener('mousemove', function (e) {
        var t = e.target.closest('[data-tip]'), tip = el.querySelector('.ht-tip'); if (!tip) return;
        if (!t) { tip.hidden = true; return; }
        var r = el.querySelector('.ht-bd').getBoundingClientRect();
        tip.textContent = t.dataset.tip; tip.hidden = false;
        tip.style.left = Math.min(e.clientX - r.left + 12, r.width - tip.offsetWidth - 4) + 'px'; tip.style.top = (e.clientY - r.top + 14) + 'px';
      });
      el.addEventListener('click', function (e) { var c = e.target.closest('circle[data-hd]'); if (c) suKienHt(o, c); });
      el.addEventListener('mouseleave', function () { var tip = el.querySelector('.ht-tip'); if (tip) tip.hidden = true; });
      el.addEventListener('input', function (e) { if (e.target.dataset.htl === 'q') { o.loc.q = e.target.value; veBangHt(o); } });
      el.addEventListener('change', function (e) {
        var k = e.target.dataset.htl; if (!k || k === 'q') return;
        o.loc[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; veBangHt(o);
      });
    }
  }
  var RE_HONG = /(^|[^a-zà-ỹ])(hư|hỏng|mất)(?![a-zà-ỹ])/i;
  function chuY(x) {
    return (x.ss != null && x.kk != null && x.kk < x.ss) || RE_HONG.test(x.tinhTrang + ' ' + x.ghiChu) || x.choMuon.length > 0;
  }
  function sumCho(x) { return x.choMuon.reduce(function (a, c) { return a + c.sl; }, 0); }
  function veHt(o) {
    var d = o.d, ds = d.ds, l = o.loc;
    var khus = []; ds.forEach(function (x) { if (khus.indexOf(x.khu) === -1) khus.push(x.khu); });
    var h = '<div class="hd">' + bieuDoHt(o);
    h += '<div class="khung"><div class="ht-loc"><input type="search" data-htl="q" placeholder="Tìm tên tài sản, vị trí, ghi chú…" value="' + esc(l.q) + '" aria-label="Tìm tài sản">' +
      '<select data-htl="nhom" aria-label="Nhóm tài sản"><option value="">Tất cả nhóm</option>' + d.nhom.map(function (x) { return '<option' + (l.nhom === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>' +
      '<select data-htl="khu" aria-label="Khu / vị trí"><option value="">Tất cả vị trí</option>' + khus.map(function (x) { return '<option' + (l.khu === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>' +
      '<label><input type="checkbox" data-htl="chuY"' + (l.chuY ? ' checked' : '') + '> Chỉ hiện mục cần chú ý</label>' +
      (d.sua ? '<button type="button" class="b2" data-hd="htThem">+ Thêm tài sản</button>' : '') +
      (d.link ? '<a class="lk" href="' + esc(d.link) + '" target="_blank" rel="noopener">Mở sheet hiện trạng</a>' : '') + '</div>' +
      (o.mo.them ? formThemHt(d) : '') +
      '<div class="ht-bang"></div>' +
      '<div class="mo-ta" style="margin-top:8px">Số liệu ban đầu lấy từ biên bản kiểm kê kho tuần/tháng (lần gần nhất 26/05/2026) và biên bản kiểm kê tài sản cố định (21/05/2026). ' +
      (d.sua ? 'Bạn có thể cập nhật số lượng, tình trạng sau mỗi lần kiểm kê.' : 'Phụ trách chính mảng CSVC' + (d.phuTrach.length ? ' (' + esc(d.phuTrach.join(', ')) + ')' : '') + ' cập nhật số lượng, tình trạng.') + '</div></div>';
    if (d.muonVe.length) h += '<div class="khung"><h3>Đồ đang mượn về (không thuộc tài sản văn phòng)</h3>' + d.muonVe.map(function (x) {
      return '<div class="cv-r"><b>' + esc(x.nguon) + '</b><div>' + esc(x.ten) + ' <b>×' + x.sl + '</b><small>' + esc(x.mucDich) + '</small></div><div class="cho">' + (x.hanTra ? 'Hạn trả ' + dmy(x.hanTra) : '') + '</div></div>'; }).join('') + '</div>';
    o.el.innerHTML = h + '</div>';
    veBangHt(o);
  }

  // Trạng thái loại trừ nhau (ưu tiên: cũ > hư/mất > thiếu > đủ) để chia 100%
  var HT_TT = [['du', 'Đủ so với sổ sách', 'ht-du'], ['thieu', 'Ít hơn sổ sách', 'ht-thieu'], ['hong', 'Có ghi nhận hư / mất', 'ht-hong'], ['cu', 'Cũ (hiện có 0)', 'ht-cu']];
  function ttHt(x) {
    if (x.kk === 0) return 'cu';
    if (RE_HONG.test(x.tinhTrang + ' ' + x.ghiChu)) return 'hong';
    if (x.ss != null && x.kk != null && x.kk < x.ss) return 'thieu';
    return 'du';
  }
  function bieuDoHt(o) {
    var ds = o.d.ds, l = o.loc, n = ds.length || 1;
    var dem = {}; HT_TT.forEach(function (t) { dem[t[0]] = 0; }); ds.forEach(function (x) { dem[ttHt(x)]++; });
    var tong = ds.reduce(function (a, x) { return a + (x.kk || 0); }, 0), cho = ds.filter(function (x) { return x.choMuon.length; }).length;
    var tsc = ds.filter(function (x) { return x.nhom === 'Tài sản cố định' && x.kk !== 0; }).length;
    var h = '<div class="ht-bd"><div class="khung ht-so"><div><b>' + (ds.length - dem.cu) + '</b><span>loại tài sản đang có<small>' + tsc + ' tài sản cố định · ' + (ds.length - dem.cu - tsc) + ' đồ trong kho</small></span></div>' +
      '<div><b>' + tong.toLocaleString('vi-VN') + '</b><span>món hiện có<small>theo lần kiểm kê gần nhất</small></span></div>' +
      '<div><b>' + Math.round(dem.du * 100 / n) + '%</b><span>loại đủ so với sổ sách<small>' + dem.du + ' / ' + ds.length + ' loại</small></span></div>' +
      '<div><b>' + cho + '</b><span>loại đang cho mượn<small>chưa nhận lại</small></span></div></div><div class="ht-luoi">';

    // 1. Vành khuyên: tình trạng
    var R = 54, C = 2 * Math.PI * R, off = 0, seg = '';
    HT_TT.forEach(function (t) {
      var v = dem[t[0]]; if (!v) return;
      var len = v / n * C, gap = Math.min(3, len / 3);
      seg += '<circle class="ht-sg ' + t[2] + (l.tt && l.tt !== t[0] ? ' mo' : '') + '" cx="70" cy="70" r="' + R + '" stroke-dasharray="' + (len - gap).toFixed(2) + ' ' + (C - len + gap).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" data-hd="htTT" data-t="' + t[0] + '" data-tip="' + esc(t[1] + ': ' + v + ' loại (' + Math.round(v * 100 / n) + '%)') + '"/>';
      off += len;
    });
    h += '<div class="khung"><div class="ht-t">Tình trạng ' + ds.length + ' loại tài sản<span>bấm để lọc</span></div><div class="ht-donut">' +
      '<svg viewBox="0 0 140 140" role="img" aria-label="' + esc(HT_TT.map(function (t) { return t[1] + ' ' + dem[t[0]]; }).join(', ')) + '"><g transform="rotate(-90 70 70)">' + seg + '</g>' +
      '<text x="70" y="68" text-anchor="middle" class="ht-dn">' + Math.round(dem.du * 100 / n) + '%</text><text x="70" y="86" text-anchor="middle" class="ht-dl">đủ sổ sách</text></svg>' +
      '<div class="ht-chu">' + HT_TT.map(function (t) {
        return '<button type="button" data-hd="htTT" data-t="' + t[0] + '" aria-pressed="' + (l.tt === t[0]) + '"><i class="' + t[2] + '"></i><span>' + t[1] + '</span><b>' + dem[t[0]] + '</b></button>'; }).join('') + '</div></div></div>';

    // 2. Thanh ngang chồng: theo vị trí
    var khu = [], m = {};
    ds.forEach(function (x) { if (!m[x.khu]) { m[x.khu] = { co: 0, cu: 0 }; khu.push(x.khu); } m[x.khu][x.kk === 0 ? 'cu' : 'co']++; });
    var max = Math.max.apply(null, khu.map(function (k) { return m[k].co + m[k].cu; }).concat([1]));
    h += '<div class="khung"><div class="ht-t">Số loại tài sản theo vị trí<span>bấm để lọc</span></div><div class="ht-lg"><span><i class="ht-co"></i>Đang có</span><span><i class="ht-cu"></i>Cũ (hiện có 0)</span></div><div class="ht-khu">' +
      khu.map(function (k) {
        var c = m[k], t = c.co + c.cu;
        return '<button type="button" class="ht-kr' + (l.khu && l.khu !== k ? ' mo' : '') + '" data-hd="htKhu" data-t="' + esc(k) + '" data-tip="' + esc(k + ': ' + c.co + ' đang có' + (c.cu ? ', ' + c.cu + ' cũ' : '')) + '">' +
          '<span class="ht-kt">' + esc(k) + '</span><span class="ht-kb"><span class="ht-kv" style="width:' + (t * 100 / max) + '%">' +
          (c.co ? '<i class="ht-co" style="flex-grow:' + c.co + '"></i>' : '') + (c.cu ? '<i class="ht-cu" style="flex-grow:' + c.cu + '"></i>' : '') + '</span><em>' + t + '</em></span></button>';
      }).join('') + '</div></div>';

    // 3. Dumbbell: thiếu nhiều nhất so với sổ sách (đồ đang có)
    var thieu = ds.filter(function (x) { return x.kk && x.ss != null && x.kk < x.ss; }).sort(function (a, b) { return (b.ss - b.kk) - (a.ss - a.kk); }).slice(0, 8);
    var mx = Math.max.apply(null, thieu.map(function (x) { return x.ss; }).concat([1]));
    h += '<div class="khung"><div class="ht-t">Thiếu nhiều nhất so với sổ sách<span>đồ đang có · bấm để tìm</span></div><div class="ht-lg"><span><i class="ht-ss"></i>Sổ sách</span><span><i class="ht-kkc"></i>Hiện có</span></div>' +
      (thieu.length ? '<div class="ht-db">' + thieu.map(function (x) {
        var a = x.kk * 100 / mx, b = x.ss * 100 / mx;
        return '<button type="button" class="ht-dr" data-hd="htTim" data-t="' + esc(x.ten) + '" data-tip="' + esc(x.ten + ' (' + x.khu + '): hiện có ' + x.kk + ' / sổ sách ' + x.ss + ', thiếu ' + (x.ss - x.kk)) + '">' +
          '<span class="ht-kt">' + esc(x.ten) + '</span><span class="ht-dt"><span class="ht-dline" style="left:' + a + '%;width:' + (b - a) + '%"></span>' +
          '<span class="ht-dot ht-kkc" style="left:' + a + '%"></span><span class="ht-dot ht-ss" style="left:' + b + '%"></span></span><em>−' + (x.ss - x.kk) + '</em></button>';
      }).join('') + '</div>' : '<div class="trong-k">Không có đồ nào thiếu so với sổ sách.</div>') + '</div>';

    // 4. Cột: lần kiểm kê gần nhất theo ngày
    var ng = {}; ds.forEach(function (x) { if (/^\d{4}-\d{2}-\d{2}$/.test(x.ngay)) ng[x.ngay] = (ng[x.ngay] || 0) + 1; });
    var ngs = Object.keys(ng).sort(), mn = Math.max.apply(null, ngs.map(function (k) { return ng[k]; }).concat([1]));
    var homNay = o.d.homNay, cu90 = 0;
    ngs.forEach(function (k) { if ((new Date(homNay) - new Date(k)) / 864e5 > 90) cu90 += ng[k]; });
    h += '<div class="khung"><div class="ht-t">Lần kiểm kê gần nhất<span>số loại tài sản theo ngày đếm</span></div>' +
      '<div class="ht-lg"><span><i class="ht-co"></i>Trong 90 ngày</span><span><i class="ht-thieu"></i>Hơn 90 ngày chưa đếm lại</span></div>' +
      (cu90 ? '<div class="ht-nhac">' + cu90 + ' loại chưa được kiểm lại hơn 90 ngày</div>' : '') +
      '<div class="ht-cot">' + ngs.map(function (k) {
        var qua = (new Date(homNay) - new Date(k)) / 864e5 > 90;
        return '<div class="ht-c" data-tip="' + esc(dmy(k) + ': ' + ng[k] + ' loại') + '"><em>' + ng[k] + '</em><span class="ht-cv' + (qua ? ' cu' : '') + '" style="height:' + Math.max(4, ng[k] * 100 / mn) + '%"></span><small>' + dm(k) + '</small></div>';
      }).join('') + '</div></div>';
    return h + '</div><div class="ht-tip" hidden></div></div>';
  }
  function locHt(o) {
    var l = o.loc, q = l.q.trim().toLowerCase();
    return o.d.ds.filter(function (x) {
      if (l.nhom && x.nhom !== l.nhom) return false;
      if (l.khu && x.khu !== l.khu) return false;
      if (l.chuY && !chuY(x)) return false;
      if (l.tt && ttHt(x) !== l.tt) return false;
      return !q || (x.ten + ' ' + x.khu + ' ' + x.lop + ' ' + x.tang + ' ' + x.ghiChu + ' ' + x.tinhTrang).toLowerCase().indexOf(q) > -1;
    });
  }
  function veBangHt(o) {
    var box = o.el.querySelector('.ht-bang'); if (!box) return;
    var d = o.d, ds = locHt(o);
    if (!ds.length) { box.innerHTML = '<div class="trong-k">Không có tài sản nào khớp bộ lọc.</div>'; return; }
    var cot = d.sua ? 8 : 7, khu = null, h = '<table><thead><tr><th>Tài sản</th><th class="an-dd">ĐVT</th><th class="so">Sổ sách</th><th class="so">Hiện có</th><th class="so">Chênh lệch</th><th>Tình trạng</th><th class="an-dd">Đang cho mượn</th>' + (d.sua ? '<th></th>' : '') + '</tr></thead><tbody>';
    var con = ds.filter(function (x) { return x.kk !== 0; }), cu = ds.filter(function (x) { return x.kk === 0; });
    function dong(x, cu) {
      var h = '';
      var vt = [cu ? x.khu : '', x.lop ? 'Lớp ' + x.lop : '', x.tang].filter(String).join(' · ');
      var cl = x.ss != null && x.kk != null ? x.kk - x.ss : null;
      var tt = x.tinhTrang ? '<span class="pill ' + (RE_HONG.test(x.tinhTrang) ? 'p-bad' : x.tinhTrang === 'Không còn sử dụng' ? 'p-khoa' : 'p-mo') + '">' + esc(x.tinhTrang) + '</span>' : '';
      var cm = x.choMuon.map(function (c) { return esc(c.donVi) + ' <b>×' + c.sl + '</b>' + (c.hanTra ? ' <span class="vt">hạn ' + dmy(c.hanTra) + '</span>' : ''); }).join('<br>');
      h += '<tr><td><b>' + esc(x.ten) + '</b>' + (vt ? '<span class="vt">' + esc(vt) + '</span>' : '') + '</td><td class="an-dd">' + esc(x.dvt) + '</td>' +
        '<td class="so">' + (x.ss == null ? '—' : x.ss) + '</td><td class="so"><b>' + (x.kk == null ? '—' : x.kk) + '</b>' + (x.ngay && /^\d{4}-/.test(x.ngay) ? '<span class="vt">' + dmy(x.ngay) + '</span>' : '') + '</td>' +
        '<td class="so">' + (cl == null || cl === 0 ? '<span class="vt">0</span>' : '<span class="' + (cl < 0 ? 'am' : 'duong') + '">' + (cl > 0 ? '+' : '−') + Math.abs(cl) + '</span>') + '</td>' +
        '<td>' + tt + (x.ghiChu ? '<span class="gc">' + esc(x.ghiChu) + '</span>' : '') + (x.boi && x.boi !== 'Biên bản kiểm kê' ? '<span class="gc">Cập nhật: ' + esc(x.boi) + (x.luc ? ' · ' + esc(x.luc) : '') + '</span>' : '') + '</td>' +
        '<td class="an-dd">' + (cm || '<span class="vt">—</span>') + '</td>' +
        (d.sua ? '<td><button type="button" class="b3" data-hd="htSua" data-t="' + esc(x.ma) + '">Sửa</button></td>' : '') + '</tr>';
      if (d.sua && o.mo.sua === x.ma) h += '<tr class="sua-r"><td colspan="' + cot + '"><div class="form" data-ma="' + esc(x.ma) + '">' +
        '<label>Hiện có<input type="number" min="0" step="1" data-f="kk" value="' + (x.kk == null ? '' : x.kk) + '"></label>' +
        '<label>Sổ sách<input type="number" min="0" step="1" data-f="ss" value="' + (x.ss == null ? '' : x.ss) + '"></label>' +
        '<label>Tình trạng<select data-f="tt"><option value="">—</option>' + d.tinhTrang.map(function (t) { return '<option' + (x.tinhTrang === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></label>' +
        '<label class="rong">Ghi chú<input data-f="gc" maxlength="500" value="' + esc(x.ghiChu) + '"></label>' +
        '<button type="button" class="b1" data-hd="htLuu" data-t="' + esc(x.ma) + '">Lưu</button><button type="button" class="b3" data-hd="htDong">Đóng</button></div></td></tr>';
      return h;
    }
    con.forEach(function (x) {
      if (x.khu !== khu) { khu = x.khu; h += '<tr class="khu"><td colspan="' + cot + '">' + esc(khu) + '</td></tr>'; }
      h += dong(x, false);
    });
    if (cu.length) {
      h += '<tr class="khu cu"><td colspan="' + cot + '">Cũ / không còn (hiện có = 0) · ' + cu.length + ' mục</td></tr>';
      cu.forEach(function (x) { h += dong(x, true); });
    }
    box.innerHTML = h + '</tbody></table>';
  }
  function formThemHt(d) {
    return '<div class="form" data-form="htThem" style="margin-bottom:10px"><label>Nhóm<select data-f="nhom">' + d.nhom.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select></label>' +
      '<label class="rong">Tên tài sản *<input data-f="ten" maxlength="150"></label>' +
      '<label>Khu / vị trí *<input data-f="khu" maxlength="120" list="htKhu" placeholder="Khu A, Tủ sắt 8 hộc…"></label>' +
      '<datalist id="htKhu">' + d.ds.map(function (x) { return x.khu; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>' +
      '<label>Lớp<input data-f="lop" maxlength="30" style="width:70px"></label><label>Tầng / Ô<input data-f="tang" maxlength="80" style="width:120px"></label>' +
      '<label>ĐVT<input data-f="dvt" maxlength="20" value="Cái" style="width:80px"></label><label>Số lượng *<input type="number" min="0" step="1" data-f="kk" style="width:90px"></label>' +
      '<label>Tình trạng<select data-f="tt">' + d.tinhTrang.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('') + '</select></label>' +
      '<label class="rong">Ghi chú<input data-f="gc" maxlength="500"></label>' +
      '<button type="button" class="b1" data-hd="htThemLuu">Thêm</button><button type="button" class="b3" data-hd="htDong">Đóng</button></div>';
  }
  function suKienHt(o, b) {
    var k = b.dataset.hd;
    if (k === 'htTT') { o.loc.tt = o.loc.tt === b.dataset.t ? '' : b.dataset.t; o.ve(); return; }
    if (k === 'htTim') { o.loc.q = b.dataset.t; o.loc.tt = ''; o.loc.khu = ''; o.ve(); var bang = o.el.querySelector('.ht-bang'); if (bang) bang.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (k === 'htKhu') { o.loc.khu = o.loc.khu === b.dataset.t ? '' : b.dataset.t; o.ve(); return; }
    if (k === 'htThem') { o.mo = { them: true }; o.ve(); return; }
    if (k === 'htDong') { o.mo = {}; o.ve(); return; }
    if (k === 'htSua') { o.mo = { sua: b.dataset.t }; veBangHt(o); return; }
    var f = b.closest('.form'), v = function (n) { var e = f.querySelector('[data-f=' + n + ']'); return e ? e.value.trim() : ''; };
    if (k === 'htLuu') return gui(o, 'luuHienTrang', { viec: 'sua', ma: b.dataset.t, kk: v('kk'), ss: v('ss'), tinhTrang: v('tt'), ghiChu: v('gc') }, f, 'Đã cập nhật').catch(function () {});
    if (k === 'htThemLuu') {
      if (!v('ten') || !v('khu') || v('kk') === '') { bao('Nhập tên, vị trí và số lượng.', true); return; }
      return gui(o, 'luuHienTrang', { viec: 'them', nhom: v('nhom'), ten: v('ten'), khu: v('khu'), lop: v('lop'), tang: v('tang'), dvt: v('dvt'), kk: v('kk'), tinhTrang: v('tt'), ghiChu: v('gc') }, f, 'Đã thêm tài sản').catch(function () {});
    }
  }



  /* ================= Nhóm Nghiệp vụ + Nội vụ: sổ theo dõi theo quy trình (cấu hình ở máy chủ, SO_NV) ================= */
  function nvSo(el, keys, khoa, them) {
    var o = khoi(el, khoa, 'nghiepVu', { so: keys }, veNv);
    o.keys = keys; o.khoa = khoa; o.them = them || null;
    var dau = them ? them.k : keys[0], hop = (them ? [them.k] : []).concat(keys);
    o.tab = o.tab || (function () { try { return sessionStorage.getItem('bdv.' + khoa) || dau; } catch (e) { return dau; } })();
    if (hop.indexOf(o.tab) === -1) o.tab = dau;
    o.loc = o.loc || {}; o.mo = o.mo || {};
    if (o.d && !o.daVe) { o.daVe = 1; o.ve(); }
    ganSuKien(el, function (b) { suKienNv(o, b); });
    if (el.dataset.nvGan !== '1') {
      el.dataset.nvGan = '1';
      el.addEventListener('input', function (e) { if (e.target.dataset.nvl !== 'q') return; locNv(o).q = e.target.value; var b = o.el.querySelector('.nv-bang'); if (b) b.innerHTML = bangNv(o); });
      el.addEventListener('change', function (e) { if (e.target.dataset.nvl !== 'tt') return; locNv(o).tt = e.target.value; o.ve(); });
    }
  }
  function ghiNv(d, k) { return d.ghi && typeof d.ghi === 'object' ? !!d.ghi[k] : !!d.ghi; }
  function locNv(o) { return o.loc[o.tab] || (o.loc[o.tab] = { q: '', tt: 'dang' }); }
  function xongNv(c, tt) { return tt === 'Đã huỷ' || tt === c.trangThai[c.trangThai.length - 1] || c.chot.indexOf(tt) > -1; }
  function lopTt(c, tt) { return tt === 'Đã huỷ' ? 'p-khoa' : /trả lại|thiếu|cần sửa|không đạt/i.test(tt) ? 'p-bad' : xongNv(c, tt) ? 'p-mo' : 'p-cho'; }
  function oNv(t, v) {
    if (t[2] === 'check') return v ? '<span class="dv-ok">✓</span>' : '<span class="dv-no">✗</span>';
    if (t[2] === 'link') return v ? '<a class="lk" href="' + esc(v) + '" target="_blank" rel="noopener">Mở</a>' : '<span class="vt">—</span>';
    if (t[2] === 'date') return v ? esc(dm(v)) + '<span class="vt">' + v.slice(0, 4) + '</span>' : '<span class="vt">—</span>';
    return v === '' || v == null ? '<span class="vt">—</span>' : esc(v);
  }
  function veNv(o) {
    if (!o.keys || !o.tab) return; // khoi() có thể gọi trước khi nvSo gán xong cấu hình
    var d = o.d, k = o.tab;
    var tenTab = function (x) { return o.them && x === o.them.k ? o.them.ten : d.cfg[x].ten; };
    var hop = (o.them ? [o.them.k] : []).concat(o.keys);
    var seg = hop.length > 1 ? '<div class="seg seg-to" role="tablist">' + hop.map(function (x) { return '<button type="button" role="tab" data-hd="nvTab" data-t="' + x + '" aria-pressed="' + (x === k) + '">' + esc(tenTab(x)) + '</button>'; }).join('') + '</div>' : '';
    if (o.them && k === o.them.k) { // tab thêm (vd. Tổng quan chi đoàn) — tự vẽ trong khung riêng
      var cu = o.el.querySelector(':scope > .hd > [data-them]');
      if (!cu) { o.el.innerHTML = '<div class="hd">' + seg + '<div data-them></div></div>'; cu = o.el.querySelector('[data-them]'); }
      else o.el.querySelector(':scope > .hd > .seg').outerHTML = seg;
      o.them.ve(cu, o); return;
    }
    var c = d.cfg[k], ds = d.ds[k] || [], l = locNv(o);
    var h = '<div class="hd">' + seg;
    if (k === 'pheSo') h += nhacPheSo(d, ds);
    var dem = {}; ds.forEach(function (x) { dem[x.trangThai] = (dem[x.trangThai] || 0) + 1; });
    var dang = ds.filter(function (x) { return !xongNv(c, x.trangThai); }).length, huy = dem['Đã huỷ'] || 0, tong = ds.length - huy;
    h += '<div class="khung"><div class="nv-dau"><div><b>' + tong + '</b> ' + esc(c.donVi) + ' · <b>' + dang + '</b> đang xử lý' + (c.phuTrach.length ? '<span class="vt">Phụ trách chính: ' + esc(c.phuTrach.join(', ')) + '</span>' : '') + '</div>' +
      (ghiNv(d, k) ? '<button type="button" class="b1" data-hd="nvMoi">+ Thêm ' + esc(c.donVi) + '</button>' : '') + '</div>';
    if (tong && !c.keoTha) h += '<div class="nv-thanh" role="img" aria-label="Theo trạng thái">' + c.trangThai.filter(function (t) { return dem[t]; }).map(function (t, i) {
      return '<span class="nv-ph nv-' + c.trangThai.indexOf(t) + (xongNv(c, t) ? ' xong' : '') + '" style="flex-grow:' + dem[t] + '" title="' + esc(t + ': ' + dem[t]) + '"></span>'; }).join('') + '</div>';
    if (!c.keoTha) h += '<div class="nv-tt">' + c.trangThai.map(function (t) {
      return '<button type="button" data-hd="nvLoc" data-t="' + esc(t) + '" aria-pressed="' + (l.tt === t) + '"><i class="nv-ph nv-' + c.trangThai.indexOf(t) + (xongNv(c, t) ? ' xong' : '') + '"></i>' + esc(t) + ' <b>' + (dem[t] || 0) + '</b></button>'; }).join('') + '</div>';
    // Quy trình: sơ đồ các bước ngắn (soDo; không có thì theo trạng thái) + chi tiết thu gọn; nút "📋 Quy trình" trên hàng Mở nhanh nhảy tới đây
    var sd = c.soDo && c.soDo.length ? c.soDo : c.trangThai.map(function (t) { return ['', t]; });
    var thieuLk = c.lienKet.filter(function (x) { return !x.url; });
    h += '<details class="nv-qt" id="nvQt"' + (o.qtMo ? ' open' : '') + '><summary>📋 Quy trình: ' + esc(c.ten) + '</summary><div class="nv-sodo">' + sd.map(function (b, i) {
      return (i ? '<span class="nv-mui" aria-hidden="true">→</span>' : '') + '<div class="nv-bc"><em>' + (i + 1) + '</em>' + (b[0] ? '<i>' + esc(b[0]) + '</i>' : '') + '<span>' + esc(b[1]) + '</span></div>'; }).join('') + '</div>' +
      (c.buoc && c.buoc.length ? '<details class="nv-ct"><summary>Chi tiết từng bước</summary>' + c.buoc.map(function (b) { return '<div class="nv-b"><b>' + esc(b[0]) + '</b><p>' + esc(b[1]) + '</p></div>'; }).join('') + '</details>' : '') +
      (thieuLk.length ? '<div class="nv-lk"><span class="vt">Chưa có link (quản lý dán ở Cài đặt): ' + thieuLk.map(function (x) { return esc(x.ten); }).join(', ') + '</span></div>' : '') + '</details></div>';
      (c.lienKet.length ? '<div class="nv-lk">' + c.lienKet.map(function (x) { return x.url ? '<a class="lk" href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.ten) + '</a>' : '<span class="vt">' + esc(x.ten) + ': chưa có link (Cài đặt)</span>'; }).join('') + '</div>' : '') + '</details></div>';
    if (o.mo.moi) h += '<div class="khung">' + formNv(o, null) + '</div>';
    if (c.keoTha) { // bảng kéo thả theo trạng thái
      if (o.mo.sua) { var xs = ds.filter(function (y) { return y.id === o.mo.sua; })[0]; if (xs) h += '<div class="khung" id="kbSua"><b>Sửa: ' + esc(xs.f.chiDoan || xs.id) + '</b>' + formNv(o, xs, o.mo.tt) + '</div>'; }
      if (k === 'thuSo') h += '<div class="khung tso" data-tso></div>';
      h += '<div class="khung">' + khungKb(o) + '</div>';
      o.el.innerHTML = h + '</div>';
      ganKeoTha(o);
      if (k === 'thuSo') taiThuSo(o);
      var qd2 = o.el.querySelector('#nvQt'); if (qd2) qd2.addEventListener('toggle', function () { o.qtMo = qd2.open; });
      var fs = o.el.querySelector('#kbSua'); if (fs) fs.scrollIntoView({ block: 'nearest' });
      setTimeout(function () { nutQt(o.el, c.ten, c.moNhanh); }, 0);
      return;
    }
    h += '<div class="khung"><div class="ht-loc"><input type="search" data-nvl="q" placeholder="Tìm…" value="' + esc(l.q) + '" aria-label="Tìm">' +
      '<select data-nvl="tt" aria-label="Lọc trạng thái"><option value="dang"' + (l.tt === 'dang' ? ' selected' : '') + '>Đang xử lý</option><option value=""' + (!l.tt ? ' selected' : '') + '>Tất cả (trừ đã huỷ)</option>' +
      c.trangThai.concat(['Đã huỷ']).map(function (t) { return '<option' + (l.tt === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></div><div class="ht-bang nv-bang">' + bangNv(o) + '</div></div>';
    o.el.innerHTML = h + '</div>';
    var qd = o.el.querySelector('#nvQt'); if (qd) qd.addEventListener('toggle', function () { o.qtMo = qd.open; }); // mặc định ẩn, mở khi cần (giữ trong lúc xem trang)
    setTimeout(function () { nutQt(o.el, c.ten, c.moNhanh); }, 0);
  }
  /* Nhắc lịch phê sổ (Trâm, 31/12/2026): mỗi năm 1 lần, cuối năm học (tháng 5–6). Đoàn trường thông báo BCH chi đoàn đến phê → Nghiệp vụ đóng dấu. */
  function nhacPheSo(d, ds) {
    var hn = d.homNay || new Date().toISOString().slice(0, 10), y = +hn.slice(0, 4), m = +hn.slice(5, 7);
    var y0 = m >= 8 ? y : y - 1, nh = y0 + ' - ' + (y0 + 1), y1 = y0 + 1;
    var tu = y1 + '-05-01', den = y1 + '-06-30', sap = y1 + '-04-15';
    var cua = ds.filter(function (x) { return String(x.namHoc || '').replace(/\s/g, '') === nh.replace(/\s/g, '') && x.trangThai !== 'Đã huỷ'; });
    var xong = cua.filter(function (x) { return x.trangThai === 'Hoàn thành'; }).length;
    var con = Math.round((new Date(tu) - new Date(hn)) / 864e5);
    var lop, tieuDe;
    if (hn < sap) { lop = 'pnhac-xa'; tieuDe = '📅 Đợt phê sổ năm học ' + nh + ': dự kiến tháng 5–6/' + y1 + ' (còn khoảng ' + con + ' ngày)'; }
    else if (hn < tu) { lop = 'pnhac-sap'; tieuDe = '⏰ Sắp đến đợt phê sổ năm học ' + nh + ' (từ 01/05/' + y1 + ', còn ' + con + ' ngày) — chuẩn bị thông báo BCH các chi đoàn'; }
    else if (hn <= den) { lop = 'pnhac-den'; tieuDe = '🔔 Đang trong đợt phê sổ năm học ' + nh + ' (01/05 – 30/06/' + y1 + ')'; }
    else { lop = cua.length && xong === cua.length ? 'pnhac-xa' : 'pnhac-den'; tieuDe = 'Đợt phê sổ năm học ' + nh + ' đã qua (01/05 – 30/06/' + y1 + ')'; }
    var tb = 'Thông báo: Văn phòng Đoàn trường tổ chức phê sổ Đoàn năm học ' + nh + '. Đề nghị BCH các chi đoàn mang sổ Đoàn của chi đoàn đến Văn phòng Đoàn (K.E101) để phê sổ theo hướng dẫn: ghi ở trang "Nhận xét ưu, khuyết điểm từng năm", dùng bút mực xanh, không tẩy xoá. Sau khi phê xong nộp lại để Đoàn trường ký, đóng dấu.';
    return '<div class="khung pnhac ' + lop + '"><b>' + esc(tieuDe) + '</b>' +
      '<div class="vt" style="margin:4px 0 8px">Năm học ' + esc(nh) + ': ' + cua.length + ' chi đoàn đã ghi nhận · ' + xong + ' đã ký, đóng dấu xong.</div>' +
      '<ol class="pnhac-b"><li>Đoàn trường thông báo <b>BCH các chi đoàn</b> đến Văn phòng Đoàn phê sổ <button type="button" class="b2 sm" data-hd="chepPheSo" data-tb="' + esc(tb) + '">Chép thông báo</button></li>' +
      '<li>BCH chi đoàn phê sổ, thành viên Nghiệp vụ hướng dẫn + kiểm tra đúng trang</li><li><b>Thành viên Nghiệp vụ</b> trình ký và <b>đóng dấu</b>, ghi nhận vào bảng bên dưới</li></ol></div>';
  }
  /* Nút "📋 Quy trình: <sổ đang xem>" đứng đầu hàng Mở nhanh của tab (tạo hàng nếu tab chưa có link) → mở + cuộn tới sơ đồ quy trình */
  function nutQt(el, ten, moNhanh) {
    if (!el.isConnected) return;
    var goc = el.closest('#view') || el.parentNode, row = goc.querySelector('.bdv-sheet');
    // Sổ có moNhanh (Sổ Đoàn, 31/12/2026): hàng Mở nhanh = link riêng của sổ đó; mảng rỗng = không có hàng Mở nhanh
    if (moNhanh && !moNhanh.some(function (x) { return x.url; })) { if (row) row.style.display = 'none'; return; }
    if (!row) { row = document.createElement('div'); row.className = 'bdv-sheet'; row.innerHTML = '<span>Mở nhanh:</span>'; goc.insertBefore(row, goc.firstChild); }
    row.style.display = '';
    Array.prototype.forEach.call(row.querySelectorAll('.bdv-so'), function (a) { a.remove(); });
    if (moNhanh && window.BDV_SHEET) {
      var tam = document.createElement('div'); tam.innerHTML = BDV_SHEET({ _: moNhanh.filter(function (x) { return x.url; }) }, '_');
      Array.prototype.forEach.call(tam.querySelectorAll('a'), function (a) { a.classList.add('bdv-so'); row.appendChild(a); });
    }
    var b = row.querySelector('.bdv-qt');
    if (!ten) { if (b) b.remove(); }
    else if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'bdv-qt'; var sp = row.querySelector('span'); row.insertBefore(b, sp ? sp.nextSibling : row.firstChild); }
    if (!ten) return;
    b.textContent = '📋 Quy trình: ' + ten;
    b.onclick = function () {
      var q = el.querySelector('#nvQt'); if (!q) return;
      q.open = true; q.scrollIntoView({ behavior: 'smooth', block: 'start' });
      q.classList.remove('nv-nhay'); void q.offsetWidth; q.classList.add('nv-nhay');
    };
  }
  /* Bảng kéo thả (SO_NV.keoTha; Thu sổ — Trâm, 31/12/2026): mỗi trạng thái 1 cột theo quy trình, kéo thẻ sang cột khác = đổi trạng thái.
     Cột cần điều kiện (c.can) mà thẻ chưa đủ → mở form sửa với trạng thái đích để đánh dấu; cột "chốt" chỉ phụ trách chính / quản lý thả vào.
     Điện thoại (không kéo được): ô chọn trạng thái trên thẻ. */
  function locKb(o) { var l = locNv(o); if (l.dot == null) { l.dot = ''; l.huy = false; } return l; }
  function khungKb(o) {
    var d = o.d, k = o.tab, c = d.cfg[k], l = locKb(o), ds = d.ds[k] || [];
    var tl = c.locKb && c.truong.filter(function (t) { return t[0] === c.locKb; })[0];
    var dots = []; if (tl) ds.forEach(function (x) { var v = x.f[tl[0]]; if (v && dots.indexOf(v) === -1) dots.push(v); }); dots.sort().reverse();
    return '<div class="kb-loc"><input type="search" data-kbl="q" placeholder="Tìm…" value="' + esc(l.q) + '" aria-label="Tìm">' +
      (dots.length > 1 ? '<select data-kbl="dot" aria-label="Lọc ' + esc(tl[1].toLowerCase()) + '"><option value="">' + esc(tl[1]) + ': tất cả</option>' + dots.map(function (v) { return '<option' + (l.dot === v ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join('') + '</select>' : '') +
      '<label><input type="checkbox" data-kbl="huy"' + (l.huy ? ' checked' : '') + '> Hiện cột Đã huỷ</label>' +
      (ghiNv(d, k) ? '<span class="vt kb-goi" style="margin-left:auto"><span class="kb-pc">Kéo thẻ sang cột khác để đổi trạng thái</span><span class="kb-dt">Đổi trạng thái bằng ô chọn trên thẻ · vuốt ngang xem các cột</span></span>' : '') + '</div><div class="kb-bang">' + bangKb(o) + '</div>';
  }
  function bangKb(o) {
    var d = o.d, k = o.tab, c = d.cfg[k], l = locKb(o), q = (l.q || '').trim().toLowerCase(), ghi = ghiNv(d, k);
    var ck = c.truong.filter(function (t) { return t[2] === 'check'; });
    var cots = c.trangThai.concat(l.huy ? ['Đã huỷ'] : []);
    var ds = (d.ds[k] || []).filter(function (x) { return (!l.dot || !c.locKb || x.f[c.locKb] === l.dot) && (!q || JSON.stringify(x.f).toLowerCase().indexOf(q) > -1); });
    var oThe = function (x) {
      var co = ck.filter(function (t) { return x.f[t[0]]; }).length, keo = ghi && x.trangThai !== 'Đã huỷ';
      // tiêu đề = trường bắt buộc đầu tiên không phải bộ lọc (chi đoàn / họ tên); dòng phụ = các trường hiện ở bảng còn lại
      var tde = c.truong.filter(function (t) { return t[3] && t[3].bb && t[0] !== c.locKb && t[2] !== 'check'; })[0] || c.truong[0];
      var ve1 = function (t) { var v = x.f[t[0]]; if (v === '' || v == null || v === false) return ''; v = t[2] === 'date' ? dm(v) : String(v);
        return t[0] === 'soSo' ? v + ' sổ' : t[0] === c.locKb || t[0] === 'mssv' || t[0] === 'chiDoan' ? v : t[1].replace(/\s*\(.*\)$/, '') + ': ' + v; };
      var phu = c.truong.filter(function (t) { return t[3] && t[3].bang && t[2] !== 'check' && t !== tde; }).map(ve1).filter(Boolean);
      var nho = phu.slice(0, 3).join(' · '), nhan = phu.slice(3).join(' · ');
      var sel = keo ? '<select data-kbtt="' + esc(x.id) + '" aria-label="Chuyển trạng thái">' + c.trangThai.map(function (t) { return '<option' + (t === x.trangThai ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' : '';
      return '<div class="kb-the" draggable="' + keo + '" data-kbid="' + esc(x.id) + '" title="' + esc(ck.map(function (t) { return (x.f[t[0]] ? '✓ ' : '✗ ') + t[1]; }).join('\n')) + '">' +
        '<b class="kb-ten">' + esc(x.f[tde[0]] || '—') + '</b>' + (nho ? '<span class="vt">' + esc(nho) + '</span>' : '') +
        (ck.length ? '<div class="kb-ck" aria-label="Kiểm tra ' + co + '/' + ck.length + '">' + ck.map(function (t) { return '<i class="' + (x.f[t[0]] ? 'co' : '') + '"></i>'; }).join('') + '</div><span class="vt">Kiểm tra ' + co + '/' + ck.length + (nhan ? ' · ' + esc(nhan) : '') + '</span>' : (nhan ? '<span class="vt">' + esc(nhan) + '</span>' : '')) +
        (k === 'thuSo' ? theThuSo(o, x) : '') +
        (x.f.ghiChu ? '<span class="vt" style="margin-top:4px">📝 ' + esc(String(x.f.ghiChu).slice(0, 80)) + '</span>' : '') +
        '<div class="kb-chan">' + sel + (ghi ? '<button type="button" class="b3 sm" data-hd="nvSua" data-t="' + esc(x.id) + '">Sửa</button>' : '') + '</div></div>';
    };
    return '<div class="kb" style="--kb-n:' + cots.length + '">' + cots.map(function (t, i) {
      var cua = ds.filter(function (x) { return x.trangThai === t; }), lop = t === 'Đã huỷ' ? '' : /trả lại|thiếu|cần sửa|không đạt/i.test(t) ? 'kb-xau' : xongNv(c, t) ? 'kb-xong' : 'kb-dang';
      var can = (c.can[t] || []).map(function (kk) { var tr = c.truong.filter(function (y) { return y[0] === kk; })[0]; return tr ? tr[1] : kk; });
      var gioi = xongNv(c, t) && cua.length > 12 && !o.kbHet ? 12 : cua.length;
      return '<section class="kb-cot ' + lop + '" data-kbcot="' + esc(t) + '" aria-label="' + esc(t) + '"><div class="kb-dau"><span>' + (t === 'Đã huỷ' ? '' : (i + 1) + '. ') + esc(t) +
        (can.length ? '<small title="' + esc('Cần: ' + can.join(', ')) + '">Cần ' + can.length + ' mục kiểm tra</small>' : '') + (c.chot.indexOf(t) > -1 ? '<small>Phụ trách chính chốt</small>' : '') + '</span><em>' + cua.length + '</em></div>' +
        (cua.length ? cua.slice(0, gioi).map(oThe).join('') + (gioi < cua.length ? '<button type="button" class="b3 sm" data-hd="kbHet">Xem thêm ' + (cua.length - gioi) + '</button>' : '') : '<div class="kb-trong">' + (ghi && t !== 'Đã huỷ' ? 'Thả thẻ vào đây' : 'Trống') + '</div>') + '</section>';
    }).join('') + '</div>';
  }
  /* Đổi trạng thái 1 thẻ: kiểm tra điều kiện như máy chủ; thiếu → mở form với trạng thái đích */
  function doiTtKb(o, id, tt) {
    var d = o.d, k = o.tab, c = d.cfg[k], x = (d.ds[k] || []).filter(function (y) { return y.id === id; })[0];
    if (!x || x.trangThai === tt) return;
    if (c.chot.indexOf(tt) > -1 && !d.pt[k]) { bao('Chỉ phụ trách chính mảng / quản lý chuyển sang "' + tt + '"', true); o.ve(); return; }
    var thieu = (c.can[tt] || []).filter(function (kk) { return !x.f[kk]; });
    if (thieu.length) {
      var ten = thieu.map(function (kk) { var tr = c.truong.filter(function (y) { return y[0] === kk; })[0]; return tr ? tr[1] : kk; });
      o.mo = { sua: id, tt: tt }; o.ve(); bao('Để chuyển sang "' + tt + '" cần đánh dấu: ' + ten.join(', '), true); return;
    }
    var the = o.el.querySelector('[data-kbid="' + id.replace(/"/g, '') + '"]');
    gui(o, 'luuNghiepVu', { so: k, tra: o.keys, viec: 'sua', id: id, trangThai: tt, f: {} }, the, 'Đã chuyển: ' + tt).catch(function () { o.ve(); });
  }
  function ganKeoTha(o) {
    var el = o.el;
    if (el.dataset.kbGan === '1') return;
    el.dataset.kbGan = '1';
    var dang = null;
    el.addEventListener('dragstart', function (e) { var t = e.target.closest && e.target.closest('.kb-the'); if (!t || t.getAttribute('draggable') !== 'true') return; dang = t.dataset.kbid; t.classList.add('kb-keo'); try { e.dataTransfer.setData('text/plain', dang); e.dataTransfer.effectAllowed = 'move'; } catch (er) {} });
    el.addEventListener('dragend', function (e) { var t = e.target.closest && e.target.closest('.kb-the'); if (t) t.classList.remove('kb-keo'); Array.prototype.forEach.call(el.querySelectorAll('.kb-tren'), function (x) { x.classList.remove('kb-tren'); }); dang = null; });
    el.addEventListener('dragover', function (e) { var cot = e.target.closest && e.target.closest('.kb-cot'); if (!cot || !dang || cot.dataset.kbcot === 'Đã huỷ') return; e.preventDefault(); if (!cot.classList.contains('kb-tren')) { Array.prototype.forEach.call(el.querySelectorAll('.kb-tren'), function (x) { x.classList.remove('kb-tren'); }); cot.classList.add('kb-tren'); } });
    el.addEventListener('dragleave', function (e) { var cot = e.target.closest && e.target.closest('.kb-cot'); if (cot && !cot.contains(e.relatedTarget)) cot.classList.remove('kb-tren'); });
    el.addEventListener('drop', function (e) { var cot = e.target.closest && e.target.closest('.kb-cot'); if (!cot || !dang) return; e.preventDefault(); cot.classList.remove('kb-tren'); var id = dang; dang = null; doiTtKb(o, id, cot.dataset.kbcot); });
    el.addEventListener('change', function (e) {
      var s = e.target;
      if (s.dataset.kbtt) { doiTtKb(o, s.dataset.kbtt, s.value); return; }
      if (s.dataset.tso === 'khoa') { o.tsKhoa = s.value; o.tsChon = null; veTso(o); return; }
      if (s.dataset.tsc) { var ch = o.tsChon || {}; ch[s.dataset.tsc] = s.checked; o.tsChon = ch; var nb = o.el.querySelector('[data-hd=tsoTao]'); if (nb) { var n = o.el.querySelectorAll('[data-tsc]:checked').length; nb.textContent = 'Tạo thẻ cho ' + n + ' chi đoàn đã chọn'; nb.disabled = !n; } return; }
      if (s.dataset.tso === 'tatCa') { Array.prototype.forEach.call(o.el.querySelectorAll('[data-tsc]'), function (c) { c.checked = s.checked; (o.tsChon = o.tsChon || {})[c.dataset.tsc] = s.checked; }); var nb2 = o.el.querySelector('[data-hd=tsoTao]'); if (nb2) { var n2 = o.el.querySelectorAll('[data-tsc]:checked').length; nb2.textContent = 'Tạo thẻ cho ' + n2 + ' chi đoàn đã chọn'; nb2.disabled = !n2; } return; }
      if (s.dataset.kbl === 'dot') { locKb(o).dot = s.value; veKb(o); }
      if (s.dataset.kbl === 'huy') { locKb(o).huy = s.checked; veKb(o); }
    });
    el.addEventListener('input', function (e) { if (e.target.dataset.kbl !== 'q') return; locKb(o).q = e.target.value; veKb(o); });
  }
  function veKb(o) { var b = o.el.querySelector('.kb-bang'); if (b) b.innerHTML = bangKb(o); }
  /* Thu sổ — dữ liệu sẵn có (Trâm, 31/12/2026; máy chủ 29-thu-so.gs): sheet Quản lý sổ Đoàn (sổ có ngày nộp) + folder Minh chứng thu sổ (file theo chi đoàn) */
  function cdKey(t) { return String(t || '').toUpperCase().replace(/\s+/g, ''); }
  function taiThuSo(o, moi) {
    if (o.ts && !moi) { veTso(o); return; }
    if (o.tsDang && !moi) { veTso(o); return; }
    o.tsDang = 1; veTso(o);
    var nhan = function (d) { o.ts = d; o.tsDang = 0; if (o.el.isConnected) { veTso(o); var b = o.el.querySelector('.kb-bang'); if (b) b.innerHTML = bangKb(o); } };
    var p = moi ? BDV.goi('thuSoTongHop', { moi: 1 }).then(nhan) : BDV.tai('thuSoTongHop', {}, nhan);
    Promise.resolve(p).catch(function (e) { o.tsDang = 0; o.tsLoi = e && e.message ? e.message : String(e); veTso(o); });
  }
  function fileCua(ts, ten) { return (ts.file || []).filter(function (f) { return f.cd.some(function (c) { return cdKey(c) === cdKey(ten); }); }); }
  function theThuSo(o, x) {
    var ts = o.ts; if (!ts || !ts.cd) return '';
    var cd = ts.cd.filter(function (c) { return cdKey(c.ten) === cdKey(x.f.chiDoan); })[0], fs = fileCua(ts, x.f.chiDoan);
    var p = [];
    if (cd) p.push('Sheet: ' + cd.nop + '/' + cd.sv + ' có ngày nộp sổ');
    if (fs.length) p.push(fs.map(function (f) { return '<a class="lk" href="' + esc(f.url) + '" target="_blank" rel="noopener" title="' + esc(f.ten) + '" onclick="event.stopPropagation()">📎 file</a>'; }).join(' '));
    else if (ts.file && !ts.loiFile) p.push('chưa có file minh chứng');
    return p.length ? '<span class="vt tso-the">' + p.join(' · ') + '</span>' : '';
  }
  function veTso(o) {
    var host = o.el.querySelector('[data-tso]'); if (!host) return;
    var ts = o.ts, d = o.d;
    if (!ts) { host.innerHTML = o.tsLoi ? '<span class="vt">Không tải được dữ liệu sẵn có: ' + esc(o.tsLoi) + '</span>' : '<span class="vt">Đang tải dữ liệu sẵn có (sheet Quản lý sổ Đoàn + folder Minh chứng)…</span>'; return; }
    if (!ts.ketNoi) { host.innerHTML = '<span class="vt">Chưa kết nối sheet nguồn thống kê chi đoàn (Cài đặt → Nghiệp vụ).</span>'; return; }
    var khoas = []; ts.cd.forEach(function (c) { if (c.khoa && khoas.indexOf(c.khoa) === -1) khoas.push(c.khoa); }); khoas.sort().reverse();
    if (!o.tsKhoa || khoas.indexOf(o.tsKhoa) === -1) {
      o.tsKhoa = khoas.filter(function (k) { return ts.cd.some(function (c) { return c.khoa === k && fileCua(ts, c.ten).length; }); })[0] || khoas[0];
    }
    var K = o.tsKhoa, yy = +String(K).slice(1);
    var the = {}; (d.ds.thuSo || []).forEach(function (x) { if (x.trangThai !== 'Đã huỷ') the[cdKey(x.f.chiDoan)] = x; });
    var cds = ts.cd.filter(function (c) { return c.khoa === K; }).sort(function (a, b) { return a.ten < b.ten ? -1 : 1; });
    var coFile = 0, coNop = 0, coThe = 0, ghi = ghiNv(d, 'thuSo') && ts.ghi;
    var chon = o.tsChon || {};
    var rows = cds.map(function (c) {
      var fs = fileCua(ts, c.ten), t = the[cdKey(c.ten)];
      if (fs.length) coFile++; if (c.nop) coNop++; if (t) coThe++;
      var mac = chon[c.ten] != null ? chon[c.ten] : !t && (fs.length || c.nop);
      var pt = c.sv ? Math.round(c.nop / c.sv * 100) : 0;
      return '<tr' + (t ? '' : ' class="tso-chua"') + '><td>' + (ghi && !t ? '<input type="checkbox" data-tsc="' + esc(c.ten) + '"' + (mac ? ' checked' : '') + ' aria-label="Chọn ' + esc(c.ten) + '">' : '') + '</td>' +
        '<td><b>' + esc(c.ten) + '</b><span class="vt">' + esc(c.lc || '') + '</span></td><td class="so">' + c.sv + (c.chua ? '<span class="vt">' + c.chua + ' chưa vào Đoàn</span>' : '') + '</td>' +
        '<td><div class="tso-bar" title="' + c.nop + '/' + c.sv + ' sinh viên có Ngày nộp sổ"><i style="width:' + pt + '%"></i></div><span class="vt">' + c.nop + '/' + c.sv + '</span></td>' +
        '<td>' + (fs.length ? fs.map(function (f) { return '<a class="lk" href="' + esc(f.url) + '" target="_blank" rel="noopener" title="' + esc(f.ten) + '">📎 ' + esc(f.ten.length > 34 ? f.ten.slice(0, 32) + '…' : f.ten) + '</a><span class="vt">' + esc(dm(f.ngay)) + '</span>'; }).join('') : (ts.loiFile ? '<span class="vt">—</span>' : '<span class="vt">chưa có</span>')) + '</td>' +
        '<td>' + (t ? '<span class="pill ' + lopTt(d.cfg.thuSo, t.trangThai) + '">' + esc(t.trangThai) + '</span>' : '<span class="vt">chưa có thẻ</span>') + '</td></tr>';
    }).join('');
    var lech = (ts.file || []).filter(function (f) { return !f.cd.length; });
    var loiF = ts.loiFile === 'quyen' ? 'Chưa đọc được folder Minh chứng: cần cấp quyền Drive (chỉ đọc) — chạy hàm <code>capQuyenDrive</code> trong trình sửa Apps Script bằng cửa sổ ẩn danh chỉ có vanborapper; vanborapper cũng cần được chia sẻ quyền xem folder.'
      : ts.loiFile === 'chuaLink' ? 'Chưa dán link folder Minh chứng thu sổ Đoàn (Cài đặt → Nghiệp vụ).'
      : ts.loiFile ? 'Không mở được folder Minh chứng — kiểm tra vanborapper đã được chia sẻ quyền xem folder chưa.' : '';
    var nChon = cds.filter(function (c) { var t = the[cdKey(c.ten)]; if (t || !ghi) return false; return chon[c.ten] != null ? chon[c.ten] : (fileCua(ts, c.ten).length || c.nop); }).length;
    var chuaThe = cds.length - coThe;
    host.innerHTML = '<details class="tso-d"' + (o.tsMo === false ? '' : ' open') + '><summary><b>📥 Dữ liệu sẵn có</b> · khoá <select data-tso="khoa" aria-label="Chọn khoá" onclick="event.stopPropagation()">' + khoas.map(function (k) { return '<option' + (k === K ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '</select>' +
      '<span class="vt" style="display:inline;margin-left:8px">' + cds.length + ' chi đoàn · ' + coFile + ' có file minh chứng · ' + coNop + ' có ngày nộp sổ trong sheet · ' + coThe + ' đã có thẻ</span></summary>' +
      (loiF ? '<div class="tso-loi">' + loiF + '</div>' : '') +
      '<div class="ht-bang"><table><thead><tr><th>' + (ghi && chuaThe ? '<input type="checkbox" data-tso="tatCa" aria-label="Chọn tất cả">' : '') + '</th><th>Chi đoàn</th><th class="so">SV</th><th>Sổ có ngày nộp (sheet)</th><th>File minh chứng</th><th>Trên bảng Thu sổ</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      (ghi && chuaThe ? '<div class="tso-tao"><label>Đợt thu <input data-tso="dot" value="' + esc(o.tsDot || (K + ' - HK1 20' + yy + '-20' + (yy + 1))) + '" oninput="this.dataset.sua=1"></label>' +
        '<button type="button" class="b1" data-hd="tsoTao"' + (nChon ? '' : ' disabled') + '>Tạo thẻ cho ' + nChon + ' chi đoàn đã chọn</button>' +
        '<span class="vt">Thẻ mới vào cột đầu; số sổ lấy theo sheet, tự đánh dấu "bản mềm" khi có file, "đã nhập sheet" khi sheet có ngày nộp. Bản cứng / đối chiếu vẫn kiểm tra tay.</span></div>' : '') +
      (lech.length ? '<details class="tso-lech"><summary>File chưa khớp chi đoàn nào (' + lech.length + ')</summary>' + lech.map(function (f) { return '<a class="lk" href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.ten) + '</a>'; }).join(' · ') + '</details>' : '') +
      '<div class="vt" style="margin-top:6px">Nguồn: sheet thống kê chi đoàn (bản sao, chỉ đọc)' + (ts.tenFolder ? ' + folder "' + esc(ts.tenFolder) + '"' : '') + ' · <button type="button" class="b3 sm" data-hd="tsoMoi">Đọc lại folder</button></div></details>';
    var dt = host.querySelector('details.tso-d'); dt.addEventListener('toggle', function () { o.tsMo = dt.open; });
    var di = host.querySelector('[data-tso=dot]'); if (di) di.addEventListener('input', function () { o.tsDot = di.value; });
  }
  function bangNv(o) {
    var d = o.d, k = o.tab, c = d.cfg[k], l = locNv(o), q = (l.q || '').trim().toLowerCase();
    var cot = c.truong.filter(function (t) { return t[3] && t[3].bang && t[2] !== 'check'; });
    var ck = c.truong.filter(function (t) { return t[3] && t[3].bang && t[2] === 'check'; });
    var ds = (d.ds[k] || []).filter(function (x) {
      if (l.tt === 'dang' ? xongNv(c, x.trangThai) : l.tt ? x.trangThai !== l.tt : x.trangThai === 'Đã huỷ') return false;
      return !q || JSON.stringify(x.f).toLowerCase().indexOf(q) > -1;
    });
    if (!ds.length) return '<div class="trong-k">Không có ' + esc(c.donVi) + ' nào' + (l.tt === 'dang' ? ' đang xử lý' : '') + '.</div>';
    var n = cot.length + (ck.length ? 3 : 2);
    var oCk = function (x) {
      var co = ck.filter(function (t) { return x.f[t[0]]; }).length;
      return '<td class="nv-ck-o"><b' + (co === ck.length ? ' class="dv-ok"' : '') + '>' + co + '/' + ck.length + '</b>' + ck.map(function (t) {
        return '<span class="nv-ckd ' + (x.f[t[0]] ? 'co' : 'chua') + '" title="' + esc((x.f[t[0]] ? '✓ ' : '✗ ') + t[1]) + '">' + esc(t[1]) + '</span>'; }).join('') + '</td>';
    };
    return '<table><thead><tr><th>Trạng thái</th>' + cot.map(function (t) { return '<th>' + esc(t[1].replace(/\s*\(.*\)$/, '')) + '</th>'; }).join('') + (ck.length ? '<th>Kiểm tra</th>' : '') + '<th></th></tr></thead><tbody>' +
      ds.map(function (x) {
        var i = c.trangThai.indexOf(x.trangThai), sau = i > -1 && i < c.trangThai.length - 1 ? c.trangThai[i + 1] : '';
        if (sau && c.chot.indexOf(sau) > -1 && !d.pt[k]) sau = '';
        if (c.chot.indexOf(x.trangThai) > -1) sau = '';
        var r = '<tr><td><span class="pill ' + lopTt(c, x.trangThai) + '">' + esc(x.trangThai) + '</span>' + (x.boi ? '<span class="vt">' + esc(x.boi) + ' · ' + esc(x.luc) + '</span>' : '') + '</td>' +
          cot.map(function (t) { return '<td>' + oNv(t, x.f[t[0]]) + '</td>'; }).join('') + (ck.length ? oCk(x) : '') +
          '<td style="white-space:nowrap">' + (ghiNv(d, k) && x.trangThai !== 'Đã huỷ' ? (sau && !xongNv(c, x.trangThai) ? '<button type="button" class="b2" data-hd="nvTiep" data-t="' + esc(x.id) + '" data-s="' + esc(sau) + '" title="Chuyển sang: ' + esc(sau) + '">→ ' + esc(sau.split(' – ')[0]) + '</button> ' : '') +
            '<button type="button" class="b3" data-hd="nvSua" data-t="' + esc(x.id) + '">Sửa</button>' : '') + '</td></tr>';
        if (o.mo.sua === x.id) r += '<tr class="sua-r"><td colspan="' + n + '">' + formNv(o, x) + '</td></tr>';
        return r;
      }).join('') + '</tbody></table>';
  }
  function formNv(o, x, ttDich) {
    var d = o.d, c = d.cfg[o.tab], f = x ? x.f : {};
    var oF = function (t) {
      var v = f[t[0]], op = t[3] || {}, id = 'nv_' + t[0], nhan = esc(t[1]) + (op.bb ? ' *' : '');
      if (t[2] === 'check') return '<label class="nv-ck"><input type="checkbox" data-f="' + t[0] + '"' + (v ? ' checked' : '') + '> ' + esc(t[1]) + '</label>';
      if (t[2] === 'area') return '<label class="ca">' + nhan + '<textarea data-f="' + t[0] + '" rows="2" maxlength="1000">' + esc(v || '') + '</textarea></label>';
      if (t[2] === 'select' || t[2] === 'tv' || t[2] === 'ban') {
        var ds = t[2] === 'tv' ? [''].concat((d.tv && d.tv[c.nhom]) || d.thanhVien || []) : t[2] === 'ban' ? [''].concat(d.ban || []) : [''].concat(op.ds);
        if (v && ds.indexOf(v) === -1) ds.push(v);
        return '<label>' + nhan + '<select data-f="' + t[0] + '">' + ds.map(function (o2) { return '<option value="' + esc(o2) + '"' + (o2 === (x ? (v || '') : (/^(phuTrach|nguoiNhan|nguoiKiem|nguoiTD|nguoiLap|nguoiPT|nguoiKT|nguoi|thanhVien)$/.test(t[0]) && ds.indexOf(d.toi) > -1 ? d.toi : '')) ? ' selected' : '') + '>' + esc(o2 || '—') + '</option>'; }).join('') + '</select></label>';
      }
      if (!x && t[2] === 'date' && /^ngay(Nhan|YC)?$/.test(t[0])) v = d.homNay;
      var ty = t[2] === 'num' ? 'number" min="0" step="1' : t[2] === 'date' ? 'date' : t[2] === 'link' ? 'url' : 'text';
      var dl = t[0] === 'chiDoan' && window.BDV_DS_CD ? ' list="dsChiDoan"' : '';
      return '<label' + (t[2] === 'link' || t[2] === 'text' && t[1].length > 28 ? ' class="rong"' : '') + '>' + nhan + '<input type="' + ty + '" data-f="' + t[0] + '"' + dl + ' value="' + esc(v == null ? '' : v) + '"' + (op.goiY ? ' placeholder="' + esc(op.goiY) + '"' : t[2] === 'link' ? ' placeholder="https://…"' : '') + '></label>';
    };
    var ttSel = '<label>Trạng thái<select data-f="__tt">' + c.trangThai.map(function (t) {
      var khoa = c.chot.indexOf(t) > -1 && !d.pt[o.tab] && (!x || x.trangThai !== t);
      return '<option' + ((ttDich || (x ? x.trangThai : c.trangThai[0])) === t ? ' selected' : '') + (khoa ? ' disabled' : '') + '>' + esc(t) + (khoa ? ' (phụ trách chính chốt)' : '') + '</option>'; }).join('') + '</select></label>';
    var canTt = Object.keys(c.can).map(function (t) { return '"' + t + '": ' + c.can[t].map(function (kk) { var tr = c.truong.filter(function (y) { return y[0] === kk; })[0]; return tr ? tr[1] : kk; }).join(', '); });
    var ckF = c.truong.filter(function (t) { return t[2] === 'check'; }), khac = c.truong.filter(function (t) { return t[2] !== 'check'; });
    var ghiChu = khac.filter(function (t) { return t[2] === 'area'; }), thuong = khac.filter(function (t) { return t[2] !== 'area'; });
    return '<div class="form" data-id="' + esc(x ? x.id : '') + '">' + ttSel + thuong.map(oF).join('') +
      (ckF.length ? '<div class="nv-cks">' + ckF.map(oF).join('') + '</div>' : '') + ghiChu.map(oF).join('') +
      (canTt.length ? '<div class="ca mo-ta">Điều kiện chuyển trạng thái — ' + esc(canTt.join(' · ')) + '</div>' : '') +
      '<div class="ca" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="b1" data-hd="nvLuu">' + (x ? 'Lưu' : 'Thêm') + '</button><button type="button" class="b3" data-hd="nvDong">Đóng</button>' +
      (x ? '<button type="button" class="b3" data-hd="nvHuy" data-t="' + esc(x.id) + '" style="margin-left:auto">Huỷ dòng này</button>' : '') + '</div></div>';
  }
  function suKienNv(o, b) {
    var k = b.dataset.hd, c = o.d && o.d.cfg[o.tab];
    if (k === 'chepPheSo') { chep(b.dataset.tb, 'Đã chép thông báo phê sổ'); return; }
    if (k === 'nvTab') { o.tab = b.dataset.t; o.mo = {}; try { sessionStorage.setItem('bdv.' + o.khoa, o.tab); } catch (e) {} o.ve(); return; }
    if (k === 'nvLoc') { var l = locNv(o); l.tt = l.tt === b.dataset.t ? 'dang' : b.dataset.t; o.ve(); return; }
    if (k === 'nvMoi') { o.mo = { moi: 1 }; o.ve(); var i = o.el.querySelector('.form input, .form select'); if (i) i.focus(); return; }
    if (k === 'nvDong') { o.mo = {}; o.ve(); return; }
    if (k === 'kbHet') { o.kbHet = 1; veKb(o); return; }
    if (k === 'tsoMoi') { taiThuSo(o, true); return; }
    if (k === 'tsoTao') {
      var dotI = o.el.querySelector('[data-tso=dot]'), dsC = Array.prototype.map.call(o.el.querySelectorAll('[data-tsc]:checked'), function (c) { return c.dataset.tsc; });
      if (!dotI || !dotI.value.trim()) { bao('Nhập đợt thu', true); return; }
      b.classList.add('busy'); b.disabled = true;
      return BDV.goi('thuSoTaoLoat', { dot: dotI.value.trim(), ds: dsC, tra: o.keys }).then(function (d) { o.d = d; o.tsChon = null; o.ve(); bao('Đã tạo ' + (d.daTao || 0) + ' thẻ ở cột "' + d.cfg.thuSo.trangThai[0] + '"'); })
        .catch(function (e) { b.classList.remove('busy'); b.disabled = false; bao(e && e.message ? e.message : String(e), true); });
    }
    if (k === 'nvSua' && c && c.keoTha) { o.mo = { sua: b.dataset.t }; o.ve(); return; }
    if (k === 'nvSua') { o.mo = { sua: b.dataset.t }; var bb = o.el.querySelector('.nv-bang'); if (bb) bb.innerHTML = bangNv(o); return; }
    var req = { so: o.tab, tra: o.keys };
    if (k === 'nvTiep') { req.viec = 'sua'; req.id = b.dataset.t; req.trangThai = b.dataset.s; req.f = {}; return gui(o, 'luuNghiepVu', req, b.closest('tr'), 'Đã chuyển: ' + b.dataset.s).catch(function () {}); }
    if (k === 'nvHuy') { req.viec = 'huy'; req.id = b.dataset.t; req.f = {}; return gui(o, 'luuNghiepVu', req, b.closest('.form'), 'Đã huỷ').catch(function () {}); }
    if (k === 'nvLuu') {
      var fm = b.closest('.form'), f = {};
      c.truong.forEach(function (t) { var e = fm.querySelector('[data-f=' + t[0] + ']'); if (!e) return; f[t[0]] = t[2] === 'check' ? e.checked : e.value.trim(); });
      req.viec = fm.dataset.id ? 'sua' : 'tao'; req.id = fm.dataset.id || ''; req.f = f; req.trangThai = fm.querySelector('[data-f=__tt]').value;
      return gui(o, 'luuNghiepVu', req, fm, fm.dataset.id ? 'Đã lưu' : 'Đã thêm').catch(function () {});
    }
  }
  function nvSoDoan(el) { nvSo(el, ['thuSo', 'pheSo', 'rutKhoa', 'chuyenSH'], 'nvSoDoan', { k: 'chiDoan', ten: 'Tổng quan chi đoàn', ve: veChiDoan }); }
  /* ===== Tổng quan chi đoàn (28-chi-doan.gs, Trâm 31/12/2026): số liệu theo chi đoàn từ sheet nguồn + rút sổ / phê sổ trên dashboard. Không có danh sách sinh viên. ===== */
  function veChiDoan(host, nv) {
    var o = khoi(host, 'nvCd', 'chiDoan', {}, function (x) { veCdTq(x, nv); });
    o.loc = o.loc || { khoa: '', lc: '', phe: '', q: '' };
    ganSuKien(host, function (b) {
      if (b.dataset.hd === 'cdDongBo') gui(o, 'dongBoChiDoan', {}, b, null).then(function (d) {
        bao(d.loiNk ? d.loiNk : 'Đã đồng bộ' + (d.daNhap ? ' · đã chép ' + d.daNhap + ' lượt rút sổ cũ vào nhật ký' : ''), !!d.loiNk); }).catch(function () {});
      if (b.dataset.hd === 'cdKhoa') { o.mo[b.dataset.k] = !o.mo[b.dataset.k]; o.ve(); }
    });
    if (host.dataset.cdGan !== '1') {
      host.dataset.cdGan = '1';
      host.addEventListener('change', function (e) { var f = e.target.dataset.cdl; if (!f) return; o.loc[f] = e.target.value; o.ve(); });
      host.addEventListener('input', function (e) { if (e.target.dataset.cdl !== 'q') return; o.loc.q = e.target.value; o.dangGo = true; o.ve(); });
    }
  }
  function veCdTq(o, nv) {
    var d = o.d, el = o.el;
    o.loc = o.loc || { khoa: '', lc: '', phe: '', q: '' }; o.mo = o.mo || {};
    setTimeout(function () { nutQt(nv.el, null, d.moNhanh || []); }, 0);
    if (!d.ketNoi) { el.innerHTML = '<div class="khung trong-k">Chưa kết nối sheet nguồn thống kê chi đoàn. Quản lý dán link ở <b>Cài đặt → Liên kết → Nghiệp vụ</b> ("Link sheet nguồn thống kê chi đoàn").</div>'; return; }
    window.BDV_DS_CD = d.cd.map(function (c) { return c.ten; });
    var dlx = document.getElementById('dsChiDoan'); if (!dlx) { dlx = document.createElement('datalist'); dlx.id = 'dsChiDoan'; document.body.appendChild(dlx); }
    dlx.innerHTML = d.cd.map(function (c) { return '<option value="' + esc(c.ten) + '">'; }).join('');
    var l = o.loc, q = (l.q || '').trim().toLowerCase();
    var ds = d.cd.filter(function (c) {
      return (!l.khoa || c.khoa === l.khoa) && (!l.lc || c.lc === l.lc) && (!q || c.ten.toLowerCase().indexOf(q) > -1) &&
        (!l.phe || (l.phe === 'chua' ? !c.phe || c.phe !== 'Hoàn thành' : c.phe === 'Hoàn thành'));
    });
    var cong = function (a, k) { return a.reduce(function (s, c) { return s + (+c[k] || 0); }, 0); };
    var dangHoc = d.cd.filter(function (c) { return c.rutKhoa !== 'Đã trả sổ'; });
    var pheXong = d.cd.filter(function (c) { return c.phe === 'Hoàn thành'; }).length, pheDang = d.cd.filter(function (c) { return c.phe && c.phe !== 'Hoàn thành'; }).length;
    var loiRef = d.cd.filter(function (c) { return c.loiRef; });
    var o6 = function (so, nhan, phu, lop) { return '<div class="cd-o' + (lop ? ' ' + lop : '') + '"><b>' + so + '</b><span>' + nhan + '</span>' + (phu ? '<i>' + phu + '</i>' : '') + '</div>'; };
    var h = '<div class="cd-kpi">' +
      o6(ds.length + (ds.length !== d.cd.length ? '<small>/' + d.cd.length + '</small>' : ''), 'chi đoàn', '') +
      o6(cong(ds, 'sv').toLocaleString('vi-VN'), 'sinh viên', cong(ds, 'chua') + ' chưa vào Đoàn') +
      o6(cong(ds, 'dangSh').toLocaleString('vi-VN'), 'đoàn viên đang sinh hoạt', 'trừ đã rút, nghỉ học / bảo lưu', 'xanh') +
      o6(cong(ds, 'rutTong'), 'đã rút sổ', cong(ds, 'rutDang') ? cong(ds, 'rutDang') + ' đang làm thủ tục' : '', 'cam') +
      o6(cong(ds, 'nop').toLocaleString('vi-VN'), 'sổ đã nộp', '') +
      o6(pheXong + '<small>/' + dangHoc.length + '</small>', 'phê sổ ' + esc(d.namHoc), pheDang ? pheDang + ' đang phê' : 'chi đoàn đang học', pheXong < dangHoc.length ? 'vang' : 'xanh') + '</div>';
    // Lý do rút sổ
    var maxLy = Math.max.apply(null, d.lyDo.map(function (x) { return x.so; }).concat([1]));
    h += '<div class="cd-hai"><div class="khung"><div class="nhom-t">Lý do rút sổ (toàn trường)</div>' + (d.lyDo.length ? d.lyDo.slice(0, 7).map(function (x) {
      return '<div class="cd-ly"><span>' + esc(x.ten) + '</span><i><em style="width:' + Math.max(2, x.so / maxLy * 100) + '%"></em></i><b>' + x.so + '</b></div>'; }).join('') : '<div class="vt">Chưa có.</div>') +
      '<div class="vt" style="margin-top:6px">Lý do lấy từ "Rút sổ cá nhân" trên dashboard; số rút trong sheet nguồn chưa ghi lý do sẽ nằm ở "Chưa ghi lý do".</div></div>';
    // theo liên chi
    var lcs = {}; d.cd.forEach(function (c) { var k = c.lc || 'Chưa rõ liên chi'; (lcs[k] = lcs[k] || []).push(c); });
    h += '<div class="khung"><div class="nhom-t">Theo liên chi khoa</div><table class="cd-lc"><tr><th></th><th>Chi đoàn</th><th>SV</th><th>Đang SH</th><th>Đã rút</th><th>Phê sổ</th></tr>' + Object.keys(lcs).sort().map(function (k) {
      var a = lcs[k], dh = a.filter(function (c) { return c.rutKhoa !== 'Đã trả sổ'; }).length;
      return '<tr><td>' + esc(k) + '</td><td>' + a.length + '</td><td>' + cong(a, 'sv') + '</td><td>' + cong(a, 'dangSh') + '</td><td>' + cong(a, 'rutTong') + '</td><td>' + a.filter(function (c) { return c.phe === 'Hoàn thành'; }).length + '/' + dh + '</td></tr>'; }).join('') + '</table></div></div>';
    // bộ lọc
    var khoas = []; d.cd.forEach(function (c) { if (c.khoa && khoas.indexOf(c.khoa) < 0) khoas.push(c.khoa); }); khoas.sort().reverse();
    var lcDs = Object.keys(lcs).filter(function (k) { return k !== 'Chưa rõ liên chi'; }).sort();
    h += '<div class="khung"><div class="ht-loc"><select data-cdl="khoa" aria-label="Khoá"><option value="">Mọi khoá</option>' + khoas.map(function (k) { return '<option' + (l.khoa === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select>' +
      '<select data-cdl="lc" aria-label="Liên chi"><option value="">Mọi liên chi</option>' + lcDs.map(function (k) { return '<option' + (l.lc === k ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '</select>' +
      '<select data-cdl="phe" aria-label="Phê sổ"><option value="">Phê sổ: tất cả</option><option value="chua"' + (l.phe === 'chua' ? ' selected' : '') + '>Chưa phê ' + esc(d.namHoc) + '</option><option value="xong"' + (l.phe === 'xong' ? ' selected' : '') + '>Đã phê ' + esc(d.namHoc) + '</option></select>' +
      '<input type="search" data-cdl="q" placeholder="Tìm chi đoàn…" value="' + esc(l.q || '') + '" aria-label="Tìm chi đoàn"></div>';
    var theoK = {}; ds.forEach(function (c) { (theoK[c.khoa || '—'] = theoK[c.khoa || '—'] || []).push(c); });
    var pill = function (t, xong) { return t ? '<span class="pill ' + (xong ? 'p-mo' : 'p-cho') + '">' + esc(t) + '</span>' : ''; };
    h += '<div class="ht-bang"><table class="cd-bang"><thead><tr><th>Chi đoàn</th><th>Liên chi</th><th class="so">SV</th><th class="so">Chưa vào Đoàn</th><th class="so">Sổ đã nộp</th><th class="so">Đã rút</th><th class="so">Đang sinh hoạt</th><th class="so">Đoàn phí</th><th>Phê sổ ' + esc(d.namHoc) + '</th><th>Rút cuối khoá</th></tr></thead><tbody>' +
      Object.keys(theoK).sort().reverse().map(function (k) {
        var a = theoK[k], mo = l.khoa || q || o.mo[k] !== false && (o.mo[k] || Object.keys(theoK).length <= 2);
        var dong = '<tr class="cd-k"><td colspan="10"><button type="button" data-hd="cdKhoa" data-k="' + esc(k) + '">' + (mo ? '▾' : '▸') + ' Khoá ' + esc(k.replace(/^K/, '')) + '</button> <span class="vt">' + a.length + ' chi đoàn · ' + cong(a, 'sv') + ' SV · ' + cong(a, 'dangSh') + ' đang sinh hoạt · ' + cong(a, 'rutTong') + ' đã rút · phê sổ ' + a.filter(function (c) { return c.phe === 'Hoàn thành'; }).length + '/' + a.length + '</span></td></tr>';
        if (!mo) return dong;
        return dong + a.map(function (c) {
          var dv = c.sv - c.chua;
          return '<tr><td><b>' + esc(c.ten) + '</b>' + (c.loiRef ? ' <span class="pill p-bad" title="Tab trong sheet nguồn lỗi #REF! ở ' + c.loiRef + ' dòng">lỗi nguồn</span>' : '') + '</td><td class="lc">' + esc(c.lc || '—') + '</td><td class="so">' + c.sv + '</td><td class="so">' + (c.chua || '') + '</td><td class="so">' + c.nop + '</td>' +
            '<td class="so">' + (c.rutTong || '') + (c.rutDang ? ' <span class="vt">+' + c.rutDang + ' đang</span>' : '') + '</td><td class="so"><b>' + c.dangSh + '</b>' + (c.nghi ? ' <span class="vt">(' + c.nghi + ' nghỉ/BL)</span>' : '') + '</td>' +
            '<td class="so">' + (c.dp ? c.dp.da + '/' + c.sv + ' <span class="vt">' + esc(c.dp.nam.replace(' - ', '–').slice(2)) + '</span>' : '<span class="vt">—</span>') + '</td>' +
            '<td>' + (pill(c.phe, c.phe === 'Hoàn thành') || '<span class="vt">chưa</span>') + '</td><td>' + (pill(c.rutKhoa, c.rutKhoa === 'Đã trả sổ') || '') + '</td></tr>';
        }).join('');
      }).join('') + '</tbody></table></div>' +
      (loiRef.length ? '<div class="vt" style="margin-top:8px">⚠ ' + loiRef.length + ' chi đoàn trong sheet nguồn bị lỗi #REF! (MSSV / họ tên trỏ sang file khác): ' + loiRef.slice(0, 12).map(function (c) { return esc(c.ten); }).join(', ') + (loiRef.length > 12 ? '…' : '') + ' — số liệu các lớp này có thể thiếu.</div>' : '') +
      '<div class="cd-chan"><span class="vt">Nguồn: ' + esc(d.ten || '') + ' · tính lúc ' + new Date(d.luc).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) + ' (tự tính lại mỗi giờ)</span>' +
      (d.ghiDuoc ? '<button type="button" class="b2 sm" data-hd="cdDongBo">Đồng bộ ngay</button>' : '') + '</div></div>';
    el.innerHTML = h;
    if (o.dangGo) { var qi = el.querySelector('[data-cdl=q]'); if (qi) { qi.focus(); qi.setSelectionRange(qi.value.length, qi.value.length); } o.dangGo = false; }
  }
  function nvSv5t(el) { nvSo(el, ['dotSv5t', 'sv5t'], 'nvSv5t'); }
  function nvThietKe(el) {
    // Đầu tab: công văn đi (số mới nhất + thiếu Docs), bên dưới là sổ văn bản / thiết kế
    var a = el.querySelector(':scope > [data-cvnv]'), b = el.querySelector(':scope > [data-nvso]');
    if (!a || !b) { el.innerHTML = '<div data-cvnv></div><div data-nvso></div>'; a = el.firstChild; b = el.lastChild; }
    cvNv(a); nvSo(b, ['vanBan', 'thietKe'], 'nvThietKe');
  }
  function nvDoanVien(el) { nvSo(el, ['heThongDv', 'phatDong'], 'nvDoanVien'); }
  function nvCamTinh(el) { nvSo(el, ['camTinh'], 'nvCamTinh'); }
  function nvLcdClb(el) { nvSo(el, ['daiHoi', 'canBo'], 'nvLcdClb'); }
  function nvBaoCao(el) { nvSo(el, ['baoCao'], 'nvBaoCao'); }
  function nvKyNhan(el) { nvSo(el, ['kyNhan'], 'nvKyNhan'); }
  /* Nhân sự = theo dõi đã cập nhật hoàn cảnh gia đình chưa (17-hoan-canh.gs). Chỉ tên + trạng thái, không có nội dung hoàn cảnh. */
  function novNhanSu(el) {
    var o = khoi(el, 'novNhanSu', 'hoanCanh', {}, veNhanSu);
    ganSuKien(el, function (b) {
      var d = o.d; if (!d) return;
      if (b.dataset.hd === 'hcNhac') {
        var chua = d.nguoi.filter(function (p) { return !p.co; });
        chep('📝 Nhắc cập nhật thông tin hoàn cảnh gia đình cho Nội vụ. Các bạn chưa có thông tin: ' + chua.map(function (p) { return p.ten; }).join(', ') + '. Liên hệ Nội vụ để bổ sung nhé!', 'Đã chép lời nhắc');
      }
      if (b.dataset.hd === 'hcNguon') {
        var inp = b.closest('.form').querySelector('[data-f=url]');
        gui(o, 'luuNguonHoanCanh', { url: inp.value.trim() }, b.closest('.khung'), 'Đã kết nối sheet hoàn cảnh').catch(function () {});
      }
    });
  }
  function veNhanSu(o) {
    var d = o.d;
    var nguon = function (lan2) {
      return d.quanLy ? '<details class="khung"' + (lan2 ? '' : ' open') + '><summary style="margin:0">' + (lan2 ? 'Đổi sheet nguồn (quản lý)' : 'Kết nối sheet hoàn cảnh (quản lý)') + '</summary>' +
        '<div class="form"><label style="flex:1 1 320px">Link Google Sheet hoàn cảnh gia đình<input data-f="url" placeholder="https://docs.google.com/spreadsheets/d/…"></label><div class="nut"><button class="b1" type="button" data-hd="hcNguon">Kết nối</button></div>' +
        '<div class="mo-ta ca">Link chỉ lưu ở máy chủ, không hiện lại trên dashboard. Tài khoản chạy dashboard cần quyền xem sheet.</div></div></details>' : '';
    };
    if (!d.ketNoi) { o.el.innerHTML = '<div class="hd"><div class="khung trong-k">Chưa kết nối sheet hoàn cảnh gia đình.' + (d.quanLy ? '' : ' Nhờ quản lý kết nối.') + '</div>' + nguon(false) + '</div>'; return; }
    var co = d.nguoi.filter(function (p) { return p.co; }), chua = d.nguoi.filter(function (p) { return !p.co; });
    var theoNhom = function (ds) {
      var g = {}; ds.forEach(function (p) { var k = nhomChu(p.nhom); (g[k] = g[k] || []).push(p); });
      return Object.keys(g).sort().map(function (k) {
        return '<div class="nhom-t">' + esc(k) + ' (' + g[k].length + ')</div><div class="cho" style="margin:4px 0 8px">' + g[k].map(function (p) {
          return '<span class="ten">' + esc(p.ten) + (p.co ? '' : ' <small>' + (p.coTen ? 'có tên, ô hoàn cảnh trống' : 'chưa có trong sheet') + '</small>') + '</span>';
        }).join('') + '</div>';
      }).join('');
    };
    var pt = d.nguoi.length ? Math.round(co.length / d.nguoi.length * 100) : 0;
    o.el.innerHTML = '<div class="hd"><div class="khung"><h3>Hoàn cảnh gia đình thành viên</h3>' +
      '<div class="mo-ta">Đối chiếu danh sách thành viên hiện tại của Ban (sheet tài khoản dashboard) với sheet hoàn cảnh, ghép theo họ tên. Dashboard chỉ hiện đã có / chưa có thông tin; nội dung hoàn cảnh xem và sửa trên sheet gốc.</div>' +
      '<div class="tiles" style="margin-top:10px"><div class="tile chinh"><span>Đã cập nhật</span><b>' + co.length + '<small style="font-size:14px"> / ' + d.nguoi.length + '</small></b></div>' +
      '<div class="tile' + (chua.length ? ' xau' : '') + '"><span>Chưa có thông tin</span><b>' + chua.length + '</b></div><div class="tile"><span>Hoàn thành</span><b>' + pt + '%</b></div></div>' +
      '<div class="tien-do" style="margin:6px 0 12px"><i style="width:' + pt + '%"></i></div>' +
      (chua.length ? '<div class="nut" style="justify-content:flex-start"><button class="b1" type="button" data-hd="hcNhac">Chép lời nhắc (' + chua.length + ' người)</button></div>' +
        '<h3 style="margin-top:12px">Chưa có thông tin (' + chua.length + ')</h3>' + theoNhom(chua) : '<div class="trong-k">Tất cả thành viên đã có thông tin hoàn cảnh. 🎉</div>') +
      '<details><summary>Đã cập nhật (' + co.length + ')</summary>' + theoNhom(co) + '</details>' +
      (d.ngoai ? '<div class="mo-ta" style="margin-top:8px">Sheet còn ' + d.ngoai + ' tên không khớp ai trong danh sách hiện tại (đã rời Ban hoặc ghi tên khác). Tên ghi khác nhau thì sửa cho trùng sheet tài khoản để được đếm đúng.</div>' : '') +
      '</div>' + nguon(true) + '</div>';
  }
  /* ================= Nội vụ → Văn phòng phẩm (18-vpp.gs): Kiểm kê (chỉ đọc tab Tồn kho) · Giấy đề nghị · Sử dụng / mượn ================= */
  var VPP_TAB = 'kk';
  function novVpp(el) {
    var tabs = [['kk', 'Kiểm kê'], ['gdn', 'Giấy đề nghị'], ['dung', 'Sử dụng / mượn']];
    el.innerHTML = '<div class="hd"><div class="seg" role="group" aria-label="Văn phòng phẩm" style="margin-bottom:12px">' + tabs.map(function (t) {
      return '<button type="button" data-vpt="' + t[0] + '" aria-pressed="' + (VPP_TAB === t[0]) + '">' + t[1] + '</button>';
    }).join('') + '</div><div class="vpp-noi"></div></div>';
    el.querySelector('.seg').addEventListener('click', function (e) { var b = e.target.closest('[data-vpt]'); if (b && b.dataset.vpt !== VPP_TAB) { VPP_TAB = b.dataset.vpt; novVpp(el); } });
    var noi = el.querySelector('.vpp-noi');
    if (VPP_TAB === 'kk') vppKk(noi); else if (VPP_TAB === 'gdn') vppGdn(noi); else nvSo(noi, ['vppDung'], 'novVppDung');
  }

  /* --- kiểm kê --- */
  function vppKk(el) {
    var o = khoi(el, 'vppKk', 'vppKiemKe', {}, veVppKk);
    o.loc = o.loc || { q: '', chi: '' };
    ganSuKien(el, function (b) {
      if (b.dataset.hd === 'kkMoi') { gui(o, 'vppKiemKe', { lamMoi: 1 }, b.closest('.khung'), 'Đã tải lại từ sheet').catch(function () {}); }
      if (b.dataset.hd === 'kkLoc') { o.loc.chi = o.loc.chi === b.dataset.v ? '' : b.dataset.v; o.ve(); }
    });
    if (el.dataset.kkGan !== '1') {
      el.dataset.kkGan = '1';
      el.addEventListener('change', function (e) { if (e.target.dataset.kk) { o[e.target.dataset.kk] = +e.target.value; o.ve(); } });
      el.addEventListener('input', function (e) { if (e.target.dataset.kkq !== undefined) { o.loc.q = e.target.value; clearTimeout(o.t); o.t = setTimeout(function () { var p = e.target.selectionStart; o.ve(); var i = o.el.querySelector('[data-kkq]'); if (i) { i.focus(); i.setSelectionRange(p, p); } }, 250); } });
    }
  }
  function soChu(x) { return x === null || x === undefined ? '—' : String(x).replace('.', ','); }
  function veVppKk(o) {
    var d = o.d; o.loc = o.loc || { q: '', chi: '' };
    if (!d.ketNoi) { o.el.innerHTML = '<div class="khung trong-k">Chưa có link sheet tồn kho VPP. Quản lý dán ở Cài đặt → Liên kết → Nội vụ ("Link sheet Tồn kho VPP - VPĐ").</div>'; return; }
    var n = d.lan.length;
    if (!n) { o.el.innerHTML = '<div class="khung trong-k">Tab "' + esc(d.tab) + '" chưa có lần kiểm kê nào.</div>'; return; }
    var a = o.kyNay != null && o.kyNay < n ? o.kyNay : n - 1, b = o.kyTruoc != null && o.kyTruoc < n ? o.kyTruoc : Math.max(0, a - 1);
    var op = function (sel) { return d.lan.map(function (l, i) { return '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + esc(l.nhan) + ' · ' + l.ngay + (l.khoi > 1 ? ' (đợt ' + l.khoi + ')' : '') + '</option>'; }).join(''); };
    var dong = d.mon.map(function (m) {
      var x = m.sl[a], y = m.sl[b], ch = x !== null && y !== null && a !== b ? Math.round((x - y) * 100) / 100 : null;
      return { m: m, x: x, y: y, ch: ch };
    });
    var tang = dong.filter(function (r) { return r.ch > 0; }).length, giam = dong.filter(function (r) { return r.ch < 0; }).length, het = dong.filter(function (r) { return r.x === 0; }).length, chuaDem = dong.filter(function (r) { return r.x === null; }).length;
    var q = (o.loc.q || '').toLowerCase().trim();
    var hien = dong.filter(function (r) {
      if (q && r.m.ten.toLowerCase().indexOf(q) < 0) return false;
      if (o.loc.chi === 'doi') return r.ch !== null && r.ch !== 0;
      if (o.loc.chi === 'giam') return r.ch < 0;
      if (o.loc.chi === 'het') return r.x === 0;
      if (o.loc.chi === 'chua') return r.x === null;
      return true;
    });
    var bang = '<div style="overflow-x:auto"><table class="bang"><thead><tr><th>#</th><th>Danh mục VPP</th><th>ĐVT</th><th style="text-align:right">' + esc(d.lan[b].ngay) + '</th><th style="text-align:right">' + esc(d.lan[a].ngay) + '</th><th style="text-align:right">Chênh lệch</th><th>Lịch sử</th></tr></thead><tbody>' +
      hien.map(function (r, i) {
        var ls = r.m.sl.map(function (v, k) { return '<span title="' + esc(d.lan[k].nhan + ' ' + d.lan[k].ngay) + '" style="display:inline-block;min-width:18px;text-align:center;font-size:11px;color:' + (k === a ? '#1f3b6b;font-weight:700' : 'var(--muted)') + '">' + (v === null ? '·' : soChu(v)) + '</span>'; }).join('');
        var chu = r.ch === null ? '<span class="mo-ta">—</span>' : r.ch > 0 ? '<b style="color:#17794a">▲ +' + soChu(r.ch) + '</b>' : r.ch < 0 ? '<b style="color:#c0392b">▼ ' + soChu(r.ch) + '</b>' : '<span class="mo-ta">0</span>';
        return '<tr><td>' + esc(r.m.stt || i + 1) + '</td><td>' + esc(r.m.ten) + '</td><td>' + esc(r.m.dvt) + '</td><td style="text-align:right">' + soChu(r.y) + '</td><td style="text-align:right">' + (r.x === 0 ? '<b style="color:#c0392b">0</b>' : '<b>' + soChu(r.x) + '</b>') + '</td><td style="text-align:right">' + chu + '</td><td style="white-space:nowrap">' + ls + '</td></tr>';
      }).join('') + (hien.length ? '' : '<tr><td colspan="7" class="trong-k">Không có món nào khớp.</td></tr>') + '</tbody></table></div>';
    var nutLoc = function (v, chu, so) { return '<button class="b3' + (o.loc.chi === v ? ' b1' : '') + '" type="button" data-hd="kkLoc" data-v="' + v + '">' + chu + ' (' + so + ')</button>'; };
    o.el.innerHTML = '<div class="khung"><h3>Kiểm kê văn phòng phẩm</h3><div class="mo-ta">Chỉ đọc từ tab "' + esc(d.tab) + '" của sheet tồn kho VPP. Nhập kiểm kê trên sheet; dashboard cập nhật sau tối đa 10 phút (hoặc bấm Tải lại). Lấy lúc ' + esc(d.luc) + '.</div>' +
      '<div class="mo-ta" style="margin-top:8px">' + n + ' lần kiểm kê · gần nhất <b>' + esc(d.lan[n - 1].ngay) + '</b></div>' +
      '<div class="form" style="margin-top:6px"><label>Kỳ đang xem<select data-kk="kyNay">' + op(a) + '</select></label><label>So với kỳ<select data-kk="kyTruoc">' + op(b) + '</select></label><div class="nut"><button class="b3" type="button" data-hd="kkMoi">Tải lại từ sheet</button></div></div>' +
      '<div class="tiles" style="margin-top:10px"><div class="tile chinh"><span>Số món</span><b>' + d.mon.length + '</b></div><div class="tile"><span>Tăng so với kỳ trước</span><b style="color:#17794a">' + tang + '</b></div><div class="tile"><span>Giảm</span><b style="color:#c0392b">' + giam + '</b></div><div class="tile' + (het ? ' xau' : '') + '"><span>Hết hàng (= 0)</span><b>' + het + '</b></div></div>' +
      '<div class="nut" style="justify-content:flex-start;flex-wrap:wrap;margin:8px 0"><input data-kkq placeholder="Tìm món…" value="' + esc(o.loc.q || '') + '" style="min-width:200px;border:1px solid var(--line);border-radius:8px;padding:6px 10px">' +
      nutLoc('doi', 'Có thay đổi', tang + giam) + nutLoc('giam', 'Giảm', giam) + nutLoc('het', 'Hết hàng', het) + nutLoc('chua', 'Chưa đếm kỳ này', chuaDem) + '</div>' + bang + '</div>';
  }

  /* --- giấy đề nghị --- */
  var GDN_NHAP = null;
  function gdnNhap() {
    if (!GDN_NHAP) { try { GDN_NHAP = JSON.parse(localStorage.getItem('bdv.gdnNhap') || 'null'); } catch (e) {} }
    if (!GDN_NHAP) GDN_NHAP = { sl: {}, gc: {}, khac: [] };
    return GDN_NHAP;
  }
  function luuNhap() { try { localStorage.setItem('bdv.gdnNhap', JSON.stringify(GDN_NHAP)); } catch (e) {} }
  function vppGdn(el) {
    var o = khoi(el, 'vppGdn', 'vppGdn', {}, veVppGdn);
    o.loc = o.loc || { q: '', chi: false };
    ganSuKien(el, function (b) { suKienGdn(o, b); });
    if (el.dataset.gdnGan !== '1') {
      el.dataset.gdnGan = '1';
      el.addEventListener('input', function (e) {
        var t = e.target, nh = gdnNhap();
        if (t.dataset.sl !== undefined) { if (t.value === '' || +t.value <= 0) delete nh.sl[t.dataset.sl]; else nh.sl[t.dataset.sl] = +t.value; luuNhap(); demGdn(o); }
        else if (t.dataset.gc !== undefined) { if (t.value.trim()) nh.gc[t.dataset.gc] = t.value; else delete nh.gc[t.dataset.gc]; luuNhap(); }
        else if (t.dataset.kh !== undefined) { var r = nh.khac[+t.dataset.kh]; if (r) { r[t.dataset.k] = t.dataset.k === 'sl' ? +t.value : t.value; luuNhap(); demGdn(o); } }
        else if (t.dataset.gq !== undefined) { o.loc.q = t.value; clearTimeout(o.t); o.t = setTimeout(function () { var p = t.selectionStart; o.ve(); var i = o.el.querySelector('[data-gq]'); if (i) { i.focus(); i.setSelectionRange(p, p); } }, 250); }
      });
    }
  }
  function soMucNhap() { var nh = gdnNhap(); return Object.keys(nh.sl).length + nh.khac.filter(function (r) { return r.ten && r.sl > 0; }).length; }
  function demGdn(o) { var e = o.el.querySelector('[data-dem]'); if (e) e.textContent = soMucNhap(); }
  function quyNay(iso) { return Math.floor((+iso.slice(5, 7) - 1) / 3) + 1; }
  function veVppGdn(o) {
    o.loc = o.loc || { q: '', chi: false };
    var d = o.d, nh = gdnNhap(), q = (o.loc.q || '').toLowerCase().trim();
    var f = o.f || (o.f = { quy: quyNay(d.homNay), nam: +d.homNay.slice(0, 4), ngay: d.homNay });
    var moi = d.moi ? '<div class="khung" style="border-color:#1baf7a"><h3>✅ Đã tạo giấy đề nghị</h3><div class="mo-ta">' + esc(d.moi.ten) + '</div>' +
      '<div class="nut" style="justify-content:flex-start"><a class="b1" style="text-decoration:none" href="' + esc(d.moi.link) + '" target="_blank" rel="noopener">Mở file Google Sheet</a></div>' +
      (d.moi.chiaSe ? '' : '<div class="mo-ta ca">Chưa chia sẻ được file cho bạn — nhờ quản lý mở bằng tài khoản dashboard và chia sẻ.</div>') +
      (d.moi.ngoaiDm.length ? '<div class="mo-ta ca">Món ngoài danh mục của trường chỉ có ở tab rút gọn: ' + d.moi.ngoaiDm.map(esc).join(', ') + '.</div>' : '') + '</div>' : '';
    var loi = (d.loiDm ? '<div class="khung trong-k">' + esc(d.loiDm) + '</div>' : '') + (d.loiTk ? '<div class="mo-ta ca">Không đọc được tồn kho: ' + esc(d.loiTk) + '</div>' : '');
    var ds = d.danhMuc.filter(function (m) { return (!q || m.ten.toLowerCase().indexOf(q) > -1) && (!o.loc.chi || nh.sl[m.ten]); });
    var bang = d.danhMuc.length ? '<div style="overflow-x:auto;max-height:520px;overflow-y:auto;border:1px solid var(--line);border-radius:10px"><table class="bang"><thead style="position:sticky;top:0;background:var(--card,#fff);z-index:1"><tr><th>Danh mục VPP (theo mẫu của trường)</th><th>ĐVT</th><th style="text-align:right">Tồn kho</th><th>SL đề nghị</th><th>Ghi chú</th></tr></thead><tbody>' +
      ds.map(function (m) {
        return '<tr' + (nh.sl[m.ten] ? ' style="background:rgba(76,134,232,.07)"' : '') + '><td>' + esc(m.ten) + '</td><td>' + esc(m.dvt) + '</td><td style="text-align:right">' + (m.ton === null ? '<span class="mo-ta">—</span>' : m.ton === 0 ? '<b style="color:#c0392b">0</b>' : soChu(m.ton)) + '</td>' +
          '<td><input type="number" min="0" step="1" data-sl="' + esc(m.ten) + '" value="' + (nh.sl[m.ten] || '') + '" style="width:80px;border:1px solid var(--line);border-radius:6px;padding:4px 6px"></td>' +
          '<td><input data-gc="' + esc(m.ten) + '" value="' + esc(nh.gc[m.ten] || '') + '" maxlength="150" placeholder="vd màu, loại" style="width:100%;min-width:140px;border:1px solid var(--line);border-radius:6px;padding:4px 6px"></td></tr>';
      }).join('') + (ds.length ? '' : '<tr><td colspan="5" class="trong-k">Không có món nào khớp.</td></tr>') + '</tbody></table></div>' : '';
    var khac = '<h3 style="margin-top:14px">Món ngoài danh mục</h3><div class="mo-ta">Chỉ ghi vào tab rút gọn (tab đầy đủ theo mẫu trường không có hàng cho món này).</div>' +
      nh.khac.map(function (r, i) {
        return '<div class="form" style="margin-top:6px"><label style="flex:2 1 220px">Tên món<input data-kh="' + i + '" data-k="ten" value="' + esc(r.ten || '') + '" maxlength="150"></label><label style="flex:0 1 90px">ĐVT<input data-kh="' + i + '" data-k="dvt" value="' + esc(r.dvt || '') + '" maxlength="20"></label>' +
          '<label style="flex:0 1 90px">SL<input type="number" min="0" data-kh="' + i + '" data-k="sl" value="' + (r.sl || '') + '"></label><label style="flex:1 1 160px">Ghi chú<input data-kh="' + i + '" data-k="ghiChu" value="' + esc(r.ghiChu || '') + '" maxlength="150"></label><div class="nut"><button class="b3 do" type="button" data-hd="gdnBoKhac" data-i="' + i + '">Bỏ</button></div></div>';
      }).join('') + '<div class="nut" style="justify-content:flex-start"><button class="b3" type="button" data-hd="gdnThemKhac">+ Thêm món ngoài danh mục</button></div>';
    var form = d.danhMuc.length ? '<div class="khung"><h3>Tạo giấy đề nghị văn phòng phẩm</h3><div class="mo-ta">Nhập số lượng cần xin; dashboard tạo file Google Sheet 2 tab theo mẫu (bản đầy đủ điền cột "Đoàn TN" + bản rút gọn trình ký có SL tồn kho lấy từ lần kiểm kê gần nhất) và chia sẻ quyền sửa cho bạn. Bản nháp được lưu trên máy này.</div>' +
      '<div class="form" style="margin-top:8px"><label>Quý<select data-f="quy">' + [1, 2, 3, 4].map(function (x) { return '<option value="' + x + '"' + (f.quy === x ? ' selected' : '') + '>Quý ' + ['', 'I', 'II', 'III', 'IV'][x] + '</option>'; }).join('') + '</select></label>' +
      '<label>Năm<input type="number" data-f="nam" value="' + f.nam + '" min="2024" max="2100" style="width:100px"></label><label>Ngày giấy<input type="date" data-f="ngay" value="' + f.ngay + '"></label></div>' +
      '<div class="nut" style="justify-content:flex-start;flex-wrap:wrap;margin:8px 0"><input data-gq placeholder="Tìm món…" value="' + esc(o.loc.q || '') + '" style="min-width:220px;border:1px solid var(--line);border-radius:8px;padding:6px 10px">' +
      '<button class="b3' + (o.loc.chi ? ' b1' : '') + '" type="button" data-hd="gdnChi">Chỉ món đã nhập</button><button class="b3" type="button" data-hd="gdnXoaNhap">Xoá bản nháp</button></div>' + bang + khac +
      '<div class="nut" style="justify-content:space-between;margin-top:12px;align-items:center"><span class="mo-ta">Đã nhập <b data-dem>' + soMucNhap() + '</b> món</span><button class="b1" type="button" data-hd="gdnTao">Tạo giấy đề nghị</button></div></div>' : '';
    var lichSu = '<div class="khung"><h3>Giấy đề nghị đã tạo (' + d.ds.length + ')</h3>' + (d.ds.length ? d.ds.map(function (x) {
      return '<div class="dong dk"><div class="ng"><b>Quý ' + ['', 'I', 'II', 'III', 'IV'][+x.quy] + ' / ' + esc(x.nam) + '</b><span>' + esc(x.nguoi) + ' · ' + esc(x.luc) + '</span></div><div class="cho"><span class="mo-ta">' + x.muc.length + ' món: ' + esc(x.muc.slice(0, 4).map(function (m) { return m.ten + ' (' + m.sl + ')'; }).join(', ')) + (x.muc.length > 4 ? '…' : '') + '</span></div>' +
        '<div class="nut"><a class="b3" style="text-decoration:none" href="' + esc(x.link) + '" target="_blank" rel="noopener">Mở file</a>' + (x.email === d.toi || d.quanLy ? '<button class="b3 do" type="button" data-hd="gdnXoa" data-ma="' + esc(x.ma) + '">' + (o.xoa === x.ma ? 'Bấm lần nữa để xoá' : 'Xoá khỏi danh sách') + '</button>' : '') + '</div></div>';
    }).join('') : '<div class="trong-k">Chưa có giấy đề nghị nào.</div>') + '</div>';
    o.el.innerHTML = moi + loi + form + lichSu;
  }
  function suKienGdn(o, b) {
    var k = b.dataset.hd, nh = gdnNhap(), d = o.d; if (!d) return;
    var docF = function () { var r = {}; o.el.querySelectorAll('[data-f]').forEach(function (e) { r[e.dataset.f] = e.value; }); o.f = { quy: +r.quy, nam: +r.nam, ngay: r.ngay }; };
    if (k === 'gdnChi') { docF(); o.loc.chi = !o.loc.chi; o.ve(); return; }
    if (k === 'gdnThemKhac') { docF(); nh.khac.push({ ten: '', dvt: '', sl: '', ghiChu: '' }); luuNhap(); o.ve(); return; }
    if (k === 'gdnBoKhac') { docF(); nh.khac.splice(+b.dataset.i, 1); luuNhap(); o.ve(); return; }
    if (k === 'gdnXoaNhap') { if (b.dataset.chac !== '1') { b.dataset.chac = '1'; b.textContent = 'Bấm lần nữa để xoá nháp'; return; } GDN_NHAP = { sl: {}, gc: {}, khac: [] }; luuNhap(); o.ve(); return; }
    if (k === 'gdnXoa') {
      if (o.xoa !== b.dataset.ma) { o.xoa = b.dataset.ma; o.ve(); return; }
      o.xoa = ''; gui(o, 'luuVppGdn', { viec: 'xoa', ma: b.dataset.ma }, b.closest('.khung'), 'Đã xoá khỏi danh sách').catch(function () {}); return;
    }
    if (k === 'gdnTao') {
      docF();
      var dvt = {}; d.danhMuc.forEach(function (m) { dvt[m.ten] = m.dvt; });
      var muc = Object.keys(nh.sl).map(function (t) { return { ten: t, dvt: dvt[t] || '', sl: nh.sl[t], ghiChu: nh.gc[t] || '' }; })
        .concat(nh.khac.filter(function (r) { return r.ten && r.sl > 0; }));
      if (!muc.length) { bao('Nhập số lượng cho ít nhất một món.', true); return; }
      b.disabled = true; b.textContent = 'Đang tạo file… (khoảng 10–20 giây)';
      BDV.goi('luuVppGdn', { viec: 'tao', quy: o.f.quy, nam: o.f.nam, ngay: o.f.ngay, muc: muc }).then(function (x) {
        o.d = x; o.luc = Date.now(); GDN_NHAP = { sl: {}, gc: {}, khac: [] }; luuNhap(); o.loc.chi = false; if (o.el.isConnected) { o.ve(); o.el.scrollIntoView({ behavior: 'smooth' }); } bao('Đã tạo giấy đề nghị');
      }).catch(function (e) { b.disabled = false; b.textContent = 'Tạo giấy đề nghị'; bao(e && e.message ? e.message : String(e), true); });
    }
  }
  function novHoatDong(el) { nvSo(el, ['hoatDong'], 'novHoatDong'); }

  /* ================= Nội vụ → Vệ sinh (19-ve-sinh.gs): 1 lần / tuần, người trực vệ sinh = người có ca trực ngày đó ================= */
  function novVeSinh(el) {
    var o = khoi(el, 'novVeSinh', 'veSinh', {}, veVeSinh);
    ganSuKien(el, function (b) { suKienVeSinh(o, b); });
    if (el.dataset.vsGan !== '1') {
      el.dataset.vsGan = '1';
      el.addEventListener('change', function (e) { var em = e.target.dataset && e.target.dataset.vsXep; if (em === undefined) return; o.xepChon = o.xepChon || {}; if (e.target.checked) o.xepChon[em] = 1; else delete o.xepChon[em]; o.ve(); });
      el.addEventListener('input', function (e) { if (e.target.dataset.vsGio !== undefined) { o.gio = e.target.value; var t = o.el.querySelector('[data-vs-tb]'); if (t) t.value = tbVeSinh(o); } });
    }
  }
  function tuanVs(o) { var d = o.d; return d.tuan.filter(function (t) { return t.t0 === o.t0; })[0] || d.tuan.filter(function (t) { return !t.chon || !t.chon.chot; })[0] || d.tuan[0]; }
  function tbVeSinh(o) {
    var t = tuanVs(o), c = t.chon; if (!c) return '';
    var n = t.ngay.filter(function (x) { return x.ngay === c.ngay; })[0] || { thu: '', nguoi: [] };
    var p = c.ngay.split('-');
    return String(o.d.mau).replace(/\{thu\}/g, n.thu).replace(/\{ngay\}/g, p[2] + '/' + p[1] + '/' + p[0]).replace(/\{gio\}/g, (o.gio || c.gio).replace(':', 'h'))
      .replace(/\{danhSach\}/g, c.daXep ? (c.xep.length ? c.xep.join(', ') : '(chưa xếp ai)') : n.nguoi.length ? 'các bạn có lịch trực văn phòng ' + n.thu + ': ' + n.nguoi.join(', ') : '(chưa xếp ai)');
  }
  function veVeSinh(o) {
    var d = o.d, t = tuanVs(o); o.t0 = t.t0;
    var nut = '<div class="seg" role="group" aria-label="Chọn tuần">' + d.tuan.map(function (x, i) {
      return '<button type="button" data-hd="vsTuan" data-t="' + x.t0 + '" aria-pressed="' + (x.t0 === t.t0) + '">' + (i === 0 ? 'Tuần này' : i === 1 ? 'Tuần sau' : 'Tuần ' + dm(x.t0)) + ' · ' + dm(x.t0) + '–' + dm(themN(x.t0, 4)) + '</button>';
    }).join('') + '</div>';
    var c = t.chon, khoa = c && c.chot;
    var the = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:10px">' + t.ngay.map(function (n) {
      var la = c && c.ngay === n.ngay, qua = n.ngay < d.homNay || (n.ngay === d.homNay && d.gio >= '17:00');
      return '<div style="border:' + (la ? '2px solid #1f3b6b;background:rgba(76,134,232,.08)' : '1px solid var(--line)') + ';border-radius:12px;padding:10px;opacity:' + (qua && !la ? '.55' : '1') + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><b>' + n.thu + ' ' + dm(n.ngay) + '</b>' + (n.dongNhat ? '<span class="pill p-mo" title="Ngày có nhiều người đăng ký trực nhất">Đông nhất</span>' : '') + '</div>' +
        '<div style="font-size:22px;font-weight:700;margin:4px 0">' + n.nguoi.length + ' <span class="mo-ta" style="font-size:12px;font-weight:400">người trực</span></div>' +
        '<div class="mo-ta" style="min-height:32px">' + (n.nguoi.length ? esc(n.nguoi.join(', ')) : 'Chưa có ai đăng ký') + '</div>' +
        (la ? '<div style="margin-top:6px"><span class="pill p-info">' + (khoa ? 'Đã trực vệ sinh' : '🧹 Ngày vệ sinh') + '</span></div>'
          : !khoa && !qua && d.suaDuoc ? '<button class="b3" type="button" data-hd="vsChon" data-n="' + n.ngay + '" style="margin-top:6px;width:100%">Chọn ngày này</button>' : '') + '</div>';
    }).join('') + '</div>';
    var ptChu = d.phuTrach && d.phuTrach.length ? 'Phụ trách mảng trực vệ sinh: <b>' + esc(d.phuTrach.join(', ')) + '</b>' : 'Mảng trực vệ sinh chưa ghi phụ trách chính (tab Mảng công việc của Nội vụ) nên cả nhóm Nội vụ xếp được';
    var chon = '<div class="khung"><h3>Xếp lịch trực vệ sinh</h3><div class="mo-ta">' + ptChu + '. Phụ trách chọn ngày rồi chọn người trực, cân đối theo số lượt bên dưới. Sau 17:00 ngày đó dashboard tự chốt danh sách đã xếp' +
      ' (chưa xếp ai thì tính những người có ca trực văn phòng ngày đó).' + (d.suaDuoc ? '' : ' <b>Bạn đang ở chế độ xem.</b>') + '</div>' +
      '<div style="margin-top:10px">' + nut + '</div>' + the +
      (c ? '<div class="form" style="margin-top:10px"><label>Giờ dọn<input type="time" data-vs-gio value="' + esc(o.gio || c.gio) + '"' + (khoa || !d.suaDuoc ? ' disabled' : '') + '></label>' +
        '<div class="mo-ta" style="align-self:center">Đã chọn ' + esc(c.boi ? 'bởi ' + c.boi : '') + '</div>' +
        (!khoa && d.suaDuoc ? '<div class="nut"><button class="b1" type="button" data-hd="vsLuuGio">Lưu giờ</button><button class="b3 do" type="button" data-hd="vsBo">Bỏ chọn</button></div>' : '') + '</div>' : '') + '</div>';
    var xep = c ? xepVs(o, t, c, khoa) : '';
    var tb = '<div class="khung"><h3>Thông báo</h3>' + (c ? '<div class="mo-ta">Tự điền theo ngày đã chọn. Sửa trực tiếp được trước khi chép.</div>' +
      '<textarea data-vs-tb rows="7" style="width:100%;margin-top:8px;border:1px solid var(--line);border-radius:10px;padding:10px;font:inherit;line-height:1.5">' + esc(tbVeSinh(o)) + '</textarea>' +
      '<div class="nut" style="justify-content:flex-start"><button class="b1" type="button" data-hd="vsChep">📋 Chép thông báo</button></div>' : '<div class="trong-k">Chọn ngày trực vệ sinh của tuần để tạo thông báo.</div>') +
      (!d.suaDuoc ? '' : '<details' + (o.moMau ? ' open' : '') + '><summary>Sửa mẫu thông báo</summary><div class="mo-ta" style="margin:6px 0">Chỗ tự thay: <code>{thu}</code> thứ · <code>{ngay}</code> ngày · <code>{gio}</code> giờ · <code>{danhSach}</code> người trực hôm đó.</div>' +
      '<textarea data-vs-mau rows="7" style="width:100%;border:1px solid var(--line);border-radius:10px;padding:10px;font:inherit;line-height:1.5">' + esc(d.mau) + '</textarea>' +
      '<div class="nut" style="justify-content:flex-start"><button class="b1" type="button" data-hd="vsLuuMau">Lưu mẫu</button><button class="b3" type="button" data-hd="vsMauGoc">Về mẫu mặc định</button></div></details>') + '</div>';
    var tk = d.thongKe, so = tk.tv.length;
    var xh = '<div class="khung"><h3>Xếp hạng trực vệ sinh</h3><div class="mo-ta">' + tk.soBuoi + ' buổi đã chốt · ' + so + ' thành viên. Thành viên xem bảng này ở trang Lịch trực để cân đối lịch các tuần sau.</div>' +
      bieuDoVs(tk.tv, tk.nhieu, tk.it, '', tk.soBuoi) + '</div>';
    var ls = '<div class="khung"><h3>Lịch sử trực vệ sinh (' + d.lichSu.length + ')</h3>' + (d.lichSu.length ? '<div style="overflow-x:auto"><table class="bang"><thead><tr><th>Ngày</th><th>Giờ</th><th style="text-align:right">Số người</th><th>Người trực vệ sinh</th><th>Trạng thái</th></tr></thead><tbody>' +
      d.lichSu.map(function (x) {
        return '<tr><td><b>' + x.thu + ' ' + dm(x.ngay) + '</b></td><td>' + esc(x.gio) + '</td><td style="text-align:right"><b>' + x.nguoi.length + '</b></td><td>' + (x.nguoi.length ? esc(x.nguoi.join(', ')) : '<span class="mo-ta">Không ai có ca trực</span>') + '</td>' +
          '<td>' + (x.chot ? '<span class="pill p-mo">Đã chốt</span>' : '<span class="pill p-cho">Dự kiến</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="trong-k">Chưa có buổi trực vệ sinh nào.</div>') + '</div>';
    o.el.innerHTML = '<div class="hd">' + chon + xep + tb + xh + ls + '</div>';
  }
  // Biểu đồ số lượt trực vệ sinh (cột ngang, nhiều → ít, vạch trung bình; 🏅 3 nhiều nhất, ⚠ 5 ít nhất) — giống hệt bản trong lich-truc/index.html
  function bieuDoVs(ds, nhieu, it, toi, soBuoi) {
    if (!soBuoi) return '<div class="vsbd-rong">Chưa có buổi trực vệ sinh nào được chốt — biểu đồ số lượt sẽ hiện sau buổi đầu tiên.</div>';
    var max = 1, tong = 0; ds.forEach(function (x) { if (x.lan > max) max = x.lan; tong += x.lan; });
    var tb = ds.length ? tong / ds.length : 0, viTb = Math.min(100, tb / max * 100);
    var la = {}, it5 = {}; (nhieu || []).forEach(function (x) { la[x.ten] = 1; }); (it || []).forEach(function (x) { it5[x.ten] = 1; });
    var e = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var tbChu = (Math.round(tb * 10) / 10).toString().replace('.', ',');
    return '<div class="vsbd"><div class="vsbd-dau"><span>' + soBuoi + ' buổi đã chốt · ' + ds.length + ' thành viên</span><span class="vsbd-chu-tb"><i></i>Trung bình ' + tbChu + ' lượt / người</span></div><div class="vsbd-ds">' +
      ds.slice().sort(function (a, b) { return b.lan - a.lan || a.ten.localeCompare(b.ten, 'vi'); }).map(function (x) {
        var ban = toi && x.ten === toi;
        return '<div class="vsbd-h' + (ban ? ' ban' : '') + '" title="' + e(x.ten) + ': ' + x.lan + ' lượt (trung bình ' + tbChu + ')">' +
          '<span class="vsbd-ten">' + (la[x.ten] ? '🏅 ' : '') + e(x.ten) + (ban ? ' (bạn)' : '') + '</span>' +
          '<span class="vsbd-ray"><span class="vsbd-cot" style="width:' + (x.lan / max * 100) + '%"></span><span class="vsbd-tb" style="left:' + viTb + '%"></span></span>' +
          '<span class="vsbd-so"><b>' + x.lan + '</b>' + (it5[x.ten] ? ' <em>⚠ nên trực</em>' : '') + '</span></div>';
      }).join('') + '</div></div>';
  }
  // Khung chọn người trực vệ sinh: người có ca trực ngày đó lên trước, rồi ít lượt trước
  function xepVs(o, t, c, khoa) {
    var d = o.d, n = t.ngay.filter(function (x) { return x.ngay === c.ngay; })[0] || { nguoi: [], thu: '' };
    var coCa = {}; n.nguoi.forEach(function (x) { coCa[x] = 1; });
    var daXep = {}; (c.xep || []).forEach(function (x) { daXep[x] = 1; });
    if (!o.xepChon || o.xepNgay !== c.ngay) { o.xepNgay = c.ngay; o.xepChon = {}; d.thongKe.tv.forEach(function (p) { if (daXep[p.ten]) o.xepChon[p.email] = 1; }); }
    var ds = d.thongKe.tv.slice().sort(function (a, b) { return (coCa[b.ten] ? 1 : 0) - (coCa[a.ten] ? 1 : 0) || a.lan - b.lan || a.ten.localeCompare(b.ten, 'vi'); });
    var so = Object.keys(o.xepChon).length, sua = d.suaDuoc && !khoa;
    var h = '<div class="khung"><h3>Người trực vệ sinh · ' + esc(n.thu) + ' ' + dm(c.ngay) + '</h3>' +
      '<div class="mo-ta">' + (c.daXep ? 'Đã xếp <b>' + c.xep.length + '</b> người' + (khoa ? ' (đã chốt)' : '') + '.' : '<span style="color:var(--bad,#b3261e)">Chưa xếp người</span> — nếu để trống sẽ tính người có ca trực hôm đó (' + n.nguoi.length + ' người).') +
      (sua ? ' Tick để chọn; "Gợi ý cân đối" chọn sẵn 4 người có ca trực hôm đó mà ít lượt nhất.' : '') + '</div>';
    if (!sua) return h + (c.daXep ? '<div class="cho" style="margin-top:8px">' + c.xep.map(function (x) { return '<span class="ten">' + esc(x) + '</span>'; }).join('') + '</div>' : '') + '</div>';
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px 14px;margin-top:10px">' + ds.map(function (p) {
      return '<label style="display:flex;gap:8px;align-items:center;font-size:13.5px;cursor:pointer"><input type="checkbox" data-vs-xep="' + esc(p.email) + '"' + (o.xepChon[p.email] ? ' checked' : '') + '>' +
        '<span><b>' + esc(p.ten) + '</b> · ' + p.lan + ' lần' + (coCa[p.ten] ? ' <span class="pill p-mo">có ca trực</span>' : '') + '</span></label>';
    }).join('') + '</div>' +
      '<div class="nut" style="justify-content:flex-start;margin-top:10px"><button class="b1" type="button" data-hd="vsXep">Lưu danh sách (' + so + ' người)</button>' +
      '<button class="b3" type="button" data-hd="vsGoiY">Gợi ý cân đối</button>' + (so ? '<button class="b3" type="button" data-hd="vsXoaChon">Bỏ chọn hết</button>' : '') + '</div></div>';
    return h;
  }
  function suKienVeSinh(o, b) {
    var k = b.dataset.hd, d = o.d; if (!d) return;
    var t = tuanVs(o);
    if (k === 'vsTuan') { o.t0 = b.dataset.t; o.gio = ''; o.xepChon = null; o.ve(); return; }
    if (k === 'vsGoiY') {
      var nn = t.ngay.filter(function (x) { return x.ngay === t.chon.ngay; })[0] || { nguoi: [] }, cc = {}; nn.nguoi.forEach(function (x) { cc[x] = 1; });
      var ung = d.thongKe.tv.filter(function (p) { return cc[p.ten]; }).sort(function (a, b) { return a.lan - b.lan; });
      if (!ung.length) ung = d.thongKe.tv.slice().sort(function (a, b) { return a.lan - b.lan; });
      o.xepChon = {}; ung.slice(0, 4).forEach(function (p) { o.xepChon[p.email] = 1; }); o.ve(); return;
    }
    if (k === 'vsXoaChon') { o.xepChon = {}; o.ve(); return; }
    if (k === 'vsXep') { gui(o, 'luuVeSinh', { viec: 'xep', tuan: t.t0, nguoi: Object.keys(o.xepChon || {}) }, b.closest('.khung'), 'Đã lưu danh sách trực vệ sinh').then(function () { o.xepChon = null; }).catch(function () {}); return; }
    if (k === 'vsChon') { gui(o, 'luuVeSinh', { viec: 'chon', ngay: b.dataset.n, gio: o.gio || (t.chon && t.chon.gio) || d.gioMacDinh }, b.closest('.khung'), 'Đã chọn ngày trực vệ sinh').catch(function () {}); return; }
    if (k === 'vsLuuGio') { gui(o, 'luuVeSinh', { viec: 'chon', ngay: t.chon.ngay, gio: o.gio || t.chon.gio }, b.closest('.khung'), 'Đã lưu giờ').then(function () { o.gio = ''; }).catch(function () {}); return; }
    if (k === 'vsBo') {
      if (b.dataset.chac !== '1') { b.dataset.chac = '1'; b.textContent = 'Bấm lần nữa để bỏ'; return; }
      gui(o, 'luuVeSinh', { viec: 'bo', tuan: t.t0 }, b.closest('.khung'), 'Đã bỏ ngày đã chọn').catch(function () {}); return;
    }
    if (k === 'vsChep') { var tb = o.el.querySelector('[data-vs-tb]'); chep(tb ? tb.value : tbVeSinh(o), 'Đã chép thông báo — dán vào nhóm chat'); return; }
    if (k === 'vsLuuMau' || k === 'vsMauGoc') {
      o.moMau = true;
      gui(o, 'luuVeSinh', { viec: 'mau', mau: k === 'vsMauGoc' ? '' : o.el.querySelector('[data-vs-mau]').value }, b.closest('.khung'), k === 'vsMauGoc' ? 'Đã về mẫu mặc định' : 'Đã lưu mẫu').catch(function () {});
    }
  }
  function novLich(el) { nvSo(el, ['lichHoc'], 'novLich'); }

  /* ================= Nội vụ: đợt đăng ký trực · lịch học · lịch thi (16-lich-hoc-thi.gs) ================= */
  if (!window.BDVLH && !document.querySelector('script[src^="/lich-hoc.js"]')) { var lhs = document.createElement('script'); lhs.src = '/lich-hoc.js?v=2612311704'; document.head.appendChild(lhs); }
  var THU_DAI = ['chủ nhật', 'thứ 2', 'thứ 3', 'thứ 4', 'thứ 5', 'thứ 6', 'thứ 7'];
  function mocChu(m) { var p = String(m).split(' '); return p[1] + ' ' + THU_DAI[thu(p[0])] + ' ' + dm(p[0]); }
  function gioSo(g) { return (Math.round(g * 10) / 10).toString().replace('.', ','); }
  function chep(text, okMsg) {
    var xong = function () { bao(okMsg || 'Đã chép'); };
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(xong, function () { chepCu(text); xong(); }); }
    else { chepCu(text); xong(); }
  }
  function chepCu(text) { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); }
  var TEN_NHOM_N = { '4t': 'Truyền thông', 'nghiep-vu': 'Nghiệp vụ', 'csdl-csvc': 'CSDL - CSVC', 'noi-vu': 'Nội vụ' };
  function nhomChu(ds) { return (ds || []).map(function (m) { return TEN_NHOM_N[m] || m; }).join(', ') || 'Chưa ghi nhóm'; }
  var TT_TUAN = { chuaMo: ['Chưa mở', 'p-khoa'], mo: ['Đang mở', 'p-mo'], khoa: ['Đã khoá · chờ công bố', 'p-cho'], congBo: ['Đã công bố', 'p-info'] };

  function novTruc(el) {
    var o = khoi(el, 'novTruc', 'quanLyTruc', {}, veNovTruc);
    ganSuKien(el, function (b) { suKienNovTruc(o, b); });
  }
  function nhomDk(d) {
    var chua = [], thieu = [], du = [];
    d.nguoi.forEach(function (p) { (p.gio <= 0 && p.gioCho <= 0 ? chua : p.gio < d.toiThieuGio ? thieu : du).push(p); });
    return { chua: chua, thieu: thieu, du: du };
  }
  function veNovTruc(o) {
    var d = o.d, t = d.tuan.filter(function (x) { return x.t0 === d.chon; })[0] || d.tuan[0], mo = o.mo || {};
    var nut = '<div class="seg" role="group" aria-label="Chọn tuần">' + d.tuan.map(function (x) {
      return '<button type="button" data-hd="ntTuan" data-t="' + x.t0 + '" aria-pressed="' + (x.t0 === d.chon) + '">' + dm(x.t0) + ' – ' + dm(themN(x.t0, 4)) + '</button>';
    }).join('') + '</div>';
    var tt = TT_TUAN[t.ma] || ['', ''];
    var md = d.macDinh, thuOp = function (v) { return [1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<option value="' + i + '"' + (+v === i ? ' selected' : '') + '>' + (i === 7 ? 'Chủ nhật' : 'Thứ ' + (i + 1)) + '</option>'; }).join(''); };
    var qua = t.t0 < dauTuanJs(d.homNay);
    var dot = '<div class="khung"><h3>Đợt đăng ký trực · tuần ' + dm(t.t0) + ' – ' + dm(themN(t.t0, 4)) + ' <span class="pill ' + tt[1] + '">' + tt[0] + '</span></h3>' +
      '<div class="mo-ta">Mở đăng ký <b>' + mocChu(t.mo) + '</b> → khoá <b>' + mocChu(t.dong) + '</b>' +
      (t.rieng ? ' · <span class="pill p-info">chỉnh riêng tuần này</span>' + (t.boi ? ' bởi ' + esc(t.boi) : '') : ' · theo quy tắc mặc định') + '</div>' +
      (!qua && !mo.dot ? '<div class="nut" style="justify-content:flex-start;margin-top:10px"><button class="b1" type="button" data-hd="ntMoDot">Chỉnh thời gian tuần này</button>' +
        (t.ma === 'mo' ? '<button class="b3" type="button" data-hd="ntGiaHan">Gia hạn thêm 1 ngày</button><button class="b3 do" type="button" data-hd="ntKhoaNgay">Khoá ngay</button>' : '') +
        (t.ma === 'chuaMo' ? '<button class="b3" type="button" data-hd="ntMoNgay">Mở đăng ký ngay</button>' : '') +
        (t.ma === 'khoa' ? '<button class="b3" type="button" data-hd="ntGiaHan">Mở lại thêm 1 ngày</button>' : '') +
        (t.rieng ? '<button class="b3" type="button" data-hd="ntBo">Về quy tắc mặc định</button>' : '') + '</div>' : '') +
      (mo.dot ? '<div class="form"><label>Mở ngày<input type="date" data-f="moN" value="' + t.mo.slice(0, 10) + '"></label><label>Giờ<input type="time" data-f="moG" value="' + t.mo.slice(11) + '"></label>' +
        '<label>Khoá ngày<input type="date" data-f="dongN" value="' + t.dong.slice(0, 10) + '"></label><label>Giờ<input type="time" data-f="dongG" value="' + t.dong.slice(11) + '"></label>' +
        '<div class="nut"><button class="b1" type="button" data-hd="ntLuuDot">Lưu</button><button class="b3" type="button" data-hd="ntDong">Huỷ</button></div>' +
        '<div class="mo-ta ca">Khoá muộn nhất 17:00 thứ 6 của tuần trực. Mở lại tuần đã công bố thì thành viên đăng ký thêm được; xong nhớ báo quản lý công bố lại.</div></div>' : '') +
      '<details' + (mo.md ? ' open' : '') + '><summary>Quy tắc mặc định cho mọi tuần: mở ' + (md.moThu === 7 ? 'CN' : 'T' + (md.moThu + 1)) + ' ' + md.moGio + ' → khoá ' + (md.dongThu === 7 ? 'CN' : 'T' + (md.dongThu + 1)) + ' ' + md.dongGio + ' (tuần trước tuần trực)</summary>' +
      '<div class="form"><label>Mở vào<select data-f="moThu">' + thuOp(md.moThu) + '</select></label><label>lúc<input type="time" data-f="moGio" value="' + md.moGio + '"></label>' +
      '<label>Khoá vào<select data-f="dongThu">' + thuOp(md.dongThu) + '</select></label><label>lúc<input type="time" data-f="dongGio" value="' + md.dongGio + '"></label>' +
      '<div class="nut"><button class="b1" type="button" data-hd="ntLuuMd">Lưu quy tắc</button></div><div class="mo-ta ca">Các ngày tính trong tuần trước tuần trực. Tuần đã chỉnh riêng giữ nguyên thời gian riêng.</div></div></details></div>';

    var g = nhomDk(d), tc = d.toiThieuGio;
    var dong = function (p, loai) {
      var ca = p.ca.map(function (c) { return '<span class="ten' + (c.trangThai === 'Chờ duyệt' ? ' trong' : '') + '">' + THU[thu(c.ngay)] + ' ' + c.tu + '–' + c.den + '</span>'; }).join('');
      return '<div class="dong dk"><div class="ng"><b>' + esc(p.ten) + '</b><span>' + esc(nhomChu(p.nhom)) + '</span></div><div class="cho">' + (ca || '<span class="mo-ta">Chưa có ca nào</span>') + '</div>' +
        '<div class="nut"><span class="pill ' + (loai === 'du' ? 'p-mo' : loai === 'thieu' ? 'p-cho' : 'p-bad') + '">' + gioSo(p.gio) + ' / ' + tc + ' giờ</span></div></div>';
    };
    var khoi3 = function (ten, ds, loai, moTa) {
      return '<div class="nhom-t">' + ten + ' (' + ds.length + ')</div>' + (moTa ? '<div class="mo-ta">' + moTa + '</div>' : '') + (ds.length ? ds.map(function (p) { return dong(p, loai); }).join('') : '<div class="trong-k">Không có ai.</div>');
    };
    var tinh = '<div class="khung"><h3>Tình hình đăng ký tuần ' + dm(t.t0) + ' – ' + dm(themN(t.t0, 4)) + '</h3><div class="mo-ta">Tối thiểu ' + tc + ' giờ / người / tuần. Ca "Chờ duyệt" (viền đứt) chưa được tính giờ.</div>' +
      '<div class="tiles" style="margin-top:10px"><div class="tile xau"><span>Chưa đăng ký</span><b>' + g.chua.length + '</b></div><div class="tile"><span>Chưa đủ giờ</span><b>' + g.thieu.length + '</b></div>' +
      '<div class="tile chinh"><span>Đã đủ giờ</span><b>' + g.du.length + '<small style="font-size:14px"> / ' + d.nguoi.length + '</small></b></div></div>' +
      (g.chua.length + g.thieu.length ? '<div class="nut" style="justify-content:flex-start"><button class="b1" type="button" data-hd="ntNhac">Chép lời nhắc (' + (g.chua.length + g.thieu.length) + ' người)</button><span class="mo-ta">Dán vào nhóm chat để nhắc mọi người.</span></div>' : '') +
      khoi3('Chưa đăng ký', g.chua, 'chua') + khoi3('Chưa đủ giờ', g.thieu, 'thieu') + '<details><summary>Đã đủ giờ (' + g.du.length + ')</summary>' + g.du.map(function (p) { return dong(p, 'du'); }).join('') + '</details>' +
      '<div class="mo-ta" style="margin-top:10px"><a class="lk" href="/lich-truc/">Mở trang Lịch trực</a>' + (d.quanLy ? '' : ' · Công bố lịch và duyệt đổi ca / xin vắng do quản lý thực hiện.') + '</div></div>';
    var quy = '<details class="khung"><summary style="margin:0">Nội quy trực văn phòng (trích Nội quy VPĐ 21/4/2026)</summary><div class="quy"><ol><li>Trực thứ 2 – thứ 6: sáng 08:00–11:00, chiều 14:00–17:00; nghỉ thứ 7, chủ nhật, Lễ, Tết.</li>' +
      '<li>Chấp hành thời gian làm việc: điểm danh và cập nhật nhật ký trực; cần ra ngoài lúc trực phải báo cáo và được đồng ý.</li>' +
      '<li>Trang phục: áo xanh thanh niên (áo VKU), quần dài (chân váy quá gối), giày hoặc dép có quai sau — không mang dép cross, đeo bảng tên BĐV.</li>' +
      '<li>Giao tiếp hoà nhã, tận tình với đoàn viên và khách; giữ vệ sinh, tiết kiệm điện nước, văn phòng phẩm.</li>' +
      '<li>Hết giờ tắt thiết bị điện, khoá cửa phòng.</li></ol><a class="lk" href="/cam-nang/">Xem toàn văn trong Cẩm nang</a></div></details>';
    o.el.innerHTML = '<div class="hd">' + nut + dot + tinh + quy + '</div>';
  }
  function themN(iso, n) { var p = iso.split('-'); var x = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)); return x.toISOString().slice(0, 10); }
  function dauTuanJs(iso) { var t = thu(iso); return themN(iso, t === 0 ? -6 : 1 - t); }
  function suKienNovTruc(o, b) {
    var k = b.dataset.hd, d = o.d; if (!d) return;
    var t = d.tuan.filter(function (x) { return x.t0 === d.chon; })[0];
    var luuTuan = function (moM, dongM, tb) { return gui(o, 'luuQuanLyTruc', { viec: 'tuan', tuan: d.chon, mo: moM, dong: dongM }, b.closest('.khung'), tb).catch(function () {}); };
    var bayGio = function () { return d.homNay + ' ' + d.gio; };
    if (k === 'ntTuan') { o.mo = {}; var el = b.closest('.hd'); if (el) el.classList.add('busy'); BDV.goi('quanLyTruc', { tuan: b.dataset.t }).then(function (x) { o.d = x; o.luc = Date.now(); o.ve(); }).catch(function (e) { if (el) el.classList.remove('busy'); bao(e.message || String(e), true); }); return; }
    if (k === 'ntMoDot') { o.mo = { dot: 1 }; o.ve(); return; }
    if (k === 'ntDong') { o.mo = {}; o.ve(); return; }
    if (k === 'ntLuuDot') {
      var f = b.closest('.form'), v = function (n) { return f.querySelector('[data-f=' + n + ']').value; };
      if (!v('moN') || !v('moG') || !v('dongN') || !v('dongG')) { bao('Nhập đủ ngày giờ mở và khoá.', true); return; }
      return luuTuan(v('moN') + ' ' + v('moG'), v('dongN') + ' ' + v('dongG'), 'Đã lưu thời gian đăng ký');
    }
    if (k === 'ntGiaHan') {
      var goc = t.ma === 'khoa' ? bayGio() : t.dong, p = goc.split(' '), moi = themN(p[0], 1) + ' ' + p[1], han = themN(d.chon, 4) + ' 17:00';
      return luuTuan(t.mo < bayGio() ? t.mo : bayGio(), moi > han ? han : moi, 'Đã gia hạn đến ' + mocChu(moi > han ? han : moi));
    }
    if (k === 'ntKhoaNgay') return luuTuan(t.mo, bayGio(), 'Đã khoá đăng ký');
    if (k === 'ntMoNgay') return luuTuan(bayGio(), t.dong, 'Đã mở đăng ký');
    if (k === 'ntBo') return gui(o, 'luuQuanLyTruc', { viec: 'boTuan', tuan: d.chon }, b.closest('.khung'), 'Đã về quy tắc mặc định').catch(function () {});
    if (k === 'ntLuuMd') {
      var fm = b.closest('.form'), w = function (n) { return fm.querySelector('[data-f=' + n + ']').value; };
      o.mo = { md: 1 };
      return gui(o, 'luuQuanLyTruc', { viec: 'macDinh', tuan: d.chon, moThu: +w('moThu'), moGio: w('moGio'), dongThu: +w('dongThu'), dongGio: w('dongGio') }, fm, 'Đã lưu quy tắc mặc định').catch(function () {});
    }
    if (k === 'ntNhac') {
      var g = nhomDk(d);
      var txt = '📅 Nhắc đăng ký lịch trực văn phòng tuần ' + dm(t.t0) + ' – ' + dm(themN(t.t0, 4)) + (t.ma === 'mo' || t.ma === 'chuaMo' ? ' (hạn ' + mocChu(t.dong) + ')' : '') +
        '. Mỗi người tối thiểu ' + d.toiThieuGio + ' giờ, đăng ký tại https://bandoanvu-vku.github.io/lich-truc/\n' +
        (g.chua.length ? '• Chưa đăng ký: ' + g.chua.map(function (p) { return p.ten; }).join(', ') + '\n' : '') +
        (g.thieu.length ? '• Chưa đủ giờ: ' + g.thieu.map(function (p) { return p.ten + ' (' + gioSo(p.gio) + '/' + d.toiThieuGio + ' giờ)'; }).join(', ') + '\n' : '');
      chep(txt.trim(), 'Đã chép lời nhắc — dán vào nhóm chat');
    }
  }

  /* --- lịch học / lịch thi của thành viên (chọn người để xem, mặc định là chính mình) --- */
  var LH_CHON = '';
  function chonMacDinh(d) { if (LH_CHON && d.nguoi.some(function (p) { return p.email === LH_CHON; })) return LH_CHON; var toi = d.nguoi.filter(function (p) { return p.email === d.toi; })[0]; return (toi || d.nguoi[0] || {}).email || ''; }
  function oChon(d, chon, tatCa) {
    var theoNhom = {};
    d.nguoi.forEach(function (p) { var k = (p.nhom || [])[0] || ''; (theoNhom[k] = theoNhom[k] || []).push(p); });
    var thuTu = ['noi-vu', '4t', 'nghiep-vu', 'csdl-csvc', ''];
    return '<label class="ht-loc" style="margin:0 0 10px"><span style="font-size:13px;color:var(--muted)">Xem lịch của</span><select data-lhc="1" style="min-width:240px">' +
      (tatCa ? '<option value="*"' + (chon === '*' ? ' selected' : '') + '>Tất cả thành viên (lịch thi sắp tới)</option>' : '') +
      thuTu.filter(function (k) { return theoNhom[k]; }).map(function (k) {
        return '<optgroup label="' + (TEN_NHOM_N[k] || 'Khác') + '">' + theoNhom[k].map(function (p) {
          return '<option value="' + esc(p.email) + '"' + (p.email === chon ? ' selected' : '') + '>' + esc(p.ten) + (p.email === d.toi ? ' (bạn)' : '') + '</option>';
        }).join('') + '</optgroup>';
      }).join('') + '</select></label>';
  }
  function ganChon(el, o) {
    if (el.dataset.lhcGan === '1') return; el.dataset.lhcGan = '1';
    el.addEventListener('change', function (e) { if (e.target.dataset.lhc) { LH_CHON = e.target.value; o.ve(); } });
  }
  function choBDVLH(o) { if (window.BDVLH) return true; setTimeout(function () { if (o.el.isConnected) o.ve(); }, 200); o.el.innerHTML = '<div class="hd"><div class="khung trong-k">Đang tải…</div></div>'; return false; }
  function novLichHoc(el) {
    var o = khoi(el, 'novLichHoc', 'lichThanhVien', {}, veNovLichHoc);
    ganSuKien(el, function (b) { if (b.dataset.hd === 'lhNhac') { var d = o.d, chua = d.nguoi.filter(function (p) { return !p.lichHoc || !p.lichHoc.slots.length; });
      chep('📚 Nhắc đăng ký lịch học ' + d.hocKy + ' trên dashboard (Hồ sơ của tôi → Lịch học): https://bandoanvu-vku.github.io/ho-so/\n• Chưa đăng ký: ' + chua.map(function (p) { return p.ten; }).join(', '), 'Đã chép lời nhắc'); } });
    ganChon(el, o);
  }
  function veNovLichHoc(o) {
    if (!choBDVLH(o)) return;
    var d = o.d, chon = chonMacDinh(d), p = d.nguoi.filter(function (x) { return x.email === chon; })[0];
    var co = d.nguoi.filter(function (x) { return x.lichHoc && x.lichHoc.slots.length; }), chua = d.nguoi.length - co.length;
    var tong = '<div class="khung"><h3>Lịch học ' + esc(d.hocKy) + '</h3><div class="mo-ta">Thành viên tự đăng ký ở <b>Hồ sơ của tôi</b> (một lần đầu học kỳ, sửa được khi lịch thay đổi).</div>' +
      '<div class="tiles" style="margin-top:10px"><div class="tile chinh"><span>Đã đăng ký</span><b>' + co.length + '<small style="font-size:14px"> / ' + d.nguoi.length + '</small></b></div><div class="tile' + (chua ? ' xau' : '') + '"><span>Chưa đăng ký</span><b>' + chua + '</b></div></div>' +
      (chua ? '<details><summary>Ai chưa đăng ký (' + chua + ')</summary><div class="cho" style="margin:8px 0">' + d.nguoi.filter(function (x) { return !(x.lichHoc && x.lichHoc.slots.length); }).map(function (x) { return '<span class="ten">' + esc(x.ten) + ' <small>' + esc(nhomChu(x.nhom)) + '</small></span>'; }).join('') +
        '</div><button class="b1" type="button" data-hd="lhNhac">Chép lời nhắc</button></details>' : '') + '</div>';
    var xem = '<div class="khung">' + oChon(d, chon, false) + (p ? '<h3>' + esc(p.ten) + ' <span class="mo-ta" style="font-weight:400">· ' + esc(nhomChu(p.nhom)) + (p.lichHoc ? ' · cập nhật ' + esc(p.lichHoc.capNhat) : '') + '</span></h3>' +
      BDVLH.luoi(p.lichHoc ? p.lichHoc.slots : [], { trong: p.email === d.toi ? 'Bạn chưa đăng ký lịch học — vào Hồ sơ của tôi để đăng ký.' : p.ten + ' chưa đăng ký lịch học học kỳ này.' }) : '<div class="trong-k">Chưa có thành viên.</div>') + '</div>';
    o.el.innerHTML = '<div class="hd">' + xem + tong + '</div>';
  }
  function novLichThi(el) {
    var o = khoi(el, 'novLichThi', 'lichThanhVien', {}, veNovLichThi);
    ganSuKien(el, function () {});
    ganChon(el, o);
  }
  function veNovLichThi(o) {
    if (!choBDVLH(o)) return;
    var d = o.d, chon = LH_CHON === '*' ? '*' : chonMacDinh(d);
    var tat = [];
    d.nguoi.forEach(function (p) { p.lichThi.forEach(function (x) { tat.push(Object.assign({ ten: p.ten }, x)); }); });
    tat.sort(function (a, b) { return a.ngay < b.ngay ? -1 : a.ngay > b.ngay ? 1 : (a.gio < b.gio ? -1 : 1); });
    var sap = tat.filter(function (x) { return x.ngay >= d.homNay; });
    var noi;
    if (chon === '*') noi = '<h3>Lịch thi sắp tới của cả Ban (' + sap.length + ')</h3>' + BDVLH.bangThi(sap, { homNay: d.homNay, ten: true, trong: 'Chưa ai có lịch thi sắp tới.' });
    else {
      var p = d.nguoi.filter(function (x) { return x.email === chon; })[0];
      noi = p ? '<h3>' + esc(p.ten) + ' <span class="mo-ta" style="font-weight:400">· ' + esc(nhomChu(p.nhom)) + '</span></h3>' +
        BDVLH.bangThi(p.lichThi, { homNay: d.homNay, trong: p.email === d.toi ? 'Bạn chưa có lịch thi — thêm ở Hồ sơ của tôi.' : p.ten + ' chưa điền lịch thi.' }) : '<div class="trong-k">Chưa có thành viên.</div>';
    }
    var tuan = sap.filter(function (x) { return x.ngay <= themN(d.homNay, 14); });
    var tom = '<div class="khung"><h3>Thi trong 2 tuần tới</h3><div class="mo-ta">Tránh xếp trực trùng ngày thi; người có lịch thi nên được ưu tiên đổi ca / xin vắng.</div>' +
      (tuan.length ? '<div class="cho" style="margin-top:8px">' + tuan.map(function (x) { return '<span class="ten"><b>' + dm(x.ngay) + '</b> ' + esc(x.ten) + ' <small>' + esc(x.mon) + '</small></span>'; }).join('') + '</div>' : '<div class="trong-k">Không có ai thi trong 2 tuần tới.</div>') + '</div>';
    o.el.innerHTML = '<div class="hd"><div class="khung">' + oChon(d, chon, true) + noi + '</div>' + tom + '</div>';
  }

  /* ================= Thông tin Đoàn vụ (chỉ đọc sheet Quản lý Đoàn vụ + Xe máy) ================= */
  var DV_TAB = [['hs', 'Hồ sơ thành viên'], ['tl', 'Track-log'], ['xe', 'Xe máy'], ['lk', 'Biểu mẫu & liên kết']];
  function doanVu(el) {
    var o = khoi(el, 'dv', 'doanVu', {}, veDv);
    o.tab = o.tab || (function () { try { return sessionStorage.getItem('bdv.dvTab') || 'hs'; } catch (e) { return 'hs'; } })();
    o.loc = o.loc || { nhom: '', thieu: false, q: '' };
    ganSuKien(el, function (b) { suKienDv(o, b); });
    if (el.dataset.dvGan !== '1') {
      el.dataset.dvGan = '1';
      el.addEventListener('change', function (e) { var k = e.target.dataset.dvl; if (!k) return; o.loc[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; veDv(o); });
      el.addEventListener('input', function (e) { if (e.target.dataset.dvl !== 'q') return; o.loc.q = e.target.value; var b = o.el.querySelector('.dv-xe'); if (b) b.innerHTML = bangXe(o); });
      el.addEventListener('mousemove', function (e) {
        var t = e.target.closest('[data-tip]'), tip = el.querySelector('.ht-tip'), box = el.querySelector('.dv-goc'); if (!tip || !box) return;
        if (!t) { tip.hidden = true; return; }
        var r = box.getBoundingClientRect(); tip.textContent = t.dataset.tip; tip.hidden = false;
        tip.style.left = Math.min(e.clientX - r.left + 12, r.width - tip.offsetWidth - 4) + 'px'; tip.style.top = (e.clientY - r.top + 14) + 'px';
      });
    }
  }
  function okX(v) { return v ? '<span class="dv-ok" title="Đã có">✓</span>' : '<span class="dv-no" title="Chưa có">✗</span>'; }
  function veDv(o) {
    var d = o.d;
    var h = '<div class="hd dv-goc" style="position:relative"><div class="seg seg-to" role="tablist" aria-label="Thông tin Đoàn vụ">' + DV_TAB.map(function (t) {
      return '<button type="button" role="tab" data-hd="dvTab" data-t="' + t[0] + '" aria-pressed="' + (o.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var loi = Object.keys(d.loi || {}).map(function (k) { return d.loi[k]; });
    if (loi.length) h += '<div class="canh" style="margin:0 0 10px">' + loi.map(esc).join('<br>') + '</div>';
    if (!d.lienKet.qldv && o.tab !== 'lk') h += '<div class="canh" style="margin:0 0 10px">Chưa có link sheet Quản lý Đoàn vụ. Quản lý dán link ở trang Cài đặt → Liên kết nhóm CSDL - CSVC.</div>';
    h += o.tab === 'tl' ? veTrackLog(o) : o.tab === 'xe' ? veXeMay(o) : o.tab === 'lk' ? veLienKetDv(o) : veHoSoDv(o);
    o.el.innerHTML = h + '<div class="ht-tip" hidden></div></div>';
  }
  function thieuGiay(d, x) { return d.giay.filter(function (g) { return !x.giay[g[0]]; }).map(function (g) { return g[1]; }); }
  function duHoSo(d, x) { return x.coTrongSheet && !x.thieuTT.length && !thieuGiay(d, x).length && !!x.xe; }
  function veHoSoDv(o) {
    var d = o.d, l = o.loc, tv = d.thanhVien, n = tv.length || 1;
    var nhoms = []; tv.forEach(function (x) { x.nhom.split(', ').forEach(function (m) { if (m && nhoms.indexOf(m) === -1) nhoms.push(m); }); });
    var du = tv.filter(function (x) { return duHoSo(d, x); }).length, coSheet = tv.filter(function (x) { return x.coTrongSheet; }).length;
    var muc = [['tt', 'Thông tin cá nhân', function (x) { return x.coTrongSheet && !x.thieuTT.length; }]].concat(d.giay.map(function (g) { return [g[0], g[1], function (x) { return x.giay[g[0]]; }]; }))
      .concat([['xe', 'Thông tin xe', function (x) { return !!x.xe; }]]);
    var h = '<div class="khung ht-so"><div><b>' + tv.length + '</b><span>thành viên hiện tại<small>theo tài khoản dashboard</small></span></div>' +
      '<div><b>' + coSheet + '</b><span>có trong sheet Quản lý Đoàn vụ<small>' + (tv.length - coSheet) + ' người chưa có dòng thông tin</small></span></div>' +
      '<div><b>' + Math.round(du * 100 / n) + '%</b><span>hồ sơ đầy đủ<small>' + du + ' / ' + tv.length + ' người</small></span></div></div>';
    h += '<div class="khung"><div class="ht-t">Mức độ hoàn thiện từng mục hồ sơ<span>số người đã có / ' + tv.length + '</span></div><div class="ht-khu">' + muc.map(function (m) {
      var c = tv.filter(m[2]).length, p = c * 100 / n;
      return '<div class="ht-kr" data-tip="' + esc(m[1] + ': ' + c + ' / ' + tv.length + ' người (' + Math.round(p) + '%)') + '"><span class="ht-kt">' + esc(m[1]) + '</span><span class="ht-kb"><span class="ht-kv dv-ray"><i class="ht-co" style="flex:0 0 ' + p + '%"></i></span><em>' + c + '/' + tv.length + '</em></span></div>'; }).join('') + '</div></div>';
    var ds = tv.filter(function (x) { return (!l.nhom || x.nhom.split(', ').indexOf(l.nhom) > -1) && (!l.thieu || !duHoSo(d, x)); });
    h += '<div class="khung"><div class="ht-loc"><select data-dvl="nhom" aria-label="Lọc nhóm"><option value="">Tất cả nhóm</option>' + nhoms.map(function (m) { return '<option' + (l.nhom === m ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') + '</select>' +
      '<label><input type="checkbox" data-dvl="thieu"' + (l.thieu ? ' checked' : '') + '> Chỉ hiện người còn thiếu</label>' +
      (d.lienKet.qldv ? '<a class="lk" href="' + esc(d.lienKet.qldv) + '" target="_blank" rel="noopener">Mở sheet Quản lý Đoàn vụ</a>' : '') + '</div>' +
      '<div class="ht-bang"><table><thead><tr><th>Thành viên</th><th>Liên hệ</th><th>Thông tin cá nhân</th>' + d.giay.map(function (g) { return '<th class="dv-c">' + esc(g[1]) + '</th>'; }).join('') + '<th class="dv-c">Xe</th><th></th></tr></thead><tbody>' +
      (ds.length ? ds.map(function (x, i) {
        var tg = thieuGiay(d, x), thieu = (x.coTrongSheet ? x.thieuTT : ['Chưa có dòng trong sheet']).concat(tg).concat(x.xe ? [] : ['Thông tin xe']);
        return '<tr><td><b>' + esc(x.ten) + '</b><span class="vt">' + esc([x.nhom, x.chucVu, x.lop, x.mssv].filter(String).join(' · ')) + '</span></td>' +
          '<td>' + (x.sdt ? '<a href="tel:' + esc(x.sdt.replace(/\s/g, '')) + '">' + esc(x.sdt) + '</a>' : '<span class="vt">—</span>') + (x.email ? '<span class="vt">' + esc(x.email) + '</span>' : '') + '</td>' +
          '<td>' + (!x.coTrongSheet ? '<span class="pill p-bad">Chưa có trong sheet</span>' : x.thieuTT.length ? '<span class="pill p-cho">Thiếu ' + x.thieuTT.length + ' mục</span><span class="gc">' + esc(x.thieuTT.join(', ')) + '</span>' : '<span class="pill p-mo">Đầy đủ</span>') + '</td>' +
          d.giay.map(function (g) { return '<td class="dv-c">' + okX(x.giay[g[0]]) + '</td>'; }).join('') +
          '<td class="dv-c">' + (x.xe ? '<span class="dv-ok" title="' + esc(x.xe.bien + ' · ' + x.xe.loai) + '">✓</span>' : okX(false)) + '</td>' +
          '<td style="white-space:nowrap">' + (x.thuMuc ? '<a class="lk" href="' + esc(x.thuMuc) + '" target="_blank" rel="noopener">Thư mục</a> ' : '') +
          (thieu.length ? '<button type="button" class="b3" data-hd="dvNhac" data-t="' + tv.indexOf(x) + '">Chép lời nhắc</button>' : '') + '</td></tr>';
      }).join('') : '<tr><td colspan="' + (5 + d.giay.length) + '" class="trong-k">Không có ai khớp bộ lọc.</td></tr>') + '</tbody></table></div>' +
      '<div class="mo-ta" style="margin-top:8px">Chỉ hiện đã có / chưa có. CCCD, số tài khoản, thông tin gia đình, địa chỉ… xem trực tiếp trên sheet gốc.</div></div>';
    if (d.ngoaiTaiKhoan.length) h += '<div class="khung"><details><summary>' + d.ngoaiTaiKhoan.length + ' người có trong sheet nhưng không có tài khoản dashboard (đã rời / cố vấn / chưa tạo tài khoản)</summary><div class="cho" style="margin-top:8px">' +
      d.ngoaiTaiKhoan.map(function (x) { return '<span class="ten">' + esc(x.ten) + (x.nhom ? ' <small>' + esc(x.nhom) + '</small>' : '') + '</span>'; }).join('') + '</div></details></div>';
    return h;
  }
  function veTrackLog(o) {
    var tr = o.d.track;
    if (!tr.length) return '<div class="khung trong-k">Chưa đọc được Track-log.</div>';
    var dots = [], m = {};
    tr.forEach(function (t) { if (!m[t.dot]) { m[t.dot] = { dang: 0, roi: 0, khong: 0, ds: [] }; dots.push(t.dot); } m[t.dot][t.trangThai === 'Đang hoạt động' ? 'dang' : t.trangThai === 'Đã rời' ? 'roi' : 'khong']++; m[t.dot].ds.push(t); });
    var tong = { dang: 0, roi: 0, khong: 0 }; dots.forEach(function (k) { tong.dang += m[k].dang; tong.roi += m[k].roi; tong.khong += m[k].khong; });
    var vao = tong.dang + tong.roi;
    var h = '<div class="khung ht-so"><div><b>' + tong.dang + '</b><span>đang hoạt động<small>theo Track-log</small></span></div>' +
      '<div><b>' + vao + '</b><span>từng là thành viên<small>' + tong.roi + ' đã rời</small></span></div>' +
      '<div><b>' + (vao ? Math.round(tong.dang * 100 / vao) : 0) + '%</b><span>tỉ lệ còn hoạt động<small>trên số người đã vào</small></span></div>' +
      '<div><b>' + tr.length + '</b><span>lượt đăng ký / tuyển<small>' + dots.length + ' đợt · ' + tong.khong + ' không vào</small></span></div></div>';
    var mx = Math.max.apply(null, dots.map(function (k) { return m[k].dang + m[k].roi + m[k].khong; }).concat([1]));
    h += '<div class="khung"><div class="ht-t">Theo đợt tuyển<span>số người mỗi đợt</span></div><div class="ht-lg"><span><i class="ht-co"></i>Đang hoạt động</span><span><i class="dv-roi"></i>Đã rời</span><span><i class="ht-cu"></i>Không vào</span></div>' +
      '<div class="ht-cot dv-cot">' + dots.map(function (k) {
        var x = m[k], t = x.dang + x.roi + x.khong;
        return '<div class="ht-c" data-tip="' + esc(k + ': ' + x.dang + ' đang hoạt động, ' + x.roi + ' đã rời, ' + x.khong + ' không vào') + '"><em>' + t + '</em><span class="dv-st" style="height:' + Math.max(4, t * 100 / mx) + '%">' +
          (x.khong ? '<i class="ht-cu" style="flex-grow:' + x.khong + '"></i>' : '') + (x.roi ? '<i class="dv-roi" style="flex-grow:' + x.roi + '"></i>' : '') + (x.dang ? '<i class="ht-co" style="flex-grow:' + x.dang + '"></i>' : '') +
          '</span><small>' + esc(k.replace('Đợt ', 'Đ')) + '</small></div>'; }).join('') + '</div></div>';
    h += '<div class="khung"><div class="ht-t">Chi tiết từng đợt</div>' + dots.slice().reverse().map(function (k, i) {
      var x = m[k];
      return '<details' + (i === 0 ? ' open' : '') + '><summary>' + esc(k) + ' · ' + x.ds.length + ' người (' + x.dang + ' đang hoạt động)</summary><div class="ht-bang"><table><thead><tr><th>Họ tên</th><th>Đăng ký</th><th>Ngày vào</th><th>Ngày rời</th><th>Trạng thái</th></tr></thead><tbody>' +
        x.ds.map(function (t) {
          return '<tr><td>' + esc(t.ten) + '</td><td>' + (t.dangKy ? dmy(t.dangKy) : esc(t.cachVao)) + '</td><td>' + (t.vao ? dmy(t.vao) : '—') + '</td><td>' + (t.ra ? dmy(t.ra) : t.trangThai === 'Đã rời' ? 'Đã rời' : '—') + '</td>' +
            '<td><span class="pill ' + (t.trangThai === 'Đang hoạt động' ? 'p-mo' : t.trangThai === 'Đã rời' ? 'p-cho' : 'p-khoa') + '">' + esc(t.trangThai) + '</span></td></tr>'; }).join('') + '</tbody></table></div></details>';
    }).join('') + '<div class="mo-ta" style="margin-top:8px">Cập nhật Track-log trực tiếp trên sheet Quản lý Đoàn vụ (dashboard chỉ đọc).</div></div>';
    return h;
  }
  function bangXe(o) {
    var q = (o.loc.q || '').trim().toLowerCase(), ds = o.d.xe.ds.filter(function (x) { return !q || (x.ten + ' ' + x.bien + ' ' + x.loai + ' ' + x.chiDoan).toLowerCase().indexOf(q) > -1; });
    return '<table><thead><tr><th>Họ tên</th><th>Chi đoàn</th><th>Biển số</th><th>Loại xe</th><th>Màu</th></tr></thead><tbody>' + (ds.length ? ds.map(function (x) {
      return '<tr><td><b>' + esc(x.ten) + '</b>' + (x.mssv ? '<span class="vt">' + esc(x.mssv) + '</span>' : '') + '</td><td>' + esc(x.chiDoan) + '</td><td><b>' + esc(x.bien) + '</b></td><td>' + esc(x.loai) + '</td><td>' + esc(x.mau) + '</td></tr>'; }).join('')
      : '<tr><td colspan="5" class="trong-k">Không có xe nào khớp.</td></tr>') + '</tbody></table>';
  }
  function veXeMay(o) {
    var d = o.d, chua = d.thanhVien.filter(function (x) { return !x.xe; });
    if (!d.lienKet.xeMay) return '<div class="khung trong-k">Chưa có link sheet xe máy. Quản lý dán ở trang Cài đặt → Liên kết nhóm CSDL - CSVC.</div>';
    var loai = {}; d.xe.ds.forEach(function (x) { var k = (x.loai || 'Khác').trim().split(/\s+/)[0]; k = k.charAt(0).toUpperCase() + k.slice(1).toLowerCase(); loai[k] = (loai[k] || 0) + 1; });
    var lk = Object.keys(loai).sort(function (a, b) { return loai[b] - loai[a]; }).slice(0, 8), mx = Math.max.apply(null, lk.map(function (k) { return loai[k]; }).concat([1]));
    return '<div class="khung ht-so"><div><b>' + d.xe.ds.length + '</b><span>xe đã đăng ký<small>tab "' + esc(d.xe.tab) + '"</small></span></div>' +
      '<div><b>' + chua.length + '</b><span>thành viên chưa có thông tin xe<small>có thể không đi xe máy</small></span></div></div>' +
      '<div class="ht-luoi"><div class="khung"><div class="ht-t">Loại xe phổ biến</div><div class="ht-khu">' + lk.map(function (k) {
        return '<div class="ht-kr" data-tip="' + esc(k + ': ' + loai[k] + ' xe') + '"><span class="ht-kt">' + esc(k) + '</span><span class="ht-kb"><span class="ht-kv" style="width:' + (loai[k] * 100 / mx) + '%"><i class="ht-co" style="flex-grow:1"></i></span><em>' + loai[k] + '</em></span></div>'; }).join('') + '</div></div>' +
      '<div class="khung"><div class="ht-t">Chưa có thông tin xe</div>' + (chua.length ? '<div class="cho">' + chua.map(function (x) { return '<span class="ten">' + esc(x.ten) + '</span>'; }).join('') + '</div>' : '<div class="trong-k">Ai cũng đã có.</div>') +
      (d.lienKet.formXe ? '<div style="margin-top:10px"><a class="lk" href="' + esc(d.lienKet.formXe) + '" target="_blank" rel="noopener">Mở form thông tin xe máy</a></div>' : '') + '</div></div>' +
      '<div class="khung"><div class="ht-loc"><input type="search" data-dvl="q" placeholder="Tìm tên, biển số, loại xe…" value="' + esc(o.loc.q) + '" aria-label="Tìm xe">' +
      '<a class="lk" href="' + esc(d.lienKet.xeMay) + '" target="_blank" rel="noopener">Mở sheet xe máy</a></div><div class="ht-bang dv-xe">' + bangXe(o) + '</div></div>';
  }
  function veLienKetDv(o) {
    var lk = o.d.lienKet, ds = [['qldv', 'Sheet Quản lý Đoàn vụ', 'Danh sách, Track-log, hồ sơ cá nhân'], ['formTT', 'Form thu thập thông tin cá nhân', 'Gửi cho thành viên mới hoặc người còn thiếu thông tin'],
      ['formXe', 'Form thông tin xe máy', 'Gửi khi cần cập nhật danh sách gửi xe'], ['xeMay', 'Sheet xe máy Ban Đoàn vụ', 'Câu trả lời form xe + danh sách mới'], ['folderHoSo', 'Folder hồ sơ / thông tin Đoàn vụ', 'Ảnh thẻ, CCCD, thẻ SV, sơ yếu lý lịch']];
    return '<div class="khung">' + ds.map(function (x) {
      return '<div class="cv-r"><b>' + esc(x[1]) + '</b><div><small>' + esc(x[2]) + '</small></div><div class="cho">' + (lk[x[0]] ? '<a class="lk" href="' + esc(lk[x[0]]) + '" target="_blank" rel="noopener">Mở</a>' +
        (/forms/.test(lk[x[0]]) ? ' <button type="button" class="b3" data-hd="dvChep" data-t="' + esc(lk[x[0]]) + '">Chép link</button>' : '') : '<span class="vt">Chưa có link (Cài đặt)</span>') + '</div></div>'; }).join('') + '</div>';
  }
  function chep(txt, tb) {
    var xong = function () { bao(tb); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(xong, function () { bao('Không chép được, hãy chép tay.', true); });
    else { var t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); xong(); } catch (e) {} t.remove(); }
  }
  function suKienDv(o, b) {
    var k = b.dataset.hd;
    if (k === 'dvTab') { o.tab = b.dataset.t; try { sessionStorage.setItem('bdv.dvTab', o.tab); } catch (e) {} veDv(o); return; }
    if (k === 'dvChep') { chep(b.dataset.t, 'Đã chép link'); return; }
    if (k === 'dvNhac') {
      var d = o.d, x = d.thanhVien[+b.dataset.t]; if (!x) return;
      var thieu = (x.coTrongSheet ? x.thieuTT : ['thông tin cá nhân']).concat(thieuGiay(d, x)).concat(x.xe ? [] : ['thông tin xe máy']);
      var msg = 'Chào ' + x.ten.split(' ').pop() + ', hồ sơ Ban Đoàn vụ của bạn còn thiếu: ' + thieu.join(', ') + '.' +
        (d.lienKet.formTT ? ' Bạn bổ sung giúp qua form: ' + d.lienKet.formTT : '') + (!x.xe && d.lienKet.formXe ? ' · Thông tin xe: ' + d.lienKet.formXe : '') + ' Cảm ơn bạn!';
      chep(msg, 'Đã chép lời nhắc cho ' + x.ten);
    }
  }

  /* ================= Cơ sở vật chất: Hiện trạng · Kiểm kê · Mượn về · Cho mượn ================= */
  var CSVC_TAB = [['ht', 'Hiện trạng tài sản'], ['kk', 'Kiểm kê tài sản'], ['ve', 'Mượn về'], ['cho', 'Cho mượn']];
  function csvc(el) {
    var tab = 'ht'; try { tab = sessionStorage.getItem('bdv.csvcTab') || 'ht'; } catch (e) {}
    var ve = function () {
      el.innerHTML = '<div class="hd"><div class="seg seg-to" role="tablist" aria-label="Cơ sở vật chất">' + CSVC_TAB.map(function (x) {
        return '<button type="button" role="tab" data-csvc="' + x[0] + '" aria-selected="' + (x[0] === tab) + '" aria-pressed="' + (x[0] === tab) + '">' + x[1] + '</button>'; }).join('') + '</div></div><div class="csvc-body"></div>';
      var body = el.querySelector('.csvc-body');
      if (tab === 'ht') hienTrang(body); else if (tab === 'kk') kiemKe(body); else muonTra(body, tab);
    };
    if (el.dataset.csvcGan !== '1') {
      el.dataset.csvcGan = '1';
      el.addEventListener('click', function (e) { var b = e.target.closest('button[data-csvc]'); if (!b) return; tab = b.dataset.csvc; try { sessionStorage.setItem('bdv.csvcTab', tab); } catch (er) {} ve(); });
    }
    ve();
  }
  function doRow(x, i) {
    return '<div class="do-r"><input data-f="dten" list="dmTS" maxlength="120" placeholder="Tên đồ (gõ để chọn trong danh mục)" value="' + esc(x.ten || '') + '">' +
      '<input data-f="dsl" type="number" min="1" step="1" value="' + (x.sl || 1) + '" aria-label="Số lượng">' +
      '<button type="button" class="b3" data-hd="boDo" data-i="' + i + '" aria-label="Bỏ món này">×</button></div>';
  }
  function docDo(f) { return [].map.call(f.querySelectorAll('.do-r'), function (r) { return { ten: r.querySelector('[data-f=dten]').value.trim(), sl: +r.querySelector('[data-f=dsl]').value }; }).filter(function (x) { return x.ten; }); }
  function chuoiDo(ds) { return ds.map(function (x) { return esc(x.ten) + ' <b>×' + x.sl + '</b>'; }).join(' · '); }
  function dmy(iso) { return iso ? dm(iso) + '/' + iso.slice(0, 4) : '—'; }
  function muonTra(el, kieu) {
    var o = khoi(el, 'mt', 'muonTra', {}, function (oo) { veMt(oo, kieu); });
    o.kieu = kieu;
    ganSuKien(el, function (b) { suKienMt(o, b); });
  }
  function veMt(o, kieu) {
    var d = o.d, toi = d.toi, laTV = d.laThanhVien || d.laQL, f = o.mo.form;
    var dl = '<datalist id="dmTS">' + d.danhMuc.map(function (x) { return '<option value="' + esc(x.ten) + '">' + esc(x.loai + ' · ' + x.sl + ' ' + x.dvt + (x.viTri ? ' · ' + x.viTri : '')) + '</option>'; }).join('') + '</datalist>';
    var tv = function (ten, chon) { return '<select data-f="' + ten + '">' + d.thanhVien.map(function (x) { return '<option' + (x === chon ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>'; };
    var ds = kieu === 've' ? d.muonVe : d.choMuon, html = '';
    if (kieu === 've') {
      var formVe = f === 'moi' ? '<div class="form" data-form="ve"><label>Nguồn<select data-f="nguon">' + d.nguon.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select></label>' +
        '<label class="rong">Chương trình / mục đích *<input data-f="md" maxlength="300" placeholder="Ví dụ: Ngày hội Tân sinh viên"></label>' +
        '<label class="ca">Link giấy đề nghị (bắt buộc khi mượn Phòng Tổ chức - Hành chính)<input data-f="gdn" maxlength="500" placeholder="https://drive.google.com/…"></label>' +
        '<label class="rong">Người liên hệ bên cho mượn (bắt buộc với KTX)<input data-f="lh" maxlength="120"></label><label>SĐT liên hệ<input data-f="sdt" maxlength="30" inputmode="tel"></label>' +
        '<label>Người đi mượn' + tv('nguoi', toi) + '</label><label>Ngày mượn<input type="date" data-f="ngay" value="' + d.homNay + '"></label><label>Hạn trả<input type="date" data-f="han"></label>' +
        '<div class="ca"><div class="mo-ta" style="margin-bottom:4px">Danh sách đồ mượn *</div><div class="do-ds">' + doRow({}, 0) + '</div><button type="button" class="b2" data-hd="themDo">+ Thêm món</button></div>' +
        '<label class="ca">Ghi chú<input data-f="gc" maxlength="500"></label>' +
        '<button type="button" class="b1" data-hd="taoVe">Lưu lượt mượn</button><button type="button" class="b3" data-hd="dong">Đóng</button></div>' : '';
      var dong = function (x) {
        var nut = '', m = o.mo[x.id];
        if (x.trangThai === 'Đang mượn' && laTV) nut = '<button type="button" class="b1" data-hd="moTra" data-t="' + esc(x.id) + '">Ghi đã trả</button>' +
          ((x.boi === toi || x.nguoiMuon === toi || d.laQL) ? '<button type="button" class="b3" data-hd="huyVe" data-t="' + esc(x.id) + '">Huỷ</button>' : '');
        var form = m === 'tra' ? '<div class="form"><label>Ngày trả<input type="date" data-f="ngay" value="' + d.homNay + '"></label><label>Người trả' + tv('nguoi', toi) + '</label>' +
          '<label>Tình trạng<select data-f="tt"><option>Đủ, bình thường</option><option>Thiếu</option><option>Có món hư hỏng</option></select></label>' +
          '<label class="rong">Ghi chú (món thiếu / hỏng…)<input data-f="gc" maxlength="300"></label>' +
          '<button type="button" class="b1" data-hd="tra" data-t="' + esc(x.id) + '">Xác nhận đã trả</button><button type="button" class="b3" data-hd="dong">Đóng</button></div>' : '';
        return '<div class="dong' + (x.trangThai !== 'Đang mượn' ? ' qua' : '') + '"><div class="ng"><b>' + dm(x.ngayMuon) + '</b><span>→ ' + dm(x.hanTra) + '</span></div>' +
          '<div><div style="margin-bottom:4px">' + pillTT(x.trangThai) + (x.quaHan ? ' <span class="pill p-bad">Quá hạn trả</span>' : '') + ' <span class="mo-ta">' + esc(x.nguon) + '</span></div>' +
          '<b>' + esc(x.mucDich) + '</b><div style="margin-top:3px">' + chuoiDo(x.do) + '</div>' +
          '<div class="mo-ta">Người mượn: ' + esc(x.nguoiMuon) + (x.lienHe ? ' · liên hệ: ' + esc(x.lienHe) + (x.sdt ? ' (' + esc(x.sdt) + ')' : '') : '') + (x.gdn ? ' · <a href="' + esc(x.gdn) + '" target="_blank" rel="noopener">giấy đề nghị ↗</a>' : '') + '</div>' +
          (x.trangThai === 'Đã trả' ? '<div class="mo-ta">Đã trả ' + dmy(x.ngayTra) + ' · ' + esc(x.nguoiTra) + ' · ' + esc(x.tinhTrang) + '</div>' : '') + (x.ghiChu ? '<div class="mo-ta">' + linkHoa(x.ghiChu) + '</div>' : '') +
          '</div><div class="nut">' + nut + '</div>' + form + '</div>';
      };
      var dang = ds.filter(function (x) { return x.trangThai === 'Đang mượn'; }), cu = ds.filter(function (x) { return x.trangThai !== 'Đang mượn'; });
      html = '<div class="khung"><h3>Mượn về — Ban mượn tài sản của đơn vị khác</h3><div class="mo-ta">Mượn Phòng Tổ chức - Hành chính cho chương trình: kèm giấy đề nghị. Mượn thêm dụng cụ ở Ký túc xá: không có giấy tờ, ghi rõ người liên hệ và SĐT. Trả xong thì ghi tình trạng khi trả.</div>' +
        (laTV && f !== 'moi' ? '<div style="margin-top:8px"><button type="button" class="b1" data-hd="moMoi">+ Ghi lượt mượn</button></div>' : '') + formVe +
        '<div style="margin-top:8px">' + (dang.length ? dang.map(dong).join('') : '<div class="trong-k">Không có đồ nào đang mượn.</div>') + '</div>' +
        (cu.length ? '<details><summary>Đã trả / đã huỷ (' + cu.length + ')</summary>' + cu.map(dong).join('') + '</details>' : '') + '</div>';
    } else {
      var sua = f && f !== 'moi' ? ds.filter(function (x) { return x.id === f; })[0] : null, v0 = sua || {};
      var formCho = f ? '<div class="form" data-form="cho"><label class="rong">Đơn vị mượn *<input data-f="dv" maxlength="150" value="' + esc(v0.donVi || '') + '" placeholder="CLB, Liên chi đoàn, phòng ban…"></label>' +
        '<label class="rong">Người đại diện *<input data-f="dd" maxlength="120" value="' + esc(v0.daiDien || '') + '"></label><label>SĐT<input data-f="sdt" maxlength="30" inputmode="tel" value="' + esc(v0.sdt || '') + '"></label>' +
        '<label class="ca">Mục đích *<input data-f="md" maxlength="300" value="' + esc(v0.mucDich || '') + '"></label>' +
        '<label class="ca">Link giấy đề nghị của đơn vị mượn *<input data-f="gdn" maxlength="500" value="' + esc(v0.gdn || '') + '" placeholder="https://drive.google.com/…"></label>' +
        '<label>Ngày giao dự kiến<input type="date" data-f="ngay" value="' + (v0.ngayGiaoDk || d.homNay) + '"></label><label>Hạn trả<input type="date" data-f="han" value="' + (v0.hanTra || '') + '"></label>' +
        '<div class="ca"><div class="mo-ta" style="margin-bottom:4px">Danh sách đồ cho mượn *</div><div class="do-ds">' + ((v0.do && v0.do.length ? v0.do : [{}]).map(doRow).join('')) + '</div><button type="button" class="b2" data-hd="themDo">+ Thêm món</button></div>' +
        '<label class="ca">Ghi chú<input data-f="gc" maxlength="500" value="' + esc(v0.ghiChu || '') + '"></label>' +
        '<button type="button" class="b1" data-hd="taoCho" data-t="' + esc(sua ? sua.id : '') + '">' + (d.laQL ? 'Lưu (duyệt luôn)' : 'Gửi duyệt') + '</button><button type="button" class="b3" data-hd="dong">Đóng</button>' +
        '<span class="mo-ta ca">' + (d.laQL ? 'Quản lý tạo thì yêu cầu được duyệt luôn.' : d.laTN || !d.coTN ? 'Yêu cầu gửi quản lý duyệt.' : 'Yêu cầu gửi phụ trách chính mảng CSVC duyệt, sau đó đến quản lý.') + '</span></div>' : '';
      var dongC = function (x) {
        var nut = '', m = o.mo[x.id], tt = x.trangThai;
        if (duocDuyet(d, tt)) nut += '<button type="button" class="b1" data-hd="moDuyetC" data-t="' + esc(x.id) + '">Xem & duyệt</button>';
        if ((tt === TT2.TRA_TN || tt === TT2.TRA_QL) && (x.nguoiTao === toi || d.laTN || d.laPhuTrach || d.laQL)) nut += '<button type="button" class="b1" data-hd="moSua" data-t="' + esc(x.id) + '">Sửa & gửi lại</button>';
        if (tt === TT2.DUYET && laTV) nut += '<button type="button" class="b1" data-hd="moGiao" data-t="' + esc(x.id) + '">Ghi đã giao</button>';
        if (tt === 'Đang cho mượn' && laTV) nut += '<button type="button" class="b1" data-hd="moNhan" data-t="' + esc(x.id) + '">Ghi đã nhận lại</button>';
        if ([TT2.CHO_TN, TT2.CHO_QL, TT2.TRA_TN, TT2.TRA_QL, TT2.DUYET].indexOf(tt) > -1 && (x.nguoiTao === toi || d.laQL)) nut += '<button type="button" class="b3" data-hd="huyCho" data-t="' + esc(x.id) + '">Huỷ</button>';
        var form = m === 'duyet' ? formDuyet(x.id)
          : m === 'giao' || m === 'nhan' ? '<div class="form"><label>' + (m === 'giao' ? 'Ngày giao' : 'Ngày nhận lại') + '<input type="date" data-f="ngay" value="' + d.homNay + '"></label>' +
            '<label class="rong">' + (m === 'giao' ? 'Tình trạng lúc giao' : 'Tình trạng khi trả *') + '<input data-f="tt" maxlength="300" value="' + (m === 'giao' ? 'Bình thường' : '') + '" placeholder="Đủ, bình thường / thiếu… / hỏng…"></label>' +
            '<button type="button" class="b1" data-hd="' + m + '" data-t="' + esc(x.id) + '">Xác nhận</button><button type="button" class="b3" data-hd="dong">Đóng</button></div>' : '';
        var xong = tt === 'Đã trả' || tt === TT2.HUY;
        return '<div class="dong' + (xong ? ' qua' : '') + '"><div class="ng"><b>' + dm(x.ngayGiao || x.ngayGiaoDk) + '</b><span>→ ' + dm(x.hanTra) + '</span></div>' +
          '<div><div style="margin-bottom:4px">' + pillTT(tt) + (x.quaHan ? ' <span class="pill p-bad">Quá hạn trả</span>' : '') + '</div>' +
          '<b>' + esc(x.donVi) + '</b> · ' + esc(x.daiDien) + (x.sdt ? ' (' + esc(x.sdt) + ')' : '') + ' · ' + esc(x.mucDich) +
          '<div style="margin-top:3px">' + chuoiDo(x.do) + '</div>' +
          '<div class="mo-ta">' + (x.gdn ? '<a href="' + esc(x.gdn) + '" target="_blank" rel="noopener">Giấy đề nghị ↗</a> · ' : '') + 'Tạo bởi ' + esc(x.nguoiTao) + ' · ' + esc(x.luc) + '</div>' +
          ((tt === TT2.TRA_TN || tt === TT2.TRA_QL) ? '<div class="canh">' + esc(x.ghiChuDuyet || 'Bị trả lại') + '</div>'
            : (x.tnDuyet || x.qlDuyet) ? '<div class="mo-ta">' + [x.tnDuyet && 'Phụ trách: ' + esc(x.tnDuyet), x.qlDuyet && 'Quản lý: ' + esc(x.qlDuyet)].filter(Boolean).join(' · ') + '</div>' : '') +
          (x.ngayGiao ? '<div class="mo-ta">Đã giao ' + dmy(x.ngayGiao) + ' · ' + esc(x.nguoiGiao) + ' · ' + esc(x.tinhTrangGiao) + '</div>' : '') +
          (x.ngayNhan ? '<div class="mo-ta">Đã nhận lại ' + dmy(x.ngayNhan) + ' · ' + esc(x.nguoiNhan) + ' · ' + esc(x.tinhTrang) + '</div>' : '') +
          '</div><div class="nut">' + nut + '</div>' + form + '</div>';
      };
      var nhom = [['Cần duyệt', function (x) { return x.trangThai === TT2.CHO_TN || x.trangThai === TT2.CHO_QL; }], ['Bị trả lại', function (x) { return x.trangThai === TT2.TRA_TN || x.trangThai === TT2.TRA_QL; }],
        ['Đã duyệt, chờ giao', function (x) { return x.trangThai === TT2.DUYET; }], ['Đang cho mượn', function (x) { return x.trangThai === 'Đang cho mượn'; }]];
      var cu2 = ds.filter(function (x) { return x.trangThai === 'Đã trả' || x.trangThai === TT2.HUY; });
      html = '<div class="khung"><h3>Cho mượn — đơn vị khác mượn tài sản của Ban</h3><div class="mo-ta">Đơn vị mượn phải có giấy đề nghị. Yêu cầu được duyệt 2 cấp (phụ trách chính → quản lý) rồi mới giao đồ; khi nhận lại ghi tình trạng.' +
        (d.truongNhom.length ? ' Phụ trách chính duyệt cấp 1: <b>' + esc(d.truongNhom.join(', ')) + '</b>.' : '') + '</div>' +
        (laTV && !f ? '<div style="margin-top:8px"><button type="button" class="b1" data-hd="moMoi">+ Tạo yêu cầu cho mượn</button></div>' : '') + (f === 'moi' ? formCho : '') +
        nhom.map(function (g) { var a = ds.filter(g[1]); return a.length ? '<div class="nhom-t">' + g[0] + ' (' + a.length + ')</div>' + a.map(function (x) { return dongC(x) + (sua && sua.id === x.id ? formCho : ''); }).join('') : ''; }).join('') +
        (ds.length - cu2.length ? '' : '<div class="trong-k">Không có yêu cầu cho mượn nào đang mở.</div>') +
        (cu2.length ? '<details><summary>Đã trả / đã huỷ (' + cu2.length + ')</summary>' + cu2.map(dongC).join('') + '</details>' : '') + '</div>';
    }
    o.el.innerHTML = '<div class="hd">' + dl + html + (d.link ? '<div class="mo-ta" style="margin:-4px 0 10px"><a href="' + esc(d.link) + '" target="_blank" rel="noopener">Mở sheet mượn trả ↗</a> · danh mục tài sản ở tab đầu của sheet này.</div>' : '') + '</div>';
  }
  function suKienMt(o, b) {
    var k = b.dataset.hd, t = b.dataset.t, dong = b.closest('.dong') || b.closest('.form'), d = o.d;
    var q = function (sel) { var x = (b.closest('.form') || dong).querySelector('[data-f=' + sel + ']'); return x ? x.value.trim() : ''; };
    if (k === 'moMoi') { o.mo = { form: 'moi' }; o.ve(); return; }
    if (k === 'moSua') { o.mo = { form: t }; o.ve(); return; }
    if (k === 'dong') { o.mo = {}; o.ve(); return; }
    if (k === 'themDo') { var w = b.parentNode.querySelector('.do-ds'); w.insertAdjacentHTML('beforeend', doRow({}, w.children.length)); w.lastChild.querySelector('input').focus(); return; }
    if (k === 'boDo') { var r = b.closest('.do-r'); if (r.parentNode.children.length > 1) r.remove(); else r.querySelector('input').value = ''; return; }
    var m = { moTra: 'tra', moDuyetC: 'duyet', moGiao: 'giao', moNhan: 'nhan' }[k];
    if (m) { o.mo = {}; o.mo[t] = m; o.ve(); return; }
    var fm = b.closest('.form');
    if (k === 'taoVe') {
      var dsDo = docDo(fm);
      if (!q('md')) { bao('Ghi chương trình / mục đích mượn.', true); return; }
      if (!dsDo.length) { bao('Thêm ít nhất 1 món đồ.', true); return; }
      if (!q('han')) { bao('Chọn hạn trả.', true); return; }
      return gui(o, 'luuMuonVe', { viec: 'tao', nguon: q('nguon'), mucDich: q('md'), gdn: q('gdn'), lienHe: q('lh'), sdt: q('sdt'), nguoiMuon: q('nguoi'), ngayMuon: q('ngay'), hanTra: q('han'), do: dsDo, ghiChu: q('gc') }, fm, 'Đã ghi lượt mượn').catch(function () {});
    }
    if (k === 'tra') return gui(o, 'luuMuonVe', { viec: 'tra', id: t, ngayTra: q('ngay'), nguoiTra: q('nguoi'), tinhTrang: q('tt') + (q('gc') ? ' — ' + q('gc') : ''), ghiChu: '' }, dong, 'Đã ghi trả đồ').catch(function () {});
    if (k === 'huyVe' || k === 'huyCho') {
      if (b.dataset.chac !== '1') { b.dataset.chac = '1'; b.textContent = 'Bấm lần nữa để huỷ'; setTimeout(function () { if (b.isConnected) { b.dataset.chac = ''; b.textContent = 'Huỷ'; } }, 3500); return; }
      return gui(o, k === 'huyVe' ? 'luuMuonVe' : 'luuChoMuon', { viec: 'huy', id: t }, dong, 'Đã huỷ').catch(function () {});
    }
    if (k === 'taoCho') {
      var dsC = docDo(fm);
      if (!q('dv') || !q('dd')) { bao('Ghi đơn vị mượn và người đại diện.', true); return; }
      if (!/^https?:\/\//.test(q('gdn'))) { bao('Dán link giấy đề nghị của đơn vị mượn.', true); return; }
      if (!dsC.length) { bao('Thêm ít nhất 1 món đồ.', true); return; }
      if (!q('han')) { bao('Chọn hạn trả.', true); return; }
      return gui(o, 'luuChoMuon', { viec: 'tao', id: t || '', donVi: q('dv'), daiDien: q('dd'), sdt: q('sdt'), mucDich: q('md'), gdn: q('gdn'), ngayGiaoDk: q('ngay'), hanTra: q('han'), do: dsC, ghiChu: q('gc') },
        fm, d.laQL ? 'Đã lưu yêu cầu cho mượn' : 'Đã gửi yêu cầu để duyệt').catch(function () {});
    }
    if (k === 'duyet') {
      var ok = b.dataset.ok === '1', gc = q('gcd');
      if (!ok && !gc) { bao('Ghi lý do / việc cần sửa khi trả lại.', true); return; }
      return gui(o, 'luuChoMuon', { viec: 'duyet', id: t, dongY: ok, ghiChu: gc }, dong, ok ? 'Đã duyệt' : 'Đã trả lại').catch(function () {});
    }
    if (k === 'giao') return gui(o, 'luuChoMuon', { viec: 'giao', id: t, ngay: q('ngay'), tinhTrang: q('tt') }, dong, 'Đã ghi giao đồ').catch(function () {});
    if (k === 'nhan') {
      if (!q('tt')) { bao('Ghi tình trạng khi nhận lại.', true); return; }
      return gui(o, 'luuChoMuon', { viec: 'nhanLai', id: t, ngay: q('ngay'), tinhTrang: q('tt') }, dong, 'Đã ghi nhận lại đồ').catch(function () {});
    }
  }

  /* ================= Công văn (chỉ xem — việc lưu làm trên Google Sheet) ================= */
  function congVan(el) {
    var o = khoi(el, 'cv', 'congVan', {}, veCv);
    ganSuKien(el, function (b) {
      if (b.dataset.hd === 'cvLoai') { o.loai = b.dataset.t; o.ve(); }
      if (b.dataset.hd === 'cvLoc') { o.loc = b.dataset.t; o.ve(); }
      if (b.dataset.hd === 'cvPdf') { o.hetPdf = !o.hetPdf; o.ve(); }
      if (b.dataset.hd === 'cvDocs') { o.hetDocs = !o.hetDocs; o.ve(); }
      if (b.dataset.hd === 'cvNhacDocs') chep(loiNhacDocs(o.d.di), 'Đã chép lời nhắc — dán vào nhóm chat');
      if (b.dataset.hd === 'vcv') {
        var ok = b.dataset.x !== '1';
        gui(o, 'luuViecCongVan', { ngay: b.dataset.n, ten: b.dataset.ten, loai: b.dataset.l, xong: ok, ve: 'congVan' }, b.closest('.cv-r'), ok ? 'Đã đánh dấu đã lưu' : 'Đã bỏ đánh dấu').catch(function () {});
      }
    });
  }
  function soCv(n) { return n < 10 ? '0' + n : String(n); }
  // Công văn đi chưa có file Docs — dùng chung cho tab Công văn (CSDL) và trang Nghiệp vụ; nút chép lời nhắc gửi nhóm chat
  function loiNhacDocs(di) {
    return '📌 Nhắc bổ sung file Docs cho công văn đi (cột Docs trên sheet công văn đi còn trống):\n' +
      di.chuaDocs.map(function (x) { return '- Số ' + x.so + (x.ngay ? ' (' + dmy(x.ngay) + ')' : '') + ': ' + x.trichYeu + (x.soan ? ' — soạn: ' + x.soan : ''); }).join('\n') +
      '\nAi soạn văn bản nào thì gửi file Docs giúp CSDL lưu nhé. Cảm ơn mọi người!';
  }
  function khungChuaDocs(di, o) {
    var ds = di.chuaDocs || [];
    if (!ds.length) return '<div class="khung"><h3>File Docs công văn đi</h3><div class="trong-k">Công văn đi nào cũng đã có file Docs. 👍</div></div>';
    return '<div class="khung"><h3>Chưa có file Docs (' + ds.length + ')</h3><div class="mo-ta">Công văn đã có tên nhưng cột Docs trên sheet còn trống (trừ dòng ghi "không lưu"). Người soạn (thường là Nghiệp vụ) gửi file, CSDL lưu vào folder rồi ghi vào cột Docs.</div>' +
      ds.slice(0, o.hetDocs ? 999 : 8).map(function (x) {
        return '<div class="cv-r"><b>' + esc(x.so) + '</b><span>' + esc(x.trichYeu) + '<small>' + [x.ngay && dmy(x.ngay), x.soan && 'soạn: ' + esc(x.soan), x.ky && 'ký: ' + esc(x.ky), 'dòng ' + x.dong].filter(Boolean).join(' · ') + '</small></span><small><em>chưa Docs</em>' + (x.pdf ? '' : ' · <em>chưa PDF</em>') + '</small></div>';
      }).join('') +
      '<div class="nut" style="justify-content:flex-start;margin-top:8px"><button type="button" class="b1" data-hd="cvNhacDocs">📋 Chép lời nhắc</button>' +
      (ds.length > 8 ? '<button type="button" class="b3" data-hd="cvDocs">' + (o.hetDocs ? 'Thu gọn' : 'Xem tất cả ' + ds.length + ' công văn') + '</button>' : '') + '</div></div>';
  }
  // Trang Nghiệp vụ: số công văn đi mới nhất + số tiếp theo + công văn thiếu Docs (dữ liệu congVanDi, chỉ đọc)
  function cvNv(el) {
    var o = khoi(el, 'cvNv', 'congVanDi', {}, function (o) {
      var di = o.d.di || {}, lk = o.d.lienKet || {};
      if (di.loi) { o.el.innerHTML = '<div class="hd"><div class="khung"><h3>Công văn đi</h3><div class="canh">' + esc(di.loi) + '</div></div></div>'; return; }
      var m = di.moiNhat;
      o.el.innerHTML = '<div class="hd"><div class="khung"><h3>Công văn đi</h3><div class="mo-ta">Đọc từ sheet công văn đi (tab ' + esc(di.tab) + '), cập nhật mỗi 10 phút.' +
        (lk.cvDi ? ' <a href="' + esc(lk.cvDi) + '" target="_blank" rel="noopener">Mở sheet ↗</a>' : '') + (lk.cvDiFolder ? ' · <a href="' + esc(lk.cvDiFolder) + '" target="_blank" rel="noopener">Folder ↗</a>' : '') + '</div>' +
        '<div class="tiles" style="margin-top:10px"><div class="tile chinh"><span>Số mới nhất đã lấy</span><b>' + (m ? esc(m.so) : '—') + '</b><small>' + (m ? (m.trichYeu ? esc(m.trichYeu.slice(0, 90)) : '<em>chưa có tên</em>') + (m.ngay ? ' · ' + dmy(m.ngay) : '') : 'Chưa có công văn nào') + '</small></div>' +
        '<div class="tile"><span>Số tiếp theo</span><b>' + soCv(di.soTiep) + '</b><small>hỏi CSDL trước khi lấy số</small></div>' +
        '<div class="tile' + (di.soChuaDocs ? ' xau' : '') + '"><span>Chưa có file Docs</span><b>' + di.soChuaDocs + '</b><small>công văn cần gửi file</small></div></div></div>' +
        khungChuaDocs(di, o) + '</div>';
    });
    ganSuKien(el, function (b) {
      if (b.dataset.hd === 'cvDocs') { o.hetDocs = !o.hetDocs; o.ve(); }
      if (b.dataset.hd === 'cvNhacDocs') chep(loiNhacDocs(o.d.di), 'Đã chép lời nhắc — dán vào nhóm chat');
    });
  }
  // Việc lưu công văn theo ca trực: mỗi ngày trực của người có tên trong mảng lưu công văn đi / đến
  function veCaTruc(o) {
    var d = o.d, ds = d.caTruc || [];
    if (d.loiCaTruc) return '<div class="khung"><h3>Lưu công văn theo ca trực</h3><div class="canh">' + esc(d.loiCaTruc) + '</div></div>';
    var nut = function (v, l) {
      var can = l === 'di' ? v.canDi : v.canDen, xong = l === 'di' ? v.xongDi : v.xongDen, ten = l === 'di' ? 'đi' : 'đến';
      if (!can) return '';
      var duoc = !(v.ngay > d.homNay) && (v.ten === d.toi || d.laQLCv);
      return duoc ? '<button type="button" class="' + (xong ? 'b3' : 'b2') + '" data-hd="vcv" data-n="' + v.ngay + '" data-ten="' + esc(v.ten) + '" data-l="' + l + '" data-x="' + (xong ? 1 : 0) + '">' + (xong ? '✓ Đã lưu CV ' + ten : 'Lưu CV ' + ten) + '</button>'
        : '<span class="pill ' + (xong ? 'p-mo' : v.qua ? 'p-bad' : 'p-khoa') + '">' + (xong ? '✓ ' : '') + 'CV ' + ten + '</span>';
    };
    var sap = ds.filter(function (v) { return !v.qua; }), qua = ds.filter(function (v) { return v.qua; }).reverse();
    var dong = function (v) {
      return '<div class="cv-r' + (v.homNay ? ' nay-r' : '') + '"><b>' + THU[thu(v.ngay)] + ' ' + dm(v.ngay) + (v.homNay ? ' · hôm nay' : '') + '</b><span>' + esc(v.ten) +
        '<small>ca ' + esc(v.ca.join(', ')) + (v.boi && (v.xongDi || v.xongDen) ? ' · ' + esc(v.boi) + ' ' + esc(v.luc) : '') + (v.qua && !v.xong ? ' · <em>chưa xong</em>' : '') + '</small></span>' +
        '<span class="cho">' + nut(v, 'di') + nut(v, 'den') + '</span></div>';
    };
    var tre = qua.filter(function (v) { return !v.xong; }).length;
    return '<div class="khung"><h3>Lưu công văn theo ca trực' + (tre ? ' <span class="pill p-bad">' + tre + ' ca chưa xong</span>' : '') + '</h3>' +
      '<div class="mo-ta">Ai có tên trong mảng "Lưu công văn đi" / "Lưu công văn đến" thì mỗi ngày trực tự có việc cập nhật công văn mới vào sheet. Làm xong bấm nút để đánh dấu.</div>' +
      (sap.length ? sap.map(dong).join('') : '<div class="trong-k">Chưa có ca trực nào sắp tới của người lưu công văn.</div>') +
      (qua.length ? '<details' + (tre ? ' open' : '') + '><summary>14 ngày qua (' + qua.length + ' ca)</summary>' + qua.map(dong).join('') + '</details>' : '') + '</div>';
  }
  function veCv(o) {
    var d = o.d, lk = d.lienKet || {}; o.loai = o.loai || 'di';
    var nutLk = [['cvDi', 'Sheet công văn đi'], ['cvDiFolder', 'Folder công văn đi'], ['cvDen', 'Sheet công văn đến'], ['cvDenFolder', 'Folder công văn đến']].map(function (x) {
      return lk[x[0]] ? '<a class="lk" href="' + esc(lk[x[0]]) + '" target="_blank" rel="noopener">' + x[1] + ' ↗</a>' : ''; }).join('');
    var seg = '<div class="seg" role="group" aria-label="Loại công văn"><button type="button" data-hd="cvLoai" data-t="di" aria-pressed="' + (o.loai === 'di') + '">Công văn đi</button>' +
      '<button type="button" data-hd="cvLoai" data-t="den" aria-pressed="' + (o.loai === 'den') + '">Công văn đến</button></div>';
    var loi = function (x) { return '<div class="canh">' + esc(x.loi) + '</div>'; };
    var body = '';
    if (o.loai === 'di') {
      var di = d.di || {};
      body = di.loi ? loi(di) :
        '<div class="tiles"><div class="tile chinh"><span>Số công văn tiếp theo</span><b>' + soCv(di.soTiep) + '</b><small>Ví dụ: ' + soCv(di.soTiep) + '-KH/ĐTN · số gần nhất ' + soCv(di.soTiep - 1) + ' · tab ' + esc(di.tab) + '</small></div>' +
        '<div class="tile"><span>Đã lưu tháng này</span><b>' + di.thangNay + '</b><small>' + di.tong + ' công văn trong nhiệm kỳ</small></div>' +
        '<div class="tile' + (di.chuaTen.length ? ' xau' : '') + '"><span>Đã lấy số, chưa có tên</span><b>' + di.chuaTen.length + '</b><small>người nhận thông tin điền tên</small></div>' +
        '<div class="tile' + (di.soChuaPdf ? ' xau' : '') + '"><span>Chưa có file PDF</span><b>' + di.soChuaPdf + '</b><small>bản mềm cần lưu vào folder</small></div>' +
        '<div class="tile' + (di.soChuaDocs ? ' xau' : '') + '"><span>Chưa có file Docs</span><b>' + (di.soChuaDocs || 0) + '</b><small>nhắc người soạn gửi file</small></div></div>' +
        '<div class="khung quy"><h3>Quy trình lưu công văn đi</h3><ol><li>Người ban hành điền thẳng trên sheet, hoặc hỏi thành viên số tiếp theo (xem ô bên trên) rồi lấy số đó.</li>' +
        '<li>Thành viên nhận thông tin điền <b>tên (trích yếu)</b> công văn vào đúng dòng số.</li><li>Lưu <b>bản cứng</b> (bản in) vào tập và <b>bản mềm</b> (PDF) vào folder công văn đi, ghi tên file ở cột PDF.</li>' +
        '<li>Công văn có <b>chữ ký thầy Hiệu trưởng</b>: bản gốc lưu tập riêng, in 1 bản scan lưu vào tập chung.</li></ol></div>' +
        (di.chuaTen.length ? '<div class="khung"><h3>Đã lấy số nhưng chưa có tên</h3><div class="cho" style="margin-top:6px">' + di.chuaTen.map(function (x) { return '<span class="ten">Số ' + esc(x.so) + '</span>'; }).join('') + '</div></div>' : '') +
        (di.chuaPdf.length ? '<div class="khung"><h3>Chưa có file PDF (' + di.chuaPdf.length + ')</h3><div class="mo-ta">Công văn đã có tên nhưng cột PDF còn trống (trừ dòng ghi "không lưu"). Lưu bản mềm vào folder rồi ghi tên file ở cột PDF.</div>' +
          di.chuaPdf.slice(0, o.hetPdf ? 999 : 10).map(function (x) { return '<div class="cv-r"><b>' + esc(x.so) + '</b><span>' + esc(x.trichYeu) + '<small>' + [x.ngay && dmy(x.ngay), x.soan && 'soạn: ' + esc(x.soan), x.ky && 'ký: ' + esc(x.ky), 'dòng ' + x.dong].filter(Boolean).join(' · ') + '</small></span><small><em>chưa PDF</em></small></div>'; }).join('') +
          (di.chuaPdf.length > 10 ? '<button type="button" class="b3" data-hd="cvPdf" style="margin-top:8px">' + (o.hetPdf ? 'Thu gọn' : 'Xem tất cả ' + di.chuaPdf.length + ' công văn') + '</button>' : '') + '</div>' : '') +
        khungChuaDocs(di, o) +
        '<div class="khung"><h3>Công văn đi gần đây</h3>' + di.ganDay.map(function (x) {
          return '<div class="cv-r"><b>' + esc(x.so) + '</b><span>' + esc(x.trichYeu) + '<small>' + [x.ngay && dmy(x.ngay), x.soan && 'soạn: ' + esc(x.soan), x.ky && 'ký: ' + esc(x.ky), x.trang && x.trang + ' trang'].filter(Boolean).join(' · ') + '</small></span>' +
            '<small>' + (x.pdf ? 'PDF ✓' : '<em>chưa PDF</em>') + '</small></div>'; }).join('') + '</div>';
    } else {
      var den = d.den || {}; o.loc = o.loc || '';
      var ds = den.loi ? [] : den.ganDay.filter(function (x) { return !o.loc || x.loai === o.loc; });
      body = den.loi ? loi(den) :
        '<div class="tiles">' + den.loai.map(function (l) { return '<div class="tile"><span>' + esc(l.ten) + '</span><b>' + l.thangNay + '</b><small>tháng này · ' + l.tong + ' trong nhiệm kỳ</small></div>'; }).join('') + '</div>' +
        '<div class="khung quy"><h3>Quy trình lưu công văn đến</h3><ol><li>Công văn được gửi đến email — thành viên phụ trách cập nhật thông tin vào sheet, đúng tab loại: <b>Trong trường</b> (phòng ban trong trường), <b>Ngoài trường</b> (ĐHĐN, tổ chức khác), <b>CLB - Đội - Nhóm</b>.</li>' +
        '<li>Lưu bản mềm (PDF) vào folder công văn đến, ghi tên file ở cột LINK. Một số trường hợp có bản cứng thì lưu thêm vào tập.</li></ol></div>' +
        (den.chuaLink.length ? '<div class="khung"><h3>Chưa ghi file / link</h3>' + den.chuaLink.map(function (x) { return '<div class="cv-r"><b>' + esc(x.so || '—') + '</b><span>' + esc(x.trichYeu) + '<small>' + esc(x.loai) + ' · ' + esc(x.donVi) + '</small></span><small>' + (x.ngay ? dmy(x.ngay) : '') + '</small></div>'; }).join('') + '</div>' : '') +
        '<div class="khung"><h3>Công văn đến gần đây</h3><div class="seg" role="group" aria-label="Lọc theo loại"><button type="button" data-hd="cvLoc" data-t="" aria-pressed="' + (!o.loc) + '">Tất cả</button>' +
        den.loai.map(function (l) { return '<button type="button" data-hd="cvLoc" data-t="' + esc(l.ten) + '" aria-pressed="' + (o.loc === l.ten) + '">' + esc(l.ten) + '</button>'; }).join('') + '</div>' +
        (ds.length ? ds.map(function (x) { return '<div class="cv-r"><b>' + esc(x.so || '—') + '</b><span>' + esc(x.trichYeu) + '<small>' + esc(x.donVi) + ' · ' + esc(x.loai) + (x.trang ? ' · ' + esc(x.trang) + ' trang' : '') + '</small></span><small>' + (x.ngay ? dmy(x.ngay) : '') + '</small></div>'; }).join('') : '<div class="trong-k">Chưa có công văn.</div>') + '</div>';
    }
    o.el.innerHTML = '<div class="hd"><div class="khung"><h3>Công văn</h3><div class="mo-ta">Việc lưu công văn vẫn làm trên Google Sheet — dashboard chỉ đọc để xem nhanh và nhắc những dòng còn thiếu (cập nhật mỗi 5 phút).</div>' +
      (nutLk ? '<div class="cho" style="margin-top:8px">' + nutLk + '</div>' : '<div class="canh">Chưa có link sheet / folder công văn. Quản lý dán ở trang Cài đặt → Liên kết nhóm CSDL - CSVC.</div>') + seg + '</div>' + body + veCaTruc(o) + '</div>';
  }

  /* ================= Họp tháng ================= */
  function hopNhom(el, nhom) {
    var o = khoi(el, 'hop:' + nhom, 'hopNhom', { nhom: nhom }, veHop);
    o.nhom = nhom;
    ganSuKien(el, function (b) { suKienHop(o, b); });
  }
  function veHop(o) {
    var d = o.d;
    var the = function (t) {
      var la = t.thang === d.thangNay, qua = t.thang < d.thangNay;
      var nd = t.ngay ? '<b>' + THU[thu(t.ngay)] + ', ' + dm(t.ngay) + ' lúc ' + esc(t.gio) + '</b> · ' + linkHoa(t.diaDiem) +
        (t.noiDung ? '<div style="margin-top:4px;white-space:pre-line">' + esc(t.noiDung) + '</div>' : '') + '<div class="mo-ta" style="margin-top:3px">Đăng ký bởi ' + esc(t.nguoi) + ' · ' + esc(t.luc) + '</div>'
        : '<span class="mo-ta">' + (qua ? 'Không có lịch họp.' : 'Chưa đăng ký lịch họp.') + '</span>';
      var nut = '';
      if (d.suaDuoc && !qua) nut = '<button type="button" class="' + (t.ngay ? 'b3' : 'b1') + '" data-hd="mo" data-t="' + t.thang + '">' + (t.ngay ? 'Sửa' : 'Đăng ký lịch họp') + '</button>' +
        (t.ngay ? '<button type="button" class="b3 do" data-hd="xoa" data-t="' + t.thang + '">Xoá</button>' : '');
      var form = o.mo[t.thang] ? '<div class="form"><label>Ngày<input type="date" data-f="ngay" min="' + t.thang + '-01" max="' + cuoiThang(t.thang) + '" value="' + (t.ngay || '') + '"></label>' +
        '<label>Giờ<input type="time" data-f="gio" value="' + esc(t.gio || '19:30') + '"></label>' +
        '<label class="rong">Địa điểm / link họp online<input data-f="dd" maxlength="150" value="' + esc(t.diaDiem || '') + '" placeholder="Ví dụ: Văn phòng Đoàn, Google Meet…"></label>' +
        '<label class="ca">Nội dung họp<textarea data-f="nd" maxlength="1000" placeholder="Tổng kết tháng, kế hoạch tháng sau…">' + esc(t.noiDung || '') + '</textarea></label>' +
        '<button type="button" class="b1" data-hd="luu" data-t="' + t.thang + '">Lưu lịch họp</button><button type="button" class="b3" data-hd="dong" data-t="' + t.thang + '">Đóng</button></div>' : '';
      return '<div class="dong' + (qua && !t.ngay ? ' qua' : '') + (la ? ' nay' : '') + '"><div class="ng"><b>' + thangChu(t.thang).replace('Tháng ', 'T') + '</b><span>' + (la ? 'tháng này' : '') + '</span></div>' +
        '<div>' + nd + '</div><div class="nut">' + nut + '</div>' + form + hopDd(o, t) + '</div>';
    };
    var nay = d.thang.filter(function (t) { return t.thang >= d.thangNay; }).reverse(), qua = d.thang.filter(function (t) { return t.thang < d.thangNay; });
    o.el.innerHTML = '<div class="hd"><div class="khung"><h3>Lịch họp tháng của nhóm</h3><div class="mo-ta">' +
      (d.suaDuoc ? 'Trưởng nhóm hoặc thành viên đại diện đăng ký lịch họp mỗi tháng để quản lý Ban nắm được.' : 'Lịch họp do nhóm đăng ký (chế độ xem).') + '</div>' +
      '<div style="margin-top:8px">' + nay.map(the).join('') + '</div>' +
      (qua.length ? '<details><summary>Các tháng trước</summary>' + qua.map(the).join('') + '</details>' : '') + '</div></div>';
  }
  // Điểm danh / checkout / báo cáo kết quả của buổi họp (26-hop-diem-danh.gs)
  function hopDd(o, t) {
    var d = o.d;
    if (!t.ngay || !t.mo) return '';
    var phut = function (h) { var p = String(h).split(':'); return +p[0] * 60 + +p[1]; };
    var hh = function (m) { m = Math.max(0, m); return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); };
    var homNay = t.ngay === d.homNay;
    if (t.mo === 'chuaToi' && !homNay) return '';
    var h = '<div class="hdd"><h4>Điểm danh buổi họp</h4>';
    if (t.mo === 'chuaToi') h += '<div class="mo-ta">Hôm nay họp lúc ' + esc(t.gio) + '. Mở điểm danh từ <b>' + hh(phut(t.gio) - (d.som || 30)) + '</b>.</div>';
    else {
      var dd = t.diemDanh || [];
      h += '<div class="mo-ta" style="margin-bottom:6px">Có mặt <b>' + dd.length + '</b> / ' + t.tongTv + ' thành viên</div><div class="tv">' +
        dd.map(function (x) {
          return '<span class="co" title="Vào ' + esc(x.vao) + (x.ra ? ' · ra ' + esc(x.ra) : ' · chưa checkout') + (x.tre ? ' · trễ ' + x.tre + ' phút' : '') + '">✓ ' + esc(x.ten) + ' · ' + esc(x.vao) + (x.ra ? '–' + esc(x.ra) : '') +
            (x.tre ? ' <span class="tre">+' + x.tre + '′</span>' : '') + '</span>';
        }).join('') +
        (t.daBatDau ? (t.chuaDiemDanh || []).map(function (n) { return '<span class="vang">' + (t.mo === 'qua' ? 'Vắng: ' : 'Chưa điểm danh: ') + esc(n) + '</span>'; }).join('') : '') + '</div>';
    }
    // nút của tôi
    var toi = t.toi, hang = '';
    if (d.laThanhVien && t.mo === 'mo') {
      if (!toi) hang = '<button type="button" class="b1" data-hd="vao" data-t="' + t.thang + '">Điểm danh vào họp</button>' +
        (phut(d.gio) > phut(t.gio) ? '<span class="tre">Đã quá giờ họp ' + (phut(d.gio) - phut(t.gio)) + ' phút</span>' : '');
      else if (!toi.ra) hang = '<span>Bạn vào lúc <b>' + esc(toi.vao) + '</b>' + (toi.tre ? ' <span class="tre">(trễ ' + toi.tre + ' phút)</span>' : '') + '</span>' +
        '<button type="button" class="b1" data-hd="ra" data-t="' + t.thang + '">Checkout</button>';
      else hang = '<span>Bạn vào <b>' + esc(toi.vao) + '</b>' + (toi.tre ? ' <span class="tre">(trễ ' + toi.tre + ' phút)</span>' : '') + ', checkout <b>' + esc(toi.ra) + '</b> ✓</span>';
    } else if (d.laThanhVien && toi) hang = '<span>Bạn vào <b>' + esc(toi.vao) + '</b>' + (toi.ra ? ', ra <b>' + esc(toi.ra) + '</b>' : '') + (toi.tre ? ' <span class="tre">(trễ ' + toi.tre + ' phút)</span>' : '') + '</span>';
    if (t.laPhuTrach && t.mo !== 'chuaToi' && !(o.mo['ra:' + t.thang] || o.mo['bc:' + t.thang])) hang += '<button type="button" class="b3" data-hd="bc" data-t="' + t.thang + '">' + (t.baoCao ? 'Sửa báo cáo' : 'Báo cáo kết quả') + '</button>';
    if (hang) h += '<div class="hang">' + hang + '</div>';
    // form báo cáo: khi phụ trách checkout (chưa có báo cáo) hoặc bấm Báo cáo / Sửa
    var laRa = o.mo['ra:' + t.thang], laBc = o.mo['bc:' + t.thang];
    if (laRa || laBc) {
      var bc = t.baoCao || {};
      h += '<div class="form"><div class="mo-ta" style="flex:1 1 100%">' + (laRa ? 'Bạn phụ trách nhóm nên khi checkout cần báo cáo kết quả cuộc họp.' : 'Báo cáo kết quả cuộc họp (quản lý xem được).') + '</div>' +
        '<label class="ca">Kết quả cuộc họp<textarea data-f="kq" maxlength="2000" placeholder="Đã bàn gì, chốt gì, ai làm gì, hạn khi nào…">' + esc(bc.ketQua || '') + '</textarea></label>' +
        '<label class="rong">Link biên bản (nếu có)<input data-f="lk" maxlength="300" value="' + esc(bc.link || '') + '" placeholder="https://docs.google.com/…"></label>' +
        '<button type="button" class="b1" data-hd="' + (laRa ? 'raGui' : 'bcGui') + '" data-t="' + t.thang + '">' + (laRa ? 'Gửi báo cáo + checkout' : 'Lưu báo cáo') + '</button><button type="button" class="b3" data-hd="dong" data-t="' + t.thang + '">Đóng</button></div>';
    }
    if (t.baoCao) h += '<div class="bc"><b>Kết quả cuộc họp</b> · ' + esc(t.baoCao.nguoi) + ', ' + esc(t.baoCao.luc) + (t.baoCao.link ? ' · ' + linkHoa(t.baoCao.link) : '') + '\n' + esc(t.baoCao.ketQua) + '</div>';
    else if (t.mo === 'qua') h += '<div class="hang"><span class="tre">Chưa có báo cáo kết quả cuộc họp</span>' + (t.phuTrach && t.phuTrach.length ? '<span class="mo-ta">(phụ trách: ' + esc(t.phuTrach.join(', ')) + ')</span>' : '') + '</div>';
    return h + '</div>';
  }
  function suKienHop(o, b) {
    var k = b.dataset.hd, t = b.dataset.t, dong = b.closest('.dong');
    var hop = (o.d.thang || []).filter(function (x) { return x.thang === t; })[0] || {};
    if (k === 'vao') return gui(o, 'hopDiemDanh', { nhom: o.nhom, thang: t, viec: 'vao' }, dong, 'Đã điểm danh vào họp').catch(function () {});
    if (k === 'ra') {
      if (hop.laPhuTrach && !hop.baoCao) { o.mo = {}; o.mo['ra:' + t] = 1; o.ve(); return; }
      return gui(o, 'hopDiemDanh', { nhom: o.nhom, thang: t, viec: 'ra' }, dong, 'Đã checkout').catch(function () {});
    }
    if (k === 'bc') { o.mo = {}; o.mo['bc:' + t] = 1; o.ve(); return; }
    if (k === 'raGui' || k === 'bcGui') {
      var kq = dong.querySelector('[data-f=kq]').value.trim(), lk = dong.querySelector('[data-f=lk]').value.trim();
      if (kq.length < 10) { bao('Ghi kết quả cuộc họp (ít nhất vài câu).', true); return; }
      return gui(o, 'hopDiemDanh', { nhom: o.nhom, thang: t, viec: k === 'raGui' ? 'ra' : 'baoCao', ketQua: kq, link: lk }, dong, k === 'raGui' ? 'Đã gửi báo cáo và checkout' : 'Đã lưu báo cáo').catch(function () {});
    }
    if (k === 'mo') { o.mo = {}; o.mo[t] = 1; o.ve(); return; }
    if (k === 'dong') { o.mo = {}; o.ve(); return; }
    if (k === 'xoa') {
      if (b.dataset.chac !== '1') { b.dataset.chac = '1'; b.textContent = 'Bấm lần nữa để xoá'; setTimeout(function () { if (b.isConnected) { b.dataset.chac = ''; b.textContent = 'Xoá'; } }, 3500); return; }
      return gui(o, 'luuHopNhom', { nhom: o.nhom, thang: t, viec: 'xoa' }, dong, 'Đã xoá lịch họp').catch(function () {});
    }
    if (k === 'luu') {
      var q = function (f) { return dong.querySelector('[data-f=' + f + ']').value.trim(); };
      if (!q('ngay')) { bao('Chọn ngày họp.', true); return; }
      if (!q('dd')) { bao('Ghi địa điểm họp.', true); return; }
      return gui(o, 'luuHopNhom', { nhom: o.nhom, thang: t, ngay: q('ngay'), gio: q('gio'), diaDiem: q('dd'), noiDung: dong.querySelector('[data-f=nd]').value }, dong, 'Đã lưu lịch họp').catch(function () {});
    }
  }

  /* Chương trình (tab ở trang mỗi nhóm) + Đánh giá (trang Nội vụ): dùng khối /chuong-trinh.js, nạp khi cần */
  function napCt(cb) {
    if (window.BDVCT) { cb(); return; }
    var s = document.querySelector('script[src^="/chuong-trinh.js"]');
    if (!s) { s = document.createElement('script'); s.src = '/chuong-trinh.js?v=2612311704'; document.head.appendChild(s); }
    s.addEventListener('load', cb);
  }
  function nhomTrang() { var m = location.pathname.match(/^\/(4t|nghiep-vu|csdl-csvc|noi-vu)\//); return m ? m[1] : ''; }
  function chuongTrinh(el) { el.innerHTML = '<div class="empty-box">Đang tải…</div>'; napCt(function () { BDVCT.gan(el, { che: 'nhom', nhom: nhomTrang() }); }); }
  function danhGia(el) { el.innerHTML = '<div class="empty-box">Đang tải…</div>'; napCt(function () { BDVCT.gan(el, { che: 'danhGia' }); }); }

  window.BDVHD = { chuongTrinh: chuongTrinh, danhGia: danhGia, cnXanh: cnXanh, kiemKe: kiemKe, csvc: csvc, congVan: congVan, hopNhom: hopNhom, doanVu: doanVu, nvSoDoan: nvSoDoan, nvSv5t: nvSv5t, nvThietKe: nvThietKe, nvKyNhan: nvKyNhan, nvDoanVien: nvDoanVien, nvCamTinh: nvCamTinh, nvLcdClb: nvLcdClb, nvBaoCao: nvBaoCao, novNhanSu: novNhanSu, novVpp: novVpp, novHoatDong: novHoatDong, novLich: novLich, novTruc: novTruc, novLichHoc: novLichHoc, novLichThi: novLichThi, novVeSinh: novVeSinh };
})();
