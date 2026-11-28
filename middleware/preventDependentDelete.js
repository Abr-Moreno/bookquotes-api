
const { ObjectId } = require('mongodb');
const { getDb } = require('../db/connect');

const preventDependentDelete = (parentCollection, dependencies) => {
    return async (req, res, next) => {
        try {
            const { id } = req.params;

            if (!/^[a-f\d]{24}$/i.test(id || '')) {
                return res.status(400).json({
                    error: 'Invalid MongoDB ID.'
                });
            }

            const objectId = new ObjectId(id);
            const db = getDb();

            const parent = await db.collection(parentCollection)
                .findOne({ _id: objectId });

            if (!parent) {
                return res.status(404).json({
                    error: `${parentCollection} record not found.`
                });
            }

            for (const dependency of dependencies) {
                // Match BSON ObjectIds and legacy string IDs.
                const count = await db.collection(dependency.collection)
                    .countDocuments({
                        [dependency.field]: {
                            $in: [objectId, objectId.toHexString()]
                        }
                    });

                if (count > 0) {
                    return res.status(409).json({
                        error: 'Cannot delete a referenced record.',
                        referencedBy: dependency.collection,
                        dependentCount: count
                    });
                }
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};

module.exports = preventDependentDelete;
