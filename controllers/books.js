const mongodb = require('../db/connect')
const ObjectId = require('mongodb').ObjectId

const getAllBooks = async (req, res, next) => {
	const results = await mongodb.getDb().collection('Books').find()
	results.toArray().then((lists) => {
		res.setHeader('Content-Type', 'application/json')
		res.status(200).json(lists)
	})
}

const getBookById = async (req, res, next) => {
	const bookId = new ObjectId(req.params.id)
	const result = await mongodb.getDb().collection('Books').find({ _id: bookId })
	result.toArray().then((lists) => {
		res.setHeader('Content-Type', 'application/json')
		res.status(200).json(lists[0])
	})
}

const createBook = async (req, res) => {
	/* #swagger.parameters['body'] = {
  in: 'body',
  required: true,
  description: 'The book to create.',
  schema: { $ref: '#/definitions/Book' }
	
} */
	try {
		const authorId = new ObjectId(req.body.authorId)
		const author = await mongodb
			.getDb()
			.collection('Authors')
			.findOne({ _id: authorId })
		if (!author) {
			return res
				.status(400)
				.json({ message: 'authorId must reference an existing author.' })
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
					.json({ message: 'topicId must reference an existing topic.' })
			}
		}
		const book = {
			authorId,
			title: req.body.title,
			publicationDate: req.body.publicationDate,
			pageCount: req.body.pageCount,
			description: req.body.description,
			language: req.body.language,
		}
		if (topicId !== undefined) book.topicId = topicId

		const response = await mongodb.getDb().collection('Books').insertOne(book)

		if (!response.acknowledged) {
			return res.status(500).json({
				error: 'Unable to create the book.',
			})
		}
		return res.status(201).json(response)
	} catch (error) {
		console.error('Error creating book:', error)

		return res.status(500).json({
			error: 'An unexpected error occurred while creating the book.',
		})
	}
}

const updateBook = async (req, res) => {
	/* #swagger.parameters['body'] = {
  in: 'body',
  required: true,
  description: 'The book to update.',
  schema: { $ref: '#/definitions/Book' }
	
} */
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
				.json({ message: 'authorId must reference an existing author.' })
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
					.json({ message: 'topicId must reference an existing topic.' })
			}
		}
		if (topicId !== undefined) book.topicId = topicId

		const result = await mongodb
			.getDb()
			.collection('Books')
			.updateOne({ _id: bookId }, { $set: book })
		if (result.matchedCount === 0) {
			return res.status(404).json({ message: 'Book not found' })
		}
		res.status(200).json({ message: 'Book updated successfully' })
	} catch (error) {
		console.error('Error updating book:', error)

		return res.status(500).json({
			error: 'An unexpected error occurred while updating the book.',
		})
	}
}

const deleteBook = async (req, res) => {
	const bookId = new ObjectId(req.params.id)
	const result = await mongodb
		.getDb()
		.collection('Books')
		.deleteOne({ _id: bookId })
	if (result.deletedCount === 0) {
		return res.status(404).json({ message: 'Book not found' })
	}
	res.status(200).json({ message: 'Book deleted successfully' })
}

module.exports = {
	getAllBooks,
	getBookById,
	createBook,
	updateBook,
	deleteBook,
}
