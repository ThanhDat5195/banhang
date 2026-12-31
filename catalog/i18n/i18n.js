/* Ngôn ngữ cho tibilliards.com và trang catalog.
   Trang gốc luôn là tiếng Việt; tệp này thay chữ trên trang theo ngôn ngữ khách chọn (en, zh, ja, ko).
   Bản dịch nằm trong en.json, zh.json, ja.json, ko.json: "cau" = câu (khóa là mã băm của câu tiếng Việt), "tu" = từ ghép để dịch tên sản phẩm mới.
   Nguồn và build.js: thư mục dự án app-quan-ly/i18n. */
(() => {
  if (window.tiNgonNgu) return;
  /* Mục Tin tức đã bỏ (28/12/2026): link cũ chuyển về trang chủ */
  if (/^\/news(\.html)?\/?$/.test(location.pathname) && /(^|\.)tibilliards\.com$/.test(location.hostname)) { location.replace("/"); return; }
  const GOC = new URL("./", document.currentScript ? document.currentScript.src : "https://app.tibilliards.com/catalog/i18n/").href;
  const NGU = { vi: ["Tiếng Việt", "VI"], en: ["English", "EN"], zh: ["中文", "中文"], ja: ["日本語", "日本語"], ko: ["한국어", "한국어"] };
  const WA = "https://wa.me/84989036939", TG = "https://t.me/+84989036939", html = document.documentElement, trongKhung = window.parent !== window;

  /* Ảnh nhẹ: ảnh sản phẩm có tên trong danh sách thì lấy bản nhẹ (catalog/a/n cho thẻ, catalog/a/v cho khung chi tiết).
     Ảnh mới chưa có bản nhẹ, hoặc bản nhẹ bị lỗi, thì dùng ảnh gốc trên hosting. Danh sách do anh-nhe.py ghi. */
  const ANH = new Set("chua-co-anh banner-mach3-01-original banner-mach3-02-original banner-mach3-03-original banner-mach3-04-original banner-mach3-05-original banner-mach3-06-original option-20260619-010705-48ef4061 product-1781454764-5621 product-1781455798-3193 product-1781511084-5346 product-1781514706-2679 product-1781515433-3241 product-1781515692-6379 product-1781673710-1723 product-1781674078-5437 product-1781674744-4036 product-1781678057-4393 product-1781678564-6211 product-1781678885-7361 product-1781761721-7518 product-1781764033-6494 product-1781771579-8422 product-1781771915-3650 product-1781773838-4836 product-1782106575-2455 product-1782107108-7713 product-1782108772-9202 product-1782109309-1507 product-1782109823-7674 product-1782110158-9597 product-1782110445-2131 product-1782110727-3547 product-1782110954-9253 product-1782111277-7200 product-1782111580-8756 product-1782111897-5327 product-1782112479-8671 product-1782112751-7260 product-1782113055-3148 product-1782113203-8459 product-1782113386-8128 product-1782113680-2035 product-1782114550-1128 product-1782114799-5176 product-1782115198-6913 product-1782115368-4471 product-1782115532-1013 product-1782115720-2419 product-1782115801-8704 product-1782115945-3655 product-1782197894-8019 product-1782198864-2060 product-1782199358-8228 product-1782199482-9225 product-1782199623-7361 product-1782199836-7443 product-1782201225-2649 product-1782201593-5004 product-1782201897-8347 product-1782202183-3375 product-1782202336-6489 product-1782202508-7017 product-1783063367-4655 product-1783063617-3511 product-1783063657-9943 product-1783672992-2150 product-1783673148-8833 product-1787107561-7831 product-1787107886-8868 product-1787107929-5923 product-1787108624-5062 product-1787108954-7238 product-1787109237-2642 product-1787109331-5813 product-1787109957-6519 product-1787110072-7954 product-1787110135-1563 product-1787110269-4135 product-1787110675-8433 product-1787113243-2189 product-1787114328-2640 product-1787114573-6190 product-1787904277-8371 product-1787904412-9963 product-1787904489-6366 product-1787904566-4217 product-1787904644-4192 product-1787904737-1694 product-1787904779-6717 product-1787904885-8166 product-1787904933-4021 product-1787905014-9196 ti-billiards-logo".split(" "));
  const doiAnh = (e) => {
    const g = e.getAttribute("src"), m = g && g.match(/^(?:https:\/\/(?:www\.)?tibilliards\.com)?\/?assets\/([\w-]+)\.\w+$/);
    if (!m || !ANH.has(m[1])) return;
    const to = e.matches("[data-product-modal-image]");
    if (!to) e.loading = "lazy";
    e.onerror = () => { e.onerror = null; ANH.delete(m[1]); e.src = g; };
    e.src = GOC + "../a/" + (to ? "v/" : "n/") + m[1] + ".webp?v=2";
  };
  const doiHet = (g) => { if (g.nodeType !== 1) return; if (g.matches("img")) doiAnh(g); else g.querySelectorAll("img").forEach(doiAnh); };
  new MutationObserver((ls) => ls.forEach((l) => l.type === "attributes" ? l.target.matches("img") && doiAnh(l.target) : l.addedNodes.forEach(doiHet))).observe(html, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
  doiHet(html);
  let ngu = "vi", bang = null, luot = 0;
  const kho = {}, nho = new Map();

  const chuan = (s) => s.normalize("NFC").replace(/^[\s✔✓\uFE0F]+|^\s*-\s+/g, "").replace(/\s+/g, " ").replace(/[\s.:;]+$/, "").toLowerCase();
  const bam = (s) => {
    let h = 2166136261;
    for (const c of new TextEncoder().encode(chuan(s))) { h ^= c; h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 60466176).toString(36).padStart(5, "0");
  };
  const VIET = /[ăâđêôơưàằầèềìòồờùừỳáắấéếíóốớúứýảẳẩẻểỉỏổởủửỷãẵẫẽễĩõỗỡũữỹạặậẹệịọộợụựỵ]/i;
  const TEN = ".product-card h3, .category-title, .catalog-menu a, [data-product-modal-name], [data-product-modal-category], .sp h3, #xTen, #gDs li span, .ben li span, #nhom button, .ti-hop .sp";

  /* Câu có trong bảng dịch */
  const cau = (s) => {
    if (!s.trim()) return s;
    const d = bang.cau[bam(s)];
    if (d === undefined) return null;
    const dau = (s.match(/^\s*(?:✔️?\s*|✓\s*|-\s+)?/) || [""])[0];
    let cuoi = (s.match(/[\s.:;]*$/) || [""])[0];
    if (/^[.!?]/.test(cuoi) && /[!?。]$/.test(d)) cuoi = cuoi.slice(1);
    if (ngu === "zh" || ngu === "ja") cuoi = cuoi.replace(".", "。");
    const loi = s.trim(), hoa = loi.length > 2 && loi === loi.toUpperCase() && loi !== loi.toLowerCase();
    return dau + (hoa ? d.toUpperCase() : d) + cuoi;
  };
  /* Tên sản phẩm chưa có trong bảng: ghép từ. Còn sót chữ tiếng Việt thì để nguyên tên gốc */
  const ghep = (s) => {
    let r = s.normalize("NFC");
    const cho = [];
    bang.tu.forEach(([v, d]) => {
      r = r.replace(new RegExp("(?<![\\p{L}\\d\\uE000-\\uF8FF])" + v.replace(/[+()/]/g, "\\$&") + "(?![\\p{L}\\d])", "giu"), () => { cho.push(d); return String.fromCharCode(0xE000 + cho.length - 1); });
    });
    if (!cho.length || VIET.test(r)) return null;
    r = r.replace(/[\uE000-\uF8FF]/g, (c) => cho[c.charCodeAt(0) - 0xE000]);
    return r.charAt(0).toUpperCase() + r.slice(1);
  };
  const MAU = [
    [/^Xem chi tiết sản phẩm (.+)$/, (m) => ten(m[1])],
    [/^Liên hệ sản phẩm (.+)$/, (m) => cauHay("Liên hệ") + ": " + ten(m[1])],
    [/^Xem ảnh (.+)$/, (m) => ten(m[1])],
    [/^(\d+) ảnh$/, (m) => ({ en: m[1] + " photos", zh: m[1] + " 张图", ja: "写真" + m[1] + "枚", ko: "사진 " + m[1] + "장" })[ngu]],
    [/^Đã chọn (\d+) món$/, (m) => ({ en: m[1] + " selected", zh: "已选 " + m[1] + " 件", ja: m[1] + "点を選択中", ko: m[1] + "개 선택됨" })[ngu]],
    [/^Sản phẩm thuộc danh mục .+HotLine\.?$/, () => cauHay("Sản phẩm thuộc danh mục này. Ti-Billiards hỗ trợ tư vấn chi tiết, kiểm tra nhu cầu sử dụng và báo tình trạng sản phẩm qua HotLine") + "."],
  ];
  const cauHay = (s) => cau(s) ?? s;
  const soDienThoai = (s) => s.replace(/\bHotLine\b/g, { en: "Hotline", zh: "热线", ja: "電話", ko: "전화" }[ngu]).replace(/(?<!\d)0(9\d\d \d{3} \d{3})(?!\d)/g, "+84 $1");
  const dongDich = (s, laTen) => {
    const c = cau(s);
    if (c !== null) return c;
    const t = s.trim();
    for (const [m, f] of MAU) { const k = t.match(m); if (k) return f(k); }
    if (s.includes(" | ")) return s.split(" | ").map((x) => dongDich(x, false)).join(" | ");
    if (laTen) { const g = ghep(t); if (g) return s.replace(t, () => g); }
    return soDienThoai(s);
  };
  const dich = (s, laTen) => {
    if (!bang || !s || !/\p{L}|\d{3}/u.test(s)) return s;
    const k = (laTen ? "1" : "0") + s;
    if (!nho.has(k)) nho.set(k, s.split("\n").map((d) => dongDich(d, laTen)).join("\n"));
    return nho.get(k);
  };
  const ten = (s) => dich(s, true);

  /* Giá: shop chỉ nhập VND. Tiếng Việt hiện VND, tiếng nước ngoài hiện USD theo tỉ giá Vietcombank (mua chuyển khoản), khách đổi lại được */
  const GIA = ".catalog-price strong, [data-product-modal-price]";
  let tien = "VND", tiGia = 0;
  const layTiGia = async () => {
    if (tiGia || !/(^|\.)tibilliards\.com$/.test(location.hostname) || location.hostname.startsWith("app.")) return;
    try { const u = +(await (await fetch("/api/ti-gia.php")).json()).usd; if (u > 15000 && u < 60000) tiGia = u; } catch (e) {}
  };
  const gia = (s, day) => {
    const m = s.trim().match(/^(\d[\d.,]*)\s*(?:đ|₫|vnđ|vnd)?$/i), v = m ? +m[1].replace(/\D/g, "") : 0;
    if (!v) return dich(s, false);
    const vnd = v.toLocaleString("en-US") + " VND";
    if (tien === "USD" && tiGia) return "$" + (Math.ceil(v / tiGia * 100 - 1e-6) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + (day ? " (" + vnd + ")" : "");
    return ngu === "vi" ? s : vnd;
  };

  /* Thay chữ trên trang, nhớ chữ gốc để đổi lại */
  const goc = new WeakMap(), THUOC = ["placeholder", "aria-label", "title", "alt"], BO = "script, style, noscript, textarea, iframe, svg, [data-khong-dich]";
  const chu = (n) => {
    const cha = n.parentElement;
    if (!cha || cha.closest(BO)) return;
    const cu = goc.get(n), src = cu && cu.ra === n.nodeValue ? cu.src : n.nodeValue;
    const ra = cha.closest(GIA) ? gia(src, cha.matches("[data-product-modal-price]")) : dich(src, !!cha.closest(TEN));
    goc.set(n, { src, ra });
    if (n.nodeValue !== ra) n.nodeValue = ra;
  };
  const thuoc = (e) => {
    if (e.matches("[data-khong-dich], [data-khong-dich] *")) return;
    let cu = goc.get(e);
    THUOC.forEach((a) => {
      const v = e.getAttribute(a);
      if (!v) return;
      const src = cu && cu[a] && cu[a].ra === v ? cu[a].src : v, ra = dich(src, false);
      if (!cu) goc.set(e, cu = {});
      cu[a] = { src, ra };
      if (v !== ra) e.setAttribute(a, ra);
    });
  };
  const duyet = (g) => {
    if (g.nodeType === 3) return chu(g);
    if (g.nodeType !== 1) return;
    thuoc(g);
    g.querySelectorAll("[placeholder], [aria-label], [title], [alt]").forEach(thuoc);
    const w = document.createTreeWalker(g, NodeFilter.SHOW_TEXT), ds = [];
    while (w.nextNode()) ds.push(w.currentNode);
    ds.forEach(chu);
  };
  const mat = new MutationObserver((ls) => {
    if (ngu === "vi" && tien === "VND") return;
    ls.forEach((l) => l.type === "characterData" ? chu(l.target) : l.addedNodes.forEach(duyet));
  });

  /* Nút chọn ngôn ngữ */
  const kieu = document.createElement("style");
  kieu.textContent = `
    .ti-ngu{position:relative;flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 10px;border:1px solid #4a4a52;border-radius:8px;background:#151517;color:#fff;font:600 14px/1 "Saira",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;white-space:nowrap;box-sizing:border-box}.ti-ngu b{font-weight:600}
    .ti-ngu svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7}
    .ti-ngu{cursor:pointer}.ti-ngu:hover,.ti-ngu[aria-expanded=true]{border-color:#8a8a92;background:#26262a}.ti-ngu:focus-visible{outline:2px solid #fff;outline-offset:2px}
    .ti-ngu .mui{width:14px;height:14px;stroke-width:2.4;transition:transform .15s}.ti-ngu[aria-expanded=true] .mui{transform:rotate(180deg)}
    .ti-bang{position:fixed;z-index:9000;width:232px;max-height:calc(100dvh - 80px);overflow:auto;box-sizing:border-box;padding:10px;border:1px solid #4a4a52;border-radius:14px;background:#111113;color:#f6f4ef;box-shadow:0 16px 44px rgba(0,0,0,.7);font:600 15px/1.2 "Saira",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
    .ti-bang.nho{width:160px}.ti-bang[hidden]{display:none}.ti-bang p{margin:4px 8px 8px;color:#b9b5ac;font-size:13px;font-weight:500}
    .ti-bang button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}
    .ti-bang .ng{display:flex;align-items:center;gap:12px;width:100%;min-height:46px;padding:5px 8px;border-radius:9px;text-align:left}.ti-bang .ng span{flex:1}
    .ti-bang .ng i{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;border:1px solid #4a4a50;box-sizing:border-box;font-size:12px;font-style:normal;font-weight:700;color:#d6d6db}
    .ti-bang .ng svg{width:20px;height:20px;fill:none;stroke:#d9b66a;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;visibility:hidden}
    .ti-bang .ng:hover{background:#242427}.ti-bang .ng[aria-pressed=true]{background:rgba(217,182,106,.16);color:#fff}.ti-bang .ng[aria-pressed=true] i{background:#d9b66a;border-color:#d9b66a;color:#17130a}.ti-bang .ng[aria-pressed=true] svg{visibility:visible}
    .ti-bang button:focus-visible{outline:2px solid #fff;outline-offset:-2px}
    .header-tools .header-search{min-width:0}
    .top-bar>.ti-ngu{height:27px;margin-left:auto;margin-right:18px;padding:0 9px;border-radius:7px;font-size:13px}.top-bar>.ti-ngu svg:first-child{width:16px;height:16px}.top-bar>.ti-tien{margin-right:6px}.top-bar>.ti-tien+.ti-ngu{margin-left:0}
    .ti-tien i{font-style:normal;font-weight:700;color:#d9b66a}@media(min-width:721px) and (max-width:1500px){.top-bar>.ti-ngu{margin-right:12px;padding:0 7px}.top-bar>.ti-tien{margin-right:6px}.ti-tien i{display:none}}
    .top-bar>.top-address{flex:0 1 auto;width:auto;min-width:0;margin-left:0}.top-bar>.top-address>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    @media(max-width:720px){.site-header>.ti-ngu{position:absolute;top:12px;right:12px;height:44px;z-index:2}.site-header>.ti-tien{right:auto;left:12px}}
    html:not(.nuoc-ngoai) .contact-info-card.nn{display:none!important}html.nuoc-ngoai .vn{display:none!important}
    
    /* Điện thoại, khách nước ngoài: gộp các nút chat thành một nút mở bảng chọn để không che sản phẩm */
    @media(min-width:721px){.floating-contact .nn-chat{display:none!important}}
    @media(min-width:721px){.floating-contact{gap:10px!important}}
    .floating-contact button.zalo.nn-wa{background:#25d366}.floating-contact button.zalo.nn-tg{background:#2aabee}.floating-contact button.zalo.nn-wc{background:#07c160}
    @media(max-width:720px){.floating-contact :is(.nn-wa,.nn-tg,.nn-wc,.messenger){display:none!important}}
    .floating-contact .nn svg{width:56%;height:56%;fill:#fff!important;stroke:none!important}
    .ti-hop{border:1px solid #4a4a52;border-radius:14px;padding:18px;margin:auto;width:min(360px,calc(100vw - 32px));box-sizing:border-box;background:#121213;color:#f6f4ef;text-align:center;font:16px/1.45 "Saira",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
    .ti-hop::backdrop{background:rgba(0,0,0,.75)}
    .ti-hop h2{margin:4px 44px 12px;font-size:20px;line-height:1.3;color:#fff}.ti-hop img{display:block;width:100%;height:auto;border-radius:10px;background:#fff}.ti-hop p{margin:12px 0 0}.ti-hop p+p{margin-top:8px;color:#b9b5ac;font-size:14px}
    .ti-hoi-ngu{width:min(460px,calc(100vw - 24px));padding:20px}.ti-hoi-ngu h2{outline:0;margin:2px 44px 14px 2px;text-align:left;font-size:22px;line-height:1.3;color:#e8cb8a}.ti-hoi-ngu h3{margin:0 2px 8px;text-align:left;font-size:16px;font-weight:600;color:#f5f5f6}.ti-hoi-ngu div{display:grid;gap:6px}
    .ti-hoi-ngu div button{display:flex;align-items:center;gap:12px;min-height:48px;padding:4px 16px 4px 8px;border:0;border-radius:9px;background:#242428;color:#f5f5f6;font:inherit;font-weight:500;line-height:1.2;text-align:left;cursor:pointer}.ti-hoi-ngu div button[aria-pressed=true]{background:#d9b66a;color:#17130a;font-weight:600}
    .ti-hoi-ngu p{margin:14px 2px;text-align:left;font-size:16px}.ti-hoi-ngu label{display:flex;align-items:center;justify-content:center;gap:10px;min-height:44px;margin:6px 0 -8px;color:#c9c9cf;font-size:15px;cursor:pointer}.ti-hoi-ngu input{width:20px;height:20px;margin:0;accent-color:#d9b66a}.ti-hoi-ngu footer{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ti-hoi-ngu footer button{min-height:50px;padding:4px 8px;border:1px solid #d9b66a;border-radius:9px;background:none;color:#d9b66a;font:inherit;font-weight:600;line-height:1.2;cursor:pointer}.ti-hoi-ngu footer button:last-child{background:#d9b66a;color:#17130a}
    .ti-hoi-ngu i{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:rgba(0,0,0,.22);font-style:normal;font-size:13px}.ti-hoi-ngu small{margin-left:auto;font-size:13px;opacity:.75}.ti-hoi-ngu button:focus-visible{outline:2px solid #fff;outline-offset:2px}
    @media(max-height:480px){.ti-hoi-ngu{width:min(700px,calc(100vw - 24px));padding:8px 14px}.ti-hoi-ngu h2{margin-bottom:4px;font-size:18px}.ti-hoi-ngu h3{margin-bottom:4px;font-size:14px}.ti-hoi-ngu div{grid-template-columns:1fr 1fr 1fr}.ti-hoi-ngu div button{min-height:42px}.ti-hoi-ngu p{margin:8px 2px;font-size:14px}.ti-hoi-ngu footer button{min-height:42px}.ti-hoi-ngu label{min-height:36px;margin:2px 0 0}}
    .ti-hop>button{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;background:none;color:#fff;font-size:22px;cursor:pointer}
    .ti-hop a{display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:14px;border-radius:9px;background:#1fae54;color:#fff;font-weight:700;text-decoration:none}
    .ti-hop p.sp{margin:-6px 0 12px;color:#f6f4ef;font-size:16px;font-weight:600}
    .ti-hoi{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px;text-align:left}.ti-hoi small{flex:1 0 100%;color:#b9b5ac;font-size:14px}.ti-hoi button{min-height:40px;padding:0 12px;border:1px solid #4a4a52;border-radius:20px;background:none;color:#f6f4ef;font-family:inherit;font-size:14px;font-weight:500;line-height:1.2;cursor:pointer}.ti-hoi button[aria-pressed=true]{border-color:#d9b66a;background:rgba(217,182,106,.16);color:#e8cb8a}.ti-hoi button:focus-visible{outline:2px solid #fff;outline-offset:2px}
    .ti-hop .gio-vn b{color:#f6f4ef;font-weight:600}
    .ti-ds{display:grid;gap:8px}.ti-hop .ti-ds a{justify-content:flex-start;gap:12px;min-height:54px;margin:0;padding:6px 12px;background:#1f1f22;text-align:left}.ti-hop .ti-ds a:hover{background:#2c2c30}
    .ti-ds .ic{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%}.ti-ds .ic svg{width:24px;height:24px;fill:#fff}.ti-ds i{font:800 12px/1 system-ui,sans-serif}
    .ti-ds b,.ti-ds small{display:block;line-height:1.3}.ti-ds small{color:#b9b5ac;font-size:14px;font-weight:400}.ti-hop .ti-ds+p{color:#b9b5ac;font-size:14px}
  `;
  document.head.append(kieu);
  const bangChon = document.createElement("div"), MUI = `<svg class="mui" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
  const nutDau = (lop, ten, trong) => {
    const n = document.createElement("button");
    n.type = "button";
    n.className = lop;
    n.dataset.khongDich = "";
    n.setAttribute("aria-label", ten);
    n.setAttribute("aria-haspopup", "dialog");
    n.setAttribute("aria-expanded", "false");
    n.innerHTML = trong + MUI;
    n.addEventListener("click", () => moBang(bangChon.hidden || nutMo !== n, n));
    return n;
  };
  const chon = nutDau("ti-ngu", "Ngôn ngữ / Language", `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5.5 5 12.5 0 18M12 3c-5 5.5-5 12.5 0 18"/></svg><b>VI</b>`);
  const chonTien = nutDau("ti-ngu ti-tien", "Tiền tệ / Currency", `<i>₫</i><b>VND</b>`);
  let nutMo = chon;
  bangChon.className = "ti-bang";
  bangChon.dataset.khongDich = "";
  bangChon.hidden = true;
  bangChon.setAttribute("role", "dialog");
  const HUY = { vi: "VI", en: "EN", zh: "中", ja: "日", ko: "한" }, TIEN = { VND: "₫", USD: "$" };
  const veBang = () => {
    const laTien = nutMo === chonTien, dong = (o, ky, chu, bat) => `<button type="button" class="ng" ${o} aria-pressed="${bat}"><i>${ky}</i><span>${chu}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></button>`;
    bangChon.classList.toggle("nho", laTien);
    bangChon.setAttribute("aria-label", nutMo.getAttribute("aria-label"));
    bangChon.innerHTML = `<p>${dich(laTien ? "Tiền tệ" : "Ngôn ngữ", false)}</p>` + (laTien
      ? Object.entries(TIEN).map(([k, v]) => dong(`data-t="${k}"`, v, k, k === tien))
      : Object.entries(NGU).map(([k, v]) => dong(`data-l="${k}" lang="${k}"`, HUY[k], v[0], k === ngu))).join("");
  };
  const datBang = () => {
    const o = nutMo.getBoundingClientRect(), rong = bangChon.offsetWidth;
    bangChon.style.left = Math.max(10, Math.min(o.right - rong, html.clientWidth - rong - 10)) + "px";
    bangChon.style.top = o.bottom + 8 + "px";
  };
  const moBang = (mo, nut = nutMo) => {
    if (mo === !bangChon.hidden && nut === nutMo) return;
    nutMo.setAttribute("aria-expanded", "false");
    nutMo = nut;
    if (mo) { document.body.append(bangChon); veBang(); }
    bangChon.hidden = !mo;
    nutMo.setAttribute("aria-expanded", mo);
    if (mo) { datBang(); bangChon.querySelector('[aria-pressed="true"]').focus({ preventScroll: true, focusVisible: false }); }
  };
  bangChon.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    nutMo.focus({ preventScroll: true, focusVisible: false });
    moBang(false);
    if (b.dataset.l) doi(b.dataset.l, true); else doiTien(b.dataset.t);
  });
  document.addEventListener("pointerdown", (e) => { if (!bangChon.contains(e.target) && !nutMo.contains(e.target)) moBang(false); }, true);
  addEventListener("blur", () => moBang(false));
  addEventListener("scroll", () => { if (!bangChon.hidden) datBang(); }, { passive: true });
  addEventListener("resize", () => { if (!bangChon.hidden) datBang(); });
  addEventListener("keydown", (e) => {
    if (bangChon.hidden) return;
    if (e.key === "Escape") { moBang(false); nutMo.focus(); return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const ds = [...bangChon.querySelectorAll("button")], n = ds.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1);
    ds[(n + ds.length) % ds.length].focus();
  });
  const nhan = () => {
    chon.querySelector("b").textContent = NGU[ngu][1];
    chonTien.querySelector("i").textContent = TIEN[tien];
    chonTien.querySelector("b").textContent = tien;
  };
  async function doiTien(t) {
    if (t === "USD") await layTiGia();
    tien = t === "USD" && tiGia ? "USD" : "VND";
    try { sessionStorage.setItem("ti_tien", tien); } catch (e) {}
    duyet(document.body);
    nhan();
    window.dispatchEvent(new CustomEvent("ti-doi-ngu", { detail: ngu }));
  }

  const IC_WA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500a9.500 9.500 0 0 0-8.200 14.300L2.500 21.500l4.800-1.300A9.500 9.500 0 1 0 12 2.500Zm0 1.800a7.700 7.700 0 1 1-4 14.300l-.4-.2-2.500.7.7-2.500-.3-.4A7.700 7.700 0 0 1 12 4.300Zm-3.300 3.500c-.2 0-.5.1-.7.3-.3.300-.9.900-.9 2.100s.9 2.400 1 2.600c.1.200 1.800 2.800 4.400 3.800 2.200.9 2.600.7 3.100.6.500 0 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.1-.3-.2-.5-.3l-1.700-.8c-.3-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.1a6.300 6.300 0 0 1-3.100-2.700c-.2-.3 0-.4.1-.500l.4-.5.300-.400v-.4l-.8-1.900c-.2-.5-.4-.4-.6-.4Z"/></svg>`;
  const IC_WC = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M9 3.500c-4.100 0-7.500 2.800-7.500 6.300 0 2 1.100 3.700 2.800 4.900l-.7 2.200 2.500-1.300c.9.300 1.900.5 2.900.5h.5a5.500 5.500 0 0 1-.2-1.500c0-3.300 3.100-5.900 6.900-5.900h.4C15.900 5.600 12.800 3.500 9 3.500ZM6.500 6.700a1 1 0 1 1 0 2 1 1 0 0 1 0-2Zm5 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM16.300 9.900c-3.500 0-6.200 2.300-6.200 5.100s2.700 5.100 6.200 5.100c.7 0 1.400-.1 2-.3l2 1.100-.5-1.800c1.600-.9 2.700-2.400 2.700-4.100 0-2.800-2.800-5.100-6.200-5.100Zm-2 2.600a.8.8 0 1 1 0 1.600.8.8 0 0 1 0-1.600Zm4 0a.8.800 0 1 1 0 1.600.8.8 0 0 1 0-1.600Z"/></svg>`;

  const IC_TG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M21.4 3.6 2.9 10.7c-1 .4-1 1.3-.1 1.6l4.6 1.5 1.8 5.5c.2.7.9.8 1.4.3l2.6-2.5 4.6 3.4c.7.5 1.5.2 1.7-.7l3.1-14.9c.2-1-.4-1.6-1.2-1.3ZM9 13.3l8.3-5.3c.4-.2.7.1.4.4l-6.9 6.3-.3 3L9 13.3Z"/></svg>`;
  const LINK = { WhatsApp: WA, Telegram: TG };

  const hop = (loai, tin) => {
    document.querySelector(".ti-hop")?.remove();
    const d = document.createElement("dialog"), link = LINK[loai];
    d.className = "ti-hop";
    d.setAttribute("aria-label", loai);
    d.innerHTML = `<button type="button" aria-label="Đóng">✕</button><h2>${loai}</h2><img src="${GOC + loai.toLowerCase()}.png" width="720" height="720" alt="${loai} QR">` +
      (link ? `<a href="${link}${tin ? "?text=" + encodeURIComponent(tin) : ""}" target="_blank" rel="noopener"${loai === "Telegram" ? ' style="background:#1c86ba"' : ""}>+84 989 036 939</a>` : `<p>Dùng WeChat quét mã này để nhắn cho shop.</p><p>Đang xem trên điện thoại: lưu ảnh, mở WeChat, chọn Quét rồi lấy ảnh vừa lưu.</p>`);
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("button")) d.close(); });
    d.addEventListener("close", () => d.remove());
    document.body.append(d);
    duyet(d);
    d.showModal();
  };
  /* Điện thoại: mở thẳng ứng dụng WhatsApp hoặc Telegram. Máy tính: hiện mã QR kèm liên kết */
  const moApp = (loai, tin) => {
    if (matchMedia("(pointer: coarse)").matches) window.open(LINK[loai] + (tin ? "?text=" + encodeURIComponent(tin) : ""), "_blank", "noopener");
    else hop(loai, tin);
  };
  const whatsapp = (tin) => moApp("WhatsApp", tin), telegram = (tin) => moApp("Telegram", tin);

  /* Nút "Liên Hệ" ở mỗi sản phẩm: bảng chọn ứng dụng chat, soạn sẵn câu hỏi kèm tên món */
  const IC_GOI = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.8 9 3.2l2.1 4.8-1.4 1.2c.9 1.8 2.3 3.2 4.1 4.1l1.2-1.4 4.8 2.1-.6 2.4c-.3 1.1-1.3 1.8-2.4 1.700C9.8 17.600 6.4 14.200 5.9 7.200c-.1-1.100.6-2.100.7-3.400Z"/></svg>`;
  const IC_MES = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 3.200c-5 0-9 3.700-9 8.300 0 2.600 1.300 4.900 3.400 6.400v3l3.100-1.700c.8.200 1.600.400 2.500.400 5 0 9-3.700 9-8.300s-4-8.100-9-8.100Zm-4.800 10.200 3-3.200 2.300 2.500 4.200-2.500-4.600 4.900-2.300-2.500-2.600.8Z"/></svg>`;
  const IC_THU = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3V5Zm2.500 2 6.500 5 6.500-5h-13ZM5 9v8h14V9l-7 5.300L5 9Z"/></svg>`;
  const chep = (t) => {
    const a = document.createElement("textarea");
    a.value = t; a.readOnly = true; a.style.cssText = "position:fixed;top:0;opacity:0";
    (document.querySelector("dialog[open]") || document.body).append(a);
    a.focus({ preventScroll: true }); a.setSelectionRange(0, t.length);
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    a.remove();
    if (!ok) navigator.clipboard?.writeText(t).catch(() => {});
  };
  /* Khách nước ngoài: câu hỏi bằng tiếng của khách, kèm một dòng tiếng Việt cho shop đọc */
  const TIENG = { en: "Anh", zh: "Trung", ja: "Nhật", ko: "Hàn" }, HOI = ["Giá", "Còn hàng không", "Phí gửi tới nước tôi"];
  const loiChao = (kem, tenGoc, hoi = []) => {
    const c = (t) => dich(t, false), dong = [c("Chào Ti-Billiards, mình muốn hỏi về") + (kem ? ": " + kem : " Ti-Billiards"), ...hoi.map((h) => "- " + c(h))];
    if (ngu !== "vi") dong.push(`[Khách nói tiếng ${TIENG[ngu]}${tenGoc ? ", hỏi về: " + tenGoc : ""}${hoi.length ? ". Cần biết: " + hoi.join(", ").toLowerCase() : ""}]`);
    return dong.join("\n");
  };
  const lienHe = (tenGoc, don) => {
    const n = tenGoc ? ten(tenGoc) : "", kem = n && n !== tenGoc ? `${n} (${tenGoc})` : n;
    const hoi = new Set(), soan = () => don || loiChao(kem, tenGoc, HOI.filter((h) => hoi.has(h)));
    let tin = soan();
    const ma = encodeURIComponent(tin);
    const GOI = ["Gọi điện", "0979 964 459", IC_GOI, "#1a9be8", "tel:" + (ngu === "vi" ? "0979964459" : "+84979964459")];
    const MES = ["Messenger", "Ti-Billiards", IC_MES, "#7a4df5", "https://m.me/ticues?text=" + ma];
    const W = ["WhatsApp", "0989 036 939", IC_WA, "#1fae54", WA + "?text=" + ma, "wa"], C = ["WeChat", "Quét mã QR", IC_WC, "#07b53b", "#", "wc"], E = ["Telegram", "0989 036 939", IC_TG, "#229ed9", TG + "?text=" + ma, "tg"];
    const ds = ngu === "vi"
      ? [GOI, ["Zalo", "0979 964 459", "<i>Zalo</i>", "#0a68ff", "https://zalo.me/0979964459"], ["Zalo phụ", "0989 036 939", "<i>Zalo</i>", "#0a68ff", "https://zalo.me/0989036939"], MES, W, E, C]
      : [...(ngu === "zh" ? [C, W, E] : [W, E, C]), MES, ["Email", "tibilliardsvn@gmail.com", IC_THU, "#c2410c", "mailto:tibilliardsvn@gmail.com?subject=Ti-Billiards&body=" + ma], GOI];
    document.querySelector(".ti-hop")?.remove();
    const d = document.createElement("dialog");
    d.className = "ti-hop";
    d.setAttribute("aria-label", "Liên hệ");
    d.innerHTML = `<button type="button" aria-label="Đóng">✕</button><h2>${don ? "Gửi đơn hàng" : "Liên hệ"}</h2><p class="sp"></p>${ngu !== "vi" && !don ? `<div class="ti-hoi"><small>Bạn muốn hỏi gì</small>${HOI.map((h, i) => `<button type="button" data-h="${i}" aria-pressed="false">${h}</button>`).join("")}</div>` : ""}<div class="ti-ds">${ds.map(([t, so, ic, mau, link, k]) => `<a href="${link}" data-k="${k || ""}" ${/^http/.test(link) ? 'target="_blank" rel="noopener"' : ""}><span class="ic" style="background:${mau}">${ic}</span><span><b>${t}</b><small>${so}</small></span></a>`).join("")}</div><p>${don ? "Đơn hàng được chép sẵn, chỉ cần dán vào ô chat." : "Câu hỏi kèm tên sản phẩm được chép sẵn, chỉ cần dán vào ô chat."}</p>${ngu !== "vi" ? `<p class="gio-vn"><span>Bây giờ ở Việt Nam là</span> <b>${new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" })}</b></p>` : ""}`;
    if (tenGoc) d.querySelector(".sp").textContent = tenGoc; else d.querySelector(".sp").remove();
    d.addEventListener("click", (e) => {
      const a = e.target.closest("a"), h = e.target.closest("[data-h]");
      if (h) {
        const k = HOI[h.dataset.h], bat = !hoi.has(k), cu = encodeURIComponent(tin);
        if (bat) hoi.add(k); else hoi.delete(k);
        h.setAttribute("aria-pressed", bat);
        tin = soan();
        d.querySelectorAll(".ti-ds a").forEach((x) => x.setAttribute("href", x.getAttribute("href").replace(cu, () => encodeURIComponent(tin))));
        return;
      }
      if (e.target === d || e.target.closest("button")) return d.close();
      if (!a) return;
      chep(tin);
      if (a.dataset.k === "wc") { e.preventDefault(); d.close(); hop("WeChat"); }
      else if (/^(wa|tg)$/.test(a.dataset.k) && !matchMedia("(pointer: coarse)").matches) { e.preventDefault(); d.close(); hop(a.dataset.k === "wa" ? "WhatsApp" : "Telegram", tin); }
    });
    d.addEventListener("close", () => d.remove());
    document.body.append(d);
    duyet(d);
    d.showModal();
  };
  const chuGoc = (e) => { const n = e && e.firstChild, cu = n && goc.get(n); return !n ? "" : cu && cu.ra === n.nodeValue ? cu.src : n.nodeValue; };
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.(".catalog-contact, .product-detail-call");
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    lienHe(chuGoc(a.closest(".product-card")?.querySelector("h3") || document.querySelector("[data-product-modal-name]")).trim());
  }, true);

  const dungNut = () => {
    const dau = document.querySelector(".site-header"), cong = document.querySelector(".header-tools");
    if (dau && cong) {
      const hep = matchMedia("(max-width: 720px)"), tren = document.querySelector(".top-line .top-bar"), dat = () => { moBang(false); hep.matches ? dau.append(chonTien, chon) : (tren || cong).prepend(chonTien, chon); };
      hep.addEventListener("change", dat);
      dat();
    } else if (!trongKhung) (document.querySelector("[data-ngon-ngu]") || document.querySelector("body > .nav"))?.append(...(coTien() ? [chonTien, chon] : [chon]));

    /* Nút nổi: WhatsApp, Telegram, WeChat ở mọi ngôn ngữ, Zalo chỉ ở tiếng Việt; trên điện thoại gộp vào một nút chat */
    const zalo = document.querySelector(".floating-contact .zalo");
    if (zalo) {
      [["WeChat", "nn-wc", IC_WC, () => hop("WeChat")], ["Telegram", "nn-tg", IC_TG, () => telegram(loiChao())], ["WhatsApp", "nn-wa", IC_WA, () => whatsapp(loiChao())]].forEach(([t, lop, ic, mo]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = zalo.className + " nn " + lop;
        b.setAttribute("aria-label", t);
        b.innerHTML = ic;
        b.addEventListener("click", mo);
        zalo.after(b);
      });
      const b = document.createElement("button");
      b.type = "button";
      b.className = zalo.className + " nn nn-chat";
      b.setAttribute("aria-label", "Liên hệ");
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M4 4h16a1.500 1.500 0 0 1 1.500 1.500v10A1.500 1.500 0 0 1 20 17h-8l-5 4v-4H4a1.500 1.500 0 0 1-1.500-1.500v-10A1.500 1.500 0 0 1 4 4Zm3.500 5.200a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600Zm4.500 0a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600Zm4.500 0a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600Z"/></svg>`;
      b.addEventListener("click", () => lienHe(""));
      zalo.after(b);
      zalo.classList.add("vn");
    }
    /* Trang Liên hệ: thẻ Zalo đổi thành WhatsApp, Telegram và WeChat */
    const the = document.querySelector(".contact-info-card [data-zalo-open]")?.closest(".contact-info-card");
    if (the) {
      [["WeChat", "Dat", "Mở QR WeChat", () => hop("WeChat")], ["Telegram", "+84 989 036 939", "Chat ngay", () => telegram(loiChao())], ["WhatsApp", "+84 989 036 939", "Chat ngay", () => whatsapp(loiChao())]].forEach(([t, so, chuNut, mo]) => {
        const c = document.createElement("article");
        c.className = "contact-info-card nn";
        c.innerHTML = `<span>${t}</span><strong>${so}</strong><button type="button">${chuNut}</button>`;
        c.querySelector("button").addEventListener("click", mo);
        the.after(c);
      });
      the.classList.add("vn");
    }
  };

  const baoKhung = () => document.querySelectorAll("iframe[src*='app.tibilliards.com/catalog']").forEach((f) => f.contentWindow?.postMessage({ tiNgu: ngu }, "https://app.tibilliards.com"));
  async function doi(l, luu) {
    if (!NGU[l]) l = "vi";
    if (luu) { tuDoan = false; daBam = true; }
    const lan = ++luot, cho = l !== "vi" ? layTiGia() : null;
    if (l !== "vi" && !kho[l]) {
      try {
        const r = await fetch(GOC + l + ".json");
        if (!r.ok) throw new Error(r.status);
        kho[l] = await r.json();
      } catch (e) { l = ngu; }
      if (lan !== luot) return;
    }
    await cho;
    if (lan !== luot) return;
    ngu = l;
    let tc = "";
    /* Khách đã tự chọn tiền thì đổi tiếng vẫn giữ */
    try { tc = sessionStorage.getItem("ti_tien"); } catch (e) {}
    tien = (tc || (l === "vi" ? "VND" : "USD")) === "USD" && tiGia ? "USD" : "VND";
    bang = kho[l] || null;
    nho.clear();
    if (luu) try { localStorage.setItem("ti_lang", l); } catch (e) {}
    html.lang = l === "zh" ? "zh-Hans" : l;
    html.classList.toggle("nuoc-ngoai", l !== "vi");
    nhan();
    duyet(document.body);
    const t = document.querySelector("title");
    if (t && t.firstChild) { const cu = goc.get(t), src = cu && cu.ra === t.textContent ? cu.src : t.textContent, ra = dich(src, false); goc.set(t, { src, ra }); if (t.textContent !== ra) t.textContent = ra; }
    html.classList.remove("cho-dich");
    baoKhung();
    window.dispatchEvent(new Event("resize"));
    window.dispatchEvent(new CustomEvent("ti-doi-ngu", { detail: l }));
  }

  /* Lần đầu: link có ?lang=, rồi lựa chọn cũ của khách, rồi theo nước của khách.
     Mở trang thì đoán ngay bằng múi giờ của máy; sau đó hỏi nước theo địa chỉ IP, khác thì đổi lại (theoIp) */
  const TIENG_NUOC = { VN: "vi", CN: "zh", TW: "zh", HK: "zh", MO: "zh", JP: "ja", KR: "ko" };
  const MUI_GIO = [[/Ho_Chi_Minh|Saigon/, "VN"], [/Shanghai|Chongqing|Harbin|Urumqi|Kashgar|PRC/, "CN"], [/Taipei|ROC/, "TW"], [/Hong_?Kong/i, "HK"], [/Maca[ou]/, "MO"], [/Tokyo|Japan/, "JP"], [/Seoul|ROK/, "KR"]];
  const BOT = /bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent);
  let tuDoan = false, daBam = false;
  /* Nước chưa có tiếng riêng thì theo tiếng của máy, không có nữa thì tiếng Anh. Mới đoán theo múi giờ (chưa chắc) thì máy tiếng Việt cứ để tiếng Việt */
  const theoNuoc = (nuoc, chac) => {
    const m = (navigator.language || "vi").slice(0, 2).toLowerCase();
    if (m === "vi" && !chac) return "vi";
    return TIENG_NUOC[nuoc] || (NGU[m] && m !== "vi" ? m : "en");
  };
  const dau = () => {
    const q = new URLSearchParams(location.search).get("lang");
    if (q && NGU[q]) { try { localStorage.setItem("ti_lang", q); } catch (e) {} return q; }
    try { const s = localStorage.getItem("ti_lang"); if (NGU[s]) return s; } catch (e) {}
    if (BOT) return "vi";
    tuDoan = true;
    return nuocDaBiet() ? theoNuoc(nuocDaBiet(), true) : theoNuoc(nuocMay());
  };
  const nuocDaBiet = () => { try { return sessionStorage.getItem("ti_nuoc") || ""; } catch (e) { return ""; } };
  const nuocMay = () => {
    let gio = "";
    try { gio = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    return gio ? (MUI_GIO.find(([r]) => r.test(gio)) || [0, "?"])[1] : "VN";
  };
  /* IP nước ngoài: khách chưa chọn tiếng thì đổi theo nước, rồi hiện hộp chọn mỗi lần vào web hoặc tải lại trang, cho tới khi khách tích "Không hiển thị lại" (ti_khoi_hoi).
     Đang xem mà chuyển sang trang khác của web thì không hiện lại (ti_da_hoi).
     Tải lại trang thì hỏi lại IP, vì khách có thể vừa đổi mạng */
  const theoIp = async () => {
    const taiLai = performance.getEntriesByType("navigation")[0]?.type === "reload";
    let nuoc = nuocDaBiet(), chac = !!nuoc;
    if (!nuoc || taiLai) try {
      const r = await fetch("https://api.country.is/", { signal: AbortSignal.timeout(4000), credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" });
      const n = r.ok ? (await r.json()).country : "";
      if (/^[A-Z]{2}$/.test(n || "")) { nuoc = n; chac = true; try { sessionStorage.setItem("ti_nuoc", n); } catch (e) {} }
    } catch (e) {}
    nuoc = nuoc || nuocMay();
    if (tuDoan) {
      const l = theoNuoc(nuoc, chac);
      if (l !== dangMo) { dangMo = l; dangDoi = doi(l, false); }
    }
    await dangDoi;
    if (nuoc === "VN") return;
    try { if (localStorage.getItem("ti_khoi_hoi") || (!taiLai && sessionStorage.getItem("ti_da_hoi"))) return; } catch (e) {}
    if (!daBam) hoiNgu(true);
  };
  /* Lời cảm ơn, tựa danh sách tiếng, lời nhắn về thanh toán và giao hàng, nút liên hệ, nút xem tiếp, ô không hiển thị lại */
  const HOI_NGU = {
    vi: ["Cảm ơn bạn đã ghé thăm Ti-Billiards!", "Chọn ngôn ngữ", "Về thanh toán và giao hàng, vui lòng liên hệ trực tiếp với chúng tôi để được hỗ trợ tốt nhất.", "Liên hệ", "Xem tiếp", "Không hiển thị lại"],
    en: ["Thank you for visiting Ti-Billiards!", "Choose your language", "For payment and shipping, please contact us directly so we can give you the best support.", "Contact us", "Continue", "Don't show this again"],
    zh: ["感谢您光临 Ti-Billiards！", "选择语言", "有关付款和配送，请直接联系我们，我们将为您提供最好的服务。", "联系我们", "继续浏览", "不再显示"],
    ja: ["ご訪問ありがとうございます！", "言語を選択", "お支払いと配送については、直接お問い合わせください。丁寧にご案内いたします。", "お問い合わせ", "続ける", "今後表示しない"],
    ko: ["Ti-Billiards를 방문해 주셔서 감사합니다!", "언어 선택", "결제와 배송은 저희에게 직접 문의해 주세요. 최선을 다해 도와드리겠습니다.", "문의하기", "계속 보기", "다시 표시하지 않기"],
  };
  const hoiNgu = (that) => {
    if (document.querySelector("dialog[open]")) return;
    moBang(false);
    const d = document.createElement("dialog"), thuTu = [ngu, ...Object.keys(NGU).filter((k) => k !== ngu)];
    d.className = "ti-hop ti-hoi-ngu";
    d.dataset.khongDich = "";
    let daChon = "";
    try { daChon = sessionStorage.getItem("ti_tien") || ""; } catch (e) {}
    d.innerHTML = `<button type="button" data-v="dong">✕</button><h2 tabindex="-1" autofocus></h2><h3></h3><div>${thuTu.map((k) => `<button type="button" data-l="${k}" lang="${k}"><i>${HUY[k]}</i>${NGU[k][0]}<small>${daChon || (k === "vi" ? "VND" : "USD")}</small></button>`).join("")}</div><p></p><footer><button type="button" data-v="chat"></button><button type="button" data-v="dong"></button></footer><label><input type="checkbox"><span></span></label>`;
    const ghi = () => {
      const [camOn, tua, nhac, chat, tiep, khoi] = HOI_NGU[ngu], [nChat, nTiep] = d.querySelectorAll("footer button");
      d.setAttribute("aria-label", tua);
      d.lang = html.lang;
      d.querySelector("h2").innerHTML = camOn.replace(/Ti-Billiards\S*/, '<span style="white-space:nowrap">$&</span>');
      d.querySelector("h3").textContent = tua;
      d.querySelector("label span").textContent = khoi;
      d.querySelector("p").textContent = nhac;
      nChat.textContent = chat;
      nTiep.textContent = tiep;
      d.firstElementChild.setAttribute("aria-label", dich("Đóng", false));
      d.querySelectorAll("[data-l]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.l === ngu));
    };
    d.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b && b.dataset.l) { doi(b.dataset.l, true); return; }
      if (b || e.target === d) d.close();
      if (b && b.dataset.v === "chat") lienHe("");
    });
    d.addEventListener("close", () => {
      removeEventListener("ti-doi-ngu", ghi);
      d.remove();
      tuDoan = false;
      if (that) try {
        sessionStorage.setItem("ti_da_hoi", "1");
        if (d.querySelector("input").checked) localStorage.setItem("ti_khoi_hoi", "1");
        if (!localStorage.getItem("ti_lang")) localStorage.setItem("ti_lang", ngu);
      } catch (e) {}
    });
    addEventListener("ti-doi-ngu", ghi);
    ghi();
    document.body.append(d);
    d.showModal();
  };
  let dangDoi = null;
  let dangMo = "vi";
  window.tiNgonNgu = { bieuTuong: { WhatsApp: IC_WA, Telegram: IC_TG, WeChat: IC_WC, Messenger: IC_MES }, dich: ten, cau: (s) => dich(s, false), doi: (l) => doi(l, true), hop, whatsapp, telegram, lienHe, loiChao, tieng: () => TIENG[ngu] || "", chuGoc, gia: (v) => ngu === "vi" && tien === "VND" ? v.toLocaleString("vi-VN") + "đ" : gia(v + "đ", false), get tien() { return tien; }, get ngu() { return ngu; } };

  /* Bấm logo hoặc tên shop: đang ở trang chủ thì làm như mục Trang chủ (bỏ lọc, về đầu trang); trang khác đã có liên kết sẵn */
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.('a.brand[href="#home"], a.top-brand-title[href="#home"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const tat = document.querySelector('[data-categories-menu] a');
    if (tat && !tat.classList.contains("active")) tat.click();
    const trangChu = document.querySelector('.nav a[href="#home"]');
    if (trangChu) trangChu.click();
    scrollTo({ top: 0, behavior: "smooth" });
  });

  /* Sửa chữ cũ còn trong các trang trên hosting: một kiểu địa chỉ, dòng cuối trang có dấu, email mới */
  const SUA = [["VJG7+W69, Quang Hùng 3, Đông Thạnh, Hồ Chí Minh, Việt Nam", "190/1L Đường QH3, Ấp 68, Xã Đông Thạnh, TPHCM"], ["Phu kien co bida", "Phụ kiện cơ bida"], ["Giao hang toan quoc", "Giao hàng toàn quốc"], ["ticues@gmail.com", "tibilliardsvn@gmail.com"]];
  const suaChu = () => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) SUA.forEach(([a, b]) => { const n = w.currentNode; if (n.nodeValue.includes(a) && !n.parentElement.closest("script, style")) n.nodeValue = n.nodeValue.replace(a, b); });
    document.querySelectorAll('a[href="mailto:ticues@gmail.com"]').forEach((e) => { e.href = "mailto:tibilliardsvn@gmail.com"; });
    document.querySelectorAll('nav[aria-label="Dieu huong chinh"]').forEach((e) => e.setAttribute("aria-label", "Điều hướng chính"));
  };

  /* ?xem=chuyendong: chủ shop xem thử hình chuyển động trong khung chi tiết; khách chưa thấy */
  if (/[?&]xem=chuyendong\b/.test(location.search)) html.classList.add("xem-chuyen-dong");

  const chay = () => {
    suaChu();
    dungNut();
    if (document.querySelector("[data-products-grid]") || (document.querySelector(".header-tools") && !location.pathname.startsWith("/catalog"))) ["theo-doi.js", "gio.js", "lui.js", "cai-app.js", "bi.js", "goi-y.js", "danh-gia.js"].forEach((t) => { const g = document.createElement("script"); g.async = false; g.src = GOC + t; document.head.append(g); });
    mat.observe(document.body, { childList: true, subtree: true, characterData: true });
    addEventListener("message", (e) => {
      if (trongKhung && /^https:\/\/(www\.)?tibilliards\.com$/.test(e.origin) && e.data && NGU[e.data.tiNgu]) doi(e.data.tiNgu, false);
      if (!trongKhung && e.origin === "https://app.tibilliards.com" && e.data && e.data.tiNgu === "?") baoKhung();
    });
    if (trongKhung) window.parent.postMessage({ tiNgu: "?" }, "*");
    const l = dangMo = trongKhung ? "vi" : dau();
    if (l === "vi") { html.classList.remove("cho-dich"); nhan(); try { if (sessionStorage.getItem("ti_tien") === "USD") doiTien("USD"); } catch (e) {} } else dangDoi = doi(l, false);
    /* ?xem=popup: chủ shop xem thử hộp chọn ngôn ngữ dù đang ở Việt Nam */
    if (!trongKhung && /[?&]xem=popup\b/.test(location.search)) Promise.resolve(dangDoi).then(() => hoiNgu()); else if (!trongKhung && !BOT) theoIp();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", chay); else chay();
})();
