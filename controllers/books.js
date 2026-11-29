const mongodb = require('../db/connect')
const ObjectId = require('mongodb').ObjectId

const getAllBooks = async (req, res, next) => {
	try {
		const books = await mongodb.getDb().collection('Books').find().toArray()
		return res.status(200).json(books)
	} catch (error) {
		return next(error)
	}
}

const getBookById = async (req, res, next) => {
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
	#swagger.responses[201] = {
		description: 'Book created. Returns the MongoDB insert result.'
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
		description: 'The book to update. Omit topicId to keep the current topic, or send null to clear it.',
		schema: { $ref: '#/definitions/Book' }
	}
	#swagger.responses[200] = {
		description: 'Book updated successfully.',
		schema: { $ref: '#/definitions/Message' }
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
