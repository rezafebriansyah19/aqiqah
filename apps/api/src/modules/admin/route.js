import { registerAdminAuth } from './auth.js';
import { registerAdminDashboard } from './dashboard.js';
import { registerAdminOrders } from './orders.js';
import { registerAdminCatalog } from './catalog.js';
import { registerAdminPayments } from './payments.js';
import { registerAdminContent } from './content.js';
import { registerAdminSettings } from './settings.js';
import { registerAdminUsers } from './users.js';

export function registerAdminRoutes(admin, ctx) {
  registerAdminAuth(admin, ctx);
  registerAdminDashboard(admin, ctx);
  registerAdminOrders(admin, ctx);
  registerAdminCatalog(admin, ctx);
  registerAdminPayments(admin, ctx);
  registerAdminContent(admin, ctx);
  registerAdminSettings(admin, ctx);
  registerAdminUsers(admin, ctx);
}
