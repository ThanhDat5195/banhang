/* Gợi ý trong khung chi tiết món của tibilliards.com, i18n.js tự tải tệp này:
   - "Có thể bạn cần": 3 món hợp với món đang xem (cùng dòng cơ như VP2, PRE, Longoni..., rồi tới cùng danh mục), không lấy món hết hàng.
   - Nút tim (lưu món, ti_da_luu, tối đa 12 món, chỉ nhớ trong trình duyệt) và nút chia sẻ cạnh dòng Còn hàng; món đã lưu hiện thành một hàng trên danh sách sản phẩm.
   Không hiện giá, giống thẻ sản phẩm ngoài trang. */
(() => {
  const N = window.tiNgonNgu, khung = document.querySelector("[data-product-modal]"), oTen = document.querySelector("[data-product-modal-name]");
  const luoi = document.querySelector("[data-products-grid]"), noi = document.querySelector(".product-detail-card");
  if (!N || !khung || !oTen || !luoi || !noi || window.tiGoiY) return;
  window.tiGoiY = true;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
    .ti-gy{grid-column:1/-1;align-self:stretch;display:grid;gap:14px;min-width:0;margin-top:14px;padding-top:14px;border-top:1px solid #2d2d32;text-align:left}.ti-gy:empty{display:none}
    .ti-gy h4{margin:0 0 8px;color:#fff;font:600 15px/1.2 "Chakra Petch",system-ui,sans-serif}
    .ti-gy div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
    .ti-gy button{display:block;min-width:0;padding:0;border:1px solid #2d2d32;border-radius:10px;background:#161618;color:#e2e2e6;overflow:hidden;cursor:pointer;text-align:left}
    .ti-gy button:focus-visible{border-color:#d9b66a;outline:0}@media(hover:hover){.ti-gy button:hover{border-color:#d9b66a}}
    @media(min-width:721px){.ti-gy{margin-top:0}.ti-gy div{grid-template-columns:repeat(6,minmax(0,1fr))}}
    .ti-gy img{display:block;width:100%;aspect-ratio:1;object-fit:cover}
    .ti-gy span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;height:2.6em;margin:6px 8px 7px;font:500 13px/1.3 "Saira",system-ui,sans-serif}
    .ti-ttd{display:flex;gap:8px}.ti-ttd>.ti-tt{flex:1;min-width:0}.ti-ttd button{position:relative;flex:none;display:grid;place-items:center;width:46px;padding:0;border:0;border-radius:8px;background:#1f1f22;color:#e2e2e6;cursor:pointer}.ti-ttd button:focus-visible{outline:2px solid #d9b66a;outline-offset:2px}
    .ti-ttd svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.ti-ttd .tim[aria-pressed=true]{color:#d9b66a}.ti-ttd .tim[aria-pressed=true] svg{fill:currentColor}
    .ti-ttd em{position:absolute;right:0;bottom:calc(100% + 6px);padding:6px 10px;border-radius:8px;background:#f6f4ef;color:#141416;font:600 13px/1.2 "Saira",system-ui,sans-serif;white-space:nowrap}
    .ti-dl{margin:0 0 14px;text-align:left}.ti-dl[hidden]{display:none}.ti-dl .dau{display:flex;align-items:center;gap:6px;width:100%;margin:0 0 8px;padding:0;border:0;background:none;color:#fff;font:600 15px/1.4 "Chakra Petch",system-ui,sans-serif;cursor:pointer}.ti-dl .dau i{color:#d9b66a;font-style:normal}.ti-dl .dau u{margin-left:auto;color:#d9b66a;font:600 14px/1.4 "Saira",system-ui,sans-serif;text-decoration:none}
    .ti-dl .ti-gy{display:block;margin:0;padding:0;border:0}.ti-dl .ti-gy div{grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:auto;grid-auto-rows:0;row-gap:0;overflow:hidden}.ti-dl.mo .ti-gy div{grid-auto-rows:auto;row-gap:8px}.ti-dl:not(.mo) .ti-gy button:nth-child(n+5){visibility:hidden;border:0}.ti-dl .ti-gy span{font-size:12px;margin:5px 6px 6px}
    @media(min-width:721px){.ti-dl .ti-gy div{grid-template-columns:repeat(8,minmax(0,1fr))}.ti-dl:not(.mo) .ti-gy button:nth-child(n+5){visibility:visible;border:1px solid #2d2d32}.ti-dl:not(.mo) .ti-gy button:nth-child(n+9){visibility:hidden;border:0}}
    @media(min-width:1061px){#products .catalog-layout:has(>.ti-dl:not([hidden])){grid-template-rows:auto minmax(0,1fr)}.catalog-layout:has(>.ti-dl:not([hidden]))>.catalog-sidebar{grid-row:1/span 2}.catalog-layout>.ti-dl{grid-column:2;margin-bottom:-6px}.catalog-layout>.ti-dl:not([hidden])+[data-products-grid]{grid-column:2;grid-row:2}
    /* Máy tính: "Có thể bạn cần" là cột dọc bên trái ảnh */
    .product-detail-card.ti-doc{width:min(1080px,94vw)!important;grid-template-columns:112px minmax(260px,1fr) minmax(280px,1fr)!important}.ti-doc>.product-detail-media{grid-area:1/2;align-self:start!important}.ti-doc>.product-detail-content{grid-area:1/3}
    .ti-doc>.ti-gy{grid-area:1/1;align-self:start;display:block;margin:0;padding:0;border:0}.ti-doc>.ti-gy div{grid-template-columns:minmax(0,1fr)}.ti-doc>.ti-gy h4{font-size:14px;white-space:nowrap}.ti-doc>.ti-gy span{margin:5px 6px 6px;font-size:12px}}` }));
  const hop = document.createElement("div");
  hop.className = "ti-gy";
  hop.dataset.khongDich = "";
  noi.append(hop);
  noi.classList.add("ti-doc");

  let cho = null, mon = null, dangTai = null, dang = "";
  const tai = () => dangTai ||= fetch("/api/catalog.php").then((r) => r.json()).then((d) => { mon = (d.products || []).filter((p) => p && p.name); demChu(); }).catch(() => { dangTai = null; });

  /* Chữ càng ít món có thì càng nói lên hai món đi với nhau (VP2, Longoni). Chữ tiếng Việt chung chung và số đo không tính */
  const CHUNG = new Set("co cu bi bida cho va cao su ong mui day dai phi tu nhien nhap duc chinh hang hop loai den do trang vang xanh hong inox nhua dong kim mm bao ve ren chup chen ngon cot noi khuc oc bumper lam mini trong luong can cum duoi day bit moc treo dung cu thao lap test logo form cap da cnc chuoi tron nang tam nhom bang kiem tra go kep 1oz 2oz 0 1 2 3 5 7 9".split(" "));
  const tach = (s) => { const t = String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); return new Set([...(t.match(/\d+\/\d+[ -]\d+/g) || []).map((x) => x.replace("-", " ")), ...t.replace(/\d+\/\d+[ -]\d+/g, " ").split(/[^a-z0-9]+/)].filter((x) => x.length > 1 && !CHUNG.has(x) && !/^\d+(mm|cm|g|oz)?$/.test(x))); };
  const so = new Map();
  const demChu = () => { so.clear(); mon.forEach((p) => tach(p.name).forEach((t) => so.set(t, (so.get(t) || 0) + 1))); };
  const het = (p) => p.soldOut || (Array.isArray(p.sizes) && p.sizes.length > 0 && p.sizes.every((x) => x.soldOut));
  const hopNhau = (p) => {
    const chu = tach(p.name);
    return mon.filter((x) => x.name !== p.name && !het(x))
      .map((x, i) => [[...tach(x.name)].reduce((d, t) => d + (chu.has(t) ? 2 + 4 / so.get(t) : 0), 0) + (x.category === p.category ? 1.5 : 0), i, x])
      .filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 3).map((x) => x[2]);
  };

  const doc = (khoa) => { try { const d = JSON.parse(localStorage.getItem(khoa)); return Array.isArray(d) ? d : []; } catch (e) { return []; } };
  try { localStorage.removeItem("ti_vua_xem"); } catch (e) {}

  const o3 = (ds, loai) => ds.map((x) => `<button type="button" data-id="${esc(x.id)}" data-loai="${loai}"><img src="${esc(x.image || "assets/chua-co-anh.jpg")}" alt="" loading="lazy"><span>${esc(N.dich(x.name))}</span></button>`).join("");
  const ve = () => {
    const p = mon?.find((x) => x.name.trim() === dang);
    if (!p) { hop.innerHTML = ""; noi.classList.toggle("ti-doc", !mon); return; }
    const ds = hopNhau(p);
    noi.classList.toggle("ti-doc", ds.length > 0);
    hop.innerHTML = ds.length ? `<section><h4>${esc(N.cau("Có thể bạn cần"))}</h4><div>${o3(ds, "goi_y")}</div></section>` : "";
  };

  /* Trang chỉ mở được món đang có thẻ trong danh sách. Món nằm sau nút Xem thêm thì đặt một thẻ ẩn, đủ phân loại, giá sale và ảnh như thẻ thật */
  const mo = (p) => {
    /* Trang chưa nhận danh sách thật (còn danh sách mẫu trùng mã): chờ rồi mới mở, nếu không sẽ mở nhầm món */
    const dau = luoi.querySelector(".product-card:not(.ti-the-an *)");
    if (dau && !mon.some((x) => x.name.trim() === N.chuGoc(dau.querySelector("h3")).trim())) {
      cho?.disconnect();
      cho = new MutationObserver(() => { cho.disconnect(); cho = null; mo(p); });
      cho.observe(luoi, { childList: true });
      return;
    }
    let the = [...luoi.querySelectorAll(".product-card")].find((t) => t.dataset.productId === String(p.id) && N.chuGoc(t.querySelector("h3")).trim() === p.name.trim());
    if (!the) {
      luoi.querySelector(":scope > .ti-the-an")?.remove();
      const o = document.createElement("div");
      o.className = "ti-the-an";
      o.style.display = "none";
      the = document.createElement("article");
      the.className = "product-card";
      the.dataset.productId = p.id;
      the.dataset.category = p.category || "";
      if (p.soldOut) the.dataset.het = "";
      if (Array.isArray(p.sizes) && p.sizes.length) the.dataset.kichCo = JSON.stringify(p.sizes);
      if (p.goc) Object.assign(the.dataset, { gia: p.price, goc: p.goc, giam: Number(p.giam) || 0 });
      if (p.spec) the.dataset.thongSo = p.spec;
      the.innerHTML = `<img src="${esc(p.image || "assets/chua-co-anh.jpg")}" alt=""><h3>${esc(p.name)}</h3><div class="gia-lh"></div>`;
      o.append(the);
      luoi.append(o);
    }
    the.click();
    [khung, noi, noi.querySelector(".product-detail-content")].forEach((e) => e?.scrollTo({ top: 0 }));
    khung.querySelector(".product-detail-close")?.focus({ preventScroll: true });
  };
  const bam = (e) => {
    const b = e.target.closest("button"), p = b && mon.find((x) => String(x.id) === b.dataset.id);
    if (!p) return;
    window.tiDem?.(b.dataset.loai);
    window.tiDem?.("view_item", { items: [{ item_name: p.name }] });
    mo(p);
  };
  hop.addEventListener("click", bam);

  /* Lưu món và chia sẻ */
  const dongLuu = document.createElement("section"), tim = document.createElement("button"), gui = document.createElement("button"), tt = khung.querySelector(".ti-mua .ti-tt");
  dongLuu.className = "ti-dl";
  dongLuu.hidden = true;
  dongLuu.dataset.khongDich = "";
  luoi.before(dongLuu);
  const veLuu = () => {
    const ds = doc("ti_da_luu"), L = (mon || []).filter((x) => ds.includes(x.name.trim())).sort((a, b) => ds.indexOf(a.name.trim()) - ds.indexOf(b.name.trim())), co = ds.includes(dang), cot = matchMedia("(min-width:721px)").matches ? 8 : 4;
    tim.setAttribute("aria-pressed", co);
    tim.title = N.cau(co ? "Bỏ lưu" : "Lưu món");
    gui.title = N.cau("Chia sẻ");
    [tim, gui].forEach((b) => b.setAttribute("aria-label", b.title));
    dongLuu.hidden = !L.length;
    if (!L.length) return;
    dongLuu.innerHTML = `<button type="button" class="dau" aria-expanded="${dongLuu.classList.contains("mo")}"><i>♥</i>${esc(N.cau("Đã lưu"))} (${L.length})${L.length > cot ? `<u>${esc(N.cau(dongLuu.classList.contains("mo") ? "Thu gọn" : "Xem thêm"))}</u>` : ""}</button><div class="ti-gy"><div>${o3(L, "da_luu")}</div></div>`;
  };
  dongLuu.addEventListener("click", (e) => { if (e.target.closest(".dau")) { dongLuu.classList.toggle("mo"); veLuu(); } else bam(e); });
  if (tt) {
    const h = document.createElement("div");
    h.className = "ti-ttd";
    tt.before(h);
    tim.type = gui.type = "button";
    tim.className = "tim";
    tim.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20Z"/></svg>`;
    gui.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>`;
    h.append(tt, tim, gui);
    tim.addEventListener("click", () => {
      const ds = doc("ti_da_luu"), co = ds.includes(dang);
      try { localStorage.setItem("ti_da_luu", JSON.stringify(co ? ds.filter((x) => x !== dang) : [dang, ...ds].slice(0, 12))); } catch (e) {}
      if (!co) window.tiDem?.("luu_mon", { items: [{ item_name: dang }] });
      veLuu();
    });
    gui.addEventListener("click", async () => {
      const url = "https://tibilliards.com/?sp=" + window.tiSlug(dang) + "&utm_source=khach&utm_medium=social";
      window.tiDem?.("chia_se", { items: [{ item_name: dang }] });
      if (navigator.share && matchMedia("(pointer:coarse)").matches) return void navigator.share({ title: N.dich(dang), url }).catch(() => {});
      let chu = "Đã chép link";
      try { await navigator.clipboard.writeText(url); } catch (e) { chu = ""; prompt("", url); }
      if (!chu) return;
      gui.querySelector("em")?.remove();
      const m = Object.assign(document.createElement("em"), { textContent: N.cau(chu) });
      m.setAttribute("role", "status");
      gui.append(m);
      setTimeout(() => m.remove(), 1600);
    });
  }

  new MutationObserver(() => {
    if (!khung.classList.contains("is-open")) return;
    const ten = N.chuGoc(oTen).trim();
    if (!ten || (ten === dang && hop.childElementCount)) return;
    dang = ten;
    veLuu();
    ve();
    if (!mon) tai().then(() => { ve(); veLuu(); });
  }).observe(khung, { attributes: true, attributeFilter: ["class", "aria-hidden"] });
  addEventListener("ti-doi-ngu", () => { ve(); veLuu(); });
  if (doc("ti_da_luu").length) tai().then(() => veLuu());
})();
