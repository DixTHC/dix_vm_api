
const express = require('express');
const router = express.Router();

const infoController = require('../controllers/info.controller');
const gpuController = require('../controllers/gpu.controller');
const dirController = require('../controllers/dir.controller');

router.get('/info', infoController.getInfo);
router.get('/gpu', gpuController.getGpu);
router.get('/dir', dirController.getDir);

module.exports = router;
