const http = require ("http")
const { read_file } = require("./api/file-system")
const {v4} = require("uuid")

const options = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*"
};

const app = http.createServer((req, res) => {
  const reqId = req.url.split("/").pop();

  // HODIM REGISTER 
  if (req.url === "/register" && req.method === "POST") {
    req.on("data", async (chunk) => {
      const { username, email, password } = JSON.parse(chunk);

      if (!username || !email || !password) {
        res.writeHead(400, options);
        return res.end(JSON.stringify({ message: "All fields required" }));
      }

      const users = read_file("./module/auth.json");

      if (users.find(u => u.email === email)) {
        res.writeHead(400, options);
        return res.end(JSON.stringify({ message: "User already exists" }));
      }

      const hash = await bcrypt.hash(password, 12);

      users.push({
        id: v4(),
        username,
        email,
        password: hash
      });

      write_file("./module/auth.json", users);

      res.writeHead(201, options);
      res.end(JSON.stringify({ message: "Registered" }));
    });
  }

  //HODIM LOGIN 
  if (req.url === "/login" && req.method === "POST") {
    req.on("data", async (chunk) => {
      const { email, password } = JSON.parse(chunk);

      const users = read_file("./module/auth.json");
      const foundedUser = users.find(u => u.email === email);

      if (!foundedUser) {
        res.writeHead(401, options);
        return res.end(JSON.stringify({ message: "User not found" }));
      }

      const isMatch = await bcrypt.compare(password, foundedUser.password);

      if (!isMatch) {
        res.writeHead(401, options);
        return res.end(JSON.stringify({ message: "Wrong password" }));
      }

      res.writeHead(200, options);
      res.end(JSON.stringify({ message: "Login success" }));
    });
  }

  //  DORILAR (CRUD) 
  // GET ALL
  if (req.url === "/medicines" && req.method === "GET") {
    const data = read_file("./module/medicine.json");
    res.writeHead(200, options);
    res.end(JSON.stringify(data));
  }

  // ADD
  if (req.url === "/add_medicine" && req.method === "POST") {
    req.on("data", (chunk) => {
      const { name, price } = JSON.parse(chunk);
      const data = read_file("./module/medicine.json");

      data.push({
        id: v4(),
        name,
        price
      });

      write_file("./module/medicine.json", data);

      res.writeHead(201, options);
      res.end(JSON.stringify({ message: "Medicine added" }));
    });
  }

  // UPDATE
  if (req.url.startsWith("/update_medicine/") && req.method === "PUT") {
    req.on("data", (chunk) => {
      const { name, price } = JSON.parse(chunk);
      const data = read_file("./module/medicine.json");

      data.forEach(item => {
        if (item.id === reqId) {
          item.name = name ? name : item.name;
          item.price = price ? price : item.price;
        }
      });

      write_file("./module/medicine.json", data);

      res.writeHead(200, options);
      res.end(JSON.stringify({ message: "Medicine updated" }));
    });
  }

  // DELETE
  if (req.url.startsWith("/delete_medicine/") && req.method === "DELETE") {
    const data = read_file("./module/medicine.json");

    data.forEach((item, idx) => {
      if (item.id === reqId) {
        data.splice(idx, 1);
      }
    });

    write_file("./module/medicine.json", data);

    res.writeHead(200, options);
    res.end(JSON.stringify({ message: "Medicine deleted" }));
  }
});

app.listen(3000, () => {
  console.log("Dorixona server ishlayapti 🚀");
});
