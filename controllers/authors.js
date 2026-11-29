const mongodb = require('../db/connect')
const ObjectId = require('mongodb').ObjectId

const getAllAuthors = async (req, res, next) => {
	try {
		const authors = await mongodb.getDb().collection('Authors').find().toArray()
		return res.status(200).json(authors)
	} catch (error) {
		return next(error)
	}
}

const getAuthorById = async (req, res, next) => {
	try {
		const authorId = new ObjectId(req.params.id)
		const author = await mongodb
			.getDb()
			.collection('Authors')
			.findOne({ _id: authorId })

		if (!author) {
			return res.status(404).json({ error: 'Author not found.' })
		}

		return res.status(200).json(author)
	} catch (error) {
		return next(error)
	}
}

const createAuthor = async (req, res, next) => {
	/*
	#swagger.parameters['body'] = {
		in: 'body',
		required: true,
		description: 'The author to create.',
		schema: { $ref: '#/definitions/Author' }
	}
	#swagger.responses[400] = {
		description: 'Invalid author data or a referenced topic does not exist.',
		schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[500] = {
		description: 'Unable to create the author or an unexpected server error.',
		schema: { $ref: '#/definitions/Error' }
	}
	*/
	try {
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

		const author = {
			name: req.body.name,
			birthplace: req.body.birthplace,
			birthDate: req.body.birthDate,
			deathDate: req.body.deathDate,
		}
		if (topicIds !== undefined) {
			author.topicIds = topicIds
		}
		const response = await mongodb
			.getDb()
			.collection('Authors')
			.insertOne(author)

		if (!response.acknowledged) {
			return res.status(500).json({ error: 'Unable to create the author.' })
		}
		return res.status(201).json(response)
	} catch (error) {
		return next(error)
	}
}

const updateAuthor = async (req, res, next) => {
	/*
	#swagger.parameters['body'] = {
		in: 'body',
		required: true,
		description: 'The author to update. Omit topicIds to keep the current topics, or send an empty array to clear them.',
		schema: { $ref: '#/definitions/Author' }
	}
	#swagger.responses[200] = {
		description: 'Author updated successfully.',
		schema: { $ref: '#/definitions/Message' }
	}
	#swagger.responses[400] = {
		description: 'Invalid author ID, invalid author data, or a referenced topic does not exist.',
		schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[404] = {
		description: 'Author not found.',
		schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[500] = {
		description: 'Unexpected database or server error.',
		schema: { $ref: '#/definitions/Error' }
	}
	*/
	try {
		const userId = new ObjectId(req.params.id)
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
		const author = req.body
		if (topicIds !== undefined) {
			author.topicIds = topicIds
		}
		const result = await mongodb
			.getDb()
			.collection('Authors')
			.updateOne({ _id: userId }, { $set: author })
		if (result.matchedCount === 0) {
			return res.status(404).json({ error: 'Author not found' })
		}
		res.status(200).json({ message: 'Author updated successfully' })
	} catch (error) {
		return next(error)
	}
}

const deleteAuthor = async (req, res, next) => {
	try {
		const authorId = new ObjectId(req.params.id)
		const result = await mongodb
			.getDb()
			.collection('Authors')
			.deleteOne({ _id: authorId })

		if (result.deletedCount === 0) {
			return res.status(404).json({ error: 'Author not found.' })
		}

		return res.status(200).json({ message: 'Author deleted successfully' })
	} catch (error) {
		return next(error)
	}
}

module.exports = {
	getAllAuthors,
	getAuthorById,
	createAuthor,
	updateAuthor,
	deleteAuthor,
}
