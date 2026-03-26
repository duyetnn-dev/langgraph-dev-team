/* eslint-disable @typescript-eslint/no-explicit-any */
export type CommonObjectType = Record<string, any>;

export interface Userinterface {
  id: string;
  fullName: string;
  email: string;
  avatar?: string;
  phone?: string;
}

export interface AuthInterface {
  userProfile: Userinterface | null;
  access_token: string | null;
  refresh_token: string | null;
}

export interface LoginPayloadProps {
  email: string;
  password: string;
  userType: number;
}

export interface RegisterPayloadProps extends LoginPayloadProps {
  fullName: string;
}

export interface RegisterFormValues extends RegisterPayloadProps {
  _confirmPassword: string;
}