const CORS_HEADERS = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
};

export function sendJson(res, status, payload) {
    res.writeHead(status, CORS_HEADERS);
    res.end(JSON.stringify(payload, null, 2));
}
