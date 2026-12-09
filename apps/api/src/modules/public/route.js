import { createPublicService } from './service.js';
import { createPublicController } from './controller.js';

export function registerPublicRoutes(api, ctx) {
  const service = createPublicService(ctx);
  const controller = createPublicController(service);

  api.get('/packages', controller.listPackages);
  api.get('/packages/:id', controller.getPackage);
  api.get('/packages/:id/prices', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          childGender: { type: 'string', enum: ['male', 'female'] },
          sheepType: { type: 'string', enum: ['betina', 'jantan'] },
        },
        additionalProperties: false,
      },
    },
  }, controller.getPackagePrices);

  api.get('/galleries', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          category: { type: 'string', maxLength: 30 },
        },
        additionalProperties: false,
      },
    },
  }, controller.listGalleries);

  api.get('/testimonials', controller.listTestimonials);
  api.get('/faqs', controller.listFaqs);
  api.get('/delivery-zones', controller.listDeliveryZones);
  api.get('/payment-methods', controller.listPaymentMethods);
  api.get('/settings', controller.getSettings);
}
