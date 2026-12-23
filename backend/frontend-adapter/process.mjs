import {getSession,sameToken,rateLimit} from './session.mjs';
import settings from '../config/backend.mjs';
import {createForwarder} from './shared-forwarder.mjs';
export default createForwarder({getSession,sameToken,rateLimit,settings,
  getServiceToken:()=>process.env[settings.otpRequired?'MBA_OTP_API_TOKEN':'MBA_DIRECT_API_TOKEN']});
