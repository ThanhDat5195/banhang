/* Mini game "Đánh bi trúng thưởng" trên tibilliards.com. i18n.js tự tải tệp này.
   - 3 vòng, 3 thế bi khó dần: 5%, 10%, 15%. Mỗi vòng phải đưa đủ 3 bi vào lỗ theo thứ tự 1, 2, 3, lỗ nào cũng được (chủ shop chọn 27/12/2026).
     Cả 3 vòng chỉ được trượt 2 lần. Đường ngắm chỉ tới chỗ bi trắng chạm, không vẽ hướng bi chạy sau đó (chủ shop chọn 27/12/2026). Hết lần trượt hoặc bấm dừng thì nhận mức của vòng đã qua.
   - Kết quả hoàn toàn do cú đánh, không bốc số ngẫu nhiên, thế bi của mỗi vòng cố định.
   - Máy chủ (webDonTra {bi: ...}, dwBi_ trong DonWeb.gs) giữ mức giảm, bật tắt game và phát mã riêng cho từng khách. Máy chủ tắt game thì nút không hiện.
   - Mỗi máy chơi một ván một ngày. Link gửi khách: tibilliards.com/?bi=1 mở thẳng game. ?xem=bi: chủ shop chơi thử, không phát mã. */
(() => {
  /* ---------- Bàn bi: đơn vị riêng, rộng 100, dài 180, bi trắng nằm phía y lớn ---------- */
  const W = 100, H = 180, R = 4.4, VIEN = 10, V_MAX = 330;
  /* [x, y, bán kính ăn bi, bán kính vẽ] */
  const LO = [[-1, -1, 13, 9.6], [W + 1, -1, 13, 9.6], [-3, H / 2, 11, 8.4], [W + 3, H / 2, 11, 8.4], [-1, H + 1, 13, 9.6], [W + 1, H + 1, 13, 9.6]];
  /* Thế bi từng vòng: bi trắng rồi 3 bi theo thứ tự phải đánh. SAI: số lần được trượt của cả ván */
  const XEP = [[[50, 120], [28, 50], [74, 66], [50, 26]], [[50, 140], [66, 62], [24, 110], [50, 30]], [[50, 150], [60, 60], [30, 130], [50, 20]]], SAI = 2;
  const xep = (i) => XEP[i].map(([x, y]) => ({ x, y, u: 0, v: 0 }));
  const dich = (bi) => bi.findIndex((b, i) => i && b.lo === undefined);
  /* Bi đứng yên hết sau cú đánh vào bi số d. Vào đúng bi và bi trắng còn trên bàn mới tính; bi rơi sai thì đặt lại chỗ cũ, vướng thì nhích ra */
  const xetCu = (bi, d, truoc, v) => {
    const trang = bi[0].lo !== undefined, qua = bi[d].lo !== undefined && !trang;
    bi.forEach((b, i) => {
      if (b.lo === undefined || truoc[i] || (i === d && qua)) return;
      delete b.lo; delete b.roi;
      const [x, y] = XEP[v][i];
      for (let k = 0; k < 400; k++) {
        const g = k * 2.4, r = k * 0.12;
        b.x = Math.min(W - R - 5, Math.max(R + 5, x + Math.cos(g) * r)); b.y = Math.min(H - R - 5, Math.max(R + 5, y + Math.sin(g) * r));
        if (bi.every((c) => c === b || c.lo !== undefined || Math.hypot(c.x - b.x, c.y - b.y) > 2 * R + 0.3)) break;
      }
    });
    return { qua, trang };
  };
  /* Một bước 1/240 giây; trả danh sách va chạm để phát tiếng */
  const buoc = (bi) => {
    const D = 1 / 240, cham = [];
    for (const b of bi) {
      if (b.lo !== undefined) continue;
      const s = Math.hypot(b.u, b.v);
      if (!s) continue;
      const k = Math.max(0, s - (55 + s * 0.35) * D) / s;
      b.u *= k; b.v *= k; b.x += b.u * D; b.y += b.v * D;
      const l = LO.findIndex(([x, y, r]) => Math.hypot(b.x - x, b.y - y) < r);
      if (l >= 0) { b.lo = l; b.roi = { x: b.x, y: b.y, s, t: 0 }; b.u = b.v = 0; cham.push(["lo", 1]); continue; }
      for (const [p, q, m] of [["x", "u", W], ["y", "v", H]]) {
        if ((b[p] < R && b[q] < 0) || (b[p] > m - R && b[q] > 0)) { cham.push(["bang", Math.abs(b[q]) / V_MAX]); b[p] = b[p] < R ? R : m - R; b[q] *= -0.78; }
      }
    }
    for (let i = 0; i < bi.length; i++) for (let j = i + 1; j < bi.length; j++) {
      const a = bi[i], b = bi[j];
      if (a.lo !== undefined || b.lo !== undefined) continue;
      const x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y);
      if (d < 2 * R && d > 0) {
        const nx = x / d, ny = y / d, p = (a.u - b.u) * nx + (a.v - b.v) * ny, thua = (2 * R - d) / 2;
        a.x -= nx * thua; a.y -= ny * thua; b.x += nx * thua; b.y += ny * thua;
        if (p > 0) { const q = p * 0.97; a.u -= q * nx; a.v -= q * ny; b.u += q * nx; b.v += q * ny; cham.push(["bi", p / V_MAX]); }
      }
    }
    return cham;
  };
  const dung = (bi) => bi.every((b) => !b.u && !b.v);
  if (typeof module === "object" && module.exports) { module.exports = { W, H, R, V_MAX, LO, XEP, SAI, xep, dich, xetCu, buoc, dung }; return; }

  const N = window.tiNgonNgu, THU = window.tiBiThu || /[?&]xem=bi\b/.test(location.search);
  if (!N || window.tiBi || window.top !== window && !window.tiBiThu) return;
  const MAY = "https://script.google.com/macros/s/AKfycbxTFQrnAB2BxAikS0s8jC9gHJwh7bJejOyteaBe_dV8hnBLQQlfg-7N2bQhfd3IIeoiaQ/exec";
  const goi = async (d) => (await fetch(MAY, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "webDonTra", data: d }) })).json();
  const hoiMay = async (d) => { const r = await goi(d); if (!r.ok) throw new Error(r.error); return r.data; };
  const CHU = {
    vi: { moi: "Đánh bi trúng thưởng", choi: "Chơi ngay", den: "Giảm đến", nut: "Trúng thưởng", ten: "Đánh bi trúng thưởng", dong: "Đóng", luat: "Đánh bi vào lỗ theo thứ tự 1 → 2 → 3", keo: "Kéo ngược rồi thả để đánh", goi: "Vào bi {n}", sai1: "Cả 3 vòng còn được trượt {k} lần", sai0: "Không được trượt nữa", vao: "Qua vòng! Đã được {pt}%", tot: "Vào!", dung: "Dừng, nhận {pt}%", truot: "Trượt rồi!", trang: "Bi trắng rơi lỗ!", het: "Hôm nay chưa trúng, mai mình thử lại nhé", trung: "Trúng mã giảm {pt}%", lh: "Số Zalo hoặc email", nhan: "Nhận mã", sai: "Số Zalo hoặc email chưa đúng", roi: "Số này đã nhận thưởng rồi", loi: "Chưa gửi được, thử lại sau ít phút", han: "Dùng 1 lần, đến hết {d}", dieu: "Mã dùng với số đã nhập, không cộng vào món đang sale", mua: "Dùng mã mua hàng", chep: "Chép mã", da: "Đã chép", thu: "Bản chơi thử, mã không dùng được", lai: "Chơi lại" },
    en: { moi: "Pot & win a prize", choi: "Play now", den: "Up to", nut: "Win a prize", ten: "Pot the ball, win a discount", dong: "Close", luat: "Pot the balls in order 1 → 2 → 3", keo: "Pull back and release to shoot", goi: "Pot ball {n}", sai1: "{k} misses left for all levels", sai0: "No misses left", vao: "Level cleared! You have {pt}%", tot: "In!", dung: "Stop, take {pt}%", truot: "Missed!", trang: "Scratch!", het: "No luck today, try again tomorrow", trung: "You won {pt}% off", lh: "WhatsApp, phone (+country code) or email", nhan: "Get my code", sai: "Please check the number or email", roi: "This contact already got a prize", loi: "Could not send, please try again shortly", han: "Single use, valid through {d}", dieu: "For the contact entered; not valid on sale items", mua: "Shop with this code", chep: "Copy code", da: "Copied", thu: "Demo, this code does not work", lai: "Play again" },
    zh: { moi: "按序进球 赢取折扣", choi: "立即玩", den: "最高减", nut: "赢折扣", ten: "进球赢折扣", dong: "关闭", luat: "按 1 → 2 → 3 的顺序进球", keo: "向后拉再松手击球", goi: "打进 {n} 号球", sai1: "3 关总共还可失误 {k} 次", sai0: "不可失误", vao: "过关！已得 {pt}%", tot: "进了！", dung: "停止，领取 {pt}%", truot: "没进！", trang: "白球落袋！", het: "今天没中，明天再来", trung: "恭喜获得 {pt}% 折扣", lh: "WhatsApp、电话（含国家代码）或邮箱", nhan: "领取优惠码", sai: "请检查号码或邮箱", roi: "该联系方式已领取过奖品", loi: "发送失败，请稍后再试", han: "限用一次，有效期至 {d}", dieu: "仅限所填联系方式使用，不适用于特价商品", mua: "使用优惠码购物", chep: "复制", da: "已复制", thu: "试玩版，优惠码无效", lai: "再玩一次" },
    ja: { moi: "ポケットして割引ゲット", choi: "今すぐ挑戦", den: "最大", nut: "割引ゲーム", ten: "ポケットして割引ゲット", dong: "閉じる", luat: "1 → 2 → 3 の順にポケットへ", keo: "後ろに引いて離すとショット", goi: "{n}番を入れる", sai1: "全3ステージでミスはあと {k} 回まで", sai0: "ミスできません", vao: "クリア！{pt}% 獲得", tot: "イン！", dung: "ここで {pt}% を受け取る", truot: "はずれ！", trang: "スクラッチ！", het: "本日は残念。また明日どうぞ", trung: "{pt}% 割引を獲得", lh: "WhatsApp、電話（国番号付き）またはメール", nhan: "コードを受け取る", sai: "番号またはメールをご確認ください", roi: "この連絡先は受け取り済みです", loi: "送信できませんでした。少し後にお試しください", han: "1回限り、{d} まで有効", dieu: "入力した連絡先のみ有効。セール品は対象外", mua: "コードを使って買い物", chep: "コピー", da: "コピーしました", thu: "お試し版のため、コードは使えません", lai: "もう一度" },
    ko: { moi: "공 넣고 할인 받기", choi: "지금 도전", den: "최대", nut: "할인 게임", ten: "공 넣고 할인 받기", dong: "닫기", luat: "1 → 2 → 3 순서로 넣으세요", keo: "뒤로 당겼다 놓으면 샷", goi: "{n}번 공 넣기", sai1: "3단계 통틀어 실수 {k}회 남음", sai0: "실수 불가", vao: "통과! {pt}% 확보", tot: "성공!", dung: "그만하고 {pt}% 받기", truot: "빗나갔어요!", trang: "흰 공이 빠졌어요!", het: "오늘은 아쉽네요. 내일 다시 도전하세요", trung: "{pt}% 할인 당첨", lh: "WhatsApp, 전화(국가 번호 포함) 또는 이메일", nhan: "코드 받기", sai: "번호나 이메일을 확인해 주세요", roi: "이미 상품을 받은 연락처입니다", loi: "전송하지 못했습니다. 잠시 후 다시 시도하세요", han: "1회 사용, {d}까지", dieu: "입력한 연락처만 사용 가능, 세일 상품 제외", mua: "코드로 쇼핑하기", chep: "복사", da: "복사됨", thu: "체험판이라 코드를 쓸 수 없습니다", lai: "다시 하기" },
  };
  const T = (k, o) => (CHU[N.ngu] || CHU.vi)[k].replace(/\{(\w+)\}/g, (_, x) => o[x]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const dem = (t) => { if (!THU) window.tiDem?.(t); };

  /* ---------- Ván chơi, giữ trong máy khách: {ngay, vong: vòng đang đánh 0..2, ban: [[x, y, đã vào]], sai: số lần còn được trượt, xong, trung: {lo: vòng cao nhất đã qua, pt}, ma: {ma, pt, het}} ---------- */
  const homNay = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
  let so = {}, giai = [5, 10, 15];
  const luu = (o) => { so = { ...so, ...o }; if (!THU) try { localStorage.setItem("ti_bi", JSON.stringify(so)); } catch (e) {} };
  const doc = () => {
    if (!THU) try { so = JSON.parse(localStorage.getItem("ti_bi")) || {}; } catch (e) { so = {}; }
    if (so.ma && so.ma.het < homNay()) delete so.ma;
    /* Lúc đánh đã ghi sẵn là trượt, nên tải lại trang khi bi đang chạy không đánh lại được */
    if (so.sai < 0 && !so.xong) luu({ ban: undefined, xong: 1 });
    if (so.ngay !== homNay() && !so.ma && !so.trung) so = { ngay: homNay(), vong: 0, sai: SAI };
  };
  const ngayVn = (s) => s.split("-").reverse().join("/");
  const may = () => { try { let m = localStorage.getItem("ti_may"); if (!m) localStorage.setItem("ti_may", m = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => (x % 36).toString(36)).join("")); return m; } catch (e) { return ""; } };

  const kieu = document.createElement("style");
  kieu.textContent = `
    .ti-bi-nut{position:fixed;z-index:40;left:max(8px,env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px;height:44px;padding:0 14px 0 5px;border:1px solid #d9b66a;border-radius:22px;background:#121213;color:#fff;font:600 14px/1 "Chakra Petch",system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.5);cursor:pointer}
    .ti-bi-nut:hover{background:#1f1f22}.ti-bi-nut:focus-visible{outline:2px solid #fff;outline-offset:2px}.ti-bi-nut svg{width:34px;height:34px;flex:none}
    body:has(.trang-gio,.contact-page) .ti-bi-nut{display:none}
    /* Máy tính: chỉ hiện viên bi để không che cột danh mục, rê chuột vào mới hiện chữ */
    @media(min-width:721px){.ti-bi-nut{padding:0 4px}.ti-bi-nut:not(:hover,:focus-visible) span{display:none}.ti-bi-nut:is(:hover,:focus-visible){padding-right:14px}}
    @media(max-height:480px){.ti-bi-nut{height:38px;padding:0 1px}}
    /* Lời mời ở góc phải trên banner trang chủ, dáng chủ shop phác: vòng tròn liền với ô chữ nhật "Chơi ngay", chữ uốn trên bi số 9, bóng đèn quanh viền chớp luân phiên. Mọi cỡ tính theo --d (bề ngang). Còn thấy nó thì ẩn nút tròn ở góc màn hình */
    .ti-bi-moi{--d:176px;position:absolute;z-index:5;right:max(var(--le,16px),env(safe-area-inset-right));top:clamp(12px,4%,24px);display:block;width:var(--d);aspect-ratio:208/236;padding:0;border:0;background:none;color:#fff;font-size:calc(var(--d)/10);text-align:center;cursor:pointer;transition:transform .2s}
    .ti-bi-moi:hover{transform:scale(1.04)}.ti-bi-moi{-webkit-tap-highlight-color:transparent}.ti-bi-moi:focus{outline:none}.ti-bi-moi:focus-visible .den .quang{stroke:#fff;opacity:1;animation:none}.ti-bi-nut.an{visibility:hidden}
    .ti-bi-moi .den{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.ti-bi-moi .den .quang{stroke:#ffb627;stroke-width:22;filter:blur(10px);opacity:.2;animation:tiBiChop 1.2s ease-in-out infinite}
    .ti-bi-moi .den text{text-anchor:middle;font-family:"Chakra Petch",system-ui,sans-serif;font-weight:700}.ti-bi-moi .den .vong{fill:#ffe08a;stroke:#04261c;stroke-width:3px;paint-order:stroke;font-size:24px;text-transform:uppercase}.ti-bi-moi .den .choi{fill:#241703;font-size:27px}
    .ti-bi-moi .den .bong{stroke:#fff0b8;stroke-width:5.6;stroke-linecap:round;stroke-dasharray:0 2;animation:tiBiDen 1s steps(1) infinite}.ti-bi-moi .den .le{stroke-dashoffset:1;animation-delay:-.5s}
    .ti-bi-moi .bi9{position:absolute;top:21.2%;left:25%;width:50%;height:auto;aspect-ratio:1;filter:drop-shadow(.15em .3em .25em rgba(0,0,0,.6))}.ti-bi-moi .bi9 .lan{transform-origin:50px 50px;animation:tiBiLac 2.4s ease-in-out infinite}
    .ti-bi-moi .sao{position:absolute;top:18%;right:93%;display:grid;place-content:center;width:4.1em;height:4.1em;transform:rotate(-9deg);animation:tiBiSao 1.2s ease-in-out infinite}.ti-bi-moi .sao svg{position:absolute;inset:0;filter:drop-shadow(0 .2em .25em rgba(0,0,0,.55))}.ti-bi-moi .sao i{position:relative;font:600 .62em/1.1 "Saira",system-ui,sans-serif}.ti-bi-moi .sao u{position:relative;font:700 1.1em/1 "Chakra Petch",system-ui,sans-serif;text-decoration:none}
    @keyframes tiBiChop{50%{opacity:.9}}@keyframes tiBiDen{0%{opacity:1}50%{opacity:.22}}@keyframes tiBiLac{0%,100%{transform:rotate(-24deg)}50%{transform:rotate(24deg)}}@keyframes tiBiSao{50%{transform:rotate(-9deg) scale(1.08)}}
    /* Điện thoại: banner thấp, biển cao gần bằng banner */
    @media(max-width:720px),(max-height:480px){.ti-bi-moi{--d:clamp(70px,21.5vw,132px);top:4px}.ti-bi-moi .sao{width:60px;height:60px;top:10%}.ti-bi-moi .sao i{font-size:11px;line-height:1}.ti-bi-moi .sao u{font-size:17px}}
    @media(max-height:480px){.ti-bi-moi{--d:116px;top:8px}}
    /* Máy tắt hiệu ứng chuyển động (hay gặp trên Windows): bỏ phần lắc và phập phồng, đèn vẫn chớp vì chỉ đổi độ sáng, chủ shop yêu cầu */
    @media(prefers-reduced-motion:reduce){.ti-bi-moi{transition:none}.ti-bi-moi .lan,.ti-bi-moi .sao{animation:none!important}}
    .ti-hop.ti-bi{width:fit-content;max-width:calc(100vw - 16px);max-height:calc(100dvh - 12px);padding:12px;overflow:hidden}
    .ti-hop.ti-bi h2{margin:0 40px 4px 2px;font:600 18px/1.3 "Chakra Petch",system-ui,sans-serif;text-align:left}
    .ti-hop.ti-bi>button{top:2px;right:2px}.ti-bi .luat{width:0;min-width:calc(100% - 4px);margin:0 2px 8px;color:#f6f4ef;font-size:15px;line-height:1.35;text-align:left}.ti-bi .dau{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;width:0;min-width:100%;margin-bottom:8px}.ti-bi .nhac{flex:1 1 200px;margin:0 2px;color:#c9c6bf;font-size:15px;line-height:1.35;text-align:left}.ti-bi .nhac b{color:#ffd98a;font-weight:600}
    .ti-bi .bac{display:flex;align-items:center;gap:6px;flex:0 1 auto}.ti-bi .bac span{padding:0 10px;border:1px solid #4a4a52;border-radius:15px;color:#a5a5ad;font:600 15px/28px "Chakra Petch",system-ui,sans-serif;white-space:nowrap}.ti-bi .bac .nay{border-color:#d9b66a;color:#f0d292}.ti-bi .bac .qua{border-color:#d9b66a;background:#d9b66a;color:#17130a}
    .ti-bi .bac button{min-height:36px;white-space:nowrap;margin-left:4px;padding:0 4px;border:0;background:none;color:#e8cb8a;font:600 14px/1.2 "Saira",system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}.ti-bi .bac button:focus-visible{outline:2px solid #fff}
    .ti-bi .ban{position:relative}.ti-bi canvas{display:block;border-radius:12px;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}.ti-bi canvas:focus-visible{outline:2px solid #fff;outline-offset:1px}
    .ti-bi .noi{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);padding:8px 18px;border-radius:9px;background:rgba(0,0,0,.78);color:#fff;font:600 20px/1.3 "Chakra Petch",system-ui,sans-serif;white-space:nowrap;pointer-events:none}.ti-bi .noi:empty{display:none}
    .ti-bi .kq{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;gap:10px;padding:14px;box-sizing:border-box;border-radius:12px;background:rgba(8,8,9,.88);overflow:auto}.ti-bi [hidden]{display:none!important}
    .ti-bi .kq>*{width:100%;max-width:280px;margin:0;box-sizing:border-box}.ti-bi .kq h3{color:#fff;font:600 21px/1.25 "Chakra Petch",system-ui,sans-serif;text-wrap:balance}.ti-bi .kq form{display:grid;gap:8px}
    .ti-bi .kq input{width:100%;height:46px;padding:0 12px;box-sizing:border-box;border:1px solid #55555a;border-radius:9px;background:#1f1f22;color:#fff;font:16px "Saira",system-ui,sans-serif}.ti-bi .kq input::placeholder{color:#a5a5ad;font-size:14px}
    .ti-bi .kq button{min-height:46px;padding:0 14px;border:0;border-radius:9px;background:#d9b66a;color:#17130a;font:600 16px/1.2 "Saira",system-ui,sans-serif;cursor:pointer}.ti-bi .kq button.phu{border:1px solid #d9b66a;background:none;color:#e8cb8a}.ti-bi .kq button:disabled{opacity:.6}.ti-bi .kq :focus-visible{outline:2px solid #fff;outline-offset:1px}
    .ti-bi .kq p{color:#c9c6bf;font-size:14px;line-height:1.4}.ti-bi .kq p.loi{color:#ff9d9d}.ti-bi .kq p:empty{display:none}
    .ti-bi .kq .ma{padding:8px;border:1px dashed #d9b66a;border-radius:9px;color:#fff;font:600 23px/1.2 "Chakra Petch",system-ui,sans-serif;letter-spacing:.05em;user-select:all}
    @media(max-height:480px){.ti-hop.ti-bi{padding:6px 10px}.ti-hop.ti-bi h2{float:left;margin:0 10px 2px 2px;font-size:15px}.ti-bi .luat{width:auto;min-width:0;margin:0 40px 2px 0;font-size:13px;line-height:20px}.ti-bi .dau{clear:both}.ti-bi .dau{margin-bottom:4px;padding-right:36px;box-sizing:border-box;flex-wrap:nowrap}.ti-bi .nhac{font-size:12.5px;line-height:1.25}.ti-bi .bac{gap:4px}.ti-bi .bac span{padding:0 7px;font-size:13px;line-height:22px}.ti-bi .bac button{min-height:24px;margin-left:0;font-size:12.5px}.ti-bi .nhac{flex:1 1 0}.ti-bi .kq{gap:6px;padding:8px}.ti-bi .kq h3{font-size:18px}.ti-bi .kq button,.ti-bi .kq input{min-height:40px;height:40px}}`;
  document.head.append(kieu);
  /* Bi số 9 khối tròn cho lời mời: vân bi lăn qua lại, bóng sáng đứng yên */
  const BI_TO = `<svg class="bi9" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="tiBiT"><circle cx="50" cy="50" r="49"/></clipPath><radialGradient id="tiBiB" cx=".36" cy=".28" r=".78"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#1a0c00" stop-opacity=".72"/></radialGradient></defs><g clip-path="url(#tiBiT)"><path fill="#fbf7ec" d="M0 0h100v100H0z"/><g class="lan"><path fill="#f5b400" d="M-20 25Q50 12 120 25V75Q50 88-20 75z"/><circle cx="50" cy="50" r="21" fill="#fff"/><text x="50" y="62.5" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="35" fill="#111">9</text></g><path fill="url(#tiBiB)" d="M0 0h100v100H0z"/></g><ellipse cx="34" cy="20" rx="13" ry="7" fill="#fff" opacity=".85" transform="rotate(-28 34 20)"/></svg>`;
  const SAO = `<svg viewBox="-50 -50 100 100" aria-hidden="true"><path fill="#e3201b" stroke="#ffe08a" stroke-width="2.5" stroke-linejoin="round" d="M${Array.from({ length: 32 }, (_, i) => { const r = i % 2 ? 41 : 48, g = i * Math.PI / 16; return (r * Math.cos(g)).toFixed(1) + " " + (r * Math.sin(g)).toFixed(1); }).join("L")}z"/></svg>`;
  const BI9 = `<svg viewBox="0 0 34 34" aria-hidden="true"><defs><clipPath id="tiBi9"><circle cx="17" cy="17" r="16"/></clipPath></defs><g clip-path="url(#tiBi9)"><path fill="#f7f4ec" d="M0 0h34v34H0z"/><path fill="#eab308" d="M0 8h34v18H0z"/></g><circle cx="17" cy="17" r="7" fill="#fff"/><text x="17" y="21.300" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="12" fill="#111">9</text></svg>`;

  /* ---------- Hộp chơi ---------- */
  const mo = () => {
    doc();
    document.querySelector(".ti-hop")?.remove();
    const d = document.createElement("dialog");
    d.className = "ti-hop ti-bi";
    d.dataset.khongDich = "";
    d.setAttribute("aria-label", T("ten"));
    d.innerHTML = `<button type="button" data-v="dong" aria-label="${esc(T("dong"))}">✕</button><h2>${esc(T("ten"))}</h2><p class="luat">${esc(T("luat"))}</p><div class="dau"><div class="bac"></div><p class="nhac"></p></div><div class="ban"><canvas tabindex="0"></canvas><div class="noi" role="status"></div><div class="kq" hidden></div></div>`;
    document.body.append(d);
    d.showModal();
    const cv = d.querySelector("canvas"), c = cv.getContext("2d"), oNoi = d.querySelector(".noi"), oKq = d.querySelector(".kq"), oBac = d.querySelector(".bac");
    const oNhac = d.querySelector(".nhac");
    cv.setAttribute("aria-label", T("keo"));
    let S = 1, ngang = false, bi = [], sai = 0, ngam = null, chay = false, hen = 0, khung = 0, nen = null;
    const P = (x, y) => ngang ? [(VIEN + H - y) * S, (VIEN + x) * S] : [(VIEN + x) * S, (VIEN + y) * S];
    /* Ba bậc thưởng: đã qua, đang đánh, chưa tới; đã có thưởng thì dừng được */
    const veBac = () => {
      oBac.innerHTML = giai.map((g, i) => `<span class="${i < so.vong ? "qua" : i === so.vong && !so.xong ? "nay" : ""}">${i < so.vong ? "✓ " : ""}${g}%</span>`).join("") + (so.trung && !so.xong ? `<button type="button" data-v="dung">${esc(T("dung", { pt: so.trung.pt }))}</button>` : "");
      oNhac.innerHTML = so.xong ? "" : `<b>${esc(T("goi", { n: dich(bi) }))}</b> · ${esc(T(sai ? "sai1" : "sai0", { k: sai }))}`;
    };

    const tron = (g, x, y, r, mau) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = mau; g.fill(); };
    /* Mặt bàn không đổi nên vẽ một lần */
    const veNen = () => {
      nen = document.createElement("canvas"); nen.width = cv.width; nen.height = cv.height;
      const g = nen.getContext("2d"), q = cv.width / cv.clientWidth, w = cv.clientWidth, h = cv.clientHeight, v = VIEN * S;
      g.scale(q, q);
      g.fillStyle = "#24170d"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#8a6c34"; g.lineWidth = 1.5; g.strokeRect(v * 0.32, v * 0.32, w - v * 0.64, h - v * 0.64);
      const m = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) * 0.62);
      m.addColorStop(0, "#14705a"); m.addColorStop(1, "#0a4336");
      g.fillStyle = "#083429"; g.fillRect(v * 0.72, v * 0.72, w - v * 1.44, h - v * 1.44);
      g.fillStyle = m; g.fillRect(v, v, w - 2 * v, h - 2 * v);
      for (const t of [1, 2, 3, 5, 6, 7]) for (const x of [-VIEN * 0.5, W + VIEN * 0.5]) tron(g, ...P(x, H * t / 8), 1.6, "#d9b66a");
      for (const t of [1, 2, 3]) for (const y of [-VIEN * 0.5, H + VIEN * 0.5]) tron(g, ...P(W * t / 4, y), 1.6, "#d9b66a");
      for (const [x, y, , r] of LO) { const [a, b] = P(x, y); tron(g, a, b, r * S, "#b08a45"); const m1 = g.createRadialGradient(a, b, r * S * 0.55, a, b, r * S); m1.addColorStop(0, "#050505"); m1.addColorStop(1, "#1c1c1e"); tron(g, a, b, (r - 0.9) * S, m1); }
    };
    const MAU = ["#f7f4ec", "#eab308", "#1d4ed8", "#c0261c"];
    const ROI = 0.26, lanLo = (o, l) => Math.min(0.26, Math.max(0.09, 1.6 * Math.hypot(LO[l][0] - o.x, LO[l][1] - o.y) / o.s));
    const dangRoi = () => bi.some((b) => b.roi && b.roi.t < lanLo(b.roi, b.lo) + ROI);
    const veBi = (b, i) => {
      /* Bi vào lỗ: lăn nốt tới giữa lỗ theo đà, rồi nhỏ và tối dần như rơi xuống */
      let bx = b.x, by = b.y, sau = 0;
      if (b.lo !== undefined) {
        const o = b.roi, [lx, ly] = LO[b.lo];
        if (!o || o.t >= lanLo(o, b.lo) + ROI) return;
        const k = Math.min(1, o.t / lanLo(o, b.lo)), e = 1 - (1 - k) * (1 - k);
        bx = o.x + (lx - o.x) * e; by = o.y + (ly - o.y) * e; sau = Math.max(0, o.t - lanLo(o, b.lo)) / ROI;
      }
      const [x, y] = P(bx, by), r = R * S * (1 - 0.45 * sau * sau);
      if (b.lo === undefined) tron(c, x + r * 0.18, y + r * 0.28, r, "rgba(0,0,0,.35)");
      if (i && i === dich(bi) && !chay) { c.beginPath(); c.arc(x, y, r + 3.5, 0, 7); c.strokeStyle = "#ffd98a"; c.lineWidth = 2; c.stroke(); }
      tron(c, x, y, r, MAU[i]);
      if (i) {
        tron(c, x, y, r * 0.5, "#fff");
        c.fillStyle = "#111"; c.font = `700 ${r * 0.86}px Arial,sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(i, x, y + r * 0.04);
      }
      const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, 0, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(0.35, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.28)");
      tron(c, x, y, r, g);
      if (sau) tron(c, x, y, r + 0.6, `rgba(5,5,5,${sau})`);
    };
    /* Chỗ bi trắng dừng ngắm: chạm viên bi đầu tiên hoặc chạm băng */
    const duongNgam = (goc) => {
      const t = bi[0], dx = Math.cos(goc), dy = Math.sin(goc);
      let s = Math.min(dx > 0 ? (W - R - t.x) / dx : dx < 0 ? (R - t.x) / dx : 1e9, dy > 0 ? (H - R - t.y) / dy : dy < 0 ? (R - t.y) / dy : 1e9);
      for (const b of bi.slice(1)) {
        if (b.lo !== undefined) continue;
        const ex = b.x - t.x, ey = b.y - t.y, doc_ = ex * dx + ey * dy, k = 4 * R * R - (ex * ex + ey * ey - doc_ * doc_);
        if (doc_ > 0 && k > 0) s = Math.min(s, doc_ - Math.sqrt(k));
      }
      return [t.x + dx * s, t.y + dy * s];
    };
    const ve = () => {
      const q = cv.width / cv.clientWidth;
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(nen, 0, 0); c.setTransform(q, 0, 0, q, 0, 0);
      const vach = (a, b, mau, day, net) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.strokeStyle = mau; c.lineWidth = day; c.setLineDash(net || []); c.lineCap = "round"; c.stroke(); c.setLineDash([]); };
      if (ngam && !chay) {
        const t = bi[0], n = P(...duongNgam(ngam.goc));
        vach(P(t.x, t.y), n, "rgba(255,255,255,.8)", 1.5, [5, 5]);
        c.beginPath(); c.arc(...n, R * S, 0, 7); c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 1.3; c.stroke();
      }
      for (let i = bi.length - 1; i >= 0; i--) veBi(bi[i], i);
      if (ngam && !chay) {
        const t = bi[0], dx = Math.cos(ngam.goc), dy = Math.sin(ngam.goc), a = R + 1.5 + ngam.luc * 20;
        const o = (k) => P(t.x - dx * k, t.y - dy * k);
        vach(o(a), o(a + 85), "#c9964a", 1.7 * S); vach(o(a + 45), o(a + 85), "#1a1a1c", 2.1 * S); vach(o(a), o(a + 2), "#7fb7e6", 1.7 * S);
        /* Thanh lực: xanh nhẹ, đỏ mạnh */
        const w = cv.clientWidth, dai = w * (ngang ? 0.26 : 0.4), x0 = w * (ngang ? 0.6 : 0.3), y0 = cv.clientHeight - VIEN * S * 0.5;
        vach([x0, y0], [x0 + dai, y0], "rgba(0,0,0,.6)", 6); vach([x0, y0], [x0 + dai * ngam.luc, y0], ngam.luc > 0.75 ? "#ef4444" : ngam.luc > 0.4 ? "#eab308" : "#22c55e", 6);
      }
    };
    const co = () => {
      const w = Math.min(innerWidth - 16, 760) - 26, h = innerHeight - 12 - 26 - (cv.getBoundingClientRect().top - d.getBoundingClientRect().top - 12);
      ngang = innerWidth > innerHeight;
      const [a, b] = ngang ? [H, W] : [W, H];
      S = Math.max(1.2, Math.min(w / (a + 2 * VIEN), h / (b + 2 * VIEN), 3.9));
      const q = Math.min(3, devicePixelRatio || 1), x = Math.floor((a + 2 * VIEN) * S), y = Math.floor((b + 2 * VIEN) * S);
      cv.style.width = x + "px"; cv.style.height = y + "px"; cv.width = x * q; cv.height = y * q;
      veNen(); ve();
    };

    /* Tiếng gõ ngắn, chỉ có khi khách đang chơi */
    let am = null;
    const tieng = (loai, manh) => {
      if (manh < 0.03) return;
      try {
        am = am || new (window.AudioContext || window.webkitAudioContext)();
        const o = am.createOscillator(), g = am.createGain(), t = am.currentTime, dai = loai === "lo" ? 0.22 : 0.05;
        o.type = "triangle"; o.frequency.setValueAtTime({ bi: 1900, bang: 240, lo: 170 }[loai], t); if (loai === "lo") o.frequency.exponentialRampToValueAtTime(70, t + dai);
        g.gain.setValueAtTime(Math.min(0.25, 0.04 + manh * 0.3), t); g.gain.exponentialRampToValueAtTime(0.001, t + dai);
        o.connect(g).connect(am.destination); o.start(t); o.stop(t + dai);
      } catch (e) {}
    };

    const danh = () => {
      clearTimeout(hen);
      const { goc, luc } = ngam;
      const d = dich(bi), truoc = bi.map((b) => b.lo !== undefined);
      ngam = null; chay = true; oNoi.textContent = "";
      bi[0].u = Math.cos(goc) * V_MAX * (0.15 + 0.85 * luc); bi[0].v = Math.sin(goc) * V_MAX * (0.15 + 0.85 * luc);
      tieng("bi", luc);
      /* Cú đầu của ván: báo máy chủ đếm một lượt chơi, app xem ở Website > Marketing */
      if (!so.choi) {
        dem("choi_bi"); luu({ choi: 1 });
        if (!THU) { let moi = 0; try { if (!localStorage.getItem("ti_bi_choi")) { moi = 1; localStorage.setItem("ti_bi_choi", "1"); } } catch (e) {} goi({ bi: "choi", may: may(), moi }).catch(() => {}); }
      }
      ghiBan(sai - 1);
      let luc0 = performance.now(), du = 0;
      const lap = (nay) => {
        const qua1 = Math.min(0.05, (nay - luc0) / 1000);
        du += qua1; luc0 = nay;
        for (const b of bi) if (b.roi) b.roi.t += qua1;
        while (du >= 1 / 240 && !dung(bi)) { du -= 1 / 240; for (const [l, m] of buoc(bi)) tieng(l, m); }
        ve();
        if (!dung(bi) || dangRoi()) { khung = requestAnimationFrame(lap); return; }
        xong(d, truoc);
      };
      khung = requestAnimationFrame(lap);
    };
    const ghiBan = (k) => luu({ ban: bi.map((b) => [Math.round(b.x * 100) / 100, Math.round(b.y * 100) / 100, b.lo === undefined ? 0 : 1]), sai: k });
    const xong = (d, truoc) => {
      const v = so.vong, { qua, trang } = xetCu(bi, d, truoc, v), quaVong = qua && dich(bi) < 0;
      let chu = T(qua ? "tot" : trang ? "trang" : "truot");
      if (quaVong) { luu({ vong: v + 1, ban: undefined, sai, xong: v === 2 ? 1 : undefined, trung: { lo: v, pt: giai[v] } }); dem("trung_bi"); chu = T("vao", { pt: giai[v] }); }
      else if (!qua && --sai < 0) luu({ ban: undefined, xong: 1 });
      else ghiBan(sai);
      oNoi.textContent = chu;
      if (!quaVong && !so.xong) { chay = false; veBac(); ve(); }
      hen = setTimeout(() => { oNoi.textContent = ""; if (quaVong || so.xong) vongMoi(); }, quaVong || so.xong ? 1500 : 900);
    };
    const vongMoi = () => {
      if (so.xong) { veBac(); return ketQua(); }
      chay = false; bi = xep(so.vong); sai = so.sai;
      if (so.ban) so.ban.forEach(([x, y, r], i) => { bi[i].x = x; bi[i].y = y; if (r) bi[i].lo = 0; });
      if (!so.vong && dich(bi) === 1) oNoi.textContent = T("keo");
      veBac(); ve();
    };

    /* Màn kết quả: chưa nhận thì hỏi liên hệ, nhận rồi thì hiện mã, chưa trúng thì hẹn mai */
    const ketQua = () => {
      chay = true;
      oKq.hidden = false;
      if (so.ma) {
        const m = so.ma;
        oKq.innerHTML = `<h3 tabindex="-1">${esc(T("trung", { pt: m.pt }))}</h3><div class="ma">${esc(m.ma)}</div><p>${esc(T(THU ? "thu" : "han", { d: ngayVn(m.het) }))}</p>${THU ? "" : `<p>${esc(T("dieu"))}</p>`}<button type="button" data-v="${THU ? "lai" : "mua"}">${esc(T(THU ? "lai" : "mua"))}</button>${THU ? "" : `<button type="button" class="phu" data-v="chep">${esc(T("chep"))}</button>`}`;
      } else if (so.trung) {
        oKq.innerHTML = `<h3 tabindex="-1">${esc(T("trung", { pt: so.trung.pt }))}</h3><form novalidate><input name="lh" maxlength="80" autocomplete="tel" placeholder="${esc(T("lh"))}" aria-label="${esc(T("lh"))}"><p class="loi" role="alert"></p><button>${esc(T("nhan"))}</button></form>`;
      } else oKq.innerHTML = `<h3 tabindex="-1">${esc(T("het"))}</h3><button type="button" data-v="${THU ? "lai" : "dong"}">${esc(T(THU ? "lai" : "dong"))}</button>`;
      oKq.querySelector("h3").focus({ preventScroll: true });
    };
    const lienHeDung = (v) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v) || (/^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length > 7);
    oKq.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target, lh = f.elements.lh.value.trim(), o = f.querySelector(".loi"), nut = f.querySelector("button");
      if (nut.disabled) return;
      o.textContent = "";
      if (!lienHeDung(lh)) { o.textContent = T("sai"); f.elements.lh.focus(); return; }
      nut.disabled = true;
      try {
        const r = THU ? { ma: "BITHU" + so.trung.pt, pt: so.trung.pt, het: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10) } : await hoiMay({ bi: "nhan", lo: so.trung.lo, lh, may: may(), ngu: N.ngu });
        if (!r.ma) { o.textContent = T(r.loi === "sai" || r.loi === "roi" ? r.loi : "loi"); nut.disabled = false; return; }
        luu({ ma: { ma: r.ma, pt: r.pt, het: r.het }, trung: undefined }); dem("nhan_ma_bi");
        ketQua();
      } catch (x) { o.textContent = T("loi"); nut.disabled = false; }
    });

    /* Ngắm: kéo ngược từ bất kỳ chỗ nào trên bàn, càng xa càng mạnh, thả ra là đánh; kéo về sát chỗ bắt đầu thì hủy */
    let dau = null;
    cv.addEventListener("pointerdown", (e) => { if (chay || !e.isPrimary || e.button) return; clearTimeout(hen); oNoi.textContent = ""; dau = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", (e) => {
      if (!dau || chay) return;
      const x = dau[0] - e.clientX, y = dau[1] - e.clientY, s = Math.hypot(x, y), xa = Math.min(cv.clientWidth, cv.clientHeight) * 0.42;
      ngam = s < 12 ? null : { goc: ngang ? Math.atan2(-x, y) : Math.atan2(y, x), luc: Math.min(1, (s - 12) / xa) };
      ve();
    });
    cv.addEventListener("pointerup", () => { if (!dau) return; dau = null; if (ngam && !chay) danh(); });
    cv.addEventListener("pointercancel", () => { dau = ngam = null; if (!chay) ve(); });
    cv.addEventListener("keydown", (e) => {
      const p = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }[e.key];
      if (chay || (!p && e.key !== "Enter" && e.key !== " ")) return;
      e.preventDefault();
      if (!p) { if (ngam) danh(); return; }
      ngam = ngam || { goc: -Math.PI / 2, luc: 0.6 };
      ngam = { goc: ngam.goc + p[0], luc: Math.min(1, Math.max(0.05, ngam.luc + p[1])) };
      ve();
    });
    d.addEventListener("click", async (e) => {
      const n = e.target.closest("[data-v]"), v = n?.dataset.v;
      if (v === "dong") d.close();
      if (v === "lai") { so = {}; doc(); oKq.hidden = true; vongMoi(); }
      if (v === "dung" && !chay) { ngam = null; luu({ xong: 1, ban: undefined }); vongMoi(); }
      if (v === "chep") { try { await navigator.clipboard.writeText(so.ma.ma); n.textContent = T("da"); } catch (x) {} }
      if (v === "mua") {
        try { sessionStorage.setItem("ti_mgg", JSON.stringify({ ma: so.ma.ma, pt: so.ma.pt })); } catch (x) {}
        /* Giỏ trống thì về danh sách sản phẩm, tải lại trang để giỏ nhận mã */
        let co1 = false; try { co1 = JSON.parse(localStorage.getItem("ti_gio")).length > 0; } catch (x) {}
        location.href = co1 ? "/gio-hang.html" : "/?ma=1#products";
      }
    });
    addEventListener("resize", co);
    d.addEventListener("close", () => { cancelAnimationFrame(khung); clearTimeout(hen); removeEventListener("resize", co); am?.close?.(); d.remove(); });
    bi = xep(Math.min(2, so.vong || 0)); veBac(); co();
    document.fonts?.ready.then(() => { if (d.isConnected) { veNen(); ve(); } });
    if (so.ma) ketQua(); else vongMoi();
  };

  const nut = document.createElement("button");
  nut.type = "button"; nut.className = "ti-bi-nut"; nut.dataset.khongDich = "";
  const ghi = () => { nut.innerHTML = `${BI9}<span>${esc(T("nut"))}</span>`; nut.setAttribute("aria-label", T("ten")); };
  nut.addEventListener("click", mo);
  addEventListener("ti-doi-ngu", ghi);
  ghi();
  window.tiBi = { mo };
  let moi = null, veMoi = () => {};
  const hien = () => {
    document.body.append(nut);
    const banner = document.querySelector(".bn1-banner");
    if (banner) {
      moi = document.createElement("button"); veMoi = () => { moi.innerHTML = `<svg class="den" viewBox="0 0 208 236" fill="none" aria-hidden="true"><defs><radialGradient id="tiBiNi" cx=".42" cy=".25" r=".8"><stop offset="0" stop-color="#1f9c6d"/><stop offset=".6" stop-color="#0b5a40"/><stop offset="1" stop-color="#053226"/></radialGradient><linearGradient id="tiBiVang" x2="0" y2="1"><stop offset="0" stop-color="#ffe9ad"/><stop offset="1" stop-color="#d99f2b"/></linearGradient><path id="tiBiDang" d="M43.6 174A94 94 0 1 1 164.4 174H190A8 8 0 0 1 198 182V218A8 8 0 0 1 190 226H18A8 8 0 0 1 10 218V182A8 8 0 0 1 18 174z"/><path id="tiBiVong" d="M104 165A63 63 0 1 1 104.1 165"/></defs><use href="#tiBiDang" class="quang"/><use href="#tiBiDang" fill="url(#tiBiNi)" stroke="#d9b66a" stroke-width="15.5"/><use href="#tiBiDang" stroke="#3a2010" stroke-width="12"/><path class="bong" pathLength="64"/><path class="bong le" pathLength="64"/><text class="vong"><textPath href="#tiBiVong" startOffset="50%">${esc(T("moi"))}</textPath></text><rect x="21" y="183" width="166" height="34" rx="4" fill="url(#tiBiVang)"/><text class="choi" x="104" y="209">${esc(T("choi"))} ▸</text></svg>${BI_TO}<span class="sao">${SAO}<i>${esc(T("den"))}</i><u>${Math.max(...giai)}%</u></span>`; moi.querySelectorAll(".bong").forEach((x) => x.setAttribute("d", moi.querySelector("#tiBiDang").getAttribute("d"))); moi.setAttribute("aria-label", T("ten") + ". " + T("den") + " " + Math.max(...giai) + "%"); };
      moi.type = "button"; moi.className = "ti-bi-moi"; moi.dataset.khongDich = "";
      moi.addEventListener("click", mo); addEventListener("ti-doi-ngu", veMoi); veMoi();
      if (getComputedStyle(banner).position === "static") banner.style.position = "relative";
      banner.append(moi);
      new IntersectionObserver((x) => nut.classList.toggle("an", x[x.length - 1].isIntersecting), { threshold: .5 }).observe(moi);
    }
    if (/[?&](bi=1|xem=bi)\b/.test(location.search)) mo();
  };
  if (THU) return hien();
  if (/bot|crawl|spider|lighthouse/i.test(navigator.userAgent)) return;
  /* Hiện ngay theo lần trước (lần đầu coi như đang bật), không chờ máy chủ. Sau đó mới hỏi ngầm, mỗi phiên một lần: tắt thì gỡ, đổi mức giảm thì ghi lại */
  let nho = null;
  try { nho = JSON.parse(localStorage.getItem("ti_bi_bat")); } catch (e) {}
  if (Array.isArray(nho?.giai)) giai = nho.giai;
  const bat = !nho || !!nho.bat;
  if (bat) hien();
  (async () => {
    try { if (sessionStorage.getItem("ti_bi_hoi")) return; } catch (e) {}
    await new Promise((ok) => setTimeout(ok, 1500));
    let r; try { r = await hoiMay({ bi: "xem" }); } catch (e) { return; }
    if (!Array.isArray(r.giai)) return;
    try { localStorage.setItem("ti_bi_bat", JSON.stringify({ bat: r.bat, giai: r.giai })); sessionStorage.setItem("ti_bi_hoi", "1"); } catch (e) {}
    giai = r.giai;
    if (r.bat) { if (bat) veMoi(); else hien(); }
    else { nut.remove(); moi?.remove(); document.querySelector("dialog.ti-bi")?.close(); }
  })();
})();
