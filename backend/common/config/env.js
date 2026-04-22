const path = require('path');
const dotenv = require('dotenv');

dotenv.config({
  path: path.resolve(__dirname, '../../.env'),
  override: true
});

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'changeme',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  defaultCurrencyCode: process.env.DEFAULT_CURRENCY_CODE || 'INR',
  defaultCurrencySymbol: process.env.DEFAULT_CURRENCY_SYMBOL || 'Rs',
  facebookGraphVersion: process.env.FACEBOOK_GRAPH_VERSION || 'v22.0',
  facebookPageId: process.env.FACEBOOK_PAGE_ID,
  facebookPageAccessToken: process.env.FACEBOOK_PAGE_ACCESS_TOKEN,
  instagramBusinessAccountId: process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID
};
