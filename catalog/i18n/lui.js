/* Nút Back của điện thoại và trình duyệt trên tibilliards.com. i18n.js tự tải tệp này.
   Khung chi tiết, hộp liên hệ, danh sách danh mục và từng danh mục đều nằm trên cùng một trang nên trước đây Back thoát hẳn web.
   Mỗi lần mở một lớp hoặc một danh mục, tệp này ghi thêm một bước vào lịch sử; Back đóng lớp trên cùng hoặc về danh sách, đúng chỗ đang xem.
   Trạng thái một bước: ti = { muc: danh mục đang mở ("" = tất cả), tu: danh mục của bước trước, lop: số lớp đang mở, y: vị trí cuộn, q: chữ đang tìm } */
(() => {
  if (window.tiLui || window.top !== window) return;
  window.tiLui = true;
  const TAT = "Tất cả sản phẩm", SALE = "SALE";
  const luoi = document.querySelector("[data-products-grid]"), menu = document.querySelector("[data-categories-menu]"), oTim = document.querySelector(".header-search input");
  const LOP = "[data-product-modal].is-open, [data-zalo-modal].is-open, .ti-bang:not([hidden]), .ti-xo-ds:not([hidden]), dialog[open]";
  const dsLop = () => [...document.querySelectorAll(LOP)].sort((a, b) => a.matches("dialog") - b.matches("dialog"));
  const ti = () => history.state?.ti || {};
  const lop = () => ti().lop || 0;
  const luu = (them) => history.replaceState({ ...history.state, ti: { ...ti(), ...them } }, "");
  const ghiCho = () => luu({ muc: mucDang(), y: scrollY, q: oTim?.value || "" });
  const cuon = (y) => scrollTo({ top: y, behavior: "instant" });

  /* Danh mục đang mở riêng: nút của nó là "Quay lại ↑"; danh mục trống thì không có nút */
  const mucDang = () => {
    const ds = [...(luoi?.querySelectorAll("[data-category-section]") || [])];
    const mo = ds.find((s) => s.querySelector(".category-more span")?.textContent === "↑") || (ds.length === 1 && !ds[0].querySelector(".category-more") ? ds[0] : null);
    return mo ? mo.dataset.categorySection : "";
  };
  const linkMuc = (ten) => [...(menu?.querySelectorAll("[data-category-filter]") || [])].find((a) => a.dataset.categoryFilter === ten);

  /* Tự lùi khi khách đóng bằng nút trên trang; việc mới trong lúc chờ thì xếp sau */
  let cho = null, tuBam = false, biet = lop();
  const lui = (n) => {
    cho = { viec: [], hen: setTimeout(xongLui, 600) };
    history.go(-n);
  };
  const xongLui = () => {
    if (!cho) return;
    const { viec, hen } = cho;
    clearTimeout(hen);
    cho = null;
    biet = lop();
    if (!lop()) history.scrollRestoration = "auto";
    viec.forEach((f) => f());
    khop();
  };

  /* Giữ số bước trong lịch sử bằng số lớp đang mở */
  const khop = () => {
    const co = dsLop().length, n = lop();
    /* Khách vừa bấm Back mà mã khác của trang nghe popstate trước: để popstate bên dưới đóng lớp */
    if (cho || n !== biet) return;
    if (co < n) return lui(n - co);
    if (co === n) return;
    /* Lớp tự mở khi vào trang (khách chưa chạm): trình duyệt bỏ qua bước loại này nên không ghi */
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    if (!n) ghiCho();
    history.scrollRestoration = "manual";
    for (let i = n + 1; i <= co; i++) history.pushState({ ti: { ...ti(), lop: i } }, "");
    biet = co;
  };
  const dong = (e) => {
    if (e.matches("dialog")) e.close();
    else if (e.matches(".ti-bang, .ti-xo-ds")) document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    else e.querySelector("[data-product-close], [data-zalo-close]")?.click();
  };
  new MutationObserver(khop).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden", "open"] });

  /* Mở danh mục: chạy trước mã của trang để còn giữ đúng vị trí đang xem */
  const doiMuc = (moi) => {
    const cu = mucDang();
    if (moi === cu) return;
    const y = scrollY, q = oTim?.value || "";
    const ghi = () => {
      const dang = ti();
      if (!moi && dang.muc === cu && dang.tu === "" && !dang.lop) return lui(1);
      const moiTi = { muc: moi, tu: cu, lop: 0 }, url = moi === SALE ? "#sale" : location.hash === "#sale" ? "#services" : undefined;
      if (dang.lop) { biet = 0; return history.replaceState({ ti: moiTi }, "", url); }
      luu({ muc: cu, y, q });
      history.scrollRestoration = "manual";
      history.pushState({ ti: moiTi }, "", url);
      history.scrollRestoration = "auto";
    };
    if (cho) cho.viec.push(ghi);
    else ghi();
  };
  document.addEventListener("click", (e) => {
    if (tuBam) return;
    if (!cho) biet = lop();
    const nut = e.target.closest?.("[data-category-more]"), link = e.target.closest?.("[data-category-filter]");
    if (nut && luoi?.contains(nut)) doiMuc(nut.dataset.categoryMore === mucDang() ? "" : nut.dataset.categoryMore);
    else if (link && menu?.contains(link)) doiMuc(link.dataset.categoryFilter === TAT ? "" : link.dataset.categoryFilter);
    else if (luoi && !cho && e.target.closest?.(".nav a[href^='#']")) ghiCho();
  }, true);

  const moMuc = (ten) => {
    if (ten === mucDang()) return true;
    const link = ten && linkMuc(ten);
    if (ten && !link) return false;
    tuBam = true;
    if (link) link.click();
    else window.tiResetProductSearch?.();
    tuBam = false;
    return true;
  };
  addEventListener("popstate", () => {
    if (cho) return xongLui();
    const mo = dsLop(), n = biet = lop();
    if (mo.length > n) mo.slice(n).reverse().forEach(dong);
    else if (luoi) {
      const s = ti(), muc = s.muc ?? (location.hash === "#sale" ? SALE : ""), doi = muc !== mucDang();
      moMuc(muc);
      if (!muc && s.q && oTim && oTim.value !== s.q) { oTim.value = s.q; oTim.dispatchEvent(new Event("input", { bubbles: true })); }
      if (s.y !== undefined && (doi || history.scrollRestoration === "manual")) { cuon(s.y); requestAnimationFrame(() => cuon(s.y)); }
    }
    if (!n) history.scrollRestoration = "auto";
    khop();
  });

  /* Tải lại trang hoặc quay về từ trang giỏ hàng: mở lại đúng danh mục đang xem */
  const dau = ti();
  const moLai = () => {
    if (!moMuc(dau.muc)) return false;
    if (dau.y !== undefined) cuon(dau.y);
    return true;
  };
  if (luoi && dau.muc && !moLai()) {
    const doi = new MutationObserver(() => { if (moLai()) doi.disconnect(); });
    doi.observe(menu, { childList: true });
    setTimeout(() => doi.disconnect(), 8000);
  }
  khop();
})();
