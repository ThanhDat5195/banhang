// Lưu sẵn giao diện app để mở được khi không có mạng.
// Khi sửa app, tăng số phiên bản này để máy tải bản mới.
var VER = 'banhang-v34';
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
  // Có mạng: lấy bản mới nhất và cập nhật bộ nhớ; mất mạng: dùng bản đã lưu
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(function (res) {
    var copy = res.clone();
    caches.open(VER).then(function (c) { c.put(req, copy); });
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); });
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
