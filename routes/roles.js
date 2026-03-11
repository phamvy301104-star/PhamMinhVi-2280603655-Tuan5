var express = require('express');
var router = express.Router();
const Role = require('../models/Role');
const User = require('../models/User');

// GET all roles
// GET /api/v1/roles
router.get('/', async function (req, res, next) {
    try {
        let roles = await Role.find({ isDeleted: false });
        res.send(roles);
    } catch (err) {
        next(err);
    }
});

// GET role by ID
// GET /api/v1/roles/:id
router.get('/:id', async function (req, res, next) {
    try {
        let role = await Role.findOne({ _id: req.params.id, isDeleted: false });
        if (!role) {
            return res.status(404).send({ message: "Role ID không tồn tại" });
        }
        res.send(role);
    } catch (err) {
        next(err);
    }
});

// GET all users by role ID
// GET /api/v1/roles/:id/users
router.get('/:id/users', async function (req, res, next) {
    try {
        let role = await Role.findOne({ _id: req.params.id, isDeleted: false });
        if (!role) {
            return res.status(404).send({ message: "Role ID không tồn tại" });
        }
        let users = await User.find({ role: req.params.id, isDeleted: false }).populate('role');
        res.send(users);
    } catch (err) {
        next(err);
    }
});

// POST create new role
// POST /api/v1/roles
router.post('/', async function (req, res, next) {
    try {
        let newRole = new Role({
            name: req.body.name,
            description: req.body.description
        });
        let saved = await newRole.save();
        res.status(201).send(saved);
    } catch (err) {
        next(err);
    }
});

// PUT update role by ID
// PUT /api/v1/roles/:id
router.put('/:id', async function (req, res, next) {
    try {
        let role = await Role.findOne({ _id: req.params.id, isDeleted: false });
        if (!role) {
            return res.status(404).send({ message: "Role ID không tồn tại" });
        }
        let keys = Object.keys(req.body);
        for (const key of keys) {
            if (key !== '_id' && key !== 'createdAt') {
                role[key] = req.body[key];
            }
        }
        let saved = await role.save();
        res.send(saved);
    } catch (err) {
        next(err);
    }
});

// DELETE role by ID (soft delete)
// DELETE /api/v1/roles/:id
router.delete('/:id', async function (req, res, next) {
    try {
        let role = await Role.findOne({ _id: req.params.id, isDeleted: false });
        if (!role) {
            return res.status(404).send({ message: "Role ID không tồn tại" });
        }
        role.isDeleted = true;
        let saved = await role.save();
        res.send({ message: "Xóa role thành công", deletedRole: saved });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
