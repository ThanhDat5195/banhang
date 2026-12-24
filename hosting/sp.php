<?php
declare(strict_types=1);
/* Link rieng cho tung san pham cua tibilliards.com (khoi "Link rieng tung mon" trong .htaccess goi vao day).
 *   /?sp=taro-bumper-longoni  -> van la trang chu, nhung ten, gia, anh trong the chia se va tren Google la cua mon do.
 *                                Khung chi tiet do catalog/i18n/theo-doi.js mo.
 *   /sitemap.xml              -> danh sach trang cho Google, tu them moi mon dang hien tren web
 *   /sp.php?anh=<ten tep>     -> anh jpg nhe cho the chia se
 * Chi doc du lieu. Co loi gi thi tra trang chu nhu cu. */

const GOC = 'https://tibilliards.com/';

/* Phai cho ra ket qua giong tiSlug trong theo-doi.js va mkSlug trong app */
function slug(string $s): string {
    $s = mb_strtolower($s, 'UTF-8');
    foreach (['a' => 'àáạảãâầấậẩẫăằắặẳẵ', 'e' => 'èéẹẻẽêềếệểễ', 'i' => 'ìíịỉĩ', 'o' => 'òóọỏõôồốộổỗơờớợởỡ', 'u' => 'ùúụủũưừứựửữ', 'y' => 'ỳýỵỷỹ', 'd' => 'đ'] as $k => $ds) {
        $s = str_replace(mb_str_split($ds), $k, $s);
    }
    $s = (string)preg_replace('/\p{Mn}/u', '', $s);
    return trim((string)preg_replace('/[^a-z0-9]+/', '-', $s), '-');
}

function cac_mon(): array {
    require_once __DIR__ . '/includes/db.php';
    if (!ti_is_installed()) return [];
    $dk = '';
    try {
        ti_pdo()->query('SELECT hidden, het_hang FROM ti_products LIMIT 1');
        $dk = ', het_hang';
    } catch (Throwable $e) {
        return ti_pdo()->query('SELECT id, name, price, image, description FROM ti_products')->fetchAll(PDO::FETCH_ASSOC);
    }
    return ti_pdo()->query("SELECT id, name, price, image, description$dk FROM ti_products WHERE hidden = 0 ORDER BY sort_order, id")->fetchAll(PDO::FETCH_ASSOC);
}

function anh_chia_se(string $ten): void {
    $goc = __DIR__ . '/assets/' . $ten;
    if (!preg_match('/^[A-Za-z0-9_-]+\.(jpe?g|png|webp|gif)$/i', $ten) || !is_file($goc)) {
        http_response_code(404);
        exit;
    }
    $ra = __DIR__ . '/assets/nho/og-' . $ten . '.jpg';
    if (!is_file($ra)) {
        // Ban nhe tren app.tibilliards.com da xoa dau sao o goc anh, nen lay truoc; mon moi chua co thi dung anh goc
        $a = null;
        $c = curl_init('https://app.tibilliards.com/catalog/a/v/' . pathinfo($ten, PATHINFO_FILENAME) . '.webp');
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT => 8, CURLOPT_FAILONERROR => true]);
        $nhe = curl_exec($c);
        curl_close($c);
        if (is_string($nhe) && function_exists('imagecreatefromstring') && ($a = @imagecreatefromstring($nhe))) $co = [imagesx($a), imagesy($a)];
        if (!$a) $co = @getimagesize($goc);
        if (!$a && $co && function_exists('imagecreatefromstring') && $co[0] * $co[1] <= 30000000) {
            @ini_set('memory_limit', '256M');
            $a = @imagecreatefromstring((string)file_get_contents($goc));
        }
        if ($a) {
            $t = min(1, 1000 / max($co[0], $co[1]));
            $w = max(1, (int)round($co[0] * $t));
            $h = max(1, (int)round($co[1] * $t));
            $b = imagecreatetruecolor($w, $h);
            imagefill($b, 0, 0, imagecolorallocate($b, 255, 255, 255));
            imagecopyresampled($b, $a, 0, 0, 0, 0, $w, $h, $co[0], $co[1]);
            if (!is_dir(dirname($ra))) @mkdir(dirname($ra), 0755, true);
            @imagejpeg($b, $ra, 82);
        }
        if (!is_file($ra)) {
            header('Location: /assets/' . $ten);
            exit;
        }
    }
    header('Content-Type: image/jpeg');
    header('Content-Length: ' . filesize($ra));
    header('Cache-Control: public, max-age=31536000');
    readfile($ra);
    exit;
}

