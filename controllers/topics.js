const mongodb = require('../db/connect')
const ObjectId = require('mongodb').ObjectId

const getAllTopics = async (req, res, next) => {
	/*
	#swagger.responses[200] = {
		description: 'All topics.',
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
	/* #swagger.parameters['body'] = {
  in: 'body',
  required: true,
  description: 'The topic to create.',
  schema: { $ref: '#/definitions/Topic' }
	
} */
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
	/* #swagger.parameters['body'] = {
  in: 'body',
  required: true,
  description: 'The topic to update.',
  schema: { $ref: '#/definitions/Topic' }
	
} */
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
