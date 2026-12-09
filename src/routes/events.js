const express = require('express');
const pool = require('../db');

const router = express.Router();

// Check if organizer is authenticated
function requireAuth(req, res, next) {
    if (!req.session.organizerId) {
        return res.status(401).json({
            error: 'Not authenticated'
        });
    }

    next();
}

// Validate event ID
function isValidEventId(id) {
    const eventId = Number(id);

    return /^\d+$/.test(id) &&
        Number.isInteger(eventId) &&
        eventId > 0 &&
        eventId <= 2147483647;
}

// Validate event data
function validateEventData(data) {
    const {
        title,
        description,
        location,
        event_date,
        max_participants
    } = data || {};

    if (
        typeof title !== 'string' || !title.trim() ||
        typeof description !== 'string' || !description.trim() ||
        typeof location !== 'string' || !location.trim() ||
        typeof event_date !== 'string' || !event_date.trim() ||
        !Number.isInteger(max_participants) ||
        max_participants <= 0 ||
        max_participants > 2147483647 ||
        title.trim().length > 200 ||
        location.trim().length > 255
    ) {
        return {
            error: 'Invalid or missing event data'
        };
    }

    const eventDate = new Date(event_date);

    if (Number.isNaN(eventDate.getTime()) ||
        eventDate <= new Date()) {
        return {
            error: 'Event date must be in the future'
        };
    }

    return {
        data: {
            title: title.trim(),
            description: description.trim(),
            location: location.trim(),
            event_date: eventDate.toISOString(),
            max_participants
        }
    };
}

// Create a new event
router.post('/', requireAuth, async (req, res) => {
    const validation = validateEventData(req.body);

    if (validation.error) {
        return res.status(400).json({
            error: validation.error
        });
    }

    const event = validation.data;

    try {
        const result = await pool.query(
            `INSERT INTO events
            (organizer_id, title, description, location,
             event_date, max_participants)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                req.session.organizerId,
                event.title,
                event.description,
                event.location,
                event.event_date,
                event.max_participants
            ]
        );

        res.status(201).json({
            message: 'Event created successfully',
            event: result.rows[0]
        });
    } catch (error) {
        console.error('Create event error:', error);

        res.status(500).json({
            error: 'Internal server error'
        });
    }
});

// Get all public upcoming events
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, title, description, location,
                    event_date, max_participants, status
             FROM events
             WHERE status = 'active'
             AND event_date > CURRENT_TIMESTAMP
             ORDER BY event_date ASC`
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Get events error:', error);

        res.status(500).json({
            error: 'Internal server error'
        });
    }
});

// Get all events belonging to the logged-in organizer
router.get('/mine', requireAuth, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT *
             FROM events
             WHERE organizer_id = $1
             ORDER BY event_date ASC`,
            [req.session.organizerId]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Get own events error:', error);

        res.status(500).json({
            error: 'Internal server error'
        });
    }
});

// Get details of a single public event
router.get('/:id', async (req, res) => {
    if (!isValidEventId(req.params.id)) {
        return res.status(400).json({
            error: 'Invalid event ID'
        });
    }

    try {
        const result = await pool.query(
            `SELECT id, title, description, location,
                    event_date, max_participants, status
             FROM events
             WHERE id = $1
               AND status = 'active'
               AND event_date > CURRENT_TIMESTAMP`,
            [Number(req.params.id)]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Event not found'
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Get event details error:', error);

        res.status(500).json({
            error: 'Internal server error'
        });
    }
});

// Update an existing event
router.put('/:id', requireAuth, async (req, res) => {
    if (!isValidEventId(req.params.id)) {
        return res.status(400).json({
            error: 'Invalid event ID'
        });
    }

    const validation = validateEventData(req.body);

    if (validation.error) {
        return res.status(400).json({
            error: validation.error
        });
    }

    const eventId = Number(req.params.id);
    const event = validation.data;

    let client;

    try {
        client = await pool.connect();

        await client.query('BEGIN');

        // Lock the event during the update
        const existingEvent = await client.query(
            `SELECT *
             FROM events
             WHERE id = $1
             AND organizer_id = $2
             FOR UPDATE`,
            [eventId, req.session.organizerId]
        );

        if (existingEvent.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(404).json({
                error: 'Event not found'
            });
        }

        if (existingEvent.rows[0].status !== 'active') {
            await client.query('ROLLBACK');

            return res.status(409).json({
                error: 'Cancelled events cannot be edited'
            });
        }

        // Check the number of existing registrations
        const registrations = await client.query(
            `SELECT COUNT(*) AS count
             FROM registrations
             WHERE event_id = $1`,
            [eventId]
        );

        const registeredParticipants =
            Number(registrations.rows[0].count);

        if (event.max_participants < registeredParticipants) {
            await client.query('ROLLBACK');

            return res.status(409).json({
                error: 'Capacity cannot be lower than existing registrations'
            });
        }

        const result = await client.query(
            `UPDATE events
             SET title = $1,
                 description = $2,
                 location = $3,
                 event_date = $4,
                 max_participants = $5
             WHERE id = $6
             AND organizer_id = $7
             RETURNING *`,
            [
                event.title,
                event.description,
                event.location,
                event.event_date,
                event.max_participants,
                eventId,
                req.session.organizerId
            ]
        );

        await client.query('COMMIT');

        res.json({
            message: 'Event updated successfully',
            event: result.rows[0]
        });
    } catch (error) {
        if (client) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error('Rollback error:', rollbackError);
            }
        }

        console.error('Update event error:', error);

        res.status(500).json({
            error: 'Internal server error'
        });
    } finally {
        if (client) {
            client.release();
        }
    }
});

// Cancel an existing event
router.patch('/:id/cancel', requireAuth, async (req, res) => {
    if (!isValidEventId(req.params.id)) {
        return res.status(400).json({
            error: 'Invalid event ID'
        });
    }

    try {
        const result = await pool.query(
            `UPDATE events
             SET status = 'cancelled'
             WHERE id = $1
               AND organizer_id = $2
               AND status = 'active'
                 RETURNING *`,
            [
                Number(req.params.id),
                req.session.organizerId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Active event not found'
            });
        }

        res.json({
            message: 'Event cancelled successfully',
            event: result.rows[0]
        });
    } catch (error) {
        console.error('Cancel event error:', error);

        res.status(500).json({
            error: 'Internal server error'
        });
    }
});

module.exports = router;