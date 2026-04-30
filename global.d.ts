import { Server } from "socket.io";

declare global {
  var io: Server | undefined;
}

declare namespace NodeJS {
  interface ProcessEnv {
    DATABASE_URL: string;
    NEXTAUTH_SECRET: string;
  }
}

declare module "xss" {
  interface XssOptions {
    whiteList?: Record<string, string[]>;
    stripIgnoredTag?: boolean;
  }

  export default function xss(content: string, options?: XssOptions): string;
}
