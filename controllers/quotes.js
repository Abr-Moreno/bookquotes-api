const mongodb = require('../db/connect')
const ObjectId = require('mongodb').ObjectId

const getAllQuotes = async (req, res, next) => {
	/*
	#swagger.tags = ['Quotes']
	#swagger.summary = 'Get all quotes'
	#swagger.responses[200] = {
		description: 'All quotes. Returns an empty array if none exist.',
		schema: [{ $ref: '#/definitions/Quote' }]
	}
	#swagger.responses[500] = {
		description: 'Unexpected database or server error.',
		schema: { $ref: '#/definitions/Error' }
	}
	*/
	try {
		const quotes = await mongodb.getDb().collection('Quotes').find().toArray()

		return res.status(200).json(quotes)
	} catch (error) {
		return next(error)
	}
}

const getQuoteById = async (req, res, next) => {
	/*
	#swagger.parameters['id'] = {
		in: 'path',
		required: true,
		type: 'string',
		description: 'A 24-character hexadecimal MongoDB quote ID.'
	}
	#swagger.tags = ['Quotes']
	#swagger.summary = 'Get a quote by ID'
	#swagger.responses[200] = {
		description: 'The requested quote.',
		schema: { $ref: '#/definitions/Quote' }
	}
	#swagger.responses[400] = {
		description: 'Invalid quote ID.',
		schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[404] = {
		description: 'Quote not found.',
		schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[500] = {
		description: 'Unexpected database or server error.',
		schema: { $ref: '#/definitions/Error' }
	}
	*/
	const { id } = req.params

	if (!ObjectId.isValid(id)) {
		return res.status(400).json({
			error: 'Invalid quote ID. Use a 24-character hexadecimal MongoDB ID.',
		})
	}

	try {
		const quote = await mongodb
			.getDb()
			.collection('Quotes')
			.findOne({ _id: new ObjectId(id) })

		if (!quote) {
			return res.status(404).json({ error: 'Quote not found' })
		}

		return res.status(200).json(quote)
	} catch (error) {
		return next(error)
	}
}

const createQuote = async (req, res, next) => {
	/*
	#swagger.tags = ['Quotes']
	#swagger.summary = 'Create a quote'
	#swagger.parameters['body'] = {
			in: 'body',
			required: true,
			description: 'The quote to create. bookId must reference an existing book. Any topicIds must reference existing topics.',
			schema: { $ref: '#/definitions/Quote' }
	}
	#swagger.responses[201] = {
			description: 'Quote created. Returns confirmation and the new quote ID.',
			schema: {
					acknowledged: true,
					insertedId: '507f1f77bcf86cd799439014'
			}
	}
	#swagger.responses[400] = {
			description: 'Invalid quote data or a referenced book or topic does not exist.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[500] = {
			description: 'Unable to create the quote or an unexpected server error.',
			schema: { $ref: '#/definitions/Error' }
	}
	*/
	try {
		const bookId = new ObjectId(req.body.bookId)
		const book = await mongodb
			.getDb()
			.collection('Books')
			.findOne({ _id: bookId })
		if (!book) {
			return res
				.status(400)
				.json({ error: 'bookId must reference an existing book.' })
		}
		const topicIds = req.body.topicIds?.map((id) => new ObjectId(id))

		if (topicIds?.length) {
			const matchingTopics = await mongodb
				.getDb()
				.collection('Topics')
				.countDocuments({ _id: { $in: topicIds } })

			if (matchingTopics !== topicIds.length) {
				return res.status(400).json({
					error: 'Every topicId must reference an existing topic.',
				})
			}
		}
		const quote = {
			bookId,
			quote: req.body.quote,
			context: req.body.context,
		}
		if (topicIds !== undefined) {
			quote.topicIds = topicIds
		}
		const response = await mongodb.getDb().collection('Quotes').insertOne(quote)

		if (!response.acknowledged) {
			return res.status(500).json({
				error: 'Unable to create the quote.',
			})
		}

		return res.status(201).json(response)
	} catch (error) {
		return next(error)
	}
}

