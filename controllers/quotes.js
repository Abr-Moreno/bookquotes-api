const mongodb = require('../db/connect')
const ObjectId = require('mongodb').ObjectId

const getAllQuotes = async (req, res, next) => {
	/*
	#swagger.responses[200] = {
		description: 'All quotes.',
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
	/* #swagger.parameters['body'] = {
  in: 'body',
  required: true,
  description: 'The quote to create.',
  schema: { $ref: '#/definitions/Quote' }
	
} */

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
	/* #swagger.parameters['body'] = {
  in: 'body',
  required: true,
  description: 'The quote to update.',
  schema: { $ref: '#/definitions/Quote' }
	
} */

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
