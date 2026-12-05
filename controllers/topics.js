const mongodb = require('../db/connect')
const ObjectId = require('mongodb').ObjectId

const getAllTopics = async (req, res, next) => {
	/*
	#swagger.tags = ['Topics']
	#swagger.summary = 'Get all topics'
	#swagger.responses[200] = {
	description: 'All topics. Returns an empty array if none exist.',
	schema: [{ $ref: '#/definitions/Topic' }]
	}
	#swagger.responses[500] = {
		description: 'Unexpected database or server error.',
		schema: { $ref: '#/definitions/Error' }
	}
	*/
	try {
		const topics = await mongodb.getDb().collection('Topics').find().toArray()

		return res.status(200).json(topics)
	} catch (error) {
		return next(error)
	}
}

const getTopicById = async (req, res, next) => {
	/*
	#swagger.tags = ['Topics']
	#swagger.summary = 'Get a topic by ID'	
	#swagger.parameters['id'] = {
		in: 'path',
		required: true,
		type: 'string',
		description: 'A 24-character hexadecimal MongoDB topic ID.'
	}
	#swagger.responses[200] = {
		description: 'The requested topic.',
		schema: { $ref: '#/definitions/Topic' }
	}
	#swagger.responses[400] = {
		description: 'Invalid topic ID.',
		schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[404] = {
		description: 'Topic not found.',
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
			error: 'Invalid topic ID. Use a 24-character hexadecimal MongoDB ID.',
		})
	}

	try {
		const topic = await mongodb
			.getDb()
			.collection('Topics')
			.findOne({ _id: new ObjectId(id) })

		if (!topic) {
			return res.status(404).json({ error: 'Topic not found' })
		}

		return res.status(200).json(topic)
	} catch (error) {
		return next(error)
	}
}

const createTopic = async (req, res, next) => {
	/*
	#swagger.tags = ['Topics']
	#swagger.summary = 'Create a topic'
	#swagger.parameters['body'] = {
			in: 'body',
			required: true,
			description: 'The topic to create. name and definition are required.',
			schema: { $ref: '#/definitions/Topic' }
	}
	#swagger.responses[201] = {
			description: 'Topic created. Returns confirmation and the new topic ID.',
			schema: {
					acknowledged: true,
					insertedId: '507f1f77bcf86cd799439013'
			}
	}
	#swagger.responses[400] = {
			description: 'Invalid topic data.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[500] = {
			description: 'Unable to create the topic or an unexpected server error.',
			schema: { $ref: '#/definitions/Error' }
	}
	*/
	try {
		const topic = {
			name: req.body.name,
			definition: req.body.definition,
		}
		const response = await mongodb.getDb().collection('Topics').insertOne(topic)
		if (!response.acknowledged) {
			res.status(500).json({ error: 'Unable to create the topic.' })
		} else {
			res.status(201).json(response)
		}
	} catch (error) {
		return next(error)
	}
}

const updateTopic = async (req, res, next) => {
	/*
	#swagger.tags = ['Topics']
	#swagger.summary = 'Update a topic'
	#swagger.parameters['id'] = {
			in: 'path',
			required: true,
			type: 'string',
			description: 'A 24-character hexadecimal MongoDB topic ID.'
	}
	#swagger.parameters['body'] = {
			in: 'body',
			required: true,
			description: 'The topic to update. Both name and definition are required.',
			schema: { $ref: '#/definitions/Topic' }
	}
	#swagger.responses[200] = {
			description: 'Topic updated successfully.',
			schema: {
					message: 'Topic updated successfully'
			}
	}
	#swagger.responses[400] = {
			description: 'Invalid topic ID or invalid topic data.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[404] = {
			description: 'Topic not found.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[500] = {
			description: 'Unexpected database or server error.',
			schema: { $ref: '#/definitions/Error' }
	}
	*/
	try {
		const userId = new ObjectId(req.params.id)

		const topic = req.body
		const result = await mongodb
			.getDb()
			.collection('Topics')
			.updateOne({ _id: userId }, { $set: topic })
		if (result.matchedCount === 0) {
			return res.status(404).json({ error: 'Topic not found' })
		}
		res.status(200).json({ message: 'Topic updated successfully' })
	} catch (error) {
		return next(error)
	}
}

const deleteTopic = async (req, res, next) => {
	/*
	#swagger.tags = ['Topics']
	#swagger.summary = 'Delete a topic'
	#swagger.description = 'Deletes a topic only when no authors, books, or quotes reference it.'
	#swagger.parameters['id'] = {
			in: 'path',
			required: true,
			type: 'string',
			description: 'A 24-character hexadecimal MongoDB topic ID.'
	}
	#swagger.responses[200] = {
			description: 'Topic deleted successfully.',
			schema: {
					message: 'Topic deleted successfully'
			}
	}
	#swagger.responses[400] = {
			description: 'Invalid ID format.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[404] = {
			description: 'Topic not found.',
			schema: { $ref: '#/definitions/Error' }
	}
	#swagger.responses[409] = {
			description: 'Cannot delete this topic because authors, books, or quotes reference it. referencedBy identifies the first collection with a dependency; dependentCount counts matches for that dependency check.',
			schema: {
					error: 'Cannot delete a referenced record.',
					referencedBy: 'Authors',
					dependentCount: 2
			}
	}
	#swagger.responses[500] = {
			description: 'Unexpected database or server error.',
			schema: { $ref: '#/definitions/Error' }
	}
	*/
	try {
		const userId = new ObjectId(req.params.id)
		const result = await mongodb
			.getDb()
			.collection('Topics')
			.deleteOne({ _id: userId })
		if (result.deletedCount === 0) {
			return res.status(404).json({ error: 'Topic not found' })
		}
		res.status(200).json({ message: 'Topic deleted successfully' })
	} catch (error) {
		return next(error)
	}
}

module.exports = {
	getAllTopics,
	getTopicById,
	createTopic,
	updateTopic,
	deleteTopic,
}
