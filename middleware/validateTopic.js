
const Joi = require('joi');

const topicSchema = Joi.object({
    name: Joi.string().trim().min(1).required(),
    definition: Joi.string().trim().min(1).required()
}).unknown(false);

const validateTopic = (req, res, next) => {
    const { error, value } = topicSchema.validate(req.body, {
        abortEarly: false
    });

    if (error) {
        return res.status(400).json({
            error: 'Invalid topic data.',
            details: error.details.map(detail => detail.message)
        });
    }

    req.body = value;
    next();
};

module.exports = validateTopic;
