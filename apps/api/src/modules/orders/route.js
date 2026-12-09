import { createOrderService } from './service.js';
import { createOrderController } from './controller.js';

const createOrderSchema = {
  body: {
    type: 'object',
    required: [
      'customerName',
      'customerPhone',
      'address',
      'district',
      'city',
      'deliveryDate',
      'packageId',
      'childGender',
      'sheepType',
      'boxCount',
      'confirmed',
    ],
    properties: {
      customerName: { type: 'string', minLength: 2, maxLength: 120 },
      customerPhone: { type: 'string', minLength: 9, maxLength: 24 },
      customerEmail: { type: 'string', maxLength: 190 },
      childName: { type: 'string', maxLength: 120 },
      address: { type: 'string', minLength: 8, maxLength: 1000 },
      district: { type: 'string', minLength: 2, maxLength: 120 },
      city: { type: 'string', minLength: 2, maxLength: 120 },
      postalCode: { type: 'string', maxLength: 10 },
      deliveryZoneId: { anyOf: [{ type: 'integer', minimum: 1 }, { type: 'null' }] },
      deliveryDate: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
      packageId: { type: 'integer', minimum: 1 },
      childGender: { type: 'string', enum: ['male', 'female'] },
      sheepType: { type: 'string', enum: ['betina', 'jantan'] },
      boxCount: { type: 'integer', minimum: 1 },
      notes: { type: 'string', maxLength: 1000 },
      confirmed: { type: 'boolean' },
    },
    additionalProperties: false,
  },
};

export function registerOrderRoutes(api, ctx) {
  const service = createOrderService(ctx);
  const controller = createOrderController(service);

  api.post('/orders', {
    schema: createOrderSchema,
    config: { rateLimit: { max: 20, timeWindow: '15 minutes' } },
  }, controller.createOrder);

  api.get('/orders/:orderNumber', {
    config: { rateLimit: { max: 60, timeWindow: '5 minutes' } },
  }, controller.getOrder);

  api.get('/orders/:orderNumber/tracking', {
    config: { rateLimit: { max: 40, timeWindow: '5 minutes' } },
  }, controller.getTracking);

  api.post('/orders/:orderNumber/review', {
    config: { rateLimit: { max: 15, timeWindow: '15 minutes' } },
  }, controller.submitReview);
}
