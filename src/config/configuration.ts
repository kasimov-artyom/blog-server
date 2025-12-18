export type ServerConfiguration = {
  port: number;
  secretKey: string;
  database: DatabaseConfiguration;
  auth: AuthConfiguration;
}

export type DatabaseConfiguration = {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  synchronize: boolean;
}

export type AuthConfiguration = {
  jwtSecret: string;
  accessTokenExpire: number;
  refreshTokenExpire: number;
}

export default function(): ServerConfiguration {
  return ({
    port: Number(process.env.PORT) || 3000,
    secretKey: process.env.SECRET_KEY,
    database: {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      synchronize: process.env.DB_SYNCHRONIZE === 'true',
    },
    auth: {
      jwtSecret: process.env.JWT_SECRET,
      accessTokenExpire: Number(process.env.ACCESS_TOKEN_EXPIRE),
      refreshTokenExpire: Number(process.env.REFRESH_TOKEN_EXPIRE),
    },
  });
};
