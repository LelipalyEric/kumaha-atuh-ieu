import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const proxySecret = "random-string";

const publicPath = path.resolve(import.meta.dirname, "public");

const server = new http.Server((request, response) => {

    const inputSecret = request.headers["secret"];

    if(inputSecret !== proxySecret){
        response.writeHead(403,{
            "content-type" : "text/plain"
        });
        return response.end("Acess Is Not Through Proxy");
    }

    let pathname = new URL(request.url, "http://localhost").pathname;

    if(pathname === "/"){
        pathname = "/home/index.html";
    }else if(!path.extname(pathname)){
        pathname = path.join(pathname, "index.html");
    }

    const filePath = path.join(publicPath, pathname);

    fs.readFile(filePath, (error, html) =>{
        if(error){
            response.writeHead(404);
            return response.end("Page not found");
        }

        response.writeHead(200, {
            "content-type" : "text/html"
        });
        response.end(html);
    });
});

server.listen(6767);