const express = require("express");
const router = express.Router();

const db = require("../database");
const checkAuth = require("../middleware/auth");


// ─── DASHBOARD ───────────────────────────────────────────
router.get("/", checkAuth, (req, res) => {
    const query =
    req.session.role === "admin"
        ? `
            SELECT
                id,
                user_id,
                type,
                category,
                amount,
                description,
                DATE_FORMAT(date,'%Y-%m-%d') AS date
            FROM transactions
            ORDER BY date ASC
          `
        : `
            SELECT
                id,
                user_id,
                type,
                category,
                amount,
                description,
                DATE_FORMAT(date,'%Y-%m-%d') AS date
            FROM transactions
            WHERE user_id = ?
            ORDER BY date ASC
          `;
const params =
    req.session.role === "admin"
        ? []
        : [req.session.userId];

db.query(query, params, (err, allRows) => {
        if (err) return res.send("DB Error");

        let saldo = 0, totalPemasukan = 0, totalPengeluaran = 0;
        allRows.forEach(item => {
            if (item.type === "Pemasukan") { saldo += item.amount; totalPemasukan += item.amount; }
            else { saldo -= item.amount; totalPengeluaran += item.amount; }
        });

        // Kategori pengeluaran untuk donut
        const kategoriMap = {};
        allRows.filter(r => r.type === 'Pengeluaran').forEach(r => {
            kategoriMap[r.category] = (kategoriMap[r.category] || 0) + r.amount;
        });

        // Cek budget warnings
        db.query("SELECT * FROM budgets", [], (err, budgets) => {
            const warnings = [];
            const budgetStatus = [];
            budgets.forEach(b => {
                const spent = kategoriMap[b.category] || 0;
                const pct = Math.round((spent / b.limit_amount) * 100);
                budgetStatus.push({ category: b.category, limit: b.limit_amount, spent, pct });
                if (spent >= b.limit_amount) {
                    warnings.push({ type: 'danger', category: b.category, spent, limit: b.limit_amount, pct });
                } else if (spent >= b.limit_amount * 0.8) {
                    warnings.push({ type: 'warning', category: b.category, spent, limit: b.limit_amount, pct });
                }
            });

            db.query(
    "SELECT COUNT(*) AS totalUser FROM users",
    (err, userResult) => {

        if (err) {
            console.log(err);
            return res.send("Database Error");
        }

        db.query(
            "SELECT COUNT(*) AS totalTransaksi FROM transactions",
            (err, trxResult) => {

                if (err) {
                    console.log(err);
                    return res.send("Database Error");
                }

                const userRow = userResult[0];
                const trxRow = trxResult[0];

            res.render("home", {
                username: req.session.username,
                role: req.session.role,

                totalUser: userRow.totalUser,
                totalTransaksiAdmin: trxRow.totalTransaksi,

                totalSaldo: saldo,
                totalPemasukan,
                totalPengeluaran,

                transactions: [...allRows].reverse().slice(0, 5),

                allTransactions: JSON.stringify(allRows),
                kategoriLabel: JSON.stringify(Object.keys(kategoriMap)),
                kategoriData: JSON.stringify(Object.values(kategoriMap)),

                warnings,
                budgetStatus
            });

        }
    );

});
        });
    });
});

module.exports = router;