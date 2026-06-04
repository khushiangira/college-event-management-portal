const express = require('express');
const router = express.Router();
const Registration = require('../models/Registration'); // Make sure this path to your model is correct

// Handle the POST request from your frontend
router.post('/', async (req, res) => {
    try {
        const newRegistration = new Registration(req.body);
        await newRegistration.save();

        // ✅ This is what sends the success message back to your screen!
        res.status(201).json({
            success: true,
            message: 'Registration confirmed! See you at the event.'
        });

    } catch (error) {
        console.error(error);
        
        // If there's an error (like a duplicate roll number), send this:
        res.status(400).json({
            success: false,
            message: 'Registration failed: ' + error.message
        });
    }
});

module.exports = router;