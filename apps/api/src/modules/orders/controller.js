function extractToken(request) {
  return request.query?.token || request.headers['x-tracking-token'] || '';
}

export function createOrderController(service) {
  return {
    async createOrder(request, reply) {
      const result = await service.createOrder(request.body);
      return reply.code(201).send({ data: result });
    },
    async getOrder(request) {
      const result = await service.getOrderByNumber(request.params.orderNumber, extractToken(request));
      return { data: result };
    },
    async getTracking(request) {
      const result = await service.getTracking(request.params.orderNumber, extractToken(request));
      return { data: result };
    },
    async submitReview(request, reply) {
      let fields = {};
      let file = null;

      if (request.isMultipart()) {
        for await (const part of request.parts()) {
          if (part.type === 'file') {
            const chunks = [];
            for await (const chunk of part.file) chunks.push(chunk);
            const buf = Buffer.concat(chunks);
            if (buf.length > 0) {
              file = {
                mimetype: part.mimetype,
                filename: part.filename,
                file: { truncated: part.file.truncated },
                toBuffer: async () => buf,
              };
            }
          } else {
            fields[part.fieldname] = part.value;
          }
        }
      } else {
        fields = request.body || {};
      }

      const token = fields.token || extractToken(request);
      const result = await service.submitReview({
        orderNumber: request.params.orderNumber,
        token,
        fields,
        file,
      });
      return reply.code(201).send({ data: result });
    },
  };
}
