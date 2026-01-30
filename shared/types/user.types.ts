export enum UserRole {
    CUSTOMER = 'customer',
    IWORKBENCH = 'iworkbench',
}

export interface IUser {
    _id: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface IUserSignup {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: UserRole;
}

export interface IUserLogin {
    email: string;
    password: string;
}

export interface IAuthResponse {
    user: Omit<IUser, 'password'>;
    accessToken: string;
    refreshToken?: string;
}

export interface IJWTPayload {
    userId: string;
    email: string;
    role: UserRole;
}
