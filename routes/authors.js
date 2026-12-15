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

// Needed to create a router
const express = require('express');

const requireApiAuth = require('../middleware/requireApiAuth');

// Access to controllers/authors.js file:
const authorsController = require('../controllers/authors');

// MongoDB ObjectId validation for URL id parameter
const validateId = require('../middleware/validateId');
// Joi validation for incoming Author request bodies
const validateAuthor = require('../middleware/validateAuthor');

const preventDelete = require('../middleware/preventDependentDelete');

// Creates a router object to define authors routes
const router = express.Router();


/*=======================================================================
  ROUTES --> GET: all, GET: by ID, POST, PUT, DELETE
========================================================================*/

/*=======================================================================
  PUBLIC ROUTES
========================================================================*/

// GET all authors (public)
router.get('/', authorsController.getAllAuthors);

// GET a single author by ID (public)
router.get('/:id', validateId, authorsController.getAuthorById);

/*=======================================================================
  AUTHENTICATION
========================================================================*/

// All routes registered below this point require authentication.
router.use(requireApiAuth);

/*=======================================================================
  PROTECTED ROUTES
========================================================================*/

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