function h(string $s): string {
    return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function sitemap(): void {
    $u = [GOC, GOC . 'about.html', GOC . 'news.html', GOC . 'contact.html'];
    try {
        foreach (cac_mon() as $p) if (slug($p['name']) !== '') $u[] = GOC . '?sp=' . slug($p['name']);
    } catch (Throwable $e) {
    }
    header('Content-Type: application/xml; charset=utf-8');
    echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
    foreach (array_unique($u) as $x) echo '  <url><loc>' . h($x) . "</loc></url>\n";
    echo '</urlset>';
    exit;
}

function trang_mon(string $html, array $p): string {
    $ten = trim((string)$p['name']);
    $link = GOC . '?sp=' . slug($ten);
    $gia = (int)preg_replace('/\D/', '', (string)$p['price']);
    $mota = trim((string)preg_replace(['/[\x{2714}\x{2713}\x{FE0F}]/u', '/\s+/u'], [' ', ' '], (string)$p['description']));
    $ngan = mb_strlen($mota) > 155 ? preg_replace('/\s+\S*$/u', '', mb_substr($mota, 0, 155)) . '…' : $mota;
    $ngan = ($gia ? 'Giá ' . number_format($gia, 0, ',', '.') . 'đ. ' : '') . ($ngan !== '' ? $ngan : 'Phụ kiện cơ bida tại Ti-Billiards, giao hàng toàn quốc.');
    $tep = basename((string)$p['image']);
    $anh = preg_match('#^/?assets/[A-Za-z0-9_-]+\.\w+$#', (string)$p['image']) ? GOC . 'sp.php?anh=' . $tep : (preg_match('#^https://#', (string)$p['image']) ? (string)$p['image'] : '');

    $ld = ['@context' => 'https://schema.org', '@type' => 'Product', 'name' => $ten, 'description' => $mota !== '' ? $mota : $ten, 'url' => $link, 'brand' => ['@type' => 'Brand', 'name' => 'Ti-Billiards']];
    if ($anh !== '') $ld['image'] = $anh;
    if ($gia) $ld['offers'] = ['@type' => 'Offer', 'price' => $gia, 'priceCurrency' => 'VND', 'url' => $link, 'availability' => 'https://schema.org/' . (empty($p['het_hang']) ? 'InStock' : 'OutOfStock')];

    $thay = [
        '#<title>.*?</title>#s' => '<title>' . h($ten) . ' | Ti-Billiards</title>',
        '#<meta name="description"[^>]*>#' => '<meta name="description" content="' . h($ngan) . '" />',
        '#<meta property="og:title"[^>]*>#' => '<meta property="og:title" content="' . h($ten) . '" />',
        '#<meta property="og:description"[^>]*>#' => '<meta property="og:description" content="' . h($ngan) . '" />',
        '#<meta property="og:url"[^>]*>#' => '<meta property="og:url" content="' . h($link) . '" />',
        '#<link rel="canonical"[^>]*>#' => '<link rel="canonical" href="' . h($link) . '" />',
    ];
    if ($anh !== '') $thay['#<meta property="og:image"[^>]*>#'] = '<meta property="og:image" content="' . h($anh) . '" />';
    foreach ($thay as $mau => $moi) $html = (string)preg_replace_callback($mau, fn() => $moi, $html, 1);
    // JSON_HEX_TAG: ten hay mo ta co dau < cung khong dong duoc the script
    $them = '<script type="application/ld+json">' . json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_INVALID_UTF8_SUBSTITUTE) . "</script>\n  </head>";
    return (string)preg_replace_callback('#</head>#', fn() => $them, $html, 1);
}

if (is_string($_GET['anh'] ?? null)) anh_chia_se($_GET['anh']);
if (isset($_GET['sitemap'])) sitemap();

$html = (string)file_get_contents(__DIR__ . '/index.html');
try {
    $ma = is_string($_GET['sp'] ?? null) ? $_GET['sp'] : '';
    foreach ($ma === '' ? [] : cac_mon() as $p) {
        if ((string)$p['id'] === $ma || slug((string)$p['name']) === strtolower($ma)) {
            $moi = trang_mon($html, $p);
            if (strlen($moi) > strlen($html) / 2) $html = $moi;
            break;
        }
    }
} catch (Throwable $e) {
}
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
echo $html;
