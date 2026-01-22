const Joi = require('joi');

exports.registerSchema = Joi.object({
  username: Joi.string().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

exports.loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

exports.contactSchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  phoneNumber: Joi.string().pattern(/^[0-9]{10,15}$/).required(),
  email: Joi.string().email().optional(),
  tags: Joi.array().items(Joi.string().hex().length(24)).optional()
});

exports.broadcastSchema = Joi.object({
  name: Joi.string().max(100).optional(),
  message: Joi.string().min(1).max(4096).required(),
  contactIds: Joi.array().items(Joi.string().hex().length(24)).optional(),
  tagIds: Joi.array().items(Joi.string().hex().length(24)).optional()
}).or('contactIds', 'tagIds');

exports.tagSchema = Joi.object({
  name: Joi.string().min(1).max(50).required(),
  description: Joi.string().max(200).optional(),
  color: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).optional()
});

exports.ticketSchema = Joi.object({
  contactId: Joi.string().hex().length(24).required(),
  subject: Joi.string().min(1).max(200).required(),
  description: Joi.string().min(1).max(2000).required(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
  category: Joi.string().max(50).optional()
});
