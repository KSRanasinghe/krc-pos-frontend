export interface UserReq {
  username: string;
  password: string;
}

export interface UserRes {
  uuid: string;
  username: string;
  createdAt: string;
}


export interface AuthRes {
  accessToken: string;
  refreshToken: string;
  user: UserRes;
}