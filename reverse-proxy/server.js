import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const proxyServer = http.createServer((request, response) => {
    const method = request.method;
    const pathWeb = request.url;
    let { hostname } = new URL("http://" + request.headers.host);
    const host = "127.0.0.1";
    let port = null;

    if (hostname == "localhost"){
        const html = fs.readFileSync(path.resolve(import.meta.dirname, "index.html"))
        response.writeHead(200, {
            "content-type" : "text/html"
        });

        return response.end(html);
    }
    else if(hostname === "indonesia") {
        port;/* port yang mau di pake*/
    }
    else if (hostname === "sunda") {
        port;/* port yang mau di pake*/
    }
    else {
       
    }
    const server = http.request({
        host: host,
        port: port,
        method: method,
        path: pathWeb,
        headers: request.headers,
    });

    server.on("response", (serverResponse) => {
        response.writeHead(serverResponse.statusCode, serverResponse.headers);
        serverResponse.pipe(response);
    });

    request.pipe(server);
});

proxyServer.listen(3000);
