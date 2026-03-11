var express = require('express');
var router = express.Router();
const User = require('../models/User');
const Role = require('../models/Role');

// POST enable user (status = true)
// POST /api/v1/users/enable
router.post('/enable', async function (req, res, next) {
    try {
        let { email, username } = req.body;
        let user = await User.findOne({ email: email, username: username, isDeleted: false });
        if (!user) {
            return res.status(404).send({ message: "Thông tin email hoặc username không đúng" });
        }
        user.status = true;
        let saved = await user.save();
        res.send({ message: "Enable user thành công", user: saved });
    } catch (err) {
        next(err);
    }
});

// POST disable user (status = false)
// POST /api/v1/users/disable
router.post('/disable', async function (req, res, next) {
    try {
        let { email, username } = req.body;
        let user = await User.findOne({ email: email, username: username, isDeleted: false });
        if (!user) {
            return res.status(404).send({ message: "Thông tin email hoặc username không đúng" });
        }
        user.status = false;
        let saved = await user.save();
        res.send({ message: "Disable user thành công", user: saved });
    } catch (err) {
        next(err);
    }
});

// GET all users (query theo username includes)
// GET /api/v1/users?username=abc
router.get('/', async function (req, res, next) {
    try {
        let filter = { isDeleted: false };
        if (req.query.username) {
            filter.username = { $regex: req.query.username, $options: 'i' };
        }
        let users = await User.find(filter).populate('role');
        res.send(users);
    } catch (err) {
        next(err);
    }
});

// GET user by ID
// GET /api/v1/users/:id
router.get('/:id', async function (req, res, next) {
    try {
        let user = await User.findOne({ _id: req.params.id, isDeleted: false }).populate('role');
        if (!user) {
            return res.status(404).send({ message: "User ID không tồn tại" });
        }
        res.send(user);
    } catch (err) {
        next(err);
    }
});

// POST create new user
// POST /api/v1/users
router.post('/', async function (req, res, next) {
    try {
        let role = await Role.findOne({ _id: req.body.role, isDeleted: false });
        if (!role) {
            return res.status(404).send({ message: "Role ID không tồn tại" });
        }
        let newUser = new User({
            username: req.body.username,
            password: req.body.password,
            email: req.body.email,
            fullName: req.body.fullName,
            avatarUrl: req.body.avatarUrl,
            status: req.body.status,
            role: req.body.role,
            loginCount: req.body.loginCount
        });
        let saved = await newUser.save();
        let populated = await saved.populate('role');
        res.status(201).send(populated);
    } catch (err) {
        next(err);
    }
});

// PUT update user by ID
// PUT /api/v1/users/:id
router.put('/:id', async function (req, res, next) {
    try {
        let user = await User.findOne({ _id: req.params.id, isDeleted: false });
        if (!user) {
            return res.status(404).send({ message: "User ID không tồn tại" });
        }
        if (req.body.role) {
            let role = await Role.findOne({ _id: req.body.role, isDeleted: false });
            if (!role) {
                return res.status(404).send({ message: "Role ID không tồn tại" });
            }
        }
        let keys = Object.keys(req.body);
        for (const key of keys) {
            if (key !== '_id' && key !== 'createdAt') {
                user[key] = req.body[key];
            }
        }
        let saved = await user.save();
        let populated = await saved.populate('role');
        res.send(populated);
    } catch (err) {
        next(err);
    }
});

// DELETE user by ID (soft delete)
// DELETE /api/v1/users/:id
router.delete('/:id', async function (req, res, next) {
    try {
        let user = await User.findOne({ _id: req.params.id, isDeleted: false });
        if (!user) {
            return res.status(404).send({ message: "User ID không tồn tại" });
        }
        user.isDeleted = true;
        let saved = await user.save();
        res.send({ message: "Xóa user thành công", deletedUser: saved });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
