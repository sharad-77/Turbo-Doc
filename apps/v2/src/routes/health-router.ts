import Router from 'router';
import { healthController } from '../controllers/index.js';

const healthRouter = Router();

healthRouter.get('/health', healthController.health);
healthRouter.get('/health/live', healthController.live);
healthRouter.get('/health/ready', healthController.ready);

export { healthRouter };
