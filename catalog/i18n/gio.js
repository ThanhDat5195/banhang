/* Giỏ hàng trên tibilliards.com: thêm món ở phần Sản phẩm, nút giỏ có ở mọi trang. i18n.js tự tải tệp này.
   Giỏ nằm trong máy của khách (localStorage), trang /gio-hang.html để sửa món và đặt hàng, gửi đơn bằng cách soạn sẵn tin nhắn cho ứng dụng chat khách chọn. */
(() => {
  const N = window.tiNgonNgu, luoi = document.querySelector("[data-products-grid]");
  if (!N || window.tiGio) return;
  const T = (s) => N.cau(s), esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  /* Ô SALE trên menu chỉ nháy khi đang có món giảm giá; nhớ 5 phút để không hỏi lại ở mỗi trang */
  const bat = (co) => document.documentElement.classList.toggle("ti-co-sale", co);
  let nho = null;
  try { nho = JSON.parse(sessionStorage.getItem("ti_cosale")); } catch (e) {}
  if (nho && Date.now() - nho.luc < 3e5) bat(nho.co);
  else fetch("/api/catalog.php", { cache: "no-store" }).then((r) => r.json()).then((d) => {
    const co = (d.products || []).some((p) => p.goc);
    bat(co);
    try { sessionStorage.setItem("ti_cosale", JSON.stringify({ co, luc: Date.now() })); } catch (e) {}
  }).catch(() => {});
  let gio = [], khach = {};
  try { khach = { ...khach, ...JSON.parse(sessionStorage.getItem("ti_khach")) }; } catch (e) {}
  const doc = () => {
    try {
      const d = JSON.parse(localStorage.getItem("ti_gio"));
      gio = Array.isArray(d) ? d.filter((m) => m && typeof m.ten === "string" && m.n > 0).map((m) => ({ ten: m.ten, loai: String(m.loai || ""), gia: +m.gia || 0, anh: String(m.anh || ""), ...(m.sale ? { sale: 1 } : {}), n: Math.min(999, Math.floor(m.n)) })) : [];
    } catch (e) { gio = []; }
  };
  doc();
  const so = (s) => { const m = String(s || "").trim().match(/^(\d[\d.,]*)\s*(?:đ|₫|vnđ|vnd)?$/i); return m ? +m[1].replace(/\D/g, "") : 0; };
  const tong = () => gio.reduce((a, m) => a + (m.het ? 0 : m.gia * m.n), 0), dem = () => gio.reduce((a, m) => a + m.n, 0);
  /* Mã giảm giá đang dùng {ma, pt}, máy chủ kiểm tra lại khi nhận đơn (DonWeb.gs) */
  let mgg = null, mggLoi = "";
  try { mgg = JSON.parse(sessionStorage.getItem("ti_mgg")); } catch (e) {}
  const datMgg = (m, loi = "") => { mgg = m; mggLoi = loi; try { if (m) sessionStorage.setItem("ti_mgg", JSON.stringify(m)); else sessionStorage.removeItem("ti_mgg"); } catch (e) {} };
  const tienGiam = (s, pt) => Math.round(s * (pt || 0) / 100), phaiTra = () => tong() - giamMa();
  /* Mã giảm giá không cộng vào món đang sale (chủ shop chọn 26/12/2026), máy chủ tính cùng cách (dwNhan trong DonWeb.gs) */
  const tongMa = (l) => l.reduce((a, m) => a + (m.het || m.sale ? 0 : m.gia * m.n), 0), giamMa = () => tienGiam(tongMa(gio), mgg?.pt), coMa = () => mgg && gio.some((m) => !m.het && !m.sale);
  const LOI_MA = { sai: "Mã không đúng hoặc đã hết hạn", cu: "Mã chỉ dùng cho lần mua đầu", lech: "Mã chỉ dùng với số đã nhận thưởng", dung: "Mã này đã được dùng" };
  const tenMon = (m) => N.dich(m.ten) + (m.loai ? " - " + m.loai.split(", ").map(N.dich).join(", ") : "");

  const kieu = document.createElement("style");
  kieu.textContent = `
    .ti-them svg,.ti-nut-gio svg{width:19px;height:19px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
    .ti-hang[hidden]{display:none!important}
    .ti-hang{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;width:100%;margin:6px 0 0;container-type:inline-size}
    .ti-sl{min-width:0;display:flex;justify-content:space-between;align-items:center;height:36px;box-sizing:border-box;border:1px solid #55555a;border-radius:5px;background:#111113}
    .ti-sl button{flex:1 1 27px;min-width:0;height:34px;padding:0;border:0;background:none;color:#f6f4ef;font:600 18px/1 system-ui,sans-serif;cursor:pointer}.ti-sl button:hover{color:#d9b66a}
    .ti-sl input{flex:0 1 26px;width:26px;min-width:0;height:34px;margin:0;padding:0;border:0;background:none;color:#fff;font:700 15px/1 system-ui,sans-serif;text-align:center;border-radius:0}
    .ti-them{position:relative;min-width:0;display:flex;align-items:center;justify-content:center;gap:5px;height:36px;padding:0 6px;box-sizing:border-box;border:0;border-radius:5px;background:#d9b66a;color:#17130a;font-family:inherit;font-size:.9rem;font-weight:700;line-height:1.1;white-space:nowrap;cursor:pointer}
    .ti-them:hover{background:#e8cb8a}.ti-them:focus-visible,.ti-sl :focus-visible{outline:2px solid #fff;outline-offset:1px}
    
    /* Khung chi tiết theo mẫu chủ shop chọn: giá, tình trạng hàng, ô chọn kích thước, rồi số lượng cạnh nút thêm vào giỏ; mọi dòng thẳng mép nhau */
    .product-detail-actions{display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;align-items:center!important;align-self:stretch!important;gap:14px!important;width:100%}
    .product-detail-content h2[data-product-modal-name]{align-self:stretch;margin:0;padding-right:44px;text-align:left}
    .ti-mua{display:grid;gap:12px;align-self:stretch;text-align:left}.ti-mua [hidden]{display:none!important}
    .ti-mua .gia{color:#e3c581;font-size:1.75rem;font-weight:700;line-height:1.1}.ti-mua .gia s{margin-left:4px;color:#a5a5ad;font-size:1.05rem;font-weight:500}.ti-mua .gia em{display:inline-block;margin-left:4px;padding:3px 8px;border-radius:11px;background:#d92d20;color:#fff;font-size:.85rem;font-style:normal;vertical-align:.3em}.ti-mua .gia.lh{font-size:1.2rem;font-weight:600}
    .ti-tt{display:flex;align-items:center;gap:10px;min-height:44px;margin:0;padding:0 14px;box-sizing:border-box;border-radius:8px;background:#1f1f22;color:#f6f4ef;font-size:.95rem}.ti-tt::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;background:#22c55e}.ti-tt.het::before{background:#ef4444}
    .ti-kc{display:grid;gap:6px;color:#fff;font-size:.95rem;font-weight:600}
    .ti-kc select{width:100%;height:44px;margin:0;padding:0 40px 0 14px;box-sizing:border-box;border:1px solid #55555a;border-radius:8px;background:#111113 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23e2e2e6' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") right 12px center/18px no-repeat;color:#fff;font-family:inherit;font-size:16px;font-weight:500;text-overflow:ellipsis;appearance:none;-webkit-appearance:none;cursor:pointer}.ti-kc option{background:#1f1f22;color:#fff}.ti-kc option:disabled{color:#85858d}.ti-kc select:hover{border-color:#d9b66a}.ti-kc select:focus-visible{outline:2px solid #fff;outline-offset:1px}
    .ti-mua .ti-hang{grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:8px;margin:0}
    .ti-mua .ti-sl,.ti-mua .ti-them{height:46px;border-radius:8px}.ti-mua .ti-sl button,.ti-mua .ti-sl input{height:44px}
    .ti-mua .ti-them{border-radius:23px;font-size:1rem}.ti-mua .ti-them span{color:inherit;font:inherit}
    /* Video ngắn trong khung chi tiết: phủ lên ảnh, tự chạy không tiếng, có nút đổi qua lại với ảnh */
    .ti-vd{position:absolute;inset:0;background:#000;transition:opacity .2s}.ti-vd.cho,.ti-vd.anh{opacity:0;pointer-events:none}
    .product-detail-media .ti-vd video{display:block;width:100%;height:100%;object-fit:contain}
    .ti-vd-nut{position:absolute;inset:0;display:grid;place-items:center;width:100%;padding:0;border:0;background:none;cursor:pointer}.ti-vd-nut svg{width:64px;height:64px;padding:18px 16px 18px 20px;box-sizing:border-box;border-radius:50%;background:rgba(0,0,0,.6);fill:#fff}.ti-vd-nut.chay svg{opacity:0}.ti-vd-nut:focus-visible{outline:2px solid #fff;outline-offset:-4px}
    .ti-vd-doi{position:absolute;z-index:1;left:50%;bottom:12px;transform:translateX(-50%);display:flex;padding:3px;border-radius:20px;background:rgba(0,0,0,.7)}.ti-vd-doi button{min-width:68px;height:34px;padding:0 14px;border:0;border-radius:17px;background:none;color:#fff;font-family:inherit;font-size:14px;font-weight:600;line-height:1;cursor:pointer}.ti-vd-doi button[aria-pressed=true]{background:#d9b66a;color:#17130a}.ti-vd-doi button:focus-visible{outline:2px solid #fff;outline-offset:1px}
    @media(pointer:coarse){.ti-sl button,.ti-sl input{height:38px}.ti-sl input{font-size:16px}}
    .ti-nut-gio{position:relative;display:grid;place-items:center;width:46px;height:46px;padding:0;border:0;border-radius:50%;background:#d9b66a;color:#17130a;box-shadow:0 6px 18px rgba(0,0,0,.5);cursor:pointer}.ti-nut-gio:focus-visible{outline:2px solid #fff;outline-offset:2px}
    .ti-nut-gio b{position:absolute;top:-6px;left:-6px;min-width:21px;height:21px;padding:0 5px;box-sizing:border-box;border-radius:11px;background:#fff;color:#141416;font:700 12px/21px system-ui,sans-serif;text-align:center}.ti-nut-gio b:empty{display:none}
    html.xem-catalog .ti-nut-gio{display:none!important}
    .ti-gio-dau{position:relative;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 24px;border:0;border-radius:9px;background:#d9b66a;color:#17130a;font:600 15px/1 "Chakra Petch",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;white-space:nowrap;box-sizing:border-box;cursor:pointer;transition:transform .15s,background .15s}
    .ti-gio-dau:hover{transform:translateY(-1px);background:#e8cb8a}.ti-gio-dau:focus-visible{outline:2px solid #fff;outline-offset:2px}
    .ti-gio-dau svg{width:21px;height:21px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
    .ti-gio-dau u{position:absolute;inset:0;overflow:hidden;border-radius:8px;pointer-events:none}.ti-gio-dau u::after{content:"";position:absolute;top:-20%;bottom:-20%;left:-45%;width:30%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-20deg)}
    .ti-gio-dau b{position:absolute;top:-8px;right:-8px;min-width:21px;height:21px;padding:0 5px;border-radius:11px;box-sizing:border-box;background:#fff;color:#141416;font:700 12px/21px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:center}.ti-gio-dau b:empty{display:none}
    @media(min-width:721px){.ti-nut-gio{display:none!important}}
    .ti-tra form{display:grid;grid-template-columns:minmax(0,1fr) 116px;gap:8px}.ti-tra input{min-width:0;height:46px;padding:0 12px;box-sizing:border-box;border:1px solid #4a4a52;border-radius:9px;background:#1f1f22;color:#fff;font-family:inherit;font-size:16px}.ti-tra form button{grid-column:1/-1;height:46px;border:0;border-radius:9px;background:#d9b66a;color:#141416;font-family:inherit;font-size:16px;font-weight:700;cursor:pointer}.ti-tra form button:disabled{opacity:.6}
    .ti-tra .kq:not(:empty){margin-top:14px}.ti-tra .kq p{margin:6px 0 0}.ti-tra.co{width:min(820px,calc(100vw - 32px))}
    .ti-don{border:1px solid #3a3a40;border-radius:12px;background:#19191c;text-align:left;overflow:hidden}.ti-don>div{padding:14px 18px}.ti-don>div+div{border-top:1px solid #2d2d32}.ti-don small{color:#b9b5ac;font-size:14px}
    .ti-don .dau{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 16px}.ti-don .dau strong{margin-right:12px;color:#fff;font-size:19px;letter-spacing:.02em}.ti-don .dau b{padding:5px 14px;border-radius:16px;background:#123d24;color:#6ee79a;font-size:14.5px;line-height:1.4}.ti-don .dau b.cho{background:#43340f;color:#f2cf7e}.ti-don .dau b.huy{background:#461a1a;color:#ff9d9d}
    .ti-don ol{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:4px 0 0;padding:0;list-style:none}.ti-don ol li{position:relative;padding:34px 4px 0;color:#94949c;font-size:14px;line-height:1.3;text-align:center;overflow-wrap:break-word}.ti-don ol li::before{content:"";position:absolute;z-index:1;top:0;left:50%;width:26px;height:26px;margin-left:-13px;box-sizing:border-box;border:2px solid #4a4a52;border-radius:50%;background:#19191c}.ti-don ol li+li::after{content:"";position:absolute;top:12px;right:50%;width:100%;height:2px;background:#4a4a52}
    .ti-don ol .qua{color:#fff}.ti-don ol .qua::before{border-color:#16a34a;background:#16a34a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m5 12.5 4.5 4.5L19 7.5'/%3E%3C/svg%3E") center/16px no-repeat}.ti-don ol .qua+.qua::after{background:#16a34a}.ti-don ol [aria-current]{font-weight:700}
    .ti-don .mon{display:flex;justify-content:space-between;gap:16px;color:#f6f4ef;overflow-wrap:anywhere}.ti-don .mon+.mon{margin-top:8px}.ti-don .mon em{flex:none;color:#d9b66a;font-style:normal;font-weight:700}
    .ti-don .vd{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px}.ti-don .vd strong{color:#fff;font-size:18px;letter-spacing:.04em;overflow-wrap:anywhere;user-select:all}.ti-don .vd button{display:grid;place-items:center;width:40px;height:40px;margin:-6px 0 -6px auto;padding:0;border:1px solid #4a4a52;border-radius:9px;background:none;color:#fff;cursor:pointer}.ti-don .vd svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
    @media(min-width:640px){.ti-tra.co form{grid-template-columns:minmax(0,1fr) 130px 130px}.ti-tra.co form button{grid-column:auto}}@media(max-width:480px){.ti-don>div{padding:12px}.ti-don .dau{column-gap:8px}.ti-don .dau strong{margin-right:8px}.ti-don .dau b{padding:5px 11px}.ti-don ol li{font-size:12.5px}}
    .trang-gio .dau [data-tra-don]{margin-left:auto}.ti-link-don{color:inherit;text-decoration:underline;text-underline-offset:3px}
    @media(min-width:721px) and (max-width:1320px){.ti-gio-dau{height:36px}}
    @media(max-width:720px){.header-tools{display:flex!important;align-items:center;gap:7px!important}.header-tools .header-search{flex:1 1 0;width:auto!important;min-width:0}.header-tools .ti-gio-dau{height:40px;padding:0 10px;gap:6px}.header-search input{padding-right:0!important;text-overflow:ellipsis}}
    .ti-don-dau{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 14px;border:1px solid #4a4a52;border-radius:9px;background:#1f1f22;color:#fff;font:600 14px/1.15 "Chakra Petch",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left;box-sizing:border-box;cursor:pointer;transition:border-color .15s}
    .ti-don-dau:hover{border-color:#d9b66a}.ti-don-dau:focus-visible{outline:2px solid #fff;outline-offset:2px}.ti-don-dau svg{width:21px;height:21px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
    .ti-don-dau span{width:min-content;min-width:72px;white-space:normal}
    @media(max-width:1320px){.ti-don-dau{height:36px;width:36px;padding:0}.ti-don-dau span{display:none}}@media(max-width:720px){.ti-don-dau{height:40px;width:40px}}
    .ti-xong{max-width:460px;margin:12px auto 0;text-align:center}.ti-xong>i{display:grid;place-items:center;width:64px;height:64px;margin:0 auto 14px;border-radius:50%;box-sizing:border-box;font:700 32px/1 system-ui,sans-serif}.ti-xong>i.ok{background:#16a34a}.ti-xong>i.loi{background:#b91c1c}.ti-xong>i.cho{border:5px solid #3a3a40;border-top-color:#d9b66a}
    .ti-xong>i svg{width:38px;height:38px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.ti-xong p{margin:8px 0 0;color:#d6d6db;overflow-wrap:anywhere}.ti-xong p:empty{display:none}.ti-xong .ma{display:inline-flex;align-items:center;gap:12px;margin-top:14px;padding:8px 18px;border:1px dashed #d9b66a;border-radius:9px}.ti-xong .ma b{color:#fff;font-size:26px;letter-spacing:.08em}
    .ti-xong ul{margin:16px 0!important;text-align:left}.ti-xong li{display:flex!important;justify-content:space-between;gap:14px!important}.ti-xong li em{white-space:nowrap}.ti-xong .tc{font-weight:700;border-bottom:0!important}.ti-xong>div{display:flex;flex-wrap:wrap;gap:8px}.ti-xong>div button{flex:1 1 auto;min-height:44px;padding:0 16px;border:1px solid #55555d;border-radius:9px;background:#1d1d21;color:#fff;font-family:inherit;font-size:15px;font-weight:600;cursor:pointer}.ti-xong>div .chinh{flex-basis:100%;border:0;background:#d9b66a;color:#17130a}
    .ti-bay{position:fixed;z-index:9500;width:84px;height:84px;object-fit:cover;border-radius:12px;border:2px solid #fff;box-shadow:0 8px 26px rgba(0,0,0,.6);pointer-events:none}
    @media(prefers-reduced-motion:no-preference){.ti-xong>i.cho{animation:ti-xoay 1s linear infinite}.ti-gio-dau u::after{animation:ti-loe 4.5s ease-in-out infinite}.ti-rung svg{animation:ti-rung .6s}.ti-rung b{animation:ti-nay .5s}}
    @keyframes ti-xoay{to{transform:rotate(1turn)}}
    @keyframes ti-loe{0%,65%{left:-45%}90%,100%{left:120%}}
    @keyframes ti-rung{0%,100%{transform:none}20%{transform:rotate(-16deg) scale(1.25)}45%{transform:rotate(14deg) scale(1.25)}70%{transform:rotate(-8deg) scale(1.1)}}
    @keyframes ti-nay{0%{transform:scale(1)}40%{transform:scale(1.7)}100%{transform:scale(1)}}
  `;
  document.head.append(kieu);
  const XE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.500l2.200 11h10.300l2-8H6.200"/><circle cx="9" cy="19.500" r="1.300"/><circle cx="17" cy="19.500" r="1.300"/></svg>`;

  const nutGio = document.createElement("button");
  nutGio.type = "button";
  nutGio.className = "ti-nut-gio";
  nutGio.dataset.khongDich = "";
  nutGio.addEventListener("click", () => moGio());
  /* Điện thoại: nút giỏ hàng nổi, cùng cột và ngay trên nút chat */
  document.querySelector(".floating-contact")?.prepend(nutGio);

  /* Nút giỏ hàng luôn hiện trên đầu trang, trên điện thoại nằm cùng hàng, bên phải ô tìm kiếm */
  const nutDau = document.createElement("button"), dau = document.querySelector(".site-header"), cong = document.querySelector(".header-tools");
  nutDau.type = "button";
  nutDau.className = "ti-gio-dau";
  nutDau.dataset.khongDich = "";
  nutDau.innerHTML = `<u></u>${XE}<span></span><b></b>`;
  nutDau.addEventListener("click", () => moGio());
  /* Nút kiểm tra đơn hàng, ngay sau nút giỏ hàng; màn hình hẹp chỉ hiện biểu tượng */
  const nutDon = document.createElement("button");
  nutDon.type = "button";
  nutDon.className = "ti-don-dau";
  nutDon.dataset.traDon = nutDon.dataset.khongDich = "";
  nutDon.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H6.500A1.500 1.500 0 0 0 5 5.500v14A1.500 1.500 0 0 0 6.500 21h11a1.500 1.500 0 0 0 1.500-1.500v-14A1.500 1.500 0 0 0 17.500 4H15"/><rect x="9" y="2.500" width="6" height="3.500" rx="1"/><path d="m8.500 13.500 2.500 2.500 4.500-5"/></svg><span></span>`;
  if (dau && cong) {
    const hep = matchMedia("(max-width: 720px)"), dat = () => { if (hep.matches) cong.append(nutDau, nutDon); else cong.prepend(nutDau, nutDon); };
    hep.addEventListener("change", dat);
    dat();
  }

  const tenThe = (t) => N.chuGoc(t.querySelector("h3")).trim();
  /* Một hàng gọn: ô số lượng và nút thêm vào giỏ */
  const taoHang = () => {
    const h = document.createElement("div");
    h.className = "ti-hang";
    h.dataset.khongDich = "";
    h.innerHTML = `<span class="ti-sl"><button type="button" data-c="-1">−</button><input inputmode="numeric" maxlength="3" value="1"><button type="button" data-c="1">+</button></span><button type="button" class="ti-them"></button>`;
    return h;
  };
  const soLuong = (h) => Math.min(999, Math.max(1, parseInt(h.querySelector("input").value, 10) || 1));
  const veHang = (h, n) => {
    const b = h.querySelector(".ti-them"), c = N.ngu + n;
    if (b.classList.contains("xong") || b.dataset.v === c) return;
    b.dataset.v = c;
    b.innerHTML = `${XE}<span>${esc(T("Thêm vào giỏ"))}</span><i>${n || ""}</i>`;
    b.setAttribute("aria-label", T("Thêm vào giỏ") + (n ? ` (${T("Trong giỏ")}: ${n})` : ""));
    const [bot, tang] = h.querySelectorAll("[data-c]");
    bot.setAttribute("aria-label", T("Bớt một"));
    tang.setAttribute("aria-label", T("Thêm một"));
    h.querySelector("input").setAttribute("aria-label", T("Số lượng"));
  };
  /* Kích thước: mỗi cỡ một giá, trang chủ đưa danh sách vào data-kich-co của thẻ: [{label, price, soldOut}]. Cỡ khách chọn dùng chung cho thẻ và khung chi tiết */
  const daChon = new Map();
  const dsCo = (t) => { try { const d = JSON.parse(t?.dataset.kichCo || "[]"); return Array.isArray(d) ? d.filter((x) => x && x.label) : []; } catch (e) { return []; } };
  const coChon = (ten, ds) => ds.find((x) => x.label === daChon.get(ten) && !x.soldOut) || ds.find((x) => !x.soldOut) || ds[0];
  const theCo = (ten) => [...(luoi?.querySelectorAll(".product-card[data-kich-co]") || [])].find((t) => tenThe(t) === ten);
  const theMon = (ten) => [...(luoi?.querySelectorAll(".product-card") || [])].find((t) => tenThe(t) === ten);
  const hetMon = (t) => { const ds = dsCo(t); return t.hasAttribute("data-het") || (ds.length > 0 && ds.every((x) => x.soldOut)); };
  const veCo = (o, ten, ds) => {
    const chon = coChon(ten, ds), v = JSON.stringify([N.ngu, ten, chon?.label, ds]);
    if (o.dataset.v === v) return;
    o.dataset.v = v;
    o.dataset.ten = ten;
    o.hidden = !ds.length;
    o.querySelector("span").textContent = `${T("Kích thước")}:`;
    /* Cỡ hết hàng vẫn hiện trong danh sách nhưng không chọn được */
    o.querySelector("select").innerHTML = ds.map((x) => `<option value="${esc(x.label)}"${x === chon ? " selected" : ""}${x.soldOut ? " disabled" : ""}>${esc(N.dich(x.label))}${x.soldOut ? ` (${esc(T("Hết hàng"))})` : ""}</option>`).join("");
  };
  /* Thẻ sản phẩm: tên, thông số, ảnh và một nút Chi tiết, không hiện giá (chủ shop chọn 25/12/2026). Giá, chọn cỡ, số lượng và đặt hàng nằm trong khung chi tiết */
  const gan = () => luoi?.querySelectorAll(".product-card").forEach((t) => {
    /* Dòng thông số nhỏ dưới tên; nhóm nào có món ghi thông số thì mọi thẻ trong nhóm đều chừa dòng này để thẳng hàng */
    if (t.closest(".category-products")?.querySelector("[data-thong-so]")) {
      let o = t.querySelector(".ti-ts");
      if (!o) { o = document.createElement("p"); o.className = "ti-ts"; o.dataset.khongDich = ""; t.querySelector("h3").after(o); }
      const chu = N.dich(t.dataset.thongSo || "");
      if (o.textContent !== chu) o.textContent = o.title = chu;
    }
    let nut = t.querySelector(".ti-ct");
    if (!nut) { nut = document.createElement("span"); nut.className = "ti-ct"; nut.dataset.khongDich = ""; t.append(nut); }
    /* Trong mục SALE: huy hiệu đỏ ở góc trái, giá sale đậm và giá gốc gạch ngang (mẫu chủ shop gửi 26/12/2026). Thẻ ở các nhóm khác vẫn không hiện giá */
    if (t.dataset.goc && t.closest('[data-category-section="SALE"]')) {
      let o = t.querySelector(".ti-gs");
      if (!o) {
        const h = document.createElement("i");
        h.className = "ti-sale"; h.dataset.khongDich = ""; h.innerHTML = "<b>SALE</b>";
        t.prepend(h);
        o = document.createElement("p"); o.className = "ti-gs"; o.dataset.khongDich = ""; nut.before(o);
      }
      const gia = N.gia(so(t.dataset.gia)), nhieuGia = new Set(dsCo(t).map((x) => x.price)).size > 1, ma = `<b>${esc(nhieuGia ? T("Từ {gia}").replace("{gia}", gia) : gia)}</b> <s>${esc(N.gia(so(t.dataset.goc)))}</s>`;
      if (o.dataset.v !== ma) { o.dataset.v = ma; o.innerHTML = ma; }
    }
    const het = hetMon(t), chu = T(het ? "Hết hàng" : "Chi tiết");
    nut.classList.toggle("het", het);
    if (nut.textContent !== chu) nut.textContent = chu;
  });
  const oChiTiet = document.querySelector(".product-detail-actions");
  const oTen = document.querySelector("[data-product-modal-name]");
  let hangChiTiet = null, mua = null;
  if (oChiTiet && oTen) {
    mua = document.createElement("div");
    mua.className = "ti-mua";
    mua.dataset.khongDich = "";
    mua.innerHTML = `<b class="gia"></b><p class="ti-tt"></p><label class="ti-kc" hidden><span></span><select></select></label>`;
    hangChiTiet = taoHang();
    mua.append(hangChiTiet);
    /* Khối mua hàng đứng ngay dưới tên, bài mô tả xuống dưới, để điện thoại thấy giá và nút mua trước */
    const moTa = document.querySelector("[data-product-modal-description]"), cacLoai = document.querySelector("[data-product-modal-variants]");
    if (moTa) { moTa.before(mua); if (cacLoai) mua.before(cacLoai); } else oChiTiet.prepend(mua);
    mua.querySelector("select").addEventListener("change", (e) => { daChon.set(mua.querySelector(".ti-kc").dataset.ten, e.target.value); veHet(); });
  }
  const veHet = () => {
    if (!mua || !luoi) return;
    const ten = N.chuGoc(oTen).trim(), het = !!ten && [...luoi.querySelectorAll(".product-card")].some((t) => hetMon(t) && tenThe(t) === ten), ds = dsCo(theCo(ten)), oGia = document.querySelector("[data-product-modal-price]");
    veCo(mua.querySelector(".ti-kc"), ten, ds);
    /* Giá theo cỡ đang chọn; món không có cỡ thì theo giá của món */
    const gia = so(ds.length ? coChon(ten, ds).price : N.chuGoc(oGia)), o = mua.querySelector(".gia"), tt = mua.querySelector(".ti-tt");
    /* Đang sale: kèm giá gốc gạch ngang và số % giảm */
    const the = theMon(ten), goc = so(ds.length ? coChon(ten, ds).goc : the?.dataset.goc);
    o.textContent = gia ? N.gia(gia) : T("Giá liên hệ");
    if (gia && goc > gia) o.insertAdjacentHTML("beforeend", ` <s>${esc(N.gia(goc))}</s> <em>−${esc(the?.dataset.giam || Math.round(100 - gia / goc * 100))}%</em>`);
    o.classList.toggle("lh", !gia);
    hangChiTiet.hidden = het;
    tt.classList.toggle("het", het);
    tt.textContent = T(het ? "Hết hàng" : "Còn hàng");
  };
  if (mua) new MutationObserver(veHet).observe(oTen, { childList: true, characterData: true, subtree: true });

  /* Món có video (trang chủ đưa đường dẫn vào data-video của thẻ): mở khung thì tự chạy, đóng khung thì gỡ hẳn để không chạy ngầm.
     Khách bật tiết kiệm dữ liệu hoặc giảm chuyển động thì chờ khách bấm mới tải. Video hỏng thì chỉ còn ảnh */
  const khung = document.querySelector("[data-product-modal]"), oAnh = khung?.querySelector(".product-detail-media");
  const goVideo = () => oAnh?.querySelectorAll(".ti-vd,.ti-vd-doi").forEach((e) => { e.querySelector("video")?.pause(); e.remove(); });
  const moVideo = (src) => {
    const h = document.createElement("div"), doi = document.createElement("div");
    h.className = "ti-vd cho"; h.dataset.khongDich = "";
    h.innerHTML = `<video muted loop playsinline preload="none"></video><button type="button" class="ti-vd-nut"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2.5v19L22 12z"/></svg></button>`;
    doi.className = "ti-vd-doi"; doi.dataset.khongDich = "";
    doi.innerHTML = ["Video", "Ảnh"].map((t) => `<button type="button">${esc(T(t))}</button>`).join("");
    const v = h.querySelector("video"), nut = h.querySelector(".ti-vd-nut"), [nVideo, nAnh] = doi.children;
    const chay = () => v.play().catch(() => h.classList.remove("cho"));
    const xem = (video) => {
      h.classList.toggle("anh", !video);
      nVideo.setAttribute("aria-pressed", video); nAnh.setAttribute("aria-pressed", !video);
      nut.tabIndex = video ? 0 : -1;
      if (video) chay(); else v.pause();
    };
    const veNut = () => { nut.classList.toggle("chay", !v.paused); nut.setAttribute("aria-label", T(v.paused ? "Phát video" : "Dừng video")); };
    v.muted = true;
    v.onplaying = () => { h.classList.remove("cho"); veNut(); };
    v.onpause = v.onplay = veNut;
    v.onerror = goVideo;
    nut.onclick = () => (v.paused ? chay() : v.pause());
    nVideo.onclick = () => xem(true);
    nAnh.onclick = () => xem(false);
    v.src = src;
    oAnh.style.position = "relative";
    oAnh.append(h, doi);
    veNut();
    if (navigator.connection?.saveData || matchMedia("(prefers-reduced-motion:reduce)").matches) { h.classList.remove("cho"); h.style.background = "none"; v.onplay = () => { h.style.background = ""; veNut(); }; nVideo.setAttribute("aria-pressed", true); nAnh.setAttribute("aria-pressed", false); } else xem(true);
    /* Bấm chọn màu, chọn loại thì phải thấy ảnh của loại đó */
    h.veAnh = () => xem(false);
  };
  if (oAnh && oTen) {
    new MutationObserver(() => {
      const mo = khung.classList.contains("is-open"), src = mo && theMon(N.chuGoc(oTen).trim())?.dataset.video;
      if (!mo) return goVideo();
      if (!oAnh.querySelector(".ti-vd") && /^assets\/video-[\w-]+\.mp4$/.test(src || "")) moVideo(src);
    }).observe(khung, { attributes: true, attributeFilter: ["class"] });
    khung.addEventListener("click", (e) => { if (e.target.closest("[data-product-modal-variants] button")) oAnh.querySelector(".ti-vd")?.veAnh(); });
  }

  const ve = () => {
    gan();
    if (hangChiTiet) veHang(hangChiTiet, 0);
    veHet();
    veTrang();
    linkDon.textContent = nutDon.title = nutDon.lastChild.textContent = T("Kiểm tra đơn hàng");
    nutDon.setAttribute("aria-label", nutDon.title);
    nutDau.setAttribute("aria-label", `${T("Giỏ hàng")} (${dem()})`);
    nutDau.querySelector("span").textContent = T("Giỏ hàng");
    nutDau.querySelector("b").textContent = gio.length ? (dem() > 99 ? "99+" : dem()) : "";
    nutGio.setAttribute("aria-label", `${T("Giỏ hàng")} (${dem()})`);
    nutGio.innerHTML = `${XE}<b>${gio.length ? (dem() > 99 ? "99+" : dem()) : ""}</b>`;
  };
  const luu = () => { try { localStorage.setItem("ti_gio", JSON.stringify(gio)); } catch (e) {} ve(); };
  const them = (mon, n) => {
    const cu = gio.find((m) => m.ten === mon.ten && m.loai === mon.loai);
    if (cu) { cu.n = Math.min(999, cu.n + n); cu.gia = mon.gia; if (mon.sale) cu.sale = 1; else delete cu.sale; } else gio.push({ ...mon, n });
    window.tiDem?.("add_to_cart", { items: [{ item_name: mon.ten, quantity: n }] });
    luu();
  };
  document.addEventListener("click", (e) => {
    const h = e.target.closest?.(".ti-hang");
    if (!h) {
      /* Mở khung chi tiết của món khác thì số lượng về 1 */
      if (hangChiTiet && e.target.closest?.(".product-card")) hangChiTiet.querySelector("input").value = 1;
      return;
    }
    e.stopPropagation();
    const o = h.querySelector("input"), nut = e.target.closest("button");
    if (!nut) return;
    if (nut.dataset.c) { o.value = Math.min(999, Math.max(1, soLuong(h) + +nut.dataset.c)); return; }
    const n = soLuong(h), ten = N.chuGoc(oTen).trim(), co1 = coChon(ten, dsCo(theCo(ten))), anh = document.querySelector("[data-product-modal-image]");
    const loai = (co1 ? [co1.label] : []).concat([...document.querySelectorAll("[data-product-modal-variants] button.active")].map((x) => N.chuGoc(x.querySelector("span")) || x.textContent.trim())).join(", ");
    const mon = { ten, loai, gia: so(co1 ? co1.price : N.chuGoc(document.querySelector("[data-product-modal-price]"))), anh: anh?.src || "", ...((co1 ? co1.goc : theMon(ten)?.dataset.goc) ? { sale: 1 } : {}) };
    o.value = 1;
    nut.classList.add("xong");
    nut.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><span>${esc(T("Đã thêm"))}</span>`;
    setTimeout(() => { nut.classList.remove("xong"); nut.dataset.v = ""; ve(); }, 1200);
    bay(anh);
    them(mon, n);
  }, true);
  document.addEventListener("focusin", (e) => { if (e.target.matches?.(".ti-sl input")) e.target.select(); });
  document.addEventListener("change", (e) => { const h = e.target.closest?.(".ti-hang"); if (h) e.target.value = soLuong(h); });

  /* Ảnh món bay vào giỏ rồi nút giỏ rung nhẹ */
  const rung = () => [nutDau, nutGio].forEach((b) => { b.classList.remove("ti-rung"); void b.offsetWidth; b.classList.add("ti-rung"); });
  const bay = (anh) => {
    const thay = (e) => { const r = e.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight ? r : null; };
    const tu = anh && thay(anh), den = thay(nutDau) || thay(nutGio);
    if (!tu || !den || matchMedia("(prefers-reduced-motion:reduce)").matches) return rung();
    const m = new Image();
    m.src = anh.currentSrc || anh.src;
    m.alt = "";
    m.className = "ti-bay";
    const x = tu.left + tu.width / 2 - 42, y = Math.max(8, tu.top + tu.height / 2 - 42);
    m.style.left = x + "px";
    m.style.top = y + "px";
    document.body.append(m);
    const dx = den.left + den.width / 2 - 42 - x, dy = den.top + den.height / 2 - 42 - y;
    m.animate([{ transform: "scale(1.15)", opacity: 1 }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 60}px) scale(.8)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(.2)`, opacity: 0.5 }], { duration: 650, easing: "ease-in-out" }).finished.finally(() => { m.remove(); rung(); });
  };

  /* Khách nước ngoài: kèm tên tiếng Việt và tổng tiền VND để shop đọc được */
  const don = () => {
    const vnd = (v) => v.toLocaleString("vi-VN") + "đ", ngoai = N.ngu !== "vi";
    const dong = gio.filter((m) => !m.het).map((m, i) => {
      const goc = m.ten + (m.loai ? " - " + m.loai : ""), t = tenMon(m);
      return `${i + 1}. ${t}${ngoai && t !== goc ? ` (${goc})` : ""} x ${m.n}${m.gia ? " = " + N.gia(m.gia * m.n) : ""}`;
    });
    const s = phaiTra(), hien = N.gia(s), giam = giamMa();
    return [T("Chào Ti-Billiards, mình muốn đặt") + ":", ...dong, ...(coMa() ? [`${T("Mã giảm giá")}: ${mgg.ma} (-${mgg.pt}%)${giam ? " = -" + N.gia(giam) : ""}`] : []), ...(s ? [`${T("Tổng tiền")}: ${hien}${hien.startsWith("$") ? ` (${vnd(s)})` : ""}`] : []), ...[["ten", "Họ và tên"], ["lh", "Liên hệ qua"], ["lh2", "Liên hệ khác"], ["dc", "Địa chỉ giao hàng"], ["gc", "Ghi chú"]].filter(([k]) => (khach[k] || "").trim()).map(([k, t]) => `${T(t)}${k === "lh" ? " " + T(khach.app) : ""}: ${khach[k].trim()}`), ...(docDon() ? [`${T("Mã đơn")}: ${soDon(docDon().don.id)}`] : []), ...(ngoai ? [`[Đơn từ web, khách nói tiếng ${N.tieng()}]`] : [])].join("\n");
  };
  /* Gửi đơn về app của shop (mục Website > Đơn đặt web). Giữ lại trên máy khách tới khi máy chủ nhận được, cùng một đơn chỉ gửi một lần */
  const MAY = "https://script.google.com/macros/s/AKfycbxTFQrnAB2BxAikS0s8jC9gHJwh7bJejOyteaBe_dV8hnBLQQlfg-7N2bQhfd3IIeoiaQ/exec";
  /* "gui" đang gửi, "loi" chưa gửi được; đơn máy chủ đã nhận thì có xong = 1 */
  let tinhGui = "";
  const docDon = () => { try { return JSON.parse(localStorage.getItem("ti_don")) || null; } catch (e) { return null; } };
  const ghiDon = (d) => { try { localStorage.setItem("ti_don", JSON.stringify(d)); } catch (e) {} };
  /* Mã đơn 4 số, tính từ mã ngẫu nhiên của đơn. Máy chủ tính cùng công thức (dwSoDon_ trong DonWeb.gs) */
  const soDon = (id) => { let h = 2166136261; for (const c of id) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return String((h >>> 0) % 9000 + 1000); };
  const goi = async (action, data) => (await fetch(MAY, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action, data }), keepalive: true })).json();
  /* Shop nhận đơn rồi thì giỏ về trống, trừ khi khách đã đổi món trong giỏ */
  const xepMon = (l) => JSON.stringify(l.map((m) => [m.ten, m.loai, m.n]));
  /* Báo điện thoại của shop và gửi email cho khách bằng một lượt gọi riêng, vì có lúc rất lâu. Rớt mạng thì gọi lại, khách tắt trang thì lần sau mở web gọi tiếp (máy chủ chỉ báo mỗi đơn một lần) */
  const baoShop = async (d) => {
    for (let lan = 0; lan < 3; lan++) {
      try {
        if ((await goi("webDonBao", { id: d.don.id })).ok) {
          if (docDon()?.don.id === d.don.id) ghiDon({ ...d, bao: 1 });
          return;
        }
      } catch (e) {}
      await new Promise((ok) => setTimeout(ok, 4000 * (lan + 1)));
    }
  };
  const chuyen = async (d) => {
    tinhGui = "gui";
    for (let lan = 0; lan < 3; lan++) {
      try {
        const r = await goi("webDon", d.don), nay = docDon(), dung = !nay || nay.don.id === d.don.id;
        /* Mã giảm giá không dùng được: về lại giỏ, hiện lý do và giá chưa giảm để khách tự quyết định gửi */
        const loiMa = !r.ok && /MGG_(SAI|CU|LECH|DUNG)/.exec(r.error);
        if (loiMa && dung) {
          tinhGui = "";
          datMgg(null, LOI_MA[loiMa[1].toLowerCase()]);
          try { localStorage.removeItem("ti_don"); } catch (e) {}
          if (location.hash === "#xong") history.replaceState(null, "", location.pathname + location.search);
          ve();
          oTrang?.querySelector(".mgg")?.scrollIntoView({ block: "center", behavior: "instant" });
          return;
        }
        /* Máy chủ trả lời nhưng từ chối thì gửi lại cũng vậy */
        if (!r.ok) break;
        if (dung) {
          tinhGui = "";
          ghiDon({ ...d, xong: 1 });
          datMgg(null);
          if (xepMon(gio.filter((m) => !m.het)) === xepMon(d.don.mon)) { gio = gio.filter((m) => m.het); luu(); } else ve();
        }
        baoShop({ ...d, xong: 1 });
        return;
      } catch (e) { if (lan < 2) await new Promise((ok) => setTimeout(ok, 3000 * (lan + 1))); }
    }
    if (docDon()?.don.id === d.don.id) { tinhGui = "loi"; ve(); }
  };
  /* Chống phá đơn ảo, máy chủ kiểm tra lại (dwNhan trong DonWeb.gs): số điện thoại phải có thật, ô bẫy phải trống, mỗi trình duyệt chỉ gửi được vài đơn */
  const sdtDung = (v) => { const so = v.replace(/\D/g, ""); return so.length > 7 && so.length < 16 && !/0{7}/.test(so) && (!/^(0(?!0)|84)/.test(so) || /^(0|84)([35789]\d{8}|2\d{9})$/.test(so)) && (N.ngu !== "vi" || /^\s*(\+|0)/.test(v) || /^(84|[35789]\d{8}$)/.test(so)); };
  const mayNay = () => {
    try {
      let m = localStorage.getItem("ti_may");
      if (!m) localStorage.setItem("ti_may", m = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => (x % 36).toString(36)).join(""));
      return m;
    } catch (e) { return ""; }
  };
  const guiVe = () => {
    const s = phaiTra(), k = (x) => (khach[x] || "").trim();
    const nd = { ten: k("ten"), app: khach.app, lh: k("lh"), lh2: k("lh2"), dc: k("dc"), gc: k("gc"), ngu: N.ngu, tien: s ? N.gia(s) : "", mon: gio.filter((m) => !m.het).map((m) => ({ ten: m.ten, loai: m.loai, n: m.n, gia: m.gia, ...(m.sale ? { sale: 1 } : {}), hien: N.ngu === "vi" ? "" : tenMon(m) })), ...(coMa() ? { mgg: mgg.ma, pt: mgg.pt } : {}) };
    const dau = JSON.stringify([nd.ten, nd.app, nd.lh, nd.lh2, nd.dc, nd.gc, nd.mon, nd.mgg]), cu = docDon();
    /* Đơn y hệt chưa gửi xong thì gửi tiếp, không tạo đơn thứ hai */
    let d = cu && !cu.xong && cu.dau === dau && Date.now() - cu.luc < 864e5 ? cu : null;
    if (!d) {
      d = { dau, luc: Date.now(), don: { id: Date.now().toString(36) + Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => (x % 36).toString(36)).join(""), ...nd, may: mayNay(), bay: oTrang.querySelector("[name=ma2]")?.value || "", giay: Math.round(performance.now() / 1000) } };
      ghiDon(d);
      d.tin = don();
      ghiDon(d);
    }
    chuyen(d);
    if (location.hash !== "#xong") history.pushState(null, "", "#xong");
    ve();
    scrollTo({ top: 0, behavior: "instant" });
  };
  {
    const cu = docDon();
    if (cu && !cu.xong && Date.now() - cu.luc < 3 * 864e5) chuyen(cu);
    /* Đơn gửi từ bản web cũ (chưa có tin): shop đã nhận mà giỏ còn y nguyên thì dọn giỏ, một lần */
    if (cu?.xong && cu.tin === undefined && xepMon(gio) === xepMon(cu.don.mon)) { gio = []; try { localStorage.setItem("ti_gio", "[]"); } catch (e) {} }
    /* Không nhớ đơn trên máy khách (chủ shop yêu cầu): shop đã nhận thì xóa, chỉ giữ khi khách còn ở màn hình đặt hàng thành công */
    if (cu?.xong && !cu.bao && Date.now() - cu.luc < 36e5) baoShop(cu);
    if (cu?.xong && location.hash !== "#xong") try { localStorage.removeItem("ti_don"); } catch (e) {}
  }
  /* Thẻ kết quả tra đơn: mã, ngày, tình trạng, 4 bước giao hàng (đơn hủy thì không có), món, mã vận đơn */
  const theDon = (x, so, tt) => {
    const buoc = Math.max(0, ["Mới", "Xác nhận", "Đã gửi", "Xong"].indexOf(x.tt)), huy = x.tt === "Huỷ";
    const ngay = new Date(x.luc).toLocaleDateString(N.ngu === "vi" ? "vi-VN" : N.ngu, { day: "numeric", month: "short", year: "numeric" });
    return `<div class="ti-don"><div class="dau"><span><strong>#${esc(so)}</strong><small>${esc(ngay)}</small></span><b class="${huy ? "huy" : buoc ? "" : "cho"}">${esc(tt)}</b></div>`
      + (huy ? "" : `<div><ol>${["Đã đặt hàng", "Đã xác nhận", "Đã gửi hàng", "Hoàn thành"].map((t, i) => `<li${i <= buoc ? ' class="qua"' : ""}${i === buoc ? ' aria-current="step"' : ""}>${esc(T(t))}</li>`).join("")}</ol></div>`)
      + `<div>${x.mon.map((m) => `<div class="mon"><span>${esc(tenMon(m))}</span><em>× ${m.n}</em></div>`).join("")}</div>`
      + (x.vd ? `<div class="vd"><small>${esc(T("Mã vận đơn"))}</small><strong>${esc(x.vd)}</strong><button type="button" data-chep="${esc(x.vd)}" aria-label="${esc(T("Sao chép"))}" title="${esc(T("Sao chép"))}"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button></div>` : "") + "</div>";
  };
  /* Khách tự xem tình trạng đơn: phải đúng cả email hoặc số điện thoại đã đặt và mã đơn, để người lạ không tra được */
  const traDon = () => {
    document.querySelector(".ti-hop")?.remove();
    const d = document.createElement("dialog");
    d.className = "ti-hop ti-tra";
    d.dataset.khongDich = "";
    d.innerHTML = `<button type="button" aria-label="${esc(T("Đóng"))}">✕</button><h2>${esc(T("Kiểm tra đơn hàng"))}</h2><form><input name="lh" required maxlength="80" autocomplete="off" placeholder="${esc(T("Email hoặc số điện thoại"))}" aria-label="${esc(T("Email hoặc số điện thoại"))}"><input name="so" required inputmode="numeric" pattern="\\d{4}" maxlength="4" autocomplete="off" placeholder="${esc(T("Mã đơn"))}" aria-label="${esc(T("Mã đơn"))}"><button>${esc(T("Xem"))}</button></form><div class="kq" role="status"></div>`;
    const f = d.querySelector("form"), kq = d.querySelector(".kq");
    d.addEventListener("click", (e) => {
      if (e.target === d || e.target.closest(".ti-tra > button")) return d.close();
      const chep = e.target.closest("[data-chep]");
      if (chep) navigator.clipboard?.writeText(chep.dataset.chep).then(() => { chep.innerHTML = '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'; }, () => {});
    });
    d.addEventListener("close", () => { d.remove(); if (location.hash === "#don") history.replaceState(history.state, "", location.pathname + location.search); });
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nut = f.querySelector("button");
      if (nut.disabled) return;
      nut.disabled = true;
      kq.textContent = "…";
      try {
        const r = await goi("webDonTra", { lh: f.elements.lh.value, so: f.elements.so.value });
        if (!r.ok) throw 0;
        const x = r.data.don, BUOC = { "Mới": "Chờ shop xác nhận", "Xác nhận": "Đã xác nhận", "Đã gửi": "Đã gửi hàng", "Xong": "Hoàn thành", "Huỷ": "Đã hủy" };
        d.classList.toggle("co", !!x);
        kq.innerHTML = x ? theDon(x, f.elements.so.value, T(BUOC[x.tt] || BUOC["Mới"])) : `<p>${esc(T("Không thấy đơn. Kiểm tra lại email, số điện thoại và mã đơn"))}</p>`;
      } catch (e) { d.classList.remove("co"); kq.innerHTML = `<p>${esc(T("Chưa xem được, thử lại sau ít phút"))}</p>`; }
      nut.disabled = false;
    });
    document.body.append(d);
    d.showModal();
  };
  document.addEventListener("click", (e) => { if (e.target.closest?.("[data-tra-don]")) { e.preventDefault(); traDon(); } });
  if (location.hash === "#don") setTimeout(traDon, 0);
  const cotChan = document.querySelector('.footer-column[aria-label="Chính sách"] ul'), chan = cotChan ? cotChan.appendChild(document.createElement("li")) : document.querySelector("footer.footer"), linkDon = document.createElement("a");
  linkDon.href = "#don";
  linkDon.dataset.traDon = linkDon.dataset.khongDich = "";
  linkDon.className = "ti-link-don";
  chan?.append(linkDon);
  const oTrang = document.querySelector("[data-trang-gio]");
  /* Màn hình sau khi khách gửi đơn: /gio-hang.html#xong, tải lại trang vẫn còn */
  const veXong = (d) => {
    const x = d.don, truoc = x.mon.reduce((a, m) => a + m.n * m.gia, 0), giam = tienGiam(tongMa(x.mon), x.pt), s = truoc - giam, loi = !d.xong && tinhGui === "loi", nut = (viec, chu, chinh) => `<button type="button" data-xong="${viec}"${chinh ? ' class="chinh"' : ""}>${esc(T(chu))}</button>`;
    oTrang.innerHTML = `<div class="ti-xong" role="status"><i class="${d.xong ? "ok" : loi ? "loi" : "cho"}">${d.xong ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>' : loi ? "!" : ""}</i>
      <h1>${esc(T(d.xong ? "Đặt hàng thành công" : loi ? "Chưa gửi được đơn" : "Đang gửi đơn"))}</h1>
      <p>${esc(d.xong ? `${T("Shop sẽ liên hệ lại với bạn qua")} ${T(x.app)}: ${x.lh}` : loi ? T("Bạn gửi lại hoặc nhắn trực tiếp cho shop nhé") : "")}</p>
      ${loi ? "" : `<p class="ma">${esc(T("Mã đơn"))}<b>${soDon(x.id)}</b></p>`}
      ${d.xong && /@.+\./.test(x.app === "Email" ? x.lh : x.lh2) ? `<p><small>${esc(T("Không thấy email xác nhận? Xem trong mục Thư rác"))}</small></p>` : ""}
      <ul>${x.mon.map((m) => `<li><span>${esc(tenMon(m))} × ${m.n}</span><em>${esc(m.gia ? N.gia(m.gia * m.n) : T("Giá liên hệ"))}</em></li>`).join("")}${x.mgg ? `<li><span>${esc(x.mgg)} (−${x.pt}%)</span><em>${giam ? "−" + esc(N.gia(giam)) : ""}</em></li>` : ""}<li class="tc"><span>${esc(T("Tổng tiền"))}</span><em>${esc(s ? N.gia(s) : T("Giá liên hệ"))}</em></li></ul>
      <div>${loi ? nut("lai", "Gửi lại", 1) + nut("nhan", "Nhắn cho shop") : nut("tra", "Kiểm tra đơn hàng", 1) + nut("mua", "Tiếp tục mua hàng") + nut("nhan", "Nhắn cho shop")}</div></div>`;
  };
  const moGio = () => { if (oTrang && location.hash === "#xong") { history.pushState(null, "", location.pathname + location.search); ve(); } if (!oTrang) location.href = "/gio-hang.html" + (/[?&]lang=(\w+)/.test(location.search) ? "?lang=" + N.ngu : ""); };
  /* Ô liên hệ đổi theo ứng dụng khách chọn: số điện thoại, ID hoặc email */
  const oLienHe = () => {
    const f = oTrang.querySelector("form"), app = f.elements.app.value, o = f.elements.lh, v = o.value.trim();
    const so = /^(Zalo|WhatsApp|Điện thoại)$/.test(app), [nhan, loai] = so ? ["Số điện thoại", "tel"] : app === "Email" ? ["Địa chỉ email", "email"] : app === "WeChat" ? ["ID WeChat hoặc số điện thoại", "text"] : ["Tên người dùng Telegram hoặc số điện thoại", "text"];
    if (o.type !== loai) o.type = loai;
    o.autocomplete = loai === "text" ? "off" : loai;
    f.querySelector(".nhanLh").textContent = T(nhan);
    f.querySelector(".nhanLh2").textContent = T(so ? "Email (không bắt buộc)" : "Số điện thoại (không bắt buộc)");
    f.elements.lh2.inputMode = so ? "email" : "tel";
    const du = so ? sdtDung(v) : app === "Email" ? /^\S+@\S+\.\S+$/.test(v) : v.length > 1;
    o.setCustomValidity(du ? "" : T(so ? "Bạn điền số điện thoại để shop liên hệ lại nhé" : app === "Email" ? "Bạn điền địa chỉ email để shop liên hệ lại nhé" : "Bạn điền ID hoặc số điện thoại để shop liên hệ lại nhé"));
    khach.app = app;
  };
  /* Ô mã giảm giá trên dòng tổng tiền; dùng được thì thành một dòng ghi số tiền giảm */
  const veMgg = (h) => {
    const giam = giamMa(), dangGo = h.querySelector("input")?.value || "";
    h.innerHTML = mgg ? `<div class="co"><span>${esc(mgg.ma)} (−${mgg.pt}%)</span><strong>${giam ? "−" + esc(N.gia(giam)) : ""}</strong><button type="button" data-mgg="bo" aria-label="${esc(T("Xóa"))}">✕</button></div>${gio.some((m) => m.sale && !m.het) ? `<p class="ghi">${esc(T("Mã không áp dụng cho món đang sale"))}</p>` : ""}`
      : `<div><input maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="${esc(T("Mã giảm giá"))}" aria-label="${esc(T("Mã giảm giá"))}" value="${esc(dangGo)}"><button type="button" data-mgg="dung">${esc(T("Áp dụng"))}</button></div><p role="status">${mggLoi ? esc(T(mggLoi)) : ""}</p>`;
  };
  const dungMgg = async () => {
    const h = oTrang.querySelector(".mgg"), o = h?.querySelector("input"), nut = h?.querySelector("button"), ma = (o?.value || "").replace(/\s/g, "").toUpperCase();
    if (!ma || nut.disabled) return o?.focus();
    nut.disabled = true;
    nut.textContent = "…";
    let moi = null, loi = "Chưa xem được, thử lại sau ít phút";
    try {
      const r = await goi("webDonTra", { mgg: ma, lh: khach.lh || "", lh2: khach.lh2 || "", may: mayNay() });
      if (r.ok && r.data.pt) { moi = { ma, pt: r.data.pt }; loi = ""; } else if (r.ok && LOI_MA[r.data.loi]) loi = LOI_MA[r.data.loi];
    } catch (e) {}
    datMgg(moi, loi);
    ve();
    oTrang.querySelector(moi ? ".mgg button" : ".mgg input")?.focus({ preventScroll: true });
  };
  const veTrang = () => {
    if (!oTrang) return;
    oTrang.dataset.khongDich = "";
    const nha = "/index.html#services", nn = N.ngu !== "vi", vua = location.hash === "#xong" && docDon();
    if (vua) return veXong(vua);
    if (!gio.length) {
      oTrang.innerHTML = `<div class="trong"><h1>${esc(T("Giỏ hàng"))}</h1><p>${esc(T("Giỏ hàng đang trống. Bấm Thêm vào giỏ ở sản phẩm bạn muốn mua."))}</p><a href="${nha}">${esc(T("Xem sản phẩm"))}</a> <a href="#don" data-tra-don>${esc(T("Kiểm tra đơn hàng"))}</a></div>`;
      return;
    }
    const mon = gio.map((m, i) => `<li><img alt="" src="${esc(m.anh)}"><div><b>${esc(tenMon(m))}</b>${m.gia ? `<small>${esc(N.gia(m.gia))}</small>` : ""}<button type="button" class="bo" data-bo="${i}">${esc(T("Xóa"))}</button></div><span class="ti-sl"><button type="button" data-i="${i}" data-c="-1" aria-label="${esc(T("Bớt một"))}">−</button><input inputmode="numeric" maxlength="3" value="${m.n}" data-i="${i}" aria-label="${esc(T("Số lượng"))}"><button type="button" data-i="${i}" data-c="1" aria-label="${esc(T("Thêm một"))}">+</button></span><em>${esc(m.het ? T("Hết hàng") : m.gia ? N.gia(m.gia * m.n) : T("Giá liên hệ"))}</em></li>`).join("");
    const o = (ten, nhan, them) => `<label>${esc(T(nhan))}${them}</label>`.replace("NAME", ten);
    if (!oTrang.querySelector("form")) oTrang.innerHTML = `<div class="dau"></div><div class="cot"><ul></ul><form></form></div>`;
    oTrang.querySelector(".dau").innerHTML = `<h1>${esc(T("Giỏ hàng"))} (${dem()})</h1><a href="#don" data-tra-don>${esc(T("Kiểm tra đơn hàng"))}</a><a href="${nha}">${esc(T("Tiếp tục mua hàng"))}</a>`;
    oTrang.querySelector("ul").innerHTML = mon;
    const f = oTrang.querySelector("form");
    if (f.dataset.ngu !== N.ngu) {
      f.dataset.ngu = N.ngu;
      f.innerHTML = `<h2>${esc(T("Thông tin đặt hàng"))}</h2>` +
        o("ten", "Họ và tên", ` *<input name="NAME" autocomplete="name" required maxlength="80">`) +
        `<fieldset><legend>${esc(T("Shop liên hệ lại với bạn qua"))} *</legend><div class="app">${(nn ? ["WhatsApp", "Telegram", "WeChat", "Email", "Điện thoại"] : ["Zalo", "Điện thoại", "WhatsApp", "Telegram", "WeChat", "Email"]).map((k, i) => `<label><input type="radio" name="app" value="${k}" ${khach.app ? (khach.app === k ? "checked" : "") : i ? "" : "checked"}><span>${esc(T(k))}</span></label>`).join("")}</div></fieldset>` +
        `<label><span class="nhanLh"></span> *<input name="lh" maxlength="80" required></label>` +
        `<label><span class="nhanLh2"></span><input name="lh2" maxlength="80" autocomplete="off"></label>` +
        o("dc", nn ? "Địa chỉ giao hàng (kèm quốc gia)" : "Địa chỉ giao hàng", `<textarea name="NAME" autocomplete="street-address" maxlength="300"></textarea>`) +
        o("gc", "Ghi chú (không bắt buộc)", `<textarea name="NAME" maxlength="500"></textarea>`) +
        `<input name="ma2" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px">` +
        `<div class="mgg"></div><p class="tong"></p><small class="phu"></small><button class="dat">${esc(T("Gửi đơn cho shop"))}</button><small>${esc(T("Web không thu tiền trực tuyến. Shop sẽ xác nhận đơn và cách thanh toán với bạn qua chat"))}</small>` +
        `<div class="moi"><p>${esc(T("Cần hỏi thêm về sản phẩm, giá hay cách giao hàng? Nhắn trực tiếp cho Ti-Billiards, chúng tôi luôn sẵn sàng tư vấn"))}</p><div>${(nn ? ["WhatsApp", "Telegram", "WeChat", "Messenger"] : ["Zalo", "Messenger", "WhatsApp", "Telegram", "WeChat"]).map((k) => `<button type="button" data-app="${k}">${N.bieuTuong[k] || ""}${k}</button>`).join("")}</div></div>`;
      ["ten", "lh", "lh2", "dc", "gc"].forEach((k) => { f.elements[k].value = khach[k] || ""; });
      if (!f.elements.app.value) f.elements.app[0].checked = true;
      oLienHe();
    }
    veMgg(f.querySelector(".mgg"));
    f.querySelector(".tong").innerHTML = `<span>${esc(T("Tổng tiền"))}</span><strong>${esc(tong() ? N.gia(phaiTra()) : T("Giá liên hệ"))}</strong>`;
    f.querySelector(".dat").disabled = gio.every((m) => m.het);
    f.querySelector(".phu").textContent = tong() && (nn || gio.some((m) => !m.gia && !m.het)) ? "(" + T(nn ? "chưa gồm món chưa có giá và phí giao hàng" : "chưa gồm món chưa có giá") + ")" : "";
  };
  if (oTrang) {
    addEventListener("popstate", () => ve());
    /* Lấy giá và tình trạng hàng mới nhất cho các món đã chọn */
    fetch("/api/catalog.php", { cache: "no-store" }).then((r) => r.json()).then((d) => {
      gio.forEach((m) => {
        const p = (d.products || []).find((x) => String(x.name || "").trim() === m.ten);
        if (!p) return;
        const cac = p.sizes || [], cua = cac.find((x) => x.label === m.loai.split(", ")[0]);
        m.het = !!(p.soldOut || cua?.soldOut);
        if (cac.length ? cua?.goc : p.goc) m.sale = 1; else delete m.sale;
        /* Món có nhiều cỡ: giá theo cỡ đã chọn. Cỡ không còn bán hoặc bỏ vào giỏ từ trước khi có cỡ thì để giá liên hệ */
        if (cac.length) m.gia = so(cua?.price);
        else m.gia = +String(p.price || "").replace(/\D/g, "") || 0;
      });
      luu();
    }).catch(() => {});
    oTrang.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.mgg) {
        if (b.dataset.mgg === "dung") dungMgg(); else { datMgg(null); ve(); oTrang.querySelector(".mgg input")?.focus({ preventScroll: true }); }
        return;
      }
      if (b.dataset.xong) {
        const d = docDon(), v = b.dataset.xong;
        if (v === "tra") traDon();
        else if (v === "mua") location.href = "/index.html" + (/[?&]lang=(\w+)/.test(location.search) ? "?lang=" + N.ngu : "") + "#services";
        else if (v === "nhan") N.lienHe("", d.tin || "");
        else { chuyen(d); ve(); }
        return;
      }
      if (b.dataset.app) {
        const k = b.dataset.app;
        if (k === "Zalo") window.open("https://zalo.me/0979964459", "_blank", "noopener");
        else if (k === "Messenger") window.open("https://m.me/ticues", "_blank", "noopener");
        else if (k === "WeChat") N.hop(k);
        else N[k.toLowerCase()](N.loiChao());
        return;
      }
      if (b.dataset.bo) gio.splice(+b.dataset.bo, 1);
      else if (b.dataset.c) { const m = gio[+b.dataset.i]; m.n = Math.min(999, Math.max(1, m.n + +b.dataset.c)); }
      else return;
      const giu = b.dataset.c && `[data-i="${b.dataset.i}"][data-c="${b.dataset.c}"]`;
      luu();
      if (giu) oTrang.querySelector(giu)?.focus({ preventScroll: true });
    });
    oTrang.addEventListener("change", (e) => { if (e.target.dataset.i) { gio[+e.target.dataset.i].n = Math.min(999, Math.max(1, parseInt(e.target.value, 10) || 1)); luu(); } });
    oTrang.addEventListener("input", (e) => { if (e.target.name) { oLienHe(); khach[e.target.name] = e.target.value; try { sessionStorage.setItem("ti_khach", JSON.stringify(khach)); } catch (e) {} } });
    oTrang.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches(".mgg input")) { e.preventDefault(); dungMgg(); } });
    oTrang.addEventListener("submit", (e) => { e.preventDefault(); window.tiDem?.("gio_gui"); guiVe(); });
  }

  /* Danh mục: ô sáng chạy theo mục đang xem khi cuộn; điện thoại chỉ có một ô ghi mục đang xem, bấm thì xổ danh sách nhỏ bên phải, lướt để chọn */
  const mucLuc = document.querySelector("[data-categories-menu]"), thanhMuc = mucLuc?.closest(".catalog-sidebar");
  if (luoi && thanhMuc) {
    const nho = matchMedia("(max-width: 1060px)");
    let cho = false;
    const theo = () => {
      cho = false;
      const muc = [...luoi.querySelectorAll("[data-category-section]")], link = [...mucLuc.querySelectorAll("a")];
      if (muc.length < 2 || !link.length) return;
      const day = nho.matches ? thanhMuc.getBoundingClientRect().bottom : dau?.getBoundingClientRect().bottom || 0;
      let ten = link[0].dataset.categoryFilter;
      muc.forEach((m, i) => { if (m.getBoundingClientRect().top <= day + (i ? innerHeight * .25 : 0)) ten = m.dataset.categorySection; });
      const moi = link.find((x) => x.dataset.categoryFilter === ten);
      if (!moi || moi.classList.contains("active")) return;
      link.forEach((x) => x.classList.toggle("active", x === moi));
    };
    addEventListener("scroll", () => { if (!cho) { cho = true; requestAnimationFrame(theo); } }, { passive: true });

    /* Xoay ngang: thanh trên cùng không dính nữa nên cuộn thêm đúng phần đó để mục vừa chọn sát đầu màn hình */
    const thanhTren = document.querySelector(".top-line"), sat = (e) => { if (nho.matches && thanhTren && getComputedStyle(thanhTren).position === "relative" && e.target.closest("[data-category-filter], [data-category-more]")) scrollBy({ top: thanhTren.offsetHeight, behavior: "instant" }); };
    mucLuc.addEventListener("click", sat);
    luoi.addEventListener("click", sat);

    const nutXo = document.createElement("button"), dsXo = document.createElement("div");
    nutXo.type = "button";
    nutXo.className = "ti-xo";
    nutXo.dataset.khongDich = "";
    nutXo.setAttribute("aria-expanded", "false");
    nutXo.innerHTML = `<span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
    dsXo.className = "ti-xo-ds";
    dsXo.dataset.khongDich = "";
    dsXo.hidden = true;
    const xo = (mo) => {
      if (mo) dsXo.innerHTML = [...mucLuc.querySelectorAll("a")].map((x, i) => `<button type="button" data-n="${i}"${x.classList.contains("active") ? ' aria-current="true"' : ""}>${esc(x.textContent)}</button>`).join("");
      dsXo.hidden = !mo;
      const chon = mo && dsXo.querySelector("[aria-current]");
      if (chon) dsXo.scrollTop = chon.offsetTop - (dsXo.clientHeight - chon.offsetHeight) / 2;
      nutXo.setAttribute("aria-expanded", mo);
    };
    nutXo.addEventListener("click", () => xo(dsXo.hidden));
    dsXo.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      xo(false);
      mucLuc.querySelectorAll("a")[b.dataset.n]?.click();
    });
    document.addEventListener("pointerdown", (e) => { if (!dsXo.hidden && !dsXo.contains(e.target) && !nutXo.contains(e.target)) xo(false); }, true);
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !dsXo.hidden) { xo(false); nutXo.focus(); } });
    const ghiTen = () => {
      const ten = (mucLuc.querySelector("a.active") || mucLuc.querySelector("a"))?.textContent.trim() || "", o = nutXo.firstElementChild;
      if (o.textContent !== ten) o.textContent = ten;
    };
    new MutationObserver(ghiTen).observe(mucLuc, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class"] });
    ghiTen();
    thanhMuc.append(nutXo, dsXo);
  }

  if (luoi) new MutationObserver(gan).observe(luoi, { childList: true });
  addEventListener("ti-doi-ngu", ve);
  addEventListener("storage", (e) => { if (e.key === "ti_gio") { doc(); ve(); } });
  window.tiGio = { mo: moGio, don };
  ve();
})();
