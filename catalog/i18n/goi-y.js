/* Gợi ý trong khung chi tiết món của tibilliards.com, i18n.js tự tải tệp này:
   - "Có thể bạn cần": 3 món hợp với món đang xem (cùng dòng cơ như VP2, PRE, Longoni..., rồi tới cùng danh mục), không lấy món hết hàng.
   - "Vừa xem": 3 món khách mở gần đây, chỉ nhớ trong trình duyệt của khách (ti_vua_xem).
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
    @media(min-width:721px){.ti-gy{margin-top:0;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}}
    .ti-gy img{display:block;width:100%;aspect-ratio:1;object-fit:cover}
    .ti-gy span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;height:2.6em;margin:6px 8px 7px;font:500 13px/1.3 "Saira",system-ui,sans-serif}` }));
  const hop = document.createElement("div");
  hop.className = "ti-gy";
  hop.dataset.khongDich = "";
  noi.append(hop);

  let mon = null, dangTai = null, dang = "";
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

  const doc = () => { try { const d = JSON.parse(localStorage.getItem("ti_vua_xem")); return Array.isArray(d) ? d : []; } catch (e) { return []; } };
  const nho = (ten) => { try { localStorage.setItem("ti_vua_xem", JSON.stringify([ten, ...doc().filter((x) => x !== ten)].slice(0, 12))); } catch (e) {} };

  const ve = () => {
    const p = mon?.find((x) => x.name.trim() === dang);
    if (!p) { hop.innerHTML = ""; return; }
    const hopVoi = hopNhau(p), vua = doc().map((t) => mon.find((x) => x.name.trim() === t)).filter((x) => x && x !== p && !hopVoi.includes(x)).slice(0, 3);
    hop.innerHTML = [["Có thể bạn cần", hopVoi, "goi_y"], ["Vừa xem", vua, "vua_xem"]].filter((x) => x[1].length).map(([chu, ds, loai]) =>
      `<section><h4>${esc(N.cau(chu))}</h4><div>${ds.map((x) => `<button type="button" data-id="${esc(x.id)}" data-loai="${loai}"><img src="${esc(x.image || "assets/chua-co-anh.jpg")}" alt="" loading="lazy"><span>${esc(N.dich(x.name))}</span></button>`).join("")}</div></section>`).join("");
  };

  /* Trang chỉ mở được món đang có thẻ trong danh sách. Món nằm sau nút Xem thêm thì đặt một thẻ ẩn, đủ phân loại, giá sale và ảnh như thẻ thật */
  const mo = (p) => {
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
  hop.addEventListener("click", (e) => {
    const b = e.target.closest("button"), p = b && mon.find((x) => String(x.id) === b.dataset.id);
    if (!p) return;
    window.tiDem?.(b.dataset.loai);
    window.tiDem?.("view_item", { items: [{ item_name: p.name }] });
    mo(p);
  });

  new MutationObserver(() => {
    if (!khung.classList.contains("is-open")) return;
    const ten = N.chuGoc(oTen).trim();
    if (!ten || (ten === dang && hop.childElementCount)) return;
    dang = ten;
    ve();
    nho(ten);
    if (!mon) tai().then(ve);
  }).observe(khung, { attributes: true, attributeFilter: ["class", "aria-hidden"] });
  addEventListener("ti-doi-ngu", ve);
})();
