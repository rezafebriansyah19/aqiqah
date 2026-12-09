export function createPublicController(service) {
  return {
    async listPackages() {
      return { data: await service.listPackages() };
    },
    async getPackage(request) {
      return { data: await service.getPackage(request.params.id) };
    },
    async getPackagePrices(request) {
      return { data: await service.getPackagePrices(request.params.id, request.query) };
    },
    async listGalleries(request) {
      return { data: await service.listGalleries(request.query.category) };
    },
    async listTestimonials() {
      return { data: await service.listTestimonials() };
    },
    async listFaqs() {
      return { data: await service.listFaqs() };
    },
    async listDeliveryZones() {
      return { data: await service.listDeliveryZones() };
    },
    async listPaymentMethods() {
      return { data: await service.listPaymentMethods() };
    },
    async getSettings() {
      return { data: await service.getPublicSettings() };
    },
  };
}
