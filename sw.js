// Lưu sẵn giao diện app để mở được khi không có mạng.
// Khi sửa app, tăng số phiên bản này để máy tải bản mới.
var VER = 'banhang-v63';
var FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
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
  // Lấy bản mới nhất từ mạng; nếu mạng chậm quá 3 giây hoặc mất mạng thì mở bản đã lưu, không bao giờ treo
  var nav = req.mode === 'navigate';
  var net = fetch(nav ? new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : req, nav ? undefined : { cache: 'no-cache' })
    .then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(VER).then(function (c) { c.put(nav ? './index.html' : req, copy); }); }
      return res;
    });
  var cached = function () { return caches.match(nav ? './index.html' : req, { ignoreSearch: true }).then(function (r) { return r || caches.match('./'); }); };
  e.respondWith(new Promise(function (ok) {
    var xong = false;
    var t = setTimeout(function () { cached().then(function (r) { if (r && !xong) { xong = true; ok(r); } }); }, 3000);
    net.then(function (res) { if (!xong) { xong = true; clearTimeout(t); ok(res); } })
      .catch(function () { clearTimeout(t); cached().then(function (r) { if (!xong) { xong = true; ok(r || new Response('Mất mạng', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })); } }); });
  }));
});
// Bấm vào thông báo tin nhắn: mở lại app
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ('focus' in cs[i]) return cs[i].focus(); }
    return self.clients.openWindow('./');
  }));
});
// Thông báo đẩy: không chứa nội dung tin, chỉ báo có tin mới và tăng số trên biểu tượng app
var BAO_N = null;
function baoDoc() {
  if (BAO_N !== null) return Promise.resolve(BAO_N);
  return caches.open('bh-bao').then(function (c) { return c.match('./__bao_n'); })
    .then(function (r) { return r ? r.text() : '0'; }).then(function (t) { return (BAO_N = parseInt(t, 10) || 0); })
    .catch(function () { return (BAO_N = 0); });
}
function baoGhi(n) {
  BAO_N = n;
  try { if (self.navigator.setAppBadge) { if (n) self.navigator.setAppBadge(n); else self.navigator.clearAppBadge(); } } catch (e) {}
  return caches.open('bh-bao').then(function (c) { return c.put('./__bao_n', new Response(String(n))); }).catch(function () {});
}
self.addEventListener('push', function (e) {
  var apple = /iPhone|iPad|iPod|Macintosh/.test(self.navigator.userAgent || '');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    var dangXem = cs.some(function (c) { return c.visibilityState === 'visible'; });
    cs.forEach(function (c) { try { c.postMessage({ bao: 'moi' }); } catch (x) {} });
    if (dangXem && !apple) return;
    return baoDoc().then(function (n) {
      n = dangXem ? n : n + 1;
      return baoGhi(n).then(function () {
        return self.registration.showNotification('Quản lí bán hàng', {
          body: n > 1 ? 'Bạn có ' + n + ' tin nhắn mới' : 'Bạn có tin nhắn mới',
          tag: 'bh-chat', renotify: true, icon: 'icon-192.png', badge: 'icon-192.png', vibrate: [120, 60, 120]
        });
      });
    });
  }));
});
self.addEventListener('message', function (e) {
  var d = e.data || {};
  if (typeof d.baoSo === 'number') e.waitUntil ? e.waitUntil(baoGhi(d.baoSo)) : baoGhi(d.baoSo);
});
