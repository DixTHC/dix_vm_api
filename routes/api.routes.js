
const express = require('express');
const router = express.Router();

const infoController = require('../controllers/info.controller');
const gpuController = require('../controllers/gpu.controller');
const dirController = require('../controllers/dir.controller');
const depController = require('../controllers/dep.controller');
const llmController = require('../controllers/llm.controller');

router.get('/info', infoController.getInfo);
router.get('/gpu', gpuController.getGpu);
router.get('/dir', dirController.getDir);
router.get('/dep', depController.getDependencies);
router.get('/models', llmController.getModels);

module.exports = router;
