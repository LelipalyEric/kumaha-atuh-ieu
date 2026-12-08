import http from "node:http";
import https from "node:https";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const proxySecret = "random-string";
const publicPath = path.resolve(import.meta.dirname, "public");

const key = fs.readFileSync(path.resolve(import.meta.dirname, "server.key"));
const certificate = fs.readFileSync(path.resolve(import.meta.dirname, "server.crt"));

const secureHttp = {
    key: key,
    cert: certificate
};

const proxyServer = https.createServer(secureHttp, (request, response) => {
    let method = request.method;
    
    if(!method){
        method = "GET";
    }

    let rawUrl = request.url;

    if(!rawUrl){
        rawUrl = "/";
    }

    const url = new URL(rawUrl, "https://localhost");

    const pathname = url.pathname;

    if (method === "POST" && pathname === "/set-language"){

        let body = "";

        request.on("data", (data) => {
            body += data;
        });

        request.on("end", ()=>{
            console.log(body.toString());
            const data = new URLSearchParams(body);
            console.log(data.toString());
            const bahasa = data.get("bahasa");

            if (bahasa !== "indonesia" && bahasa !== "sunda") {
                response.writeHead(400);
                return response.end("Set language error");
            }

            response.writeHead(302, {
                "Set-Cookie": `lang=${bahasa}; Path=/;  Secure;HttpOnly`,
                "Location": "/"
            });

            response.end();

        });

        return;
    }

    if (method === "POST" && pathname === "/set-theme") {

        let body = "";

        request.on("data", (data) => { 
            body += data; 

        });

        request.on("end", () => {
            const data = new URLSearchParams(body);
            const theme = data.get("theme");

            if (theme !== "light" && theme !== "dark") {
                response.writeHead(400);
                return response.end("Invalid theme");
            }

        
            response.writeHead(200, {
                "Set-Cookie": `theme=${theme}; Path=/`,
                "Location": "/"
            });
            response.end("Theme updated");
        });

        return;
    }

    const cookie = request.headers.cookie || "";
    let bahasa = null;

    console.log("Cookie:",cookie.toString());
    console.log(request.method, request.url, "| Cookie:", cookie);
    if(cookie.includes("lang=indonesia")){
        bahasa = "indonesia";
    } else if (cookie.includes("lang=sunda")) {
        bahasa = "sunda";
    }

    if (bahasa === null) {

        let filePath = path.join(publicPath, "index.html");

        if (pathname.startsWith("/assets/")) {
            filePath = path.join(publicPath, pathname);
        }

        const resolvedFile = path.resolve(filePath);

        fs.readFile(resolvedFile, (error, data) => {
            if (error) {
                response.writeHead(404, { "Content-Type": "text/plain" });
                return response.end("Not found");
            }

            const ext = path.extname(resolvedFile);

            let contentType = "text/html";

            if (ext === ".jpg" || ext === ".jpeg") {
                contentType = "image/jpeg";
            } else if (ext === ".png") {
                contentType = "image/png";
            } else if (ext === ".webp") {
                contentType = "image/webp";
            }

            response.writeHead(200, { "Content-Type": contentType });
            response.end(data);
        });

        return;
    }

    const host = "127.0.0.1";
    let port = null;

    if (bahasa === "indonesia") {
        port = 6767;
    } else if (bahasa === "sunda") {
        port = 6969;
    }

    const server = http.request({
        host: host,
        port: port,
        method: method,
        path: pathname,
        headers: {
            ...request.headers,
            "secret": proxySecret,
        }

    });

    server.on("response", (serverResponse) => {
        response.writeHead(serverResponse.statusCode, {
            "Content-Type": serverResponse.headers["content-type"],
            "Content-Encoding": "gzip"
        });
        serverResponse.pipe(zlib.createGzip()).pipe(response);
    });

    server.on("error", () => {
        response.writeHead(502);
        response.end("Servernya Lupa Dinyalain");
    });

    request.pipe(server);
});

proxyServer.listen(3000);
