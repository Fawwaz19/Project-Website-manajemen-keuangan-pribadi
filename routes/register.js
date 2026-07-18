const express = require("express");
const router = express.Router();

const db = require("../database");




// ─── REGISTER ───────────────────────────────────────────────

router.get("/register", (req, res) => {

    res.send(`
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Daftar — MyTabungan</title>

    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">

    <style>
        *, *::before, *::after {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            background: #080c14;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: 'DM Sans', sans-serif;
            overflow: hidden;
        }

        .blob {
            position: fixed;
            border-radius: 50%;
            filter: blur(80px);
            opacity: 0.15;
            pointer-events: none;
        }

        .orb1 {
            width: 400px;
            height: 400px;
            background: #6366f1;
            top: -100px;
            left: -100px;
        }

        .orb2 {
            width: 300px;
            height: 300px;
            background: #06b6d4;
            bottom: -80px;
            right: -80px;
        }

        .card {
            background: rgba(255,255,255,0.04);
            border: 1px solid rgba(255,255,255,0.08);
            backdrop-filter: blur(20px);
            border-radius: 24px;
            padding: 48px 40px;
            width: 100%;
            max-width: 420px;
            position: relative;
            z-index: 1;
        }

        .logo {
            text-align: center;
            margin-bottom: 32px;
        }

        .logo-icon {
            width: 56px;
            height: 56px;
            background: linear-gradient(135deg, #6366f1, #06b6d4);
            border-radius: 16px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            margin-bottom: 16px;
        }

        h1 {
            font-family: 'Playfair Display', serif;
            color: white;
            font-size: 26px;
            text-align: center;
            margin-bottom: 8px;
        }

        .subtitle {
            color: rgba(255,255,255,0.4);
            font-size: 14px;
            text-align: center;
            margin-bottom: 32px;
        }

        label {
            display: block;
            color: rgba(255,255,255,0.6);
            font-size: 12px;
            font-weight: 500;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            margin-bottom: 8px;
        }

        .field {
            margin-bottom: 20px;
        }

        input {
            width: 100%;
            background: rgba(255,255,255,0.06);
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 12px;
            padding: 14px 16px;
            color: white;
            font-family: 'DM Sans', sans-serif;
            font-size: 15px;
            outline: none;
        }

        input:focus {
            border-color: #6366f1;
        }

        input::placeholder {
            color: rgba(255,255,255,0.25);
        }

        .btn {
            width: 100%;
            padding: 15px;
            background: linear-gradient(135deg, #6366f1, #06b6d4);
            border: none;
            border-radius: 12px;
            color: white;
            font-family: 'DM Sans', sans-serif;
            font-size: 15px;
            font-weight: 600;
            cursor: pointer;
            margin-top: 8px;
        }

        .hint {
            text-align: center;
            margin-top: 20px;
            color: rgba(255,255,255,0.4);
            font-size: 13px;
        }

        .hint a {
            color: #a5b4fc;
            text-decoration: none;
        }
    </style>
</head>

<body>

    <div class="blob orb1"></div>
    <div class="blob orb2"></div>

    <div class="card">

        <div class="logo">
            <div class="logo-icon">💎</div>
            <h1>MyTabungan</h1>
            <p class="subtitle">Buat akun baru</p>
        </div>

        <form method="POST" action="/register">

            <div class="field">
                <label>Username</label>
                <input
                    type="text"
                    name="username"
                    placeholder="Masukkan username"
                    required
                >
            </div>

            <div class="field">
                <label>Password</label>
                <input
                    type="password"
                    name="password"
                    placeholder="Masukkan password"
                    required
                >
            </div>

            <div class="field">
                <label>Konfirmasi Password</label>
                <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Ulangi password"
                    required
                >
            </div>

            <button class="btn" type="submit">
                Daftar →
            </button>

        </form>

        <p class="hint">
            Sudah punya akun?
            <a href="/login">Masuk di sini</a>
        </p>

    </div>

</body>
</html>
    `);

});



router.post("/register", (req, res) => {

    const {
        username,
        password,
        confirmPassword
    } = req.body;

    if (password !== confirmPassword) {

        return res.send(`
            <script>
                alert('Konfirmasi password tidak cocok');
                window.location='/register';
            </script>
        `);

    }

    db.query(
        "SELECT * FROM users WHERE username = ?",
        [username],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.send("Database Error");
            }
            const existingUser = result[0];

            if (existingUser) {

                return res.send(`
                    <script>
                        alert('Username sudah digunakan');
                        window.location='/register';
                    </script>
                `);

            }

                        db.query(
                "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
                [username, password, "user"],
                (err) => {

                    if (err) {
                        console.log(err);
                        return res.send("Database Error");
                    }

                    res.send(`
                        <script>
                            alert('Registrasi berhasil!');
                            window.location='/login';
                        </script>
                    `);

                }
            );

        }
    );

});

module.exports = router;