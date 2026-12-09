export function createHealthController(service) {
  return {
    getLive() {
      return service.getLiveness();
    },
    async getReady(_request, reply) {
      const result = await service.getReadiness();
      if (result.status !== 'ok') return reply.code(503).send(result);
      return result;
    },
  };
}
