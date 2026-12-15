import Router from 'router';
import { API_URLS } from '../constants/index.js';
import { authController } from '../controllers/index.js';
import { requireAuth, zodValidatorMiddleware } from '../middlewares/index.js';
import {
  changePasswordSchema,
  forgetPasswordSchema,
  resetPasswordSchema,
  sendVerificationEmailSchema,
  signInEmailSchema,
  signUpSchema,
  verifyEmailSchema,
} from '../schemas/index.js';

const authRouter = Router();

authRouter.post(
  API_URLS.SIGNUP_EMAIL,
  zodValidatorMiddleware(signUpSchema),
  authController.authHandler
);

authRouter.post(
  API_URLS.SIGNIN_EMAIL,
  zodValidatorMiddleware(signInEmailSchema),
  authController.authHandler
);

authRouter.post(
  API_URLS.FORGET_PASSWORD,
  zodValidatorMiddleware(forgetPasswordSchema),
  authController.authHandler
);

authRouter.post(
  API_URLS.RESET_PASSWORD,
  zodValidatorMiddleware(resetPasswordSchema),
  authController.authHandler
);

authRouter.post(
  API_URLS.CHANGE_PASSWORD,
  requireAuth,
  zodValidatorMiddleware(changePasswordSchema),
  authController.authHandler
);

authRouter.post(
  API_URLS.SEND_VERIFICATION_EMAIL,
  zodValidatorMiddleware(sendVerificationEmailSchema),
  authController.authHandler
);

authRouter.get(
  API_URLS.VERIFY_EMAIL,
  zodValidatorMiddleware(verifyEmailSchema),
  authController.authHandler
);

authRouter.get(API_URLS.ME, requireAuth, authController.authMe);

authRouter.use(authController.authHandler);

export { authRouter };
