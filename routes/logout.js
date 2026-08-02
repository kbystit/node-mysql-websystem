const express = require('express');
const router = express.Router();

router.get('/', function (req, res, next) {
  req.logout(); // Passportのログアウト処理

  // cookie-sessionのセッションデータを完全に削除する
  req.session = null;

  res.redirect("/");
});

module.exports = router;