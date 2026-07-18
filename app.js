const express = require("express");
const session = require("express-session");

const app = express();

const loginRoutes = require("./routes/login");
const registerRoutes = require("./routes/register");
const dashboardRoutes = require("./routes/dashboard");
const transactionRoutes = require("./routes/transaction");
const profileRoutes = require("./routes/profile");
const adminRoutes = require("./routes/admin");
const reportRoutes = require("./routes/report");

app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));

app.use(
    session({
        secret: "fawwaz-secret-key",
        resave: false,
        saveUninitialized: true
    })
);

app.use(loginRoutes);
app.use(registerRoutes);
app.use(dashboardRoutes);
app.use(transactionRoutes);
app.use(profileRoutes);
app.use(adminRoutes);
app.use(reportRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Running at http://localhost:${PORT}`);
});