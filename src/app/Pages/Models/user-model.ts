export class UserModel {
    userId:string;
    userName:string;
    fullName:string;
    password:string;
    token:string;
    refreshToken:string;
}

export interface CopyComponentsResponse {
  status: boolean;
  message: string;
}