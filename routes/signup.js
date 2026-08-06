const express = require('express');
const router = express.Router();
const knex = require("../db/knex");
const bcrypt = require("bcrypt");

router.get('/', function (req, res, next) {
  const isAuth = req.isAuthenticated();

  // usersテーブルから全てのユーザーのnameを取得
  knex("users")
    .select("name")
    .then(function (users) {
      // 取得したusersデータをテンプレート(ejsなど)に渡す
      res.render('signup', {
        title: 'Sign up',
        isAuth: isAuth,
        users: users, // これを追加
      });
    })
    .catch(function (err) {
      console.error(err);
      res.render('signup', {
        title: 'Sign up',
        isAuth: isAuth,
        users: [], // エラー時は空配列を渡す
        errorMessage: ["ユーザーの取得に失敗しました"],
      });
    });
});

router.post('/', function (req, res, next) {
  const isAuth = req.isAuthenticated();
  const username = req.body.username;
  const password = req.body.password;
  const repassword = req.body.repassword;

  knex("users")
    .where({name: username})
    .select("*")
    .then(async function (result) {
      if (result.length !== 0) {
        res.render("signup", {
          title: "Sign up",
          errorMessage: ["このユーザ名は既に使われています"],
          isAuth: isAuth,
        });
      } else if (password === repassword) {
        const hashedPassword = await bcrypt.hash(password, 10);
        knex("users")
          .insert({name: username, password: hashedPassword})
          .then(function (ids) {
            // DBに保存された新しいユーザー情報を作成
            const user = {
              id: ids[0],
              name: username
            };

            // req.login() を呼び出して手動でログイン状態（セッション）を作る
            req.login(user, function (err) {
              if (err) {
                return next(err);
              }
              // サインイン画面ではなく、メイン画面（例: トップページ '/'）にリダイレクト
              return res.redirect("/"); 
            });
          })
          .catch(function (err) {
            console.error(err);
            res.render("signup", {
              title: "Sign up",
              errorMessage: [err.sqlMessage],
              isAuth: isAuth,
            });
          });
      } else {
        res.render("signup", {
          title: "Sign up",
          errorMessage: ["パスワードが一致しません"],
          isAuth: isAuth,
        });
      }
    })
    .catch(function (err) {
      console.error(err);
      res.render("signup", {
        title: "Sign up",
        errorMessage: [err.sqlMessage],
        isAuth: isAuth,
      });
    });
});

module.exports = router;