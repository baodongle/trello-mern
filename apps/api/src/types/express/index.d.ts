declare namespace Express {
  export interface Request {
    jwtDecoded?: any // eslint-disable-line @typescript-eslint/no-explicit-any
  }
}
