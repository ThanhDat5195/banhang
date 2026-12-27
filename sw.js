// Lưu sẵn giao diện app để mở được khi không có mạng.
// Khi sửa app, tăng số phiên bản này để máy tải bản mới.
var VER = 'banhang-v289';
var FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './badge-96.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VER).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VER && k !== 'bh-bao'; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // dữ liệu Sheet đi thẳng
  if (new URL(req.url).pathname.indexOf('/catalog/') === 0) return; // trang catalog cho khách: không dùng bản lưu của app
  // Mở ngay bản đã lưu trên máy (nhanh), đồng thời tải bản mới ở nền để lần sau dùng.
  // Bản app mới vẫn tự cập nhật: đổi VER ở trên thì máy cài lại và tự tải lại trang.
  var nav = req.mode === 'navigate';
  var key = nav ? './index.html' : req;
  var net = fetch(nav ? new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : req, nav ? undefined : { cache: 'no-cache' })
    .then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(VER).then(function (c) { c.put(key, copy); }); }
      return res;
    });
  e.respondWith(caches.match(key, { ignoreSearch: true }).then(function (r) { return r || (nav ? caches.match('./') : null); }).then(function (r) {
    if (r) { e.waitUntil(net.catch(function () {})); return r; }
    return net.catch(function () { return new Response('Mất mạng', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); });
  }));
});
// Bấm vào thông báo tin nhắn: mở lại app
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var dw = String(e.notification.tag).indexOf('bh-dweb') === 0;
  if (dw) e.waitUntil(dwDong());
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ('focus' in cs[i]) { if (dw) cs[i].postMessage({ mo: 'dweb' }); return cs[i].focus(); } }
    return self.clients.openWindow(dw ? './#dweb' : './');
  }));
});
// Thông báo đẩy: không chứa nội dung tin, chỉ báo có tin mới và tăng số trên biểu tượng app
var BAO_N = null;
// Số đơn web mới, cộng với số tin chưa đọc thành số trên biểu tượng app
var DW_N = null;
function dwDocSo() { return DW_N !== null ? Promise.resolve(DW_N) : nhacDoc('./__dw_n').then(function (x) { return (DW_N = x && x.n || 0); }); }
function dwGhiSo(n) { DW_N = n; baoHien(); return caches.open('bh-bao').then(function (c) { return c.put('./__dw_n', new Response(JSON.stringify({ n: n }))); }).catch(function () {}); }
function baoHien() {
  return Promise.all([baoDoc(), dwDocSo()]).then(function (s) {
    var n = s[0] + s[1];
    if (self.navigator.setAppBadge) return n ? self.navigator.setAppBadge(n) : self.navigator.clearAppBadge();
  }).catch(function () {});
}
// Mỗi đơn một thông báo, để máy Android đếm được số đơn; xem rồi thì dọn hết
function dwDong() {
  return self.registration.getNotifications().then(function (L) { L.forEach(function (x) { if (String(x.tag).indexOf('bh-dweb') === 0) x.close(); }); }).catch(function () {});
}
function baoDoc() {
  if (BAO_N !== null) return Promise.resolve(BAO_N);
  return caches.open('bh-bao').then(function (c) { return c.match('./__bao_n'); })
    .then(function (r) { return r ? r.text() : '0'; }).then(function (t) { return (BAO_N = parseInt(t, 10) || 0); })
    .catch(function () { return (BAO_N = 0); });
}
function baoGhi(n) {
  BAO_N = n;
  baoHien();
  return caches.open('bh-bao').then(function (c) { return c.put('./__bao_n', new Response(String(n))); }).catch(function () {});
}
// Nhắc lịch trước 1 ngày: máy chủ chỉ báo "có nhắc" (không kèm nội dung); nội dung lấy từ bộ nhớ trên máy
function nhacDoc(k, p) { return caches.open('bh-bao').then(function (c) { return c.match(k); }).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; }); }
function nhacThu() {
  return nhacDoc('./__lich').then(function (L) {
    if (!L || !L.u) return false;
    var hoi = fetch(L.u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'nhacLuc' }), redirect: 'follow' }).then(function (r) { return r.json(); });
    var het = new Promise(function (ok) { setTimeout(function () { ok(null); }, 6000); });
    return Promise.race([hoi, het]).catch(function () { return null; }).then(function (r) {
      r = r && (r.data || r);
      if (!r || !r.luc || Date.now() - r.luc > 15 * 60000) return false;
      return nhacDoc('./__nhac_da').then(function (da) {
        if (da && da.luc === r.luc) return false;
        return caches.open('bh-bao').then(function (c) { return c.put('./__nhac_da', new Response(JSON.stringify({ luc: r.luc }))); }).then(function () {
          var ds = (L.ds || []).filter(function (x) { return x.ngay === r.ngay; });
          var body = ds.length ? ds.map(function (x) { return (x.loai === 'hẹn' ? '⏰ ' + (x.gio ? x.gio + ' ' : '') : '📝 ') + x.text; }).join('\n')
            : 'Ngày mai có ' + (r.n || 1) + ' ghi chú / hẹn. Bấm để xem.';
          return self.registration.showNotification('📅 Ngày mai ' + String(r.ngay || '').slice(0, 5), {
            body: body, tag: 'bh-nhac-' + r.luc, icon: 'icon-192.png', badge: 'badge-96.png', vibrate: [200, 100, 200], requireInteraction: true
          }).then(function () { return true; });
        });
      });
    });
  });
}
// Đơn đặt từ web: máy chủ chỉ cho biết giờ của đơn mới nhất, không kèm thông tin khách
function dwThu() {
  return nhacDoc('./__lich').then(function (L) {
    if (!L || !L.u) return false;
    var hoi = fetch(L.u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'webDonLuc' }), redirect: 'follow' }).then(function (r) { return r.json(); });
    var het = new Promise(function (ok) { setTimeout(function () { ok(null); }, 15000); });
    return Promise.race([hoi, het]).catch(function () { return null; }).then(function (r) {
      r = r && (r.data || r);
      if (!r) return 'chuaRo'; // mạng chậm, chưa biết là đơn hay tin nhắn
      if (!r.luc || Date.now() - r.luc > 12 * 3600000) return false; // điện thoại ngủ có lúc nhận thông báo rất trễ
      return nhacDoc('./__dw_da').then(function (da) {
        if (da && da.luc >= r.luc) return false;
        return caches.open('bh-bao').then(function (c) { return c.put('./__dw_da', new Response(JSON.stringify({ luc: r.luc }))); }).then(function () {
          return self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        }).then(function (cs) {
          cs.forEach(function (c) { try { c.postMessage({ bao: 'moi' }); } catch (x) {} });
          return dwDocSo().then(function (n) { return dwGhiSo(n + 1); });
        }).then(function () {
          return self.registration.showNotification('🛒 Đơn đặt web', { body: 'Có đơn đặt từ web. Bấm để xem.', tag: 'bh-dweb-' + r.luc, renotify: true, icon: 'icon-192.png', badge: 'badge-96.png', vibrate: [200, 100, 200] });
        }).then(function () { return true; });
      });
    });
  }).catch(function () { return false; });
}
self.addEventListener('push', function (e) {
  e.waitUntil(caches.open('bh-bao').then(function (c) { return c.put('./__push_luc', new Response(String(Date.now()))); }).catch(function () {}));
  var apple = /iPhone|iPad|iPod|Macintosh/.test(self.navigator.userAgent || '');
  e.waitUntil(Promise.all([nhacThu().catch(function () { return false; }), dwThu()]).then(function (la) { if (la[0] || la[1] === true) return; return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    var dangXem = cs.some(function (c) { return c.visibilityState === 'visible'; });
    cs.forEach(function (c) { try { c.postMessage({ bao: 'moi' }); } catch (x) {} });
    if (dangXem && !apple) return;
    return baoDoc().then(function (n) {
      n = dangXem ? n : n + 1;
      return baoGhi(n).then(function () {
        return self.registration.showNotification('Ann-Store', {
          body: la[1] === 'chuaRo' ? 'Có đơn web hoặc tin nhắn mới. Bấm để xem.' : n > 1 ? 'Bạn có ' + n + ' tin nhắn mới' : 'Bạn có tin nhắn mới',
          tag: 'bh-chat', renotify: true, icon: 'icon-192.png', badge: 'badge-96.png', vibrate: [120, 60, 120]
        });
      });
    });
  }); }));
});
self.addEventListener('message', function (e) {
  var d = e.data || {};
  if (typeof d.dwSo === 'number') e.waitUntil(dwGhiSo(d.dwSo).then(function () { if (!d.dwSo) return dwDong(); }));
  if (d.dwXem) e.waitUntil(dwDong());
  if (typeof d.baoSo === 'number') e.waitUntil ? e.waitUntil(baoGhi(d.baoSo)) : baoGhi(d.baoSo);
});
