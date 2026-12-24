/* Giỏ hàng cho phần Sản phẩm trên tibilliards.com. i18n.js tự tải tệp này.
   Giỏ nằm trong máy của khách (localStorage), gửi đơn bằng cách soạn sẵn tin nhắn cho ứng dụng chat khách chọn. */
(() => {
  const N = window.tiNgonNgu, luoi = document.querySelector("[data-products-grid]");
  if (!N || !luoi || window.tiGio) return;
  const T = (s) => N.cau(s), esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  let gio = [], ghiChu = "";
  const doc = () => {
    try {
      const d = JSON.parse(localStorage.getItem("ti_gio"));
      gio = Array.isArray(d) ? d.filter((m) => m && typeof m.ten === "string" && m.n > 0).map((m) => ({ ten: m.ten, loai: String(m.loai || ""), gia: +m.gia || 0, anh: String(m.anh || ""), n: Math.min(999, Math.floor(m.n)) })) : [];
    } catch (e) { gio = []; }
  };
  doc();
  const so = (s) => { const m = String(s || "").trim().match(/^(\d[\d.,]*)\s*(?:đ|₫|vnđ|vnd)?$/i); return m ? +m[1].replace(/\D/g, "") : 0; };
  const tong = () => gio.reduce((a, m) => a + m.gia * m.n, 0), dem = () => gio.reduce((a, m) => a + m.n, 0);
  const tenMon = (m) => N.dich(m.ten) + (m.loai ? " - " + m.loai.split(", ").map(T).join(", ") : "");

  const kieu = document.createElement("style");
  kieu.textContent = `
    #products .ti-them{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:40px;margin:8px 0 0;padding:6px 8px;box-sizing:border-box;border:1px solid var(--yellow,#f6c343);border-radius:5px;background:transparent;color:var(--yellow,#f6c343);font-family:inherit;font-size:.92rem;font-weight:700;line-height:1.2;cursor:pointer}
    #products .ti-them:hover{background:rgba(246,195,67,.14)}#products .ti-them.co{background:rgba(246,195,67,.2)}
    .ti-them svg,.ti-nut-gio svg{width:19px;height:19px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
    .product-detail-actions .ti-them{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:8px 18px;border:1px solid #f6c343;border-radius:8px;background:transparent;color:#f6c343;font-family:inherit;font-size:1rem;font-weight:700;line-height:1.2;cursor:pointer}
    .ti-nut-gio{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:40;display:flex;align-items:center;gap:8px;min-height:50px;max-width:calc(100vw - 150px);padding:0 20px;border:0;border-radius:25px;background:#d9142b;color:#fff;box-shadow:0 6px 22px rgba(0,0,0,.55);font:700 16px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;white-space:nowrap;cursor:pointer}
    .ti-nut-gio[hidden],html.xem-catalog .ti-nut-gio{display:none!important}
    .ti-gio-dau{position:relative;flex:0 0 auto;display:inline-grid;place-items:center;width:40px;height:38px;padding:0;border:1px solid rgba(246,195,67,.55);border-radius:8px;background:#0c0c0d;color:#f6c343;box-sizing:border-box;cursor:pointer}
    .ti-gio-dau:hover{border-color:#f6c343;color:#ffd76a;background:#1a1608}.ti-gio-dau:focus-visible{outline:2px solid #fff;outline-offset:2px}
    .ti-gio-dau svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
    .ti-gio-dau b{position:absolute;top:-8px;right:-8px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;box-sizing:border-box;background:#d9142b;color:#fff;font:700 12px/20px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:center}.ti-gio-dau b:empty{display:none}
    @media(min-width:721px) and (max-width:1320px){.ti-gio-dau{width:36px;height:34px}}
    @media(max-width:720px){.site-header>.ti-gio-dau{position:absolute;top:12px;left:12px;width:48px;height:44px;z-index:2}}
    .ti-hop.gio .trong{margin:8px 0 16px;text-align:center;color:#d8d4cb}
    .ti-hop.gio{width:min(480px,calc(100vw - 24px));max-height:92dvh;overflow:auto;text-align:left}.ti-hop.gio h2{text-align:center}
    .ti-hop.gio ul{list-style:none;margin:0;padding:0}.ti-hop.gio li{display:grid;grid-template-columns:60px minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:10px 0;border-bottom:1px solid #303034}
    .ti-hop.gio li img{grid-row:1/3;width:60px;height:60px;object-fit:cover;border-radius:8px}.ti-hop.gio li b{grid-column:2/4;font-size:15px;line-height:1.3;overflow-wrap:anywhere}.ti-hop.gio li em{font-style:normal;color:#f6c343;font-weight:700;font-size:15px}
    .ti-hop.gio .sl{display:flex;align-items:center;border:1px solid #55555a;border-radius:8px}.ti-hop.gio .sl span{min-width:26px;text-align:center;font-weight:700}
    .ti-hop.gio .sl button{position:static;width:40px;height:38px;font-size:20px}
    .ti-hop.gio .tong{display:flex;justify-content:space-between;margin:14px 0 0;font-size:19px;font-weight:700}.ti-hop.gio .tong+small{display:block;color:#b9b5ac;font-size:14px}
    .ti-hop.gio textarea{display:block;width:100%;min-height:64px;margin:14px 0 0;padding:10px 12px;box-sizing:border-box;border:1px solid #55555a;border-radius:9px;background:#1f1f22;color:#f6f4ef;font-family:inherit;font-size:16px;line-height:1.4;resize:vertical}.ti-hop.gio textarea::placeholder{color:#b9b5ac}
    .ti-hop.gio button.gui,.ti-hop.gio button.xoa{position:static;display:block;width:100%;height:auto;min-height:48px;margin-top:12px;border-radius:9px;font-size:16px;font-weight:700}.ti-hop.gio button.gui{background:#f6c343;color:#141003}.ti-hop.gio button.xoa{margin-top:4px;color:#b9b5ac;font-weight:400}
  `;
  document.head.append(kieu);
  const XE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.500l2.200 11h10.300l2-8H6.200"/><circle cx="9" cy="19.500" r="1.300"/><circle cx="17" cy="19.500" r="1.300"/></svg>`;

  const nutGio = document.createElement("button");
  nutGio.type = "button";
  nutGio.className = "ti-nut-gio";
  nutGio.dataset.khongDich = "";
  nutGio.addEventListener("click", () => moGio());
  document.body.append(nutGio);

  /* Nút giỏ hàng luôn hiện cạnh nút ngôn ngữ, trên điện thoại nằm góc trái */
  const nutDau = document.createElement("button"), dau = document.querySelector(".site-header"), cong = document.querySelector(".header-tools");
  nutDau.type = "button";
  nutDau.className = "ti-gio-dau";
  nutDau.dataset.khongDich = "";
  nutDau.innerHTML = XE + "<b></b>";
  nutDau.addEventListener("click", () => moGio());
  if (dau && cong) {
    const hep = matchMedia("(max-width: 720px)"), dat = () => { if (hep.matches) dau.append(nutDau); else if (cong.querySelector(".ti-ngu")) cong.querySelector(".ti-ngu").after(nutDau); else cong.prepend(nutDau); };
    hep.addEventListener("change", dat);
    dat();
  }

  const nhan = (b, n) => { const c = `${XE}<span>${esc(n ? T("Trong giỏ") + ": " + n : T("Thêm vào giỏ"))}</span>`; if (b.dataset.v !== c) { b.dataset.v = c; b.innerHTML = c; b.classList.toggle("co", n > 0); } };
  const tenThe = (t) => N.chuGoc(t.querySelector("h3")).trim();
  const taoNut = () => { const b = document.createElement("button"); b.type = "button"; b.className = "ti-them"; b.dataset.khongDich = ""; return b; };
  const gan = () => luoi.querySelectorAll(".product-card").forEach((t) => {
    let b = t.querySelector(".ti-them");
    if (!b) t.append(b = taoNut());
    const ten = tenThe(t);
    nhan(b, gio.reduce((a, m) => a + (m.ten === ten ? m.n : 0), 0));
  });
  const oChiTiet = document.querySelector(".product-detail-actions");
  let nutChiTiet = null;
  if (oChiTiet) { nutChiTiet = taoNut(); oChiTiet.querySelector(".product-detail-call")?.after(nutChiTiet); nhan(nutChiTiet, 0); }

  const ve = () => {
    gan();
    if (nutChiTiet) { nutChiTiet.dataset.v = ""; nhan(nutChiTiet, 0); }
    nutDau.setAttribute("aria-label", `${T("Giỏ hàng")} (${dem()})`);
    nutDau.title = T("Giỏ hàng");
    nutDau.querySelector("b").textContent = gio.length ? (dem() > 99 ? "99+" : dem()) : "";
    nutGio.hidden = !gio.length;
    nutGio.innerHTML = `${XE}<span>${esc(T("Giỏ hàng"))} (${dem()})</span>`;
  };
  const luu = () => { try { localStorage.setItem("ti_gio", JSON.stringify(gio)); } catch (e) {} ve(); };
  const them = (mon) => {
    const cu = gio.find((m) => m.ten === mon.ten && m.loai === mon.loai);
    if (cu) { cu.n = Math.min(999, cu.n + 1); cu.gia = mon.gia; } else gio.push({ ...mon, n: 1 });
    luu();
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.(".ti-them");
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    const the = b.closest(".product-card");
    if (the) return them({ ten: tenThe(the), loai: "", gia: so(N.chuGoc(the.querySelector(".catalog-price strong"))), anh: the.querySelector("img")?.src || "" });
    const loai = [...document.querySelectorAll("[data-product-modal-variants] button.active")].map((x) => N.chuGoc(x.querySelector("span")) || x.textContent.trim()).join(", ");
    them({ ten: N.chuGoc(document.querySelector("[data-product-modal-name]")).trim(), loai, gia: so(N.chuGoc(document.querySelector("[data-product-modal-price]"))), anh: document.querySelector("[data-product-modal-image]")?.src || "" });
    nhan(b, 1);
    const s = b.querySelector("span");
    s.textContent = "✓ " + T("Trong giỏ");
    setTimeout(() => { b.dataset.v = ""; nhan(b, 0); }, 1500);
  }, true);
  luoi.addEventListener("keydown", (e) => { if (e.target.closest(".ti-them")) e.stopPropagation(); }, true);

  /* Khách nước ngoài: kèm tên tiếng Việt và tổng tiền VND để shop đọc được */
  const don = () => {
    const vnd = (v) => v.toLocaleString("vi-VN") + "đ", ngoai = N.ngu !== "vi";
    const dong = gio.map((m, i) => {
      const goc = m.ten + (m.loai ? " - " + m.loai : ""), t = tenMon(m);
      return `${i + 1}. ${t}${ngoai && t !== goc ? ` (${goc})` : ""} x ${m.n}${m.gia ? " = " + N.gia(m.gia * m.n) : ""}`;
    });
    const s = tong(), hien = N.gia(s);
    return [T("Chào Ti-Billiards, mình muốn đặt") + ":", ...dong, ...(s ? [`${T("Tổng tiền")}: ${hien}${hien.startsWith("$") ? ` (${vnd(s)})` : ""}`] : []), ...(ghiChu.trim() ? [`${T("Ghi chú")}: ${ghiChu.trim()}`] : [])].join("\n");
  };
  const moGio = () => {
    document.querySelector(".ti-hop")?.remove();
    const d = document.createElement("dialog");
    d.className = "ti-hop gio";
    d.dataset.khongDich = "";
    const veHop = () => {
      const cuon = d.scrollTop;
      d.setAttribute("aria-label", T("Giỏ hàng"));
      if (!gio.length) { d.innerHTML = `<button type="button" data-dong aria-label="${esc(T("Đóng"))}">✕</button><h2>${esc(T("Giỏ hàng"))}</h2><p class="trong">${esc(T("Giỏ hàng đang trống. Bấm Thêm vào giỏ ở sản phẩm bạn muốn mua."))}</p>`; return; }
      d.innerHTML = `<button type="button" data-dong aria-label="${esc(T("Đóng"))}">✕</button><h2>${esc(T("Giỏ hàng"))} (${dem()})</h2><ul>${gio.map((m, i) => `<li><img alt="" src="${esc(m.anh)}"><b>${esc(tenMon(m))}</b><em>${esc(m.gia ? N.gia(m.gia * m.n) : T("Giá liên hệ"))}</em><span class="sl"><button type="button" data-i="${i}" data-c="-1" aria-label="${esc(T("Bớt một"))}">−</button><span>${m.n}</span><button type="button" data-i="${i}" data-c="1" aria-label="${esc(T("Thêm một"))}">+</button></span></li>`).join("")}</ul>` +
        (tong() ? `<p class="tong"><span>${esc(T("Tổng tiền"))}</span><span>${esc(N.gia(tong()))}</span></p><small>(${esc(T("chưa gồm món chưa có giá và phí giao hàng"))})</small>` : "") +
        `<textarea maxlength="500" placeholder="${esc(T("Tên, số điện thoại, địa chỉ hoặc ghi chú (không bắt buộc)"))}" aria-label="${esc(T("Ghi chú"))}"></textarea><button type="button" class="gui">${esc(T("Gửi đơn qua chat"))}</button><button type="button" class="xoa">${esc(T("Xóa giỏ"))}</button>`;
      const o = d.querySelector("textarea");
      o.value = ghiChu;
      o.addEventListener("input", () => { ghiChu = o.value; });
      d.scrollTop = cuon;
    };
    d.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (e.target === d || (b && "dong" in b.dataset)) return d.close();
      if (!b) return;
      if (b.dataset.c) { const m = gio[+b.dataset.i]; m.n = Math.min(999, m.n + +b.dataset.c); if (m.n < 1) gio.splice(+b.dataset.i, 1); luu(); veHop(); }
      else if (b.className === "xoa") { gio = []; luu(); d.close(); }
      else if (b.className === "gui") { const t = don(); d.close(); N.lienHe("", t); }
    });
    d.addEventListener("close", () => d.remove());
    document.body.append(d);
    veHop();
    d.showModal();
    d.focus();
  };

  new MutationObserver(gan).observe(luoi, { childList: true });
  addEventListener("ti-doi-ngu", ve);
  addEventListener("storage", (e) => { if (e.key === "ti_gio") { doc(); ve(); } });
  window.tiGio = { mo: moGio, don };
  ve();
})();
