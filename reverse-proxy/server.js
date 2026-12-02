import http from "node:http";

const proxyServer = http.createServer((request, response) => {
    let { hostname } = new URL("http://" + request.headers.host);

    let port = null;

    if (hostname === "indonesia") {
        hostname; /*nama host yang mau dipake*/
        port;/* port yang mau di pake*/
    }
    else if (hostname === "sunda") {
        hostname; /*Nama host yang mau dipake */
        port; /* port yang mau di pake*/
    }
    else {
        // returns 404, not found
    }
    const server = http.request({
        host: hostname,
        port: port,
        method: request.method,
        path: request.path,
        headers: request.headers,
    });

    server.on("response", (serverResponse) => {
        response.writeHead(serverResponse.statusCode, serverResponse.headers);
        serverResponse.pipe(response);
    });

    request.pipe(server);
});

proxyServer.listen(3000);
