
const express = require('express');
const router = express.Router();

const infoController = require('../controllers/info.controller');
const gpuController = require('../controllers/gpu.controller');

router.get('/info', infoController.getInfo);
router.get('/gpu', gpuController.getGpu);

module.exports = router;
