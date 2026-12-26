
const express = require('express');
const router = express.Router();

const infoController = require('../controllers/info.controller');
const gpuController = require('../controllers/gpu.controller');
const dirController = require('../controllers/dir.controller');
const depController = require('../controllers/dep.controller');

router.get('/info', infoController.getInfo);
router.get('/gpu', gpuController.getGpu);
router.get('/dir', dirController.getDir);
router.get('/dep', depController.getDependencies);

module.exports = router;
