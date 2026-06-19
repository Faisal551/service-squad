export function resolveMongoUri(uri: string): string {
  if (!uri.startsWith('mongodb+srv://')) {
    return uri;
  }

  const direct = uri
    .replace('mongodb+srv://', 'mongodb://')
    .replace(
      '@cluster0.msasn.mongodb.net/',
      '@cluster0-shard-00-00.msasn.mongodb.net:27017,cluster0-shard-00-01.msasn.mongodb.net:27017,cluster0-shard-00-02.msasn.mongodb.net:27017/',
    );

  return direct.includes('ssl=') ? direct : `${direct}&ssl=true&authSource=admin`;
}

export default () => {
  const rawUri = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/service-squad';

  return {
    port: parseInt(process.env.PORT ?? '5000', 10),
    mongodbUri: resolveMongoUri(rawUri),
    jwt: {
      secret: process.env.JWT_SECRET ?? 'change-me',
      expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
      refreshSecret: process.env.JWT_REFRESH_SECRET ?? 'change-me-refresh',
      refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
    },
    twilio: {
      accountSid: process.env.TWILIO_ACCOUNT_SID ?? '',
      authToken: process.env.TWILIO_AUTH_TOKEN ?? '',
      fromNumber: process.env.TWILIO_FROM_NUMBER ?? '',
      skip: process.env.TWILIO_SKIP !== 'false',
      devOtp: process.env.OTP_DEV_CODE ?? '1234',
    },
    email: {
      skip: process.env.EMAIL_OTP_SKIP !== 'false',
      devOtp: process.env.OTP_DEV_CODE ?? '1234',
      smtpHost: process.env.SMTP_HOST ?? '',
      smtpPort: parseInt(process.env.SMTP_PORT ?? '587', 10),
      smtpSecure: process.env.SMTP_SECURE === 'true',
      smtpUser: process.env.SMTP_USER ?? '',
      smtpPass: process.env.SMTP_PASS ?? '',
      from: process.env.SMTP_FROM ?? 'noreply@servicesquad.com',
    },
  };
};
