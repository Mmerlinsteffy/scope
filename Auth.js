const express=require('express');
const session = require('express-session');
const app=express();
const MongoClient=require('mongodb').MongoClient;
const sess=require('express-session')
const mongosession=require('connect-mongodb-session')(sess);
const hbs=require('hbs');
const bodyparser=require('body-parser')
var d;
app.set("views","/views");
app.set("viewengine","hbs");
app.set(bodyparser.urlencoded({extended:true}));
var url="mongodb://localhost://27017";
const client=new MongoClient(url);
const connect=async()=>{
    await client.connect();
    console.log("Connected successfully to the server");
    const db=client.db("fullstack1");
    d=db;
    return 'done.';
}
connect()
const store=new mongosession(
    {
        uri:url,
        collection:"store",
    }
);
app.use(sess({
    secret:"a secret value",
    resave:false,
    saveUninitialized:false,
    store:store
}));
const isAuth=(req,res,next)=>{
    if(req.session.isAuth){
        next();
    }
    else{
        return res.redirect('/login');
    }
}
app.get('./',(req,res)=>{
    res.render("Home");
});
app.get('./login',(req,res)=>{
    res.render("Login");
});
app.get('./signup',(req,res)=>{
    req.render("Signup");
});
app.get('./dashboard', isAuth ,(req,res)=>{
    res.render("Dashboard");
});
app.post("/signup", async (req, res) => {
    var user = await d.collection("store").findOne({ email: req.body.email });
    if (user) {
        return res.redirect("/signup");
    }
    else {
        d.collection("store").insertOne({
            username: req.body.uname,
            email: req.body.email,
            password: req.body.pass
        }, function (err, result) {
            if (err) throw err;
            console.log(result);
            console.log("document inserted")
        });
        return res.redirect("/login");
    }
})

app.post("/login", async (req, res) => {
    const user = await d.collection("store").findOne({ email: req.body.email })
    if (!user) {
        return res.redirect("/login");
    }
    else if (user.password = req.body.pass) {
        req.session.isAuth = true;
        return res.redirect("/dashboard");
    }
})

app.post("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) throw err;
        res.redirect("/");
    })
})

app.listen(5500,()=>{
    console.log("Server started")
});




