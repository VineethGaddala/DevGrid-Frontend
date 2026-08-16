export interface authResponse {
  accessToken: string | null,
  message: string;
  token: string;
  user: {
    id: string;
    fullName: string;
    email: string;
  };
}