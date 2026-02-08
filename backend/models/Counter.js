const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  seq: {
    type: Number,
    default: 0,
  },
  prefix: {
    type: String,
    default: '',
  },
  suffix: {
    type: String,
    default: '',
  },
});

counterSchema.statics.getNextSequence = async function (counterName, prefix = '', suffix = '') {
  const counter = await this.findOneAndUpdate(
    { name: counterName },
    { $inc: { seq: 1 }, prefix, suffix },
    { new: true, upsert: true }
  );

  return `${prefix}${counter.seq}${suffix}`;
};

module.exports = mongoose.model('Counter', counterSchema);