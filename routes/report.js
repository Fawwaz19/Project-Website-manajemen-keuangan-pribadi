const express = require("express");
const router = express.Router();

const db = require("../database");
const checkAuth = require("../middleware/auth");
const PDFDocument = require("pdfkit");

// ==========================
// HALAMAN LAPORAN
// ==========================
router.get("/report", checkAuth, (req, res) => {

    db.query(
        "SELECT * FROM transactions WHERE user_id = ?",
        [req.session.userId],
        (err, rows) => {

            if (err) return res.send("Database Error");

            let pemasukan = 0;
            let pengeluaran = 0;

            rows.forEach(item => {

                if (item.type === "Pemasukan") {
                    pemasukan += item.amount;
                } else {
                    pengeluaran += item.amount;
                }

            });

            res.render("report", {
                username: req.session.username,
                totalTransaksi: rows.length,
                totalPemasukan: pemasukan,
                totalPengeluaran: pengeluaran,
                saldo: pemasukan - pengeluaran
            });

        }
    );

});

// ==========================
// EXPORT PDF
// ==========================
router.get("/report/pdf", checkAuth, (req, res) => {

    db.query(
        "SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC",
        [req.session.userId],
        (err, rows) => {

            if (err) return res.send("Database Error");

            let pemasukan = 0;
            let pengeluaran = 0;

            rows.forEach(item => {

                if (item.type === "Pemasukan") {
                    pemasukan += item.amount;
                } else {
                    pengeluaran += item.amount;
                }

            });

            const saldo = pemasukan - pengeluaran;

            const rasio =
                pemasukan > 0
                    ? ((pengeluaran / pemasukan) * 100).toFixed(1)
                    : 0;

            const doc = new PDFDocument({
                margin: 50
            });

            res.setHeader(
                "Content-Type",
                "application/pdf"
            );

            res.setHeader(
                "Content-Disposition",
                `attachment; filename=laporan-${req.session.username}.pdf`
            );

            doc.pipe(res);

            // ==========================
            // HEADER
            // ==========================

            doc
                .fontSize(30)
                .text("MYTABUNGAN", {
                    align: "center"
                });

            doc.moveDown();

            doc
                .fontSize(20)
                .text("Laporan Keuangan", {
                    align: "center"
                });

            doc.moveDown(2);

            doc.fontSize(12);

            doc.text(`User : ${req.session.username}`);
            doc.text(
                `Tanggal Cetak : ${new Date().toLocaleDateString("id-ID")}`
            );

            doc.moveDown();

            doc
                .moveTo(50, doc.y)
                .lineTo(550, doc.y)
                .stroke();

            doc.moveDown(2);

            // ==========================
            // RINGKASAN
            // ==========================

            doc
                .fontSize(16)
                .text("Ringkasan Keuangan");

            doc.moveDown();

            doc.fontSize(12);

            doc.text(`Total Transaksi : ${rows.length}`);
            doc.text(
                `Total Pemasukan : Rp ${pemasukan.toLocaleString("id-ID")}`
            );
            doc.text(
                `Total Pengeluaran : Rp ${pengeluaran.toLocaleString("id-ID")}`
            );
            doc.text(
                `Saldo : Rp ${saldo.toLocaleString("id-ID")}`
            );

            doc.text(
                `Rasio Pengeluaran : ${rasio}%`
            );

            doc.moveDown();

            doc.text(
                `Status Keuangan : ${
                    saldo >= 0
                        ? "SURPLUS"
                        : "DEFISIT"
                }`
            );

            doc.moveDown(2);

            // ==========================
            // RIWAYAT
            // ==========================

            doc
                .fontSize(16)
                .text("Riwayat Transaksi");

            doc.moveDown();

            doc.fontSize(11);

doc.text(
    "Tanggal",
    50,
    doc.y
);

doc.text(
    "Tipe",
    150,
    doc.y - 15
);

doc.text(
    "Kategori",
    250,
    doc.y - 15
);

doc.text(
    "Nominal",
    430,
    doc.y - 15
);

doc.moveDown();

doc
    .moveTo(50, doc.y)
    .lineTo(550, doc.y)
    .stroke();

doc.moveDown();

rows.forEach(item => {

    // kalau sudah hampir bawah halaman
    if (doc.y > 720) {

        doc.addPage();

        doc.fontSize(11);

        doc.text("Tanggal",50,50);
        doc.text("Tipe",150,50);
        doc.text("Kategori",250,50);
        doc.text("Nominal",430,50);

        doc.moveTo(50,65)
           .lineTo(550,65)
           .stroke();

        doc.moveDown();

    }

    const y = doc.y;

    doc.text(
        new Date(item.date).toLocaleDateString("id-ID"),
        50,
        y
    );

    doc.text(
        item.type,
        150,
        y
    );

    doc.text(
        item.category,
        250,
        y,
        {
            width:150
        }
    );

    doc.text(
        "Rp " + Number(item.amount).toLocaleString("id-ID"),
        430,
        y
    );

    doc.moveDown(1.5);

});
            doc.moveDown(2);

            // ==========================
            // FOOTER
            // ==========================

            doc
                .fontSize(10)
                .text(
                    "Generated by MyTabungan Financial Management System",
                    {
                        align: "center"
                    }
                );

            doc.end();

        }
    );

});

module.exports = router;