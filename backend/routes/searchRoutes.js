const express = require('express');
const router = express.Router();
const { smartSearch } = require('../controllers/aiSearchController');

router.post('/smart', smartSearch);

module.exports = router;