const express = require("express");
const router = express.Router();

const db = require("../database");
const checkAuth = require("../middleware/auth");

// Helper: format Date object jadi "YYYY-MM-DD" PAKE WAKTU LOKAL
// (jangan pakai toISOString() buat ini, karena itu convert ke UTC
// dan bikin tanggal mundur 1 hari kalau timezone server +7/dst)
function formatDateLocal(d) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

router.get("/admin", checkAuth, (req, res) => {

    if (req.session.role !== "admin") {
        return res.redirect("/");
    }

    db.query(
        `
        SELECT
            users.id,
            users.username,
            users.role,
            COUNT(transactions.id) AS total_transaksi
        FROM users
        LEFT JOIN transactions
            ON users.id = transactions.user_id
        GROUP BY users.id
        `,
        (err, users) => {

            if (err) {
                console.log(err);
                return res.send("Database Error");
            }

            db.query(
                "SELECT * FROM transactions WHERE user_id IS NOT NULL",
                (err, transactions) => {

                    if (err) {
                        console.log(err);
                        return res.send("Database Error");
                    }

                    let totalPemasukan = 0;
                    let totalPengeluaran = 0;

                    transactions.forEach(item => {
                        if (item.type === "Pemasukan") {
                            totalPemasukan += item.amount;
                        } else {
                            totalPengeluaran += item.amount;
                        }
                    });

                    db.query(
                        `
                        SELECT
                            users.username,
                            transactions.type,
                            transactions.category,
                            transactions.amount,
                            transactions.date
                        FROM transactions
                        JOIN users
                            ON users.id = transactions.user_id
                        WHERE users.role != 'admin'
                        ORDER BY transactions.id DESC
                        LIMIT 10
                        `,
                        (err, recentTransactions) => {

                            if (err) {
                                console.log(err);
                                return res.send("Database Error");
                            }

                            let topUser = null;

                            users.forEach(user => {

                                if (user.role === "admin") return;

                                if (
                                    !topUser ||
                                    user.total_transaksi > topUser.total_transaksi
                                ) {
                                    topUser = user;
                                }

                            });

                            const inactiveUsers = users.filter(user =>
                                user.role !== "admin" &&
                                Number(user.total_transaksi) === 0
                            );

                            // FIX: pakai formatDateLocal, bukan toISOString,
                            // biar "hari ini" sesuai waktu lokal server
                            const todayKey = formatDateLocal(new Date());

                            const transaksiHariIni = transactions.filter(t =>
                                formatDateLocal(new Date(t.date)) === todayKey
                            ).length;

                            const newestUser = users
                                .filter(user => user.role !== "admin")
                                .sort((a, b) => b.id - a.id)[0];

                            // FIX: DATE_FORMAT langsung di SQL, jadi tanggal
                            // dikirim sebagai STRING "YYYY-MM-DD" apa adanya,
                            // tidak lewat konversi Date object/timezone lagi
                            db.query(
                                `
                                SELECT
                                    DATE_FORMAT(date, '%Y-%m-%d') AS tanggal,
                                    COUNT(DISTINCT user_id) AS total
                                FROM transactions
                                WHERE DATE(date) >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
                                GROUP BY DATE_FORMAT(date, '%Y-%m-%d')
                                ORDER BY tanggal
                                `,
                                (err, weeklyUsage) => {

                                    if (err) {
                                        console.log(err);
                                        return res.send("Database Error");
                                    }

                                    db.query(
                                        `
                                        SELECT
                                            MONTHNAME(date) AS bulan,
                                            MONTH(date) AS nomor_bulan,
                                            COUNT(*) AS total
                                        FROM transactions
                                        GROUP BY MONTH(date), MONTHNAME(date)
                                        ORDER BY nomor_bulan
                                        `,
                                        (err, monthlyUsage) => {

                                            if (err) {
                                                console.log(err);
                                                return res.send("Database Error");
                                            }

                                            // Mapping hasil query mingguan
                                            // tanggal sudah berupa string "YYYY-MM-DD"
                                            // dari SQL, jadi tinggal pakai langsung
                                            // tanpa di-convert ke Date object
                                            const weeklyMap = {};

                                            weeklyUsage.forEach(item => {
                                                weeklyMap[item.tanggal] = item.total;
                                            });

                                            // Selalu buat 7 hari terakhir
                                            const weeklyLabels = [];
                                            const weeklyData = [];

                                            for (let i = 6; i >= 0; i--) {

                                                const d = new Date();

                                                d.setDate(d.getDate() - i);

                                                // FIX: formatDateLocal, bukan toISOString
                                                const key = formatDateLocal(d);

                                                weeklyLabels.push(
                                                    d.toLocaleDateString("id-ID", {
                                                        day: "2-digit",
                                                        month: "short"
                                                    })
                                                );

                                                weeklyData.push(
                                                    weeklyMap[key] || 0
                                                );

                                            }

                                            // FIX: monthlyLabels & monthlyData
                                            // sebelumnya dideklarasi kosong dan
                                            // tidak pernah diisi dari monthlyUsage
                                            const monthlyLabels = monthlyUsage.map(
                                                item => item.bulan
                                            );

                                            const monthlyData = monthlyUsage.map(
                                                item => item.total
                                            );

                                            res.render("admin", {
                                                totalUser: users.length,
                                                totalTransaksi: transactions.length,
                                                totalPemasukan,
                                                totalPengeluaran,
                                                users,
                                                recentTransactions,
                                                topUser,
                                                inactiveUsers,
                                                transaksiHariIni,
                                                newestUser,

                                                weeklyLabels: JSON.stringify(weeklyLabels),
                                                weeklyData: JSON.stringify(weeklyData),

                                                monthlyLabels: JSON.stringify(monthlyLabels),
                                                monthlyData: JSON.stringify(monthlyData)
                                            });

                                        } // end callback monthlyUsage
                                    ); // end db.query monthlyUsage

                                } // end callback weeklyUsage
                            ); // end db.query weeklyUsage

                        } // end callback recentTransactions
                    ); // end db.query recentTransactions

                } // end callback transactions
            ); // end db.query transactions

        } // end callback users
    ); // end db.query users

}); // end router.get("/admin")


router.get("/admin/delete-user/:id", checkAuth, (req, res) => {

    if (req.session.role !== "admin") {
        return res.redirect("/");
    }

    const userId = req.params.id;

    db.query(
        "SELECT * FROM users WHERE id = ?",
        [userId],
        (err, results) => {

            if (err) {
                console.log(err);
                return res.send("Database Error");
            }

            if (results.length === 0) {
                return res.redirect("/admin");
            }

            const user = results[0];

            if (user.role === "admin") {

                return res.send(`
                    <script>
                        alert('Admin tidak bisa dihapus');
                        window.location='/admin';
                    </script>
                `);

            }

            db.query(
                "DELETE FROM users WHERE id = ?",
                [userId],
                (err) => {

                    if (err) {
                        console.log(err);
                        return res.send("Database Error");
                    }

                    res.send(`
                        <script>
                            alert('User berhasil dihapus');
                            window.location='/admin';
                        </script>
                    `);

                }
            );

        }
    );

});

module.exports = router;