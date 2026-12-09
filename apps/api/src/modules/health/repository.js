export function createHealthRepository(database) {
  return {
    async checkDatabase() {
      if (!database || typeof database.authenticate !== 'function') return false;
      try {
        await database.authenticate();
        return true;
      } catch {
        return false;
      }
    },
  };
}
