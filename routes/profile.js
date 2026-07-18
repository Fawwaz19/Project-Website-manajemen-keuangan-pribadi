const express = require("express");
const router = express.Router();

const db = require("../database");
const checkAuth = require("../middleware/auth");

router.get("/profile", checkAuth, (req, res) => {

    db.query(
        "SELECT * FROM transactions WHERE user_id = ?",
        [req.session.userId],
        (err, rows) => {

            if (err) return res.send("Database Error");

            let totalPemasukan = 0;
            let totalPengeluaran = 0;

            rows.forEach(item => {

                if (item.type === "Pemasukan") {
                    totalPemasukan += item.amount;
                } else {
                    totalPengeluaran += item.amount;
                }

            });

            res.render("profile", {
                username: req.session.username,
                role: req.session.role,
                totalTransaksi: rows.length,
                totalPemasukan,
                totalPengeluaran
            });

        }
    );

});



router.get("/change-password", checkAuth, (req, res) => {

    res.render("change-password");

});


router.post("/change-password", checkAuth, (req, res) => {

    const {
        oldPassword,
        newPassword,
        confirmPassword
    } = req.body;

    if (newPassword !== confirmPassword) {
        return res.send(
            "<script>alert('Konfirmasi password tidak cocok');window.history.back();</script>"
        );
    }

    db.query(
    "SELECT * FROM users WHERE id = ?",
    [req.session.userId],
    (err, result) => {

        if (err) {
            console.log(err);
            return res.send("Database Error");
        }

        const user = result[0];

        if (!user) {
            return res.send("User tidak ditemukan");
        }

        if (user.password !== oldPassword) {
            return res.send(
                "<script>alert('Password lama salah');window.history.back();</script>"
            );
        }

        

            db.query(
    "UPDATE users SET password = ? WHERE id = ?",
    [newPassword, req.session.userId],
    (err) => {

        if (err) {
            console.log(err);
            return res.send("Database Error");
        }

        res.send(
            "<script>alert('Password berhasil diubah');window.location='/profile';</script>"
        );

    }
);

        }
    );

});

module.exports = router;