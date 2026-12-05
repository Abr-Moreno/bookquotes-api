const mongodb = require('../db/connect')
const ObjectId = require('mongodb').ObjectId

const getAllBooks = async (req, res, next) => {
	/*
	#swagger.tags = ['Books']
	#swagger.summary = 'Get all books'
	#swagger.responses[200] = {
			description: 'All books. Returns an empty array if none exist.',
			schema: [{ $ref: '#/definitions/Book' }]
	}
	#swagger.responses[500] = {
			description: 'Unexpected database or server error.',
			schema: { $ref: '#/definitions/Error' }
	}
	*/
	try {
		const books = await mongodb.getDb().collection('Books').find().toArray()
		return res.status(200).json(books)
	} catch (error) {
		return next(error)
	}
}

const getBookById = async (req, res, next) => {
	/*
	#swagger.tags = ['Books']
	#swagger.summary = 'Get a book by ID'
	#swagger.parameters['id'] = {
			in: 'path',
			required: true,
			type: 'string',
			description: 'A 24-character hexadecimal MongoDB book ID.'
	}
	#swagger.responses[200] = {
			description: 'The requested book.',
			schema: { $ref: '#/definitions/Book' }
	}
	#swagger.responses[400] = {
			description: 'Invalid ID format.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[404] = {
			description: 'Book not found.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[500] = {
			description: 'Unexpected database or server error.',
			schema: { $ref: '#/definitions/Error' }
	}
	*/
	try {
		const bookId = new ObjectId(req.params.id)
		const result = await mongodb
			.getDb()
			.collection('Books')
			.findOne({ _id: bookId })

		if (!result) {
			return res.status(404).json({ error: 'Book not found.' })
		}

		return res.status(200).json(result)
	} catch (error) {
		return next(error)
	}
}

const createBook = async (req, res, next) => {
	/*
	#swagger.parameters['body'] = {
		in: 'body',
		required: true,
		description: 'The book to create.',
		schema: { $ref: '#/definitions/Book' }
	}
	#swagger.tags = ['Books']
	#swagger.summary = 'Create a book'
	#swagger.responses[201] = {
    description: 'Book created. Returns confirmation and the new book ID.',
    schema: {
        acknowledged: true,
        insertedId: '507f1f77bcf86cd799439012'
    }
	}
	#swagger.responses[400] = {
		description: 'Invalid book data or a referenced author or topic does not exist.',
		schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[500] = {
		description: 'Unable to create the book or an unexpected server error.',
		schema: { $ref: '#/definitions/Error' }
	}

	*/
	try {
		const db = mongodb.getDb()
		const authorId = new ObjectId(req.body.authorId)
		const author = await db.collection('Authors').findOne({ _id: authorId })

		if (!author) {
			return res.status(400).json({
				error: 'authorId must reference an existing author.',
			})
		}

		const book = { ...req.body, authorId }

		if (req.body.topicId != null) {
			const topicId = new ObjectId(req.body.topicId)
			const topic = await db.collection('Topics').findOne({ _id: topicId })

			if (!topic) {
				return res.status(400).json({
					error: 'topicId must reference an existing topic.',
				})
			}

			book.topicId = topicId
		}

		const result = await db.collection('Books').insertOne(book)

		if (!result.acknowledged) {
			return res.status(500).json({ error: 'Unable to create the book.' })
		}

		return res.status(201).json(result)
	} catch (error) {
		return next(error)
	}
}

const updateBook = async (req, res, next) => {
	/*
	#swagger.parameters['body'] = {
		in: 'body',
		required: true,
		description: 'The book to update. authorId and title are required. Omit topicId to keep the current topic, or send null to clear it.',
		schema: { $ref: '#/definitions/Book' }
	}
	#swagger.tags = ['Books']
	#swagger.summary = 'Update a book'
	#swagger.parameters['id'] = {
			in: 'path',
			required: true,
			type: 'string',
			description: 'A 24-character hexadecimal MongoDB book ID.'
	}
	#swagger.responses[200] = {
    description: 'Book updated successfully.',
    schema: {
        message: 'Book updated successfully'
    }
	}
	#swagger.responses[400] = {
		description: 'Invalid book ID, invalid book data, or a referenced author or topic does not exist.',
		schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[404] = {
		description: 'Book not found.',
		schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[500] = {
		description: 'Unexpected database or server error.',
		schema: { $ref: '#/definitions/Error' }
	}
	*/
	const bookId = new ObjectId(req.params.id)
	try {
		const authorId = new ObjectId(req.body.authorId)
		const author = await mongodb
			.getDb()
			.collection('Authors')
			.findOne({ _id: authorId })
		if (!author) {
			return res
				.status(400)
				.json({ error: 'authorId must reference an existing author.' })
		}
		const book = {
			...req.body,
			authorId,
		}
		let topicId = req.body.topicId

		if (req.body.topicId) {
			topicId = new ObjectId(topicId)
			const topic = await mongodb
				.getDb()
				.collection('Topics')
				.findOne({ _id: topicId })
			if (!topic) {
				return res
					.status(400)
					.json({ error: 'topicId must reference an existing topic.' })
			}
		}
		if (topicId !== undefined) book.topicId = topicId

		const result = await mongodb
			.getDb()
			.collection('Books')
			.updateOne({ _id: bookId }, { $set: book })
		if (result.matchedCount === 0) {
			return res.status(404).json({ error: 'Book not found' })
		}
		res.status(200).json({ message: 'Book updated successfully' })
	} catch (error) {
		return next(error)
	}
}

const deleteBook = async (req, res, next) => {
	/*
	#swagger.tags = ['Books']
	#swagger.summary = 'Delete a book'
	#swagger.description = 'Deletes a book only when no quotes reference it.'
	#swagger.parameters['id'] = {
			in: 'path',
			required: true,
			type: 'string',
			description: 'A 24-character hexadecimal MongoDB book ID.'
	}
	#swagger.responses[200] = {
			description: 'Book deleted successfully.',
			schema: {
					message: 'Book deleted successfully'
			}
	}
	#swagger.responses[400] = {
			description: 'Invalid ID format.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[404] = {
			description: 'Book not found.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[409] = {
			description: 'Cannot delete this book because quotes reference it.',
			schema: {
					error: 'Cannot delete a referenced record.',
					referencedBy: 'Quotes',
					dependentCount: 2
			}
	}
	#swagger.responses[500] = {
			description: 'Unexpected database or server error.',
			schema: { $ref: '#/definitions/Error' }
	}
	*/
	try {
		const bookId = new ObjectId(req.params.id)
		const result = await mongodb
			.getDb()
			.collection('Books')
			.deleteOne({ _id: bookId })
		if (result.deletedCount === 0) {
			return res.status(404).json({ error: 'Book not found' })
		}
		res.status(200).json({ message: 'Book deleted successfully' })
	} catch (error) {
		return next(error)
	}
}

module.exports = {
	getAllBooks,
	getBookById,
	createBook,
	updateBook,
	deleteBook,
}
