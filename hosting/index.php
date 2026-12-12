<?php
// frontend.glamvish.com on the live server (Enhance): the subdomain's document root is THIS folder
// (/frontend.glamvish.com/hosting), so no other file of the project (.env.local, src, .git) can be opened
// from the web. Every request is passed to the Next.js app (Enhance worker, `npm start -- -p 3000`)
// running in the same website, and its answer is sent back unchanged.

$app = 'http://127.0.0.1:3000';

set_time_limit(90);
while (ob_get_level() > 0) {
    ob_end_clean();
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$https = ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';

// request headers: everything the browser sent, except the ones that belong to this one connection
$skip = ['host', 'connection', 'keep-alive', 'content-length', 'transfer-encoding', 'expect', 'upgrade', 'proxy-connection'];
$headers = [];
foreach (getallheaders() as $name => $value) {
    if (!in_array(strtolower($name), $skip, true)) {
        $headers[] = $name . ': ' . $value;
    }
}
$host = $_SERVER['HTTP_HOST'] ?? 'frontend.glamvish.com';
$headers[] = 'Host: ' . $host;
$headers[] = 'X-Forwarded-Host: ' . $host;
$headers[] = 'X-Forwarded-Proto: ' . ($https ? 'https' : 'http');
$headers[] = 'X-Forwarded-For: ' . ($_SERVER['REMOTE_ADDR'] ?? '');
$headers[] = 'Expect:';

$ch = curl_init($app . ($_SERVER['REQUEST_URI'] ?? '/'));
curl_setopt_array($ch, [
    CURLOPT_CUSTOMREQUEST => $method,
    CURLOPT_HTTPHEADER => $headers,
    CURLOPT_FOLLOWLOCATION => false,
    CURLOPT_CONNECTTIMEOUT => 5,
    CURLOPT_TIMEOUT => 80,
    CURLOPT_NOBODY => $method === 'HEAD',
]);
if (!in_array($method, ['GET', 'HEAD'], true)) {
    curl_setopt($ch, CURLOPT_POSTFIELDS, file_get_contents('php://input'));
}

// response headers are sent on as they arrive (several Set-Cookie lines stay separate)
$started = false;
curl_setopt($ch, CURLOPT_HEADERFUNCTION, function ($ch, $line) use (&$started) {
    $text = trim($line);
    if (preg_match('#^HTTP/\S+\s+(\d{3})#', $text, $m)) {
        http_response_code((int) $m[1]);
        $started = true;
    } elseif ($text !== '' && strpos($text, ':') !== false) {
        $name = strtolower(trim(strstr($text, ':', true)));
        if (!in_array($name, ['connection', 'keep-alive', 'transfer-encoding', 'content-length'], true)) {
            header($text, false);
        }
    }

    return strlen($line);
});
// the body is passed on piece by piece, so long pages are not held in memory
curl_setopt($ch, CURLOPT_WRITEFUNCTION, function ($ch, $chunk) {
    echo $chunk;
    flush();

    return strlen($chunk);
});

$ok = curl_exec($ch);
curl_close($ch);

if ($ok === false && !$started) {
    // the Node.js app is not running (yet): Enhance starts it again within a few seconds
    http_response_code(503);
    header('Retry-After: 10');
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><meta charset="utf-8"><title>Glamvish</title>'
        . '<p style="font-family:sans-serif;text-align:center;margin-top:20vh">The site is starting. Please try again in a minute.</p>';
}
