/* Cài tibilliards.com thành app trên màn hình chính. i18n.js tự tải tệp này.
   - Biểu tượng và tên app nằm trong catalog/app; trang trên hosting không phải sửa gì.
   - Android: nút Cài gọi hộp cài của trình duyệt. iPhone không cho web tự cài nên hiện hướng dẫn từng bước.
   - Đang mở trong Zalo, Facebook...: không cài được, chỉ khách mở bằng Chrome hoặc Safari.
   - Bảng hỏi chỉ hiện trên điện thoại, sau khi khách xem 2 món; bấm Để sau thì 7 ngày sau mới hỏi lại; cuối trang luôn có dòng "Cài app".
   - Link gửi khách: tibilliards.com/?cai=1 mở thẳng hộp cài. */
(() => {
  const N = window.tiNgonNgu;
  if (!N || window.tiCaiApp || window.top !== window) return;
  window.tiCaiApp = true;
  const APP = new URL("../app/", document.currentScript.src).href, WEB = "https://tibilliards.com/", UA = navigator.userAgent;
  const the = (ten, tt) => document.head.append(Object.assign(document.createElement(ten), tt));
  the("meta", { name: "theme-color", content: "#050505" });
  the("meta", { name: "apple-mobile-web-app-capable", content: "yes" });
  the("meta", { name: "apple-mobile-web-app-title", content: "Ti-Billiards" });
  the("meta", { name: "apple-mobile-web-app-status-bar-style", content: "black" });
  document.querySelectorAll('link[rel="apple-touch-icon"]').forEach((e) => { e.href = APP + "icon-180.png"; });

  const dem = (ten) => { try { if (typeof gtag === "function") gtag("event", ten); } catch (e) {} };
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) { dem("mo_app"); return; }

  const APPLE = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), ANDROID = /Android/.test(UA);
  const TRONG_APP = /Zalo|FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|MicroMessenger|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(UA);
  const CHU = {
    vi: { cai: "Cài", ten: "Cài app Ti-Billiards", hoi: "Bạn có muốn cài app Ti-Billiards để xem thông tin không?", sau: "Để sau", dong: "Đóng", chep: "Chép link", daChep: "Đã chép", chrome: "Mở bằng Chrome",
      ios: ["Bấm nút {i} Chia sẻ (không thấy thì bấm ⋯ trước)", "Chọn <b>Thêm vào MH chính</b>", "Bấm <b>Thêm</b>"], safari: ["Chép link bên dưới", "Mở <b>Safari</b>, dán link vào"], android: ["Bấm nút <b>⋮</b> hoặc <b>☰</b> của trình duyệt", "Chọn <b>Cài ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>"], mo: ["Mở trang bằng <b>Chrome</b> để cài app"] },
    en: { cai: "Install", ten: "Get the Ti-Billiards app", hoi: "Would you like to install the Ti-Billiards app to browse our products?", sau: "Not now", dong: "Close", chep: "Copy link", daChep: "Copied", chrome: "Open in Chrome",
      ios: ["Tap {i} Share (if you can't see it, tap ⋯ first)", "Choose <b>Add to Home Screen</b>", "Tap <b>Add</b>"], safari: ["Copy the link below", "Open <b>Safari</b> and paste it"], android: ["Tap your browser's <b>⋮</b> or <b>☰</b> menu", "Choose <b>Install app</b> or <b>Add to Home screen</b>"], mo: ["Open this page in <b>Chrome</b> to install the app"] },
    zh: { cai: "安装", ten: "安装 Ti-Billiards 应用", hoi: "要安装 Ti-Billiards 应用来查看商品信息吗？", sau: "以后再说", dong: "关闭", chep: "复制链接", daChep: "已复制", chrome: "用 Chrome 打开",
      ios: ["点按 {i} 共享（如未显示，请先点按 ⋯）", "选择<b>添加到主屏幕</b>", "点按<b>添加</b>"], safari: ["复制下方链接", "打开 <b>Safari</b> 并粘贴链接"], android: ["点按浏览器的 <b>⋮</b> 或 <b>☰</b> 菜单", "选择<b>安装应用</b>或<b>添加到主屏幕</b>"], mo: ["请用 <b>Chrome</b> 打开此页面来安装应用"] },
    ja: { cai: "追加", ten: "Ti-Billiards アプリを追加", hoi: "Ti-Billiards アプリを追加して商品情報をご覧になりますか？", sau: "あとで", dong: "閉じる", chep: "リンクをコピー", daChep: "コピーしました", chrome: "Chrome で開く",
      ios: ["{i} 共有をタップ（見えない場合は先に ⋯ をタップ）", "<b>ホーム画面に追加</b>を選択", "<b>追加</b>をタップ"], safari: ["下のリンクをコピー", "<b>Safari</b> を開いて貼り付け"], android: ["ブラウザの <b>⋮</b> または <b>☰</b> をタップ", "<b>アプリをインストール</b>または<b>ホーム画面に追加</b>を選択"], mo: ["<b>Chrome</b> でこのページを開いてください"] },
    ko: { cai: "설치", ten: "Ti-Billiards 앱 설치", hoi: "Ti-Billiards 앱을 설치하고 상품 정보를 보시겠어요?", sau: "나중에", dong: "닫기", chep: "링크 복사", daChep: "복사됨", chrome: "Chrome으로 열기",
      ios: ["{i} 공유를 탭하세요 (안 보이면 먼저 ⋯ 탭)", "<b>홈 화면에 추가</b> 선택", "<b>추가</b> 탭"], safari: ["아래 링크를 복사하세요", "<b>Safari</b>를 열고 붙여넣으세요"], android: ["브라우저의 <b>⋮</b> 또는 <b>☰</b> 메뉴를 탭하세요", "<b>앱 설치</b> 또는 <b>홈 화면에 추가</b> 선택"], mo: ["<b>Chrome</b>에서 이 페이지를 열어 앱을 설치하세요"] },
  };
  const T = (k) => (CHU[N.ngu] || CHU.vi)[k];
  const IC = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M7 10H5v11h14V10h-2"/></svg>`;
  the("style", { textContent: `
    .ti-hop.ti-cach h2{margin:0 40px 14px;outline:0}.ti-hop.ti-hoi-cai h2{margin:0 0 4px;font-size:19px;text-wrap:balance}.ti-hoi-cai footer{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ti-hop.ti-hoi-cai .co.nhat{border:1px solid #d9b66a;background:none;color:#d9b66a}.ti-hop.ti-cach>img{width:72px;height:72px;margin:4px auto 10px;border-radius:16px}
    .ti-cach ol{display:grid;gap:8px;margin:0;padding:0;list-style:none;counter-reset:b;text-align:left}.ti-cach li{counter-increment:b;padding:10px 12px 10px 44px;position:relative;border-radius:9px;background:#1f1f22}.ti-cach li::before{content:counter(b);position:absolute;left:10px;top:9px;width:24px;height:24px;border-radius:50%;background:#d9b66a;color:#17130a;font-weight:600;line-height:24px;text-align:center}
    .ti-cach li:only-child{padding-left:12px;text-align:center}.ti-cach li:only-child::before{content:none}
    .ti-cach li b{color:#e8cb8a;font-weight:600}.ti-cach li svg{width:22px;height:22px;vertical-align:-5px;fill:none;stroke:#4da3ff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
    .ti-hop.ti-cach .co{position:static;display:flex;align-items:center;justify-content:center;width:100%;height:auto;min-height:48px;margin-top:12px;border-radius:9px;background:#d9b66a;color:#17130a;font:600 16px/1.2 "Saira",system-ui,sans-serif;cursor:pointer}` });

  let loi = null, hen = 0;
  const nho = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };

  const goiCai = async () => {
    const e = loi;
    loi = null;
    e.prompt();
    const { outcome } = await e.userChoice;
    /* Khách bấm Hủy: coi như đã bấm Để sau */
    if (outcome !== "accepted") nho("ti_cai_an", Date.now());
  };
  const chep = async (b) => {
    try { await navigator.clipboard.writeText(WEB + "?cai=1"); }
    catch (e) {
      const o = Object.assign(document.createElement("textarea"), { value: WEB + "?cai=1", readOnly: true });
      b.after(o); o.select(); document.execCommand("copy"); o.remove();
    }
    b.textContent = T("daChep");
  };
  const mo = () => {
    clearTimeout(hen);
    if (loi && navigator.userActivation?.isActive !== false) return goiCai();
    document.querySelector(".ti-hop")?.remove();
    const d = document.createElement("dialog"), kieu = TRONG_APP ? (APPLE ? "safari" : "mo") : APPLE ? "ios" : "android";
    d.className = "ti-hop ti-cach";
    d.dataset.khongDich = "";
    const ghi = () => {
      const nut = loi ? `<button type="button" class="co" data-v="cai">${T("cai")}</button>`
        : kieu === "safari" ? `<button type="button" class="co" data-v="chep">${T("chep")}</button>`
        : kieu === "mo" ? `<a class="co" href="intent://tibilliards.com/?cai=1#Intent;scheme=https;package=com.android.chrome;end">${T("chrome")}</a>` : "";
      d.setAttribute("aria-label", T("ten"));
      d.innerHTML = `<button type="button" data-v="dong" aria-label="${T("dong")}">✕</button><img src="${APP}icon-192.png" width="72" height="72" alt=""><h2>${T("ten")}</h2>` +
        (loi ? "" : `<ol>${T(kieu).map((c) => `<li>${c.replace("{i}", IC)}</li>`).join("")}</ol>`) + nut;
    };
    d.addEventListener("click", (e) => {
      const v = e.target.closest("[data-v]")?.dataset.v;
      if (v === "chep") return chep(e.target);
      if (v === "cai") { d.close(); return loi ? goiCai() : null; }
      if (v || e.target === d) d.close();
    });
    /* Lời mời cài của Chrome có thể tới sau khi hộp đã mở */
    addEventListener("ti-doi-ngu", ghi);
    addEventListener("ti-cai-duoc", ghi);
    d.addEventListener("close", () => { removeEventListener("ti-doi-ngu", ghi); removeEventListener("ti-cai-duoc", ghi); d.remove(); });
    ghi();
    document.body.append(d);
    d.showModal();
  };

  /* Bảng hỏi chỉ dành cho điện thoại, không hiện trên máy tính và máy tính bảng. Hộp chọn ngôn ngữ của khách nước ngoài luôn hiện trước */
  const hoi = () => {
    if (!/iPhone|iPod|Android.*Mobile/.test(UA) || /bot|crawl|spider|lighthouse/i.test(UA) || document.querySelector(".trang-gio") || nho("ti_da_cai") || Date.now() - (+nho("ti_cai_an") || 0) < 7 * 864e5) return;
    /* Đang mở khung chi tiết, hộp khác hoặc đang gõ tìm kiếm thì đợi */
    if (document.querySelector("dialog[open], [data-product-modal].is-open, [data-zalo-modal].is-open, .ti-bang:not([hidden]), .ti-xo-ds:not([hidden]), input:focus")) { hen = setTimeout(hoi, 3000); return; }
    const d = document.createElement("dialog");
    d.className = "ti-hop ti-cach ti-hoi-cai";
    d.dataset.khongDich = "";
    const ghi = () => {
      d.setAttribute("aria-label", T("ten"));
      d.innerHTML = `<img src="${APP}icon-192.png" width="72" height="72" alt=""><h2 tabindex="-1" autofocus>${T("hoi")}</h2><footer><button type="button" class="co nhat" data-v="sau">${T("sau")}</button><button type="button" class="co" data-v="cai">${T("cai")}</button></footer>`;
    };
    d.addEventListener("click", (e) => {
      const v = e.target.closest("[data-v]")?.dataset.v;
      if (v || e.target === d) d.close();
      if (v === "cai") mo();
    });
    addEventListener("ti-doi-ngu", ghi);
    /* Đóng cách nào (Cài, Để sau, Back) cũng tính là đã hỏi */
    d.addEventListener("close", () => { removeEventListener("ti-doi-ngu", ghi); nho("ti_cai_an", Date.now()); d.remove(); });
    ghi();
    document.body.append(d);
    d.showModal();
  };

  /* Dòng "Cài app" cuối trang; máy tính chỉ hiện khi trình duyệt cài được */
  const dong = document.createElement("li"), nutDong = document.createElement("a");
  nutDong.href = "#cai-app";
  nutDong.dataset.khongDich = "";
  nutDong.style.cssText = "color:inherit;text-decoration:underline;text-underline-offset:4px";
  nutDong.addEventListener("click", (e) => { e.preventDefault(); mo(); });
  const ghiDong = () => { nutDong.textContent = T("ten"); };
  addEventListener("ti-doi-ngu", ghiDong);
  ghiDong();
  dong.hidden = !(APPLE || ANDROID);
  dong.append(nutDong);
  [...document.querySelectorAll(".site-footer .footer-column ul")].pop()?.append(dong);

  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); loi = e; dong.hidden = false; try { localStorage.removeItem("ti_da_cai"); } catch (x) {} dispatchEvent(new Event("ti-cai-duoc")); });
  addEventListener("appinstalled", () => { dem("cai_app"); nho("ti_da_cai", "1"); dong.hidden = true; document.querySelector(".ti-cach")?.close(); });
  /* Gắn sau khi đã nghe beforeinstallprompt để không lỡ lời mời */
  if (location.origin + "/" === WEB) the("link", { rel: "manifest", href: APP + "tibilliards.webmanifest" });

  if (/[?&]cai=1\b/.test(location.search)) mo();

  /* Khách xem đủ 2 món khác nhau trong lần vào web này, đóng khung chi tiết rồi mới hỏi */
  /* aria-hidden được ghi lại cả khi chuyển thẳng sang món khác từ phần gợi ý (goi-y.js) */
  const khung = document.querySelector("[data-product-modal]"), oTen = document.querySelector("[data-product-modal-name]");
  if (khung && oTen) {
    let dangMo = false, xem = [];
    try { xem = JSON.parse(sessionStorage.getItem("ti_mon_xem")) || []; } catch (e) {}
    new MutationObserver(() => {
      const nay = khung.classList.contains("is-open"), ten = N.chuGoc(oTen).trim();
      if (nay && ten && !xem.includes(ten)) {
        xem.push(ten);
        try { sessionStorage.setItem("ti_mon_xem", JSON.stringify(xem)); } catch (e) {}
      }
      if (!nay && dangMo && xem.length >= 2) { clearTimeout(hen); hen = setTimeout(hoi, 1500); }
      dangMo = nay;
    }).observe(khung, { attributes: true, attributeFilter: ["class", "aria-hidden"] });
  }
})();
