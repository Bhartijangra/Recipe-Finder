
const http = require("http");

const server = http.createServer(async (req, res) => {

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Content-Type", "application/json");

    if (req.url === "/api/recipes" && req.method === "GET") {

        try {
            const response = await fetch("https://dummyjson.com/recipes");
            const data = await response.json();

            res.writeHead(200);
            res.end(JSON.stringify(data));

        } catch (error) {
            res.writeHead(500);
            res.end(JSON.stringify({ message: "Server Error" }));
        }

    }
    else if (req.url.startsWith("/api/recipes/search") && req.method === "GET") {

    try {
        const url = new URL(req.url, "http://localhost:3000");
        const query = url.searchParams.get("q");         

        const response = await fetch(
            `https://dummyjson.com/recipes/search?q=${query}`
        );

        const data = await response.json();

        res.writeHead(200);
        res.end(JSON.stringify(data));

    } catch (error) {
        res.writeHead(500);
        res.end(JSON.stringify({ message: "Server Error" }));
    }

}
else if (req.url.startsWith("/api/recipes/") && req.method === "GET") {

    try {
        const id = req.url.split("/").pop();

        const response = await fetch(
            `https://dummyjson.com/recipes/${id}`
        );

        const data = await response.json();

        res.writeHead(response.status);
        res.end(JSON.stringify(data));

    } catch (error) {
        res.writeHead(500);
        res.end(JSON.stringify({ message: "Server Error" }));
    }

}

    else {
        res.writeHead(404);
        res.end(JSON.stringify({ message: "Route Not Found" }));
    }

});

server.listen(3000, () => {
    console.log("Server is running on port 3000");
});
