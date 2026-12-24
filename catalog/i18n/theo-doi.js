/* Marketing cho tibilliards.com, i18n.js tự tải tệp này:
   - Link riêng cho từng món: /?sp=<mã món> mở thẳng khung chi tiết của món (app Ann-Store tạo link này).
   - Đếm trong Google Analytics: lh_<kênh> = khách bấm liên hệ, view_item = xem món, add_to_cart = thêm vào giỏ, gio_gui = gửi đơn.
   App đọc lại các số này ở mục Website > Marketing. Không gửi tên, số điện thoại hay nội dung khách nhập. */
(() => {
  const N = window.tiNgonNgu;
  if (!N || window.tiDem) return;
  const dem = (ten, them) => { try { if (typeof gtag === "function") gtag("event", ten, them || {}); } catch (e) {} };
  window.tiDem = dem;

  /* Bấm nhiều lần cùng một kênh trong 1 phút chỉ tính một lần */
  const vua = {};
  const lienHe = (kenh) => {
    if (Date.now() - (vua[kenh] || 0) < 60000) return;
    vua[kenh] = Date.now();
    dem("lh_" + kenh);
  };
  const KENH = [[/^tel:/i, "goi"], [/^mailto:/i, "email"], [/\/\/(\w+\.)?zalo\.me\//i, "zalo"], [/\/\/(m\.me|(www\.)?messenger\.com)\//i, "messenger"], [/\/\/(wa\.me|api\.whatsapp\.com)\//i, "whatsapp"], [/\/\/t\.me\//i, "telegram"]];
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a, button");
    /* Nút "Liên Hệ" của món chỉ mở bảng chọn, khách chọn ứng dụng rồi mới tính */
    if (!a || a.matches(".catalog-contact, .product-detail-call")) return;
    if (a.matches("[data-zalo-open]")) return lienHe("zalo");
    if (a.dataset.k === "wc") return lienHe("wechat");
    if (a.dataset.app) return lienHe(a.dataset.app.toLowerCase());
    const k = KENH.find(([r]) => r.test(a.getAttribute("href") || ""));
    if (k) lienHe(k[1]);
  }, true);

  const khung = document.querySelector("[data-product-modal]"), oTen = document.querySelector("[data-product-modal-name]");
  if (khung && oTen) {
    let mo = false;
    new MutationObserver(() => {
      const nay = khung.classList.contains("is-open");
      if (nay && !mo) dem("view_item", { items: [{ item_name: N.chuGoc(oTen).trim() }] });
      mo = nay;
    }).observe(khung, { attributes: true, attributeFilter: ["class"] });
  }

  /* Link riêng của món: chờ danh sách lên, món nằm sau nút Xem thêm thì mở danh mục đó trước */
  const ma = new URLSearchParams(location.search).get("sp"), luoi = document.querySelector("[data-products-grid]");
  if (!ma || !luoi) return;
  let thoi = false;
  ["wheel", "touchstart", "pointerdown", "keydown"].forEach((t) => addEventListener(t, () => { thoi = true; }, { once: true, passive: true }));
  fetch("/api/catalog.php", { cache: "no-store" }).then((r) => r.json()).then((d) => {
    const p = (d.products || []).find((x) => String(x.id) === ma), nut = (s) => luoi.querySelector(s);
    let lan = 0, daMo = false;
    const thu = () => {
      if (thoi) return;
      const the = p && nut(`[data-product-id="${CSS.escape(ma)}"]`);
      /* Danh sách mẫu viết sẵn trong trang dùng trùng mã với món khác, nên phải khớp cả tên */
      if (the && N.chuGoc(the.querySelector("h3")).trim() === String(p.name || "").trim()) {
        the.scrollIntoView({ block: "center", behavior: "instant" });
        the.click();
        return;
      }
      const them = p && nut(`[data-category-more="${CSS.escape(p.category)}"]`);
      if (them && !the && !daMo) { daMo = true; them.click(); }
      /* Món đã ẩn hoặc đã xóa: đưa khách tới danh sách sản phẩm */
      if (p && lan++ < 100) setTimeout(thu, 100); else document.getElementById("products")?.scrollIntoView({ behavior: "instant" });
    };
    thu();
  }).catch(() => {});
})();
