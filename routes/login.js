const express = require("express");
const router = express.Router();

const db = require("../database");



// ─── LOGIN ───────────────────────────────────────────────
router.get("/login", (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Login — MyTabungan</title>
            <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
            <style>
                *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
                body { background: #080c14; min-height: 100vh; display: flex; align-items: center; justify-content: center; font-family: 'DM Sans', sans-serif; overflow: hidden; }
                .blob { position: fixed; border-radius: 50%; filter: blur(80px); opacity: 0.15; pointer-events: none; }
                .orb1 { width: 400px; height: 400px; background: #6366f1; top: -100px; left: -100px; }
                .orb2 { width: 300px; height: 300px; background: #06b6d4; bottom: -80px; right: -80px; }
                .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); backdrop-filter: blur(20px); border-radius: 24px; padding: 48px 40px; width: 100%; max-width: 380px; position: relative; z-index: 1; }
                .logo { text-align: center; margin-bottom: 32px; }
                .logo-icon { width: 56px; height: 56px; background: linear-gradient(135deg, #6366f1, #06b6d4); border-radius: 16px; display: inline-flex; align-items: center; justify-content: center; font-size: 24px; margin-bottom: 16px; }
                h1 { font-family: 'Playfair Display', serif; color: white; font-size: 26px; text-align: center; margin-bottom: 8px; }
                .subtitle { color: rgba(255,255,255,0.4); font-size: 14px; text-align: center; margin-bottom: 32px; }
                label { display: block; color: rgba(255,255,255,0.6); font-size: 12px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 8px; }
                .field { margin-bottom: 20px; }
                input { width: 100%; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 14px 16px; color: white; font-family: 'DM Sans', sans-serif; font-size: 15px; outline: none; transition: border-color 0.2s; }
                input:focus { border-color: #6366f1; }
                input::placeholder { color: rgba(255,255,255,0.25); }
                .btn { width: 100%; padding: 15px; background: linear-gradient(135deg, #6366f1, #06b6d4); border: none; border-radius: 12px; color: white; font-family: 'DM Sans', sans-serif; font-size: 15px; font-weight: 600; cursor: pointer; margin-top: 8px; transition: opacity 0.2s, transform 0.1s; }
                .btn:hover { opacity: 0.9; transform: translateY(-1px); }
                .hint { text-align: center; margin-top: 20px; color: rgba(255,255,255,0.25); font-size: 12px; }
                .hint span { color: rgba(255,255,255,0.5); }
            </style>
        </head>
        <body>
            <div class="blob orb1"></div>
            <div class="blob orb2"></div>
            <div class="card">
                <div class="logo">
                    <div class="logo-icon">💎</div>
                    <h1>MyTabungan</h1>
                    <p class="subtitle">Masuk ke akun kamu</p>
                </div>
                <form method="POST" action="/login">
                    <div class="field">
                        <label>Username</label>
                        <input type="text" name="username" placeholder="Masukkan username" required>
                    </div>
                    <div class="field">
                        <label>Password</label>
                        <input type="password" name="password" placeholder="Masukkan password" required>
                    </div>
                    <button class="btn" type="submit">Masuk ➜]</button>
                </form>
                <p class="hint">
    

<p class="hint" style="margin-top:10px;">
    Belum punya akun?
    <a href="/register" style="color:#a5b4fc;">Daftar di sini</a>
</p>
            </div>
        </body>
        </html>
    `);
});




router.post("/login", (req, res) => {

    const { username, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE username = ? AND password = ?",
        [username, password],
        (err, results) => {

            if (err) {
                console.log(err);
                return res.send("Database Error");
            }

            if (results.length > 0) {

                const user = results[0];

                req.session.isLoggedIn = true;
                req.session.userId = user.id;
                req.session.username = user.username;
                req.session.role = user.role;

                if (user.role === "admin") {
                    return res.redirect("/admin");
                }

                return res.redirect("/");

            }

            res.send("<script>alert('Login Gagal!'); window.location='/login';</script>");

        }
    );

});




router.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/login");
});





router.get("/cek-session", (req, res) => {
    res.send({
        isLoggedIn: req.session.isLoggedIn,
        userId: req.session.userId,
        username: req.session.username,
        role: req.session.role
    });
});


module.exports = router;