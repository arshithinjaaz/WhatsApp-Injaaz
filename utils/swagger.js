const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'WhatsApp Injaaz API',
      version: '1.0.0',
      description: 'WhatsApp Broadcast API with Chatbot, Contact Management, and Message Templates',
      contact: {
        name: 'API Support',
        email: 'support@injaaz.com'
      },
      license: {
        name: 'ISC',
        url: 'https://opensource.org/licenses/ISC'
      }
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:3000',
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              example: 'Error message'
            }
          }
        },
        Contact: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            phoneNumber: { type: 'string' },
            email: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
            isActive: { type: 'boolean' },
            optedOut: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Broadcast: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            message: { type: 'string' },
            template: { type: 'string' },
            status: { type: 'string', enum: ['draft', 'scheduled', 'sending', 'completed', 'failed'] },
            totalRecipients: { type: 'number' },
            sentCount: { type: 'number' },
            deliveredCount: { type: 'number' },
            failedCount: { type: 'number' },
            scheduledAt: { type: 'string', format: 'date-time' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Template: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            category: { type: 'string', enum: ['MARKETING', 'UTILITY', 'AUTHENTICATION'] },
            language: { type: 'string' },
            status: { type: 'string', enum: ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED'] },
            components: { type: 'object' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: [
    './routes/*.js',
    './controllers/*.js',
    './server.js'
  ]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
