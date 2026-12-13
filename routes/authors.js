/*
- MAIN IDEA:

- Builds/configures an Express router, then exports that configured
  router so server.js can mount and use it under: /authors.
- Router will route requests to the corresponding controller functions:
  Get, Get by ID, Post, Put, Delete.
-
-
- Express will run authentication and validation first, then call controller -
  only if those checks succeed.
- If authentication fails, the request is denied.
- If validation fails, sends 400 response and the controller never runs.
=====================================================================
=====================================================================*/

const requireApiAuth = require('../middleware/requireApiAuth');

// Needed to create a router
const express = require('express');

// Access to controllers/authors.js file:
const authorsController = require('../controllers/authors');

// MongoDB ObjectId validation for URL id parameter
const validateId = require('../middleware/validateId');
// Joi validation for incoming Author request bodies
const validateAuthor = require('../middleware/validateAuthor');

// Creates a router object to define authors routes
const router = express.Router();

const preventDelete = require('../middleware/preventDependentDelete');


/*=======================================================================
  ROUTES --> GET: all, GET: by ID, POST, PUT, DELETE
========================================================================*/

// GET all authors
router.get('/', authorsController.getAllAuthors);

// GET a single author by ID
router.get('/:id', validateId, authorsController.getAuthorById);

router.use(requireApiAuth);

// POST a new author
router.post('/', validateAuthor, authorsController.createAuthor);

// PUT (update) an existing author (by ID)
router.put('/:id', validateId, validateAuthor, authorsController.updateAuthor);

// DELETE an author (by ID)
router.delete(
    '/:id',
    validateId,
    preventDelete('Authors', [
        { collection: 'Books', field: 'authorId' }
    ]),
    authorsController.deleteAuthor
);


// Export authors router to be used in server.js
module.exports = router;