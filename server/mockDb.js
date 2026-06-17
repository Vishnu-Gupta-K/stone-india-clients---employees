import mongoose from 'mongoose';

/**
 * Robust Mocking System for Demo Mode
 * Patches Mongoose globally to prevent 500 errors when no DB is connected.
 */
const patchMongoose = () => {
  console.log('🧪 DEMO MODE: Initializing Global Mongoose Mock...');

  const mockQuery = (data = []) => {
    const query = Promise.resolve(data);
    query.populate = () => query;
    query.select = () => query;
    query.sort = () => query;
    query.limit = () => query;
    query.lean = () => query;
    query.exec = () => query;
    return query;
  };

  // Base Model Methods
  mongoose.Model.find = () => mockQuery([]);
  mongoose.Model.findOne = () => mockQuery(null);
  mongoose.Model.findById = () => mockQuery(null);
  mongoose.Model.findByIdAndDelete = () => Promise.resolve(null);
  mongoose.Model.findByIdAndUpdate = () => mockQuery(null);
  mongoose.Model.findOneAndUpdate = () => mockQuery(null);
  mongoose.Model.deleteOne = () => Promise.resolve({ deletedCount: 0 });
  mongoose.Model.deleteMany = () => Promise.resolve({ deletedCount: 0 });
  mongoose.Model.countDocuments = () => Promise.resolve(0);
  mongoose.Model.aggregate = () => Promise.resolve([]);
  mongoose.Model.exists = () => Promise.resolve(null);
  
  // Instance method placeholders (simplified)
  mongoose.Model.prototype.save = function() { return Promise.resolve(this); };
  
  // Static Create
  mongoose.Model.create = function(docs) {
    if (Array.isArray(docs)) return Promise.resolve(docs.map(d => ({ ...d, _id: 'mock_id' })));
    return Promise.resolve({ ...docs, _id: 'mock_id' });
  };
};

export default patchMongoose;
