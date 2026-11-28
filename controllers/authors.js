const mongodb = require('../db/connect')
const ObjectId = require('mongodb').ObjectId

const getAllAuthors = async (req, res, next) => {
	const results = await mongodb.getDb().collection('Authors').find()
	results.toArray().then((lists) => {
		res.setHeader('Content-Type', 'application/json')
		res.status(200).json(lists)
	})
}

const getAuthorById = async (req, res, next) => {
	const authorId = new ObjectId(req.params.id)
	const result = await mongodb
		.getDb()
		.collection('Authors')
		.find({ _id: authorId })
	result.toArray().then((lists) => {
		res.setHeader('Content-Type', 'application/json')
		res.status(200).json(lists[0])
	})
}

const createAuthor = async (req, res) => {
	/* #swagger.parameters['body'] = {
  in: 'body',
  required: true,
  description: 'The author to create.',
  schema: { $ref: '#/definitions/Author' }
	
} */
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
		console.error('Error creating author:', error)

		return res.status(500).json({
			error: 'An unexpected error occurred while creating the author.',
		})
	}
}

const updateAuthor = async (req, res) => {
	/* #swagger.parameters['body'] = {
  in: 'body',
  required: true,
  description: 'The author to update.',
  schema: { $ref: '#/definitions/Author' }
	
} */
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
			return res.status(404).json({ message: 'Author not found' })
		}
		res.status(200).json({ message: 'Author updated successfully' })
	} catch (error) {
		console.error('Error updating author:', error)

		return res.status(500).json({
			error: 'An unexpected error occurred while updating the author.',
		})
	}
}

const deleteAuthor = async (req, res) => {
	const userId = new ObjectId(req.params.id)
	const result = await mongodb
		.getDb()
		.collection('Authors')
		.deleteOne({ _id: userId })
	if (result.deletedCount === 0) {
		return res.status(404).json({ message: 'Author not found' })
	}
	res.status(200).json({ message: 'Author deleted successfully' })
}

module.exports = {
	getAllAuthors,
	getAuthorById,
	createAuthor,
	updateAuthor,
	deleteAuthor,
}
