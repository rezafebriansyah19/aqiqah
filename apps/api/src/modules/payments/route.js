import { createPaymentService } from './service.js';
import { createPaymentController } from './controller.js';

export function registerPaymentRoutes(api, ctx) {
  const service = createPaymentService(ctx);
  const controller = createPaymentController(service);

  api.post('/payments/upload', {
    config: { rateLimit: { max: 15, timeWindow: '15 minutes' } },
  }, controller.uploadProof);
}
