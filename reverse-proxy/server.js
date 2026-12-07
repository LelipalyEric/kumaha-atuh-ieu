import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const proxySecret = "random-string";

const proxyServer = new http.Server((request, response) => {
    const method = request.method;
    const url = request.url;

    if (method === "POST" && url === "/set-language"){

        let body = "";

        request.on("data", (data)=>{
            body += data;
        });

        request.on("end", ()=>{
            console.log(body.toString());
            const data = new URLSearchParams(body);
            console.log(data.toString());
            const bahasa = data.get("bahasa");

            if(bahasa !== "indonesia" && bahasa !== "sunda"){
                response.writeHead(400);
                return response.end("Set language error");
            }

            response.writeHead(302, {
                "Set-Cookie" : `lang=${bahasa}; Path=/`,
                "Location": "/"
            });

            response.end();

        });

        return;
    }

    if (method === "POST" && url === "/set-theme") {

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
    } else if(cookie.includes("lang=sunda")){
        bahasa = "sunda";
    }
        
    if(bahasa === null){

        const setLanguagePagePath = path.resolve(import.meta.dirname, "public/index.html");

        const setLanguagePage = fs.readFileSync(path.resolve(setLanguagePagePath));

        response.writeHead(200, {
            "content-Type" : "text/html"
        });

        response.end(setLanguagePage);
        return;

    }

    const host = "127.0.0.1";
    let port = null;

    if(bahasa === "indonesia"){
        port = 6767;
    } else if (bahasa === "sunda"){
        port = 6969;
    }

    const server = http.request({
        host: host,
        port: port,
        method: method,
        path: url,
        headers: {
            ...request.headers,
            "secret" : proxySecret,
        }

    });

    server.on("response", (serverResponse) => {
        response.writeHead(serverResponse.statusCode, serverResponse.headers);
        serverResponse.pipe(response);
    });

    server.on("error", () =>{
        response.writeHead(502);
        response.end("Servernya Lupa Dinyalain");
    });

    request.pipe(server);
});

proxyServer.listen(3000);