const updateQuote = async (req, res, next) => {
	/*
	#swagger.tags = ['Quotes']
	#swagger.summary = 'Update a quote'
	#swagger.parameters['id'] = {
			in: 'path',
			required: true,
			type: 'string',
			description: 'A 24-character hexadecimal MongoDB quote ID.'
	}
	#swagger.parameters['body'] = {
			in: 'body',
			required: true,
			description: 'The quote to update. bookId and quote are required. Omit topicIds to keep the current topics, or send an empty array to clear them. Referenced books and topics must exist.',
			schema: { $ref: '#/definitions/Quote' }
	}
	#swagger.responses[200] = {
			description: 'Quote updated successfully.',
			schema: {
					message: 'Quote updated successfully'
			}
	}
	#swagger.responses[400] = {
			description: 'Invalid quote ID, invalid quote data, or a referenced book or topic does not exist.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[404] = {
			description: 'Quote not found.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[500] = {
			description: 'Unexpected database or server error.',
			schema: { $ref: '#/definitions/Error' }
	}
	*/
	if (!ObjectId.isValid(req.params.id)) {
		return res.status(400).json({
			error: 'Invalid quote ID. Use a 24-character hexadecimal MongoDB ID.',
		})
	}
	const quoteId = new ObjectId(req.params.id)

	try {
		const bookId = new ObjectId(req.body.bookId)
		const book = await mongodb
			.getDb()
			.collection('Books')
			.findOne({ _id: bookId })
		if (!book) {
			return res
				.status(400)
				.json({ error: 'bookId must reference an existing book.' })
		}
		const topicIds = req.body.topicIds?.map((id) => new ObjectId(id))

		if (topicIds?.length) {
			const matchingTopics = await mongodb
				.getDb()
				.collection('Topics')
				.countDocuments({ _id: { $in: topicIds } })

			if (matchingTopics !== topicIds.length) {
				return res.status(400).json({
					error: 'Every topicId must reference an existing topic.',
				})
			}
		}
		const quote = {
			...req.body,
			bookId,
		}
		if (topicIds !== undefined) {
			quote.topicIds = topicIds
		}
		const result = await mongodb
			.getDb()
			.collection('Quotes')
			.updateOne({ _id: quoteId }, { $set: quote })

		if (result.matchedCount === 0) {
			return res.status(404).json({ error: 'Quote not found' })
		}

		return res.status(200).json({
			message: 'Quote updated successfully',
		})
	} catch (error) {
		return next(error)
	}
}

const deleteQuote = async (req, res, next) => {
	/*
	#swagger.tags = ['Quotes']
	#swagger.summary = 'Delete a quote'
	#swagger.parameters['id'] = {
			in: 'path',
			required: true,
			type: 'string',
			description: 'A 24-character hexadecimal MongoDB quote ID.'
	}
	#swagger.responses[200] = {
			description: 'Quote deleted successfully.',
			schema: {
					message: 'Quote deleted successfully'
			}
	}
	#swagger.responses[400] = {
			description: 'Invalid ID format.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[404] = {
			description: 'Quote not found.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[500] = {
			description: 'Unexpected database or server error.',
			schema: { $ref: '#/definitions/Error' }
	}
	*/
	try {
		const quoteId = new ObjectId(req.params.id)
		const result = await mongodb
			.getDb()
			.collection('Quotes')
			.deleteOne({ _id: quoteId })
		if (result.deletedCount === 0) {
			return res.status(404).json({ error: 'Quote not found' })
		}
		res.status(200).json({ message: 'Quote deleted successfully' })
	} catch (error) {
		return next(error)
	}
}

module.exports = {
	getAllQuotes,
	getQuoteById,
	createQuote,
	updateQuote,
	deleteQuote,
}
