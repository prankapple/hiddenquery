const express = require("express");
const axios = require("axios");
const tls = require("tls");
const fs = require("fs");
const net = require("net");

const app = express();

const PORT = 3000;

/*
========================
WEB PROXY + UI
========================
*/

app.get("/", async (req, res) => {

    const target = req.query.link;

    /*
    ========================
    SHOW HOMEPAGE
    ========================
    */

    if (!target) {

        return res.send(`

<!DOCTYPE html>
<html>
<head>

<title>HiddenQuery Proxy VPN</title>

<style>

body{
font-family: Arial;
background:#0f172a;
color:white;
display:flex;
justify-content:center;
align-items:center;
height:100vh;
margin:0;
}

.container{
background:#111827;
padding:30px;
border-radius:12px;
box-shadow:0 0 20px rgba(0,0,0,0.5);
width:400px;
text-align:center;
}

input{
width:100%;
padding:10px;
border-radius:6px;
border:none;
margin-top:10px;
margin-bottom:10px;
}

button{
padding:10px;
border:none;
border-radius:6px;
background:#3b82f6;
color:white;
cursor:pointer;
margin:5px;
}

button:hover{
background:#2563eb;
}

.link-box{
background:#020617;
padding:10px;
border-radius:6px;
margin-top:10px;
word-break:break-all;
font-size:14px;
}

</style>

</head>

<body>

<div class="container">

<h2>HiddenQuery Proxy VPN</h2>

<input id="urlInput" placeholder="https://example.com">

<button onclick="generate()">Generate</button>

<button onclick="copy()">Copy</button>

<button onclick="openProxy()">Open</button>

<div class="link-box" id="output">

Your link will appear here

</div>

</div>

<script>

let currentProxy = "";

function generate(){

const url=document.getElementById("urlInput").value;

if(!url) return alert("Enter URL");

currentProxy=location.origin+"/?link="+encodeURIComponent(url);

document.getElementById("output").innerText=
location.origin+"/?link="+url;

}

function copy(){

if(!currentProxy) return alert("Generate first");

navigator.clipboard.writeText(currentProxy);

alert("Copied");

}

function openProxy(){

if(!currentProxy) return alert("Generate first");

window.location.href=currentProxy;

}

</script>

</body>
</html>

`);
    }


    /*
    ========================
    PROXY REQUEST
    ========================
    */

    try {

        const response = await axios({

            url: target,

            method: "GET",

            responseType: "arraybuffer",

            maxRedirects: 5,

            validateStatus: () => true,

            headers: {

                "User-Agent":
"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",

                "Accept":
"text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",

                "Accept-Language":
"en-US,en;q=0.9",

                "Cache-Control":
"no-cache",

                "Connection":
"keep-alive"

            }

        });


        /*
        Fix blocking headers
        */

        delete response.headers["content-encoding"];
        delete response.headers["content-length"];
        delete response.headers["transfer-encoding"];
        delete response.headers["x-frame-options"];
        delete response.headers["content-security-policy"];


        res.status(response.status);

        res.set(response.headers);

        res.send(response.data);

    }

    catch (err) {

        console.log(err.message);

        res.send(`

<h2>Proxy Error</h2>

${err.message}

`);

    }

});


/*
========================
VPN TLS TUNNEL
========================
*/

const options = {

key: fs.existsSync("server-key.pem")
? fs.readFileSync("server-key.pem")
: null,

cert: fs.existsSync("server-cert.pem")
? fs.readFileSync("server-cert.pem")
: null

};


if(options.key && options.cert){

const vpnServer = tls.createServer(options,(client)=>{

console.log("VPN Client Connected");

client.on("data",(data)=>{

const socket=net.connect(80,"example.com",()=>{

socket.write(data);

});

socket.pipe(client);

});

});


vpnServer.listen(3443,()=>{

console.log("VPN running on port 3443");

});

}


/*
========================
START SERVER
========================
*/

app.listen(PORT,()=>{

console.log("");
console.log("HiddenQuery Proxy VPN Running");
console.log("");
console.log("Open:");
console.log("http://localhost:3000");
console.log("");

});
