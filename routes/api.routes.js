
const express = require('express');
const router = express.Router();

const apiController = require('../controllers/api.controllers');

router.get('/info', (req, res) => {
    apiController.getInfo(req, res);
});

router.get('/gpu', (req, res) => {
    apiController.getGpu(req, res);
});

module.exports = router;
