export function createHealthService(repository) {
  return {
    getLiveness() {
      return { status: 'ok', service: 'api' };
    },
    async getReadiness() {
      const database = await repository.checkDatabase();
      return {
        status: database ? 'ok' : 'not_ready',
        service: 'api',
        database: database ? 'ok' : 'unavailable',
      };
    },
  };
}
