<?php
// Salt okunur MCP sunucusu (Streamable HTTP, oturumsuz). Veri: kc-v26/icerik.json
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id');
header('Cache-Control: no-store');

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];

function send(array $message, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['jsonrpc' => '2.0'] + $message, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function fail($id, int $code, string $text, int $status = 200): void {
    send(['id' => $id, 'error' => ['code' => $code, 'message' => $text]], $status);
}
function normalize(string $s): string {
    return strtolower(strtr($s, ['İ'=>'i','I'=>'i','ı'=>'i','Ş'=>'s','ş'=>'s','Ğ'=>'g','ğ'=>'g','Ü'=>'u','ü'=>'u','Ö'=>'o','ö'=>'o','Ç'=>'c','ç'=>'c','Â'=>'a','â'=>'a','Î'=>'i','î'=>'i','Û'=>'u','û'=>'u','’'=>"'",'‘'=>"'"]));
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') { http_response_code(204); exit; }
if ($method !== 'POST') { header('Allow: POST, OPTIONS'); fail(null, -32000, 'Use POST with a JSON-RPC message.', 405); }

$raw = file_get_contents('php://input', false, null, 0, 65537);
if (strlen($raw) > 65536) fail(null, -32600, 'Request too large.', 413);
$request = json_decode($raw);
if (json_last_error() !== JSON_ERROR_NONE) fail(null, -32700, 'Parse error', 400);
if (!is_object($request) || ($request->jsonrpc ?? null) !== '2.0') fail(null, -32600, 'Invalid Request', 400);
if (!property_exists($request, 'id') || !isset($request->method)) { http_response_code(202); exit; }

$id = $request->id;
if ((!is_string($id) && !is_int($id)) || !is_string($request->method)) fail(null, -32600, 'Invalid Request', 400);
$params = is_object($request->params ?? null) ? $request->params : new stdClass;
$card = json_decode(file_get_contents(__DIR__ . '/.well-known/mcp/server-card.json'));

switch ($request->method) {
    case 'initialize':
        $asked = $params->protocolVersion ?? null;
        send(['id' => $id, 'result' => [
            'protocolVersion' => in_array($asked, VERSIONS, true) ? $asked : VERSIONS[0],
            'capabilities' => $card->capabilities,
            'serverInfo' => $card->serverInfo,
        ]]);
    case 'ping':
        send(['id' => $id, 'result' => new stdClass]);
    case 'tools/list':
        send(['id' => $id, 'result' => ['tools' => $card->tools]]);
    case 'tools/call':
        if (($params->name ?? null) !== 'search_content') fail($id, -32602, 'Unknown tool');
        $query = $params->arguments->query ?? '';
        $grade = $params->arguments->grade ?? null;
        if (!is_string($query) || strlen($query) > 800 || ($grade !== null && (!is_int($grade) || $grade < 5 || $grade > 12))) {
            send(['id' => $id, 'result' => ['isError' => true, 'content' => [['type' => 'text', 'text' => 'query must be a string of at most 200 characters and grade a whole number from 5 to 12.']]]]);
        }
        $words = preg_split('/\s+/', normalize($query), -1, PREG_SPLIT_NO_EMPTY);
        $found = [];
        foreach (json_decode(file_get_contents(__DIR__ . '/kc-v26/icerik.json'), true) as $item) {
            if ($grade !== null && ($item['grade'] ?? null) !== $grade) continue;
            foreach ($words as $word) if (strpos($item['key'], $word) === false) continue 2;
            unset($item['key']);
            $found[] = $item;
        }
        $text = json_encode(['total' => count($found), 'results' => array_slice($found, 0, 40)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        send(['id' => $id, 'result' => ['content' => [['type' => 'text', 'text' => $text]]]]);
    default:
        fail($id, -32601, 'Method not found');
}
