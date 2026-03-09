var express = require('express');
var router = express.Router();
let userController = require('../controllers/users');
let jwt = require('jsonwebtoken')
let { checkLogin } = require('../utils/authHandler.js')

/* GET home page. */
//localhost:3000
router.post('/register', async function (req, res, next) {
    let newUser = await userController.CreateAnUser(
        req.body.username,
        req.body.password,
        req.body.email,
        "69a5462f086d74c9e772b804"
    )
    res.send({
        message: "dang ki thanh cong"
    })
});
router.post('/login', async function (req, res, next) {
    let result = await userController.QueryByUserNameAndPassword(
        req.body.username, req.body.password
    )
    if (result) {
        let token = jwt.sign({
            id: result.id
        }, 'secret', {
            expiresIn: '1h'
        })
        res.cookie("token", token, {
            maxAge: 60 * 60 * 1000,
            httpOnly: true
        });
        res.send(token)
    } else {
        res.status(404).send({ message: "sai THONG TIN DANG NHAP" })
    }

});
router.get('/me', checkLogin, async function (req, res, next) {
    console.log(req.userId);
    let getUser = await userController.FindUserById(req.userId);
    res.send(getUser);
})
router.post('/logout', checkLogin, function (req, res, next) {
    res.cookie('token', null, {
        maxAge: 0,
        httpOnly: true
    })
    res.send("da logout ")
})

router.post('/change-password', checkLogin, async function (req, res, next) {
    let { oldpassword, newpassword } = req.body;
    let user = await userController.FindUserById(req.userId);
    let bcrypt = require('bcrypt');
    if (!user) {
        return res.status(404).send({ message: "User not found" });
    }
    
    let isMatch = false;
    // So sánh mật khẩu nếu mật khẩu đã được băm
    try {
        isMatch = bcrypt.compareSync(oldpassword, user.password);
    } catch (e) {
        isMatch = (user.password === oldpassword); // fallback nếu ko băm
    }

    if (isMatch || user.password === oldpassword) {
        user.password = newpassword;
        await user.save();
        res.send({ message: "Doi mat khau thanh cong" });
    } else {
        res.status(400).send({ message: "Mat khau cu khong dung" });
    }
})



module.exports = router;
