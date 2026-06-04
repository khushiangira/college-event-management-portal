const express = require('express');
const router = express.Router();
const { getStats, getEventLog } = require('../controllers/dashboardController');

router.get('/stats',     getStats);      // event.html KPI cards
router.get('/event-log', getEventLog);   // event.html Event Log table

module.exports = router;
