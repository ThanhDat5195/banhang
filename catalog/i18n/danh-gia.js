/* Khách đánh giá món đã mua trên tibilliards.com, i18n.js tự tải tệp này:
   - Chỉ khách có đơn "Hoàn thành" mới gửi được: tra đơn (gio.js) rồi bấm "Đánh giá" cạnh món. Máy chủ kiểm tra lại đơn.
   - Chủ shop duyệt trong app (Đơn đặt web > Đánh giá) thì mới hiện trong khung chi tiết của món.
   - Máy chủ: action webDonTra với {dg: "ds" | "mon" | "gui"}, nguồn don-web/DonWeb.gs. */
(() => {
  const N = window.tiNgonNgu;
  if (!N || window.tiDanhGia) return;
  const MAY = window.tiMayChu, esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"), T = (s) => N.cau(s);
  const goi = async (data) => { const r = await (await fetch(MAY, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "webDonTra", data }) })).json(); if (!r.ok) throw new Error(r.error || ""); return r.data; };
  const sao = (n) => `<span class="ti-sao" role="img" aria-label="${n}/5"><i style="width:${n * 20}%">★★★★★</i>★★★★★</span>`;
  const ngay = (l) => new Date(l).toLocaleDateString(N.ngu === "vi" ? "vi-VN" : N.ngu, { day: "numeric", month: "numeric", year: "numeric" });
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
    .ti-sao{position:relative;display:inline-block;color:#4a4a52;font:16px/1 Arial,sans-serif;letter-spacing:1px;white-space:nowrap}.ti-sao i{position:absolute;inset:0 auto 0 0;overflow:hidden;color:#d9b66a;font-style:normal}
    .ti-diem{display:flex;align-items:center;align-self:start;gap:8px;margin:0;padding:0;border:0;background:none;color:#e2e2e6;font:500 14px/1.2 "Saira",system-ui,sans-serif;cursor:pointer}.ti-diem[hidden]{display:none}.ti-diem:focus-visible{outline:2px solid #d9b66a;outline-offset:3px}
    .ti-dg{grid-column:1/-1;min-width:0;margin-top:14px;padding-top:14px;border-top:1px solid #2d2d32;color:#e2e2e6;font:14.5px/1.45 "Saira",system-ui,sans-serif;text-align:left}.ti-dg[hidden]{display:none}
    .ti-dg h4{margin:0 0 8px;color:#fff;font:600 15px/1.2 "Chakra Petch",system-ui,sans-serif}.ti-dg .ds{display:grid;gap:8px}
    .ti-dg article{display:flex;gap:10px;min-width:0;padding:10px 12px;border:1px solid #2d2d32;border-radius:10px;background:#161618}.ti-dg article>div{flex:1;min-width:0}
    .ti-dg header{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px}.ti-dg header b{color:#fff;font-weight:600}.ti-dg small{color:#a5a5ad;font-size:13px}.ti-dg p{margin:4px 0 0;color:#e2e2e6;font:inherit;overflow-wrap:anywhere}
    .ti-dg .anh{flex:none;width:64px;height:64px;padding:0;border:0;border-radius:8px;background:#1f1f22;overflow:hidden;cursor:zoom-in}.ti-dg .anh img{display:block;width:100%;height:100%;object-fit:cover}
    .ti-dg .them{margin-top:8px;padding:0;border:0;background:none;color:#d9b66a;font:600 14px/1.6 "Saira",system-ui,sans-serif;cursor:pointer}
    @media(min-width:721px){.ti-dg{margin-top:0}.ti-dg .ds{grid-template-columns:repeat(2,minmax(0,1fr))}}
    .ti-don .mon{align-items:center}.ti-don .mon span{flex:1}.ti-don .mon .dg{flex:none;height:36px;padding:0 14px;border:1.5px solid #d9b66a;border-radius:18px;background:none;color:#e8cb8a;font:600 14px/1 "Saira",system-ui,sans-serif;cursor:pointer}.ti-don .mon .dg:disabled{border-color:#3a3a40;color:#94949c;cursor:default}
    .ti-hop.ti-vdg .chon{display:flex;justify-content:center;gap:2px;margin:0 0 12px}.ti-vdg .chon button{width:48px;height:46px;padding:0;border:0;background:none;color:#4a4a52;font:34px/1 Arial,sans-serif;cursor:pointer}.ti-vdg .chon button.co{color:#d9b66a}
    .ti-vdg textarea{display:block;width:100%;height:92px;padding:10px 12px;box-sizing:border-box;border:1px solid #4a4a52;border-radius:9px;background:#1f1f22;color:#fff;font:16px/1.4 "Saira",system-ui,sans-serif;resize:none}
    .ti-vdg .duoi{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px;margin-top:10px}.ti-vdg .duoi>*{display:flex;align-items:center;justify-content:center;height:46px;box-sizing:border-box;border-radius:9px;font:600 16px/1 "Saira",system-ui,sans-serif;cursor:pointer}
    .ti-vdg label{min-width:112px;padding:0 14px;border:1px solid #4a4a52;background:#1f1f22;color:#fff;overflow:hidden}.ti-vdg label:focus-within{border-color:#d9b66a}.ti-vdg label input{position:absolute;width:1px;height:1px;opacity:0}.ti-vdg label.co{padding:0}.ti-vdg label img{width:100%;height:100%;border-radius:0;object-fit:cover}
    .ti-vdg .gui{border:0;background:#d9b66a;color:#141416}.ti-vdg .gui:disabled{opacity:.6}.ti-hop.ti-xa{width:min(640px,calc(100vw - 32px));padding:8px}.ti-xa img{max-height:80vh;object-fit:contain;background:none}` }));

  const hop = (lop, ma) => {
    const d = document.createElement("dialog");
    d.className = "ti-hop " + lop;
    d.dataset.khongDich = "";
    d.innerHTML = `<button type="button" aria-label="${esc(T("Đóng"))}">✕</button>` + ma;
    d.addEventListener("click", (e) => { if (e.target === d || e.target === d.firstChild) d.close(); });
    d.addEventListener("close", () => d.remove());
    document.body.append(d);
    d.showModal();
    return d;
  };

  /* Ảnh thu nhỏ ngay trên máy khách để vừa một ô của Sheet (dưới 45.000 chữ) */
  const nenAnh = async (tep) => {
    const im = new Image(), u = URL.createObjectURL(tep);
    try { im.src = u; await im.decode(); } finally { URL.revokeObjectURL(u); }
    for (const [canh, q] of [[720, .7], [640, .6], [560, .5], [440, .45], [320, .4]]) {
      const t = Math.min(1, canh / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(im.naturalWidth * t));
      c.height = Math.max(1, Math.round(im.naturalHeight * t));
      const x = c.getContext("2d");
      x.fillStyle = "#fff";
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(im, 0, 0, c.width, c.height);
      const s = c.toDataURL("image/jpeg", q);
      if (s.length < 45000) return s;
    }
    throw 0;
  };

  /* Khách viết đánh giá, mở từ thẻ kết quả tra đơn. xong(): đã gửi */
  const viet = (mon, lh, so, xong) => {
    let diem = 5, anh = "";
    const d = hop("ti-vdg", `<h2>${esc(T("Đánh giá"))}</h2><p class="sp">${esc(N.dich(mon))}</p><div class="chon">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-s="${i}" aria-label="${i}/5">★</button>`).join("")}</div><textarea maxlength="400" placeholder="${esc(T("Bạn thấy món này thế nào?"))}" aria-label="${esc(T("Bạn thấy món này thế nào?"))}"></textarea><div class="duoi"><label><span>${esc(T("+ Ảnh"))}</span><input type="file" accept="image/*"></label><button type="button" class="gui">${esc(T("Gửi đánh giá"))}</button></div><div role="status"></div>`);
    const to = () => d.querySelectorAll("[data-s]").forEach((b) => { b.classList.toggle("co", +b.dataset.s <= diem); b.setAttribute("aria-pressed", +b.dataset.s === diem); }), bao = (s) => { d.querySelector("[role=status]").innerHTML = `<p>${esc(T(s))}</p>`; };
    to();
    d.addEventListener("change", async (e) => {
      if (!e.target.files?.[0]) return;
      try { anh = await nenAnh(e.target.files[0]); const l = d.querySelector("label"); l.classList.add("co"); l.querySelector("img,span").outerHTML = `<img alt="" src="${anh}">`; }
      catch (x) { bao("Không đọc được ảnh này"); }
    });
    d.addEventListener("click", async (e) => {
      const s = e.target.closest("[data-s]"), nut = e.target.closest(".gui");
      if (s) { diem = +s.dataset.s; to(); }
      if (!nut) return;
      nut.disabled = true;
      try {
        await goi({ dg: "gui", lh, so, mon, sao: diem, chu: d.querySelector("textarea").value, anh, ngu: N.ngu });
        window.tiDem?.("danh_gia");
        xong();
        d.innerHTML = `<button type="button" aria-label="${esc(T("Đóng"))}">✕</button><h2>${esc(T("Cảm ơn bạn!"))}</h2><p>${esc(T("Đánh giá sẽ hiện sau khi shop duyệt"))}</p>`;
      } catch (x) { nut.disabled = false; bao("Chưa gửi được, thử lại sau ít phút"); }
    });
  };
  window.tiDanhGia = { viet };

  /* Phần xem trong khung chi tiết */
  const khung = document.querySelector("[data-product-modal]"), oTen = document.querySelector("[data-product-modal-name]"), noi = document.querySelector(".product-detail-card");
  if (!khung || !oTen || !noi) return;
  const o = document.createElement("section"), dong = document.createElement("button");
  o.className = "ti-dg";
  dong.type = "button";
  dong.className = "ti-diem";
  o.dataset.khongDich = dong.dataset.khongDich = "";
  o.hidden = dong.hidden = true;
  oTen.after(dong);
  noi.querySelector(".ti-gy") ? noi.querySelector(".ti-gy").before(o) : noi.append(o);
  dong.addEventListener("click", () => o.scrollIntoView({ behavior: "smooth", block: "start" }));

  /* Tổng của mọi món tải một lần, bài và ảnh của từng món chỉ tải khi mở món có đánh giá */
  let tong = null, dang = "", het = false;
  const bai = new Map();
  const layTong = () => tong ||= goi({ dg: "ds" }).then((r) => r.tong || {}).catch(() => { tong = null; return {}; });
  const ve = (t, ds) => {
    o.hidden = dong.hidden = !t;
    if (!t) return;
    const tb = Math.round(t[0] / t[1] * 10) / 10, so = tb.toLocaleString(N.ngu === "vi" ? "vi-VN" : N.ngu);
    dong.innerHTML = `${sao(tb)}<span>${so} (${t[1]})</span>`;
    o.innerHTML = `<h4>${esc(T("Khách đánh giá"))} (${t[1]})</h4><div class="ds">${(het ? ds : ds.slice(0, 2)).map((x, i) => `<article><div><header>${sao(x.sao)}<b>${esc(x.ten)}</b><small>${esc(ngay(x.luc))}</small></header>${x.chu ? `<p>${esc(x.chu)}</p>` : ""}</div>${x.anh ? `<button type="button" class="anh" data-i="${i}" aria-label="${esc(T("Xem ảnh"))}"><img src="${esc(x.anh)}" alt=""></button>` : ""}</article>`).join("")}</div>${!het && ds.length > 2 ? `<button type="button" class="them">${esc(T("Xem thêm"))}</button>` : ""}`;
  };
  const mo = async () => {
    const ten = dang, t = (await layTong())[ten];
    if (ten !== dang) return;
    ve(t, bai.get(ten) || []);
    if (!t || bai.has(ten)) return;
    try { bai.set(ten, (await goi({ dg: "mon", mon: ten })).ds || []); } catch (e) { return; }
    if (ten === dang) ve(t, bai.get(ten));
  };
  o.addEventListener("click", (e) => {
    const a = e.target.closest(".anh");
    if (a) return void hop("ti-xa", `<img alt="" src="${esc(bai.get(dang)[+a.dataset.i].anh)}">`);
    if (e.target.closest(".them")) { het = true; mo(); }
  });
  new MutationObserver(() => {
    const ten = N.chuGoc(oTen).trim();
    if (!khung.classList.contains("is-open") || !ten || ten === dang) return;
    dang = ten;
    het = false;
    ve(null);
    mo();
  }).observe(khung, { attributes: true, attributeFilter: ["class", "aria-hidden"] });
  addEventListener("ti-doi-ngu", () => { if (dang) mo(); });
})();
