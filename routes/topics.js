/*
- MAIN IDEA:

- Builds/configures an Express router, then exports that configured
  router so server.js can mount and use it under: /topics.
- Router will route requests to the corresponding controller functions:
- Get & Get by ID only:
- public endpoint; allows users to freely explore the library.
-
- No Authentication or data validation needed for public GET requests.
=====================================================================
=====================================================================*/

const requireApiAuth = require('../middleware/requireApiAuth');
const requireTopicAdmin = require('../middleware/requireTopicAdmin');

// Needed to create a router
const express = require('express');

// Access to controllers/topics.js file:
const topicsController = require('../controllers/topics');

// MongoDB ObjectId validation for URL id parameter
const validateId = require('../middleware/validateId');

// Creates a router object to define topics routes
const router = express.Router();

const preventDelete = require('../middleware/preventDependentDelete');

const validateTopic = require('../middleware/validateTopic');

/*=======================================================================
  ROUTES --> GET: all & GET: by ID
========================================================================*/

// GET all topics
router.get('/', topicsController.getAllTopics);

// GET a single topic by ID
router.get('/:id', validateId, topicsController.getTopicById);

// Topics can only be modified by administrators
router.use(requireApiAuth, requireTopicAdmin);

// CREATE
router.post(
    '/',
    validateTopic,
    topicsController.createTopic
);

// UPDATE
router.put(
    '/:id',
    validateId,
    validateTopic,
    topicsController.updateTopic
);

// DELETE
router.delete(
    '/:id',
    validateId,
    preventDelete('Topics', [
        { collection: 'Authors', field: 'topicIds' },
        { collection: 'Books', field: 'topicId' },
        { collection: 'Books', field: 'topicIds' },
        { collection: 'Quotes', field: 'topicIds' }
    ]),
    topicsController.deleteTopic
);



// Export topics router to be used in server.js
module.exports = router;