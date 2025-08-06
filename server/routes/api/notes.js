const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');


const notesStorage = [];
// @route    POST api/notes
// @desc     Create a note
// @access   Private
router
    .route('/')
    .post(
        check('text', 'Text is required').notEmpty(),
        async (req, res) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            try {
                let missingId = null;
                let insertionIndex = -1;
                let expectedId = 1;

                for (let i = 0; i < notesStorage.length; i++) {
                    if (notesStorage[i].id !== expectedId) {
                        missingId = expectedId;
                        insertionIndex = i;
                        break;
                    }
                    expectedId++;
                }

                if (missingId === null) {
                    if (notesStorage.length > 0) {
                        missingId = notesStorage[notesStorage.length - 1].id + 1;
                        insertionIndex = notesStorage.length;
                    } else {
                        missingId = 1;
                        insertionIndex = 0;
                    }
                }

                notesStorage.splice(insertionIndex, 0, {
                    "id": missingId,
                    "text": req.body.text
                });

                res.status(200).json({msg: 'Note Added Successfully'})
            } catch (err) {
                console.error(err.message);
                res.status(500).send('Server Error');
            }
        }
    )

    // @route    GET api/notes
    // @desc     Get all notes
    // @access   Private
    .get(async (req, res) => {
        try {
            res.status(200).json({
                msg: 'Get All Notes',
                data: notesStorage
            });
        } catch (err) {
            console.error(err.message);
            res.status(500).send('Server Error');
        }
    });

// @route    GET api/notes/:id
// @desc     Get note by ID
// @access   Private
router
    .route('/:id')
    .get(async (req, res) => {
        try {
            const note = notesStorage.find(item => item.id === parseInt(req.params.id));
            if (!note) {
                return res.status(404).json({ msg: 'Note not found' });
            }

            res.status(200).json(note);
        } catch (err) {
            console.error(err.message);
            res.status(500).send('Server Error');
        }
    })

// @route    PUT api/notes/:id
// @desc     Update a note
    .put(async (req, res) => {
        try {
            const indexOfNote = notesStorage.findIndex(item => item.id === parseInt(req.params.id))
            if (indexOfNote === undefined || indexOfNote === -1) {
                return res.status(404).json({ msg: 'Note not found' });
            }

            notesStorage[indexOfNote].text = req.body.text;

            return res.status(200).json({msg: 'Note Updated'});
        } catch (err) {
            console.error(err.message);
            res.status(500).send('Server Error');
        }
    })

// @route    DELETE api/notes/:id
// @desc     Delete a note
// @access   Private
    .delete(async (req, res) => {
        try {
            const indexOfNote = notesStorage.findIndex(item => item.id === parseInt(req.params.id))
            if (indexOfNote === undefined || indexOfNote === -1) {
                return res.status(404).json({ msg: 'Note not found' });
            }

            notesStorage.splice(indexOfNote, 1);

            res.status(200).json({ msg: 'Note removed' });
        } catch (err) {
            console.error(err.message);
            res.status(500).send('Server Error');
        }
    });

module.exports = router;
