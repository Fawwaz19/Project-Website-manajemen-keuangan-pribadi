const express = require("express");
const router = express.Router();

const db = require("../database");
const checkAuth = require("../middleware/auth");

// ─── TAMBAH TRANSAKSI (CREATE) - FORM ─────────────────────
router.get("/add-transaction", checkAuth, (req, res) => {
    db.query(
        `
        SELECT DISTINCT category
        FROM transactions
        WHERE type='Pengeluaran'

        UNION

        SELECT category
        FROM budgets
        `,
        (err, cats) => {
            if (err) {
                console.log(err);
                return res.send("Database Error");
            }

            const options = (cats || []).map(c => `<option value="${c.category}">${c.category}</option>`).join('');
            res.send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Tambah Transaksi</title>
                    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
                    <style>
                        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
                        body { background: #080c14; min-height: 100vh; font-family: 'DM Sans', sans-serif; display: flex; align-items: center; justify-content: center; padding: 20px; }
                        .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 24px; padding: 40px; width: 100%; max-width: 420px; }
                        h2 { color: white; font-size: 22px; margin-bottom: 28px; }
                        label { display: block; color: rgba(255,255,255,0.5); font-size: 12px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 8px; }
                        .field { margin-bottom: 20px; }
                        select, input, textarea { width: 100%; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 13px 16px; color: white; font-family: 'DM Sans', sans-serif; font-size: 14px; outline: none; transition: border-color 0.2s; }
                        select:focus, input:focus, textarea:focus { border-color: #6366f1; }
                        select option { background: #1e293b; }
                        textarea { resize: vertical; min-height: 80px; }
                        .cat-row { display: flex; gap: 8px; }
                        .toggle-cat { background: rgba(99,102,241,0.15); border: 1px solid rgba(99,102,241,0.3); color: #a5b4fc; padding: 13px 14px; border-radius: 12px; cursor: pointer; font-size: 12px; white-space: nowrap; font-family: 'DM Sans', sans-serif; }
                        .actions { display: flex; gap: 12px; margin-top: 8px; }
                        .btn-save { flex: 1; padding: 14px; background: linear-gradient(135deg, #6366f1, #06b6d4); border: none; border-radius: 12px; color: white; font-weight: 600; font-size: 14px; cursor: pointer; }
                        .btn-cancel { padding: 14px 20px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; color: rgba(255,255,255,0.6); text-decoration: none; font-size: 14px; display: flex; align-items: center; }
                    </style>
                </head>
                <body>
                    <div class="card">
                        <h2>➕ Tambah Transaksi</h2>
                        <form method="POST" action="/add-transaction">
                            <div class="field">
                                <label>Tipe</label>
                                <select name="type" required>
                                    <option value="Pemasukan">Pemasukan</option>
                                    <option value="Pengeluaran">Pengeluaran</option>
                                </select>
                            </div>
                            <div class="field">
                                <label>Kategori</label>
                                <div class="cat-row">
                                    <select name="category" id="catSelect">
                                        <option value="">-- Pilih Kategori --</option>
                                        ${options}
                                    </select>
                                    <input type="text" id="catNew" placeholder="Kategori baru..." style="display:none">
                                    <button type="button" class="toggle-cat" onclick="toggleCat()">+ Baru</button>
                                </div>
                            </div>
                            <div class="field">
                                <label>Jumlah (Rp)</label>
                                <input type="number" name="amount" placeholder="0" required>
                            </div>
                            <div class="field">
                                <label>Tanggal</label>
                                <input type="date" name="date" required>
                            </div>
                            <div class="field">
                                <label>Deskripsi (opsional)</label>
                                <textarea name="description" placeholder="Catatan tambahan..."></textarea>
                            </div>
                            <div class="actions">
                                <button class="btn-save" type="submit">Simpan</button>
                                <a href="/" class="btn-cancel">Batal</a>
                            </div>
                        </form>
                    </div>
                    <script>
                        let showNew = false;
                        function toggleCat() {
                            showNew = !showNew;
                            const sel = document.getElementById('catSelect');
                            const inp = document.getElementById('catNew');
                            sel.style.display = showNew ? 'none' : 'block';
                            inp.style.display = showNew ? 'block' : 'none';
                            if (showNew) { sel.removeAttribute('name'); inp.setAttribute('name','category'); inp.required = true; }
                            else { sel.setAttribute('name','category'); inp.removeAttribute('name'); inp.required = false; }
                            document.querySelector('.toggle-cat').textContent = showNew ? '← Pilih' : '+ Baru';
                        }
                    </script>
                </body>
                </html>
            `);
        }
    );
});

// ─── TAMBAH TRANSAKSI (CREATE) - SUBMIT ───────────────────
router.post("/add-transaction", checkAuth, (req, res) => {
    const { type, category, amount, date, description } = req.body;

    if (Number(amount) <= 0) {
    return res.send(`
        <script>
            alert("Nominal harus lebih dari 0");
            window.history.back();
        </script>
    `);
}

    db.query(
        `
        INSERT INTO transactions
        (user_id, type, category, amount, date, description)
        VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
            req.session.userId,
            type,
            category,
            parseInt(amount),
            date,
            description || ""
        ],
        (err) => {
            if (err) {
                console.log(err);
                return res.send("Database Error");
            }

            res.redirect("/");
        }
    );
});

// ─── RIWAYAT TRANSAKSI (READ) ────────────────────────────
router.get("/transactions", checkAuth, (req, res) => {
    const query =
        req.session.role === "admin"
            ? "SELECT * FROM transactions ORDER BY date DESC, id DESC"
            : "SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC, id DESC";

    const params =
        req.session.role === "admin"
            ? []
            : [req.session.userId];

    db.query(query, params, (err, rows) => {
        if (err) {
            console.log(err);
            return res.send("Database Error");
        }

        let items = '';
        rows.forEach(item => {
            items += `
            <div class="item">
                <div class="dot ${item.type === 'Pemasukan' ? 'dot-in' : 'dot-out'}">${item.type === 'Pemasukan' ? '↙' : '↗'}</div>
                <div class="info">
                    <b>${item.category}</b>
                    <small>${item.date}${item.description ? ' · ' + item.description : ''}</small>
                </div>
                <div class="amt ${item.type === 'Pemasukan' ? 'amt-in' : 'amt-out'}">
                    ${item.type === 'Pemasukan' ? '+' : '-'} Rp ${Number(item.amount).toLocaleString('id-ID')}
                </div>
                <div class="aksi">
                    <a href="/edit/${item.id}" class="btn-edit">✏️</a>
                    <a href="/delete/${item.id}" class="btn-del" onclick="return confirm('Hapus transaksi ini?')">🗑</a>
                </div>
            </div>`;
        });

        res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Riwayat Transaksi</title>
            <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
            <style>
                *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
                body { background: #080c14; font-family: 'DM Sans', sans-serif; padding: 24px; color: white; max-width: 900px; margin: auto; }
                .top { display: flex; align-items: center; gap: 16px; margin-bottom: 28px; padding-top: 16px; }
                .back { color: rgba(255,255,255,0.5); text-decoration: none; font-size: 20px; transition: color 0.2s; }
                .back:hover { color: white; }
                h2 { font-size: 20px; flex: 1; }
                .btn-add { background: linear-gradient(135deg, #6366f1, #06b6d4); color: white; text-decoration: none; padding: 8px 16px; border-radius: 10px; font-size: 13px; font-weight: 600; }
                .item { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; padding: 16px 20px; margin-bottom: 10px; display: flex; align-items: center; gap: 14px; transition: border-color 0.2s; }
                .item:hover { border-color: rgba(255,255,255,0.14); }
                .dot { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
                .dot-in { background: rgba(99,102,241,0.15); }
                .dot-out { background: rgba(239,68,68,0.12); }
                .info { flex: 1; }
                .info b { display: block; font-size: 14px; }
                .info small { color: rgba(255,255,255,0.35); font-size: 12px; }
                .amt { font-weight: 600; font-size: 14px; white-space: nowrap; }
                .amt-in { color: #a5b4fc; }
                .amt-out { color: #fca5a5; }
                .aksi { display: flex; gap: 8px; margin-left: 8px; }
                .btn-edit { color: rgba(255,255,255,0.3); text-decoration: none; font-size: 16px; transition: color 0.2s; }
                .btn-edit:hover { color: #6366f1; }
                .btn-del { color: rgba(255,255,255,0.3); text-decoration: none; font-size: 16px; transition: color 0.2s; }
                .btn-del:hover { color: #ef4444; }
                .empty { text-align: center; color: rgba(255,255,255,0.3); padding: 60px 20px; }
            </style>
        </head>
        <body>
            <div class="top">
                <a href="/" class="back">📝</a>
                <h2>Riwayat Transaksi</h2>
                <a href="/add-transaction" class="btn-add">+ Tambah</a>
            </div>
            ${rows.length > 0 ? items : '<div class="empty">👻<br><br>Belum ada transaksi</div>'}
        </body>
        </html>
        `);
    });
});

// ─── EDIT TRANSAKSI (UPDATE) ─────────────────────────────
router.get("/edit/:id", checkAuth, (req, res) => {
    db.query(
        "SELECT * FROM transactions WHERE id = ?",
        [req.params.id],
        (err, result) => {
            if (err) {
                console.log(err);
                return res.send("Database Error");
            }

            const row = result[0];

            if (!row) {
                return res.redirect("/transactions");
            }

            res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Edit Transaksi</title>
                <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
                <style>
                    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
                    body { background: #080c14; min-height: 100vh; font-family: 'DM Sans', sans-serif; display: flex; align-items: center; justify-content: center; padding: 20px; }
                    .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 24px; padding: 40px; width: 100%; max-width: 420px; }
                    h2 { color: white; font-size: 22px; margin-bottom: 28px; }
                    label { display: block; color: rgba(255,255,255,0.5); font-size: 12px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 8px; }
                    .field { margin-bottom: 20px; }
                    select, input, textarea { width: 100%; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 13px 16px; color: white; font-family: 'DM Sans', sans-serif; font-size: 14px; outline: none; transition: border-color 0.2s; }
                    select:focus, input:focus, textarea:focus { border-color: #6366f1; }
                    select option { background: #1e293b; }
                    textarea { resize: vertical; min-height: 80px; }
                    .actions { display: flex; gap: 12px; margin-top: 8px; }
                    .btn-save { flex: 1; padding: 14px; background: linear-gradient(135deg, #6366f1, #06b6d4); border: none; border-radius: 12px; color: white; font-weight: 600; font-size: 14px; cursor: pointer; }
                    .btn-cancel { padding: 14px 20px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; color: rgba(255,255,255,0.6); text-decoration: none; font-size: 14px; display: flex; align-items: center; }
                </style>
            </head>
            <body>
                <div class="card">
                    <h2>✏️ Edit Transaksi</h2>
                    <form method="POST" action="/edit/${row.id}">
                        <div class="field">
                            <label>Tipe</label>
                            <select name="type" required>
                                <option value="Pemasukan" ${row.type === 'Pemasukan' ? 'selected' : ''}>Pemasukan</option>
                                <option value="Pengeluaran" ${row.type === 'Pengeluaran' ? 'selected' : ''}>Pengeluaran</option>
                            </select>
                        </div>
                        <div class="field">
                            <label>Kategori</label>
                            <input type="text" name="category" value="${row.category}" required>
                        </div>
                        <div class="field">
                            <label>Jumlah (Rp)</label>
                            <input type="number" name="amount" value="${Number(row.amount)}" required>
                        </div>
                        <div class="field">
                            <label>Tanggal</label>
                            <input type="date" name="date" value="${row.date instanceof Date ? row.date.toISOString().split('T')[0] : row.date}" required>
                        </div>
                        <div class="field">
                            <label>Deskripsi (opsional)</label>
                            <textarea name="description">${row.description || ''}</textarea>
                        </div>
                        <div class="actions">
                            <button class="btn-save" type="submit">Simpan Perubahan</button>
                            <a href="/transactions" class="btn-cancel">Batal</a>
                        </div>
                    </form>
                </div>
            </body>
            </html>
            `);
        }
    );
});

router.post("/edit/:id", checkAuth, (req, res) => {
    const { type, category, amount, date, description } = req.body;
    db.query(
        "UPDATE transactions SET type=?, category=?, amount=?, date=?, description=? WHERE id=?",
        [type, category, parseInt(amount), date, description || '', req.params.id],
        (err) => {
            if (err) {
                console.log(err);
                return res.send("Database Error");
            }

            res.redirect("/transactions");
        }
    );
});

// ─── HAPUS TRANSAKSI (DELETE) ────────────────────────────
router.get("/delete/:id", checkAuth, (req, res) => {
    db.query(
        "DELETE FROM transactions WHERE id = ?",
        [req.params.id],
        (err) => {
            if (err) {
                console.log(err);
                return res.send("Database Error");
            }

            res.redirect("/transactions");
        }
    );
});

// ─── BUDGET ───────────────────────────────────────────────
router.get("/budget", checkAuth, (req, res) => {
    db.query("SELECT * FROM budgets ORDER BY category", (err, budgets) => {
        if (err) {
            console.log(err);
            return res.send("Database Error");
        }

        db.query(
            `
            SELECT
            category,
            SUM(amount) AS total
            FROM transactions
            WHERE type='Pengeluaran'
            GROUP BY category
            `,
            (err, pengeluaran) => {
                if (err) {
                    console.log(err);
                    return res.send("Database Error");
                }

                const spentMap = {};
                pengeluaran.forEach(p => spentMap[p.category] = Number(p.total));

                const budgetData = budgets.map(b => ({
                    ...b,
                    spent: spentMap[b.category] || 0,
                    pct: Math.min(Math.round(((spentMap[b.category] || 0) / Number(b.limit_amount)) * 100), 100)
                }));

                res.render("budget", { budgets: budgetData });
            }
        );
    });
});

router.post("/budget/add", checkAuth, (req, res) => {
    const { category, limit_amount } = req.body;

    if (Number(limit_amount) <= 0) {
    return res.send(`
        <script>
            alert("Budget harus lebih dari 0");
            window.history.back();
        </script>
    `);
}



    db.query(
        "INSERT INTO budgets (category, limit_amount) VALUES (?, ?) ON DUPLICATE KEY UPDATE limit_amount = VALUES(limit_amount)",
        [category, parseInt(limit_amount)],
        (err) => {
            if (err) {
                console.log(err);
                return res.send("Database Error");
            }
            res.redirect("/budget");
        }
    );
});

router.get("/budget/edit/:id", checkAuth, (req, res) => {
    db.query(
        "SELECT * FROM budgets WHERE id = ?",
        [req.params.id],
        (err, result) => {
            if (err) {
                console.log(err);
                return res.send("Database Error");
            }

            const budget = result[0];

            if (!budget) {
                return res.redirect("/budget");
            }

            res.render("edit-budget", { budget });
        }
    );
});

router.post("/budget/update/:id", checkAuth, (req, res) => {
    const { category, limit_amount } = req.body;

    db.query(
        `
        UPDATE budgets
        SET category = ?, limit_amount = ?
        WHERE id = ?
        `,
        [category, parseInt(limit_amount), req.params.id],
        (err) => {
            if (err) {
                console.log(err);
                return res.send("Database Error");
            }
            res.redirect("/budget");
        }
    );
});

router.get("/budget/delete/:id", checkAuth, (req, res) => {
    db.query(
        "DELETE FROM budgets WHERE id = ?",
        [req.params.id],
        (err) => {
            if (err) {
                console.log(err);
                return res.send("Database Error");
            }
            res.redirect("/budget");
        }
    );
});

module.exports = router;