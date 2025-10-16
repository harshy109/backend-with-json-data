const express = require("express");
const fs = require("fs");

const app = express();
const users = require("./MOCK_DATA.json");
const PORT = 3000;

app.use(express.urlencoded({extended : false}));

app.use((req, res, next)=>{
    // console.log("I am in middleware 1");
    fs.appendFile("log.txt", `\n${Date.now()} : ${req.ip} : ${req.method} : ${req.path}`, (err, data)=>{
        next();
    }); 
})

app.get("/users", (req, res) => {
  const html = `
    <ul>
        ${users.map((user) => `<li>${user.first_name}</li>`).join("")}  
    </ul>
    `;
  return res.send(html);
});

app.get("/api/users", (req, res) => {
  console.log(req.headers);
  res.setHeader("X-myName" , "Harshita")
  return res.json(users);
});

app
  .route("/api/users/:id")
  .get((req, res) => {
    const id = req.params.id;
    const user = users.find((user) => user.id == id);
    if(!user) return res.status(404).json({msg : "User not found"})
    return res.json(user);
  })
  .patch((req, res) => {
    const id = req.params.id;
    const body = req.body;
    const user = users.find(user => user.id == id);
    user.first_name = body.first_name;
    fs.writeFile('./MOCK_DATA.json' , JSON.stringify(users), (err, data)=>{
        return res.status(201).json({ status: "Success" , message : `User updated with id ${user.id}`});
    });
  })
  .delete((req, res) => {
    const id = req.params.id;
    const newUsers = users.filter(user => user.id != id); 
    // users.pop();
    fs.writeFile('./MOCK_DATA.json', JSON.stringify(users), (err, data)=>{
        return res.json({ status: "Success", message: "User deleted successfully with id : "+id});
    });
  });

app.post("/api/users", (req, res) => {
  const body = req.body;
  users.push({id: users.length + 1, ...body});
  fs.writeFile('./MOCK_DATA.json' , JSON.stringify(users), (err, data)=>{
    return res.status(201).json({ status: "Success", id : users.length});
  });
});

app.listen(PORT, () => {
  console.log("Server started");
});
