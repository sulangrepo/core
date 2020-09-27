import { AxiosResponse } from 'axios';
import sulangAPI from './sulangAPI';

class AuthAPI {
  private static instance: AuthAPI;

  public static getInstance (): AuthAPI {
      if (!AuthAPI.instance) {
          AuthAPI.instance = new AuthAPI();
      }
      return AuthAPI.instance;
  }

  /**
   * Handler for validating the login credentials of a user.
   * @param email
   * @param password
   */
  public async loginUser ({
      email,
      password,
  }: {
    email: string;
    password: string;
  }): Promise<any> {
      try {
          const response: AxiosResponse<any> = await sulangAPI.PostForm(
              '/api/login',
              {
                  email,
                  password,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * Handler for validating the login credentials of a user.
   * @param accessToken
   * @param email
   * @param name
   * @param picture
   * @param fbUserId
   */
  public async loginFBUser ({
      accessToken,
      email,
      name,
      picture,
      fbUserId,
  }: {
  accessToken: string,
  email: string,
  name: string,
  picture: string,
  fbUserId: string
}): Promise<any> {
      try {
          const response: AxiosResponse<any> = await sulangAPI.PostForm(
              '/api/login/facebook',
              {
                  accessToken,
                  email,
                  name,
                  picture,
                  fbUserId,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   *  Method for directing the user to Google Authentication
   */
  public async googleAuth (): Promise<any> {
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              '/api/login/google',
              {},
          );
          return response.data;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * Callback handler to send code and state in exchange for token
   * @param code
   * @param parsedState
   */
  public async loginGoogleUSer (code: string, parsedState: string): Promise<any> {
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'POST',
              '/api/login/google',
              {
                  code,
                  state: parsedState,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * handler for logging out a user.
   */
  public async logoutUser (): Promise<any> {
      try {
          const response: AxiosResponse<any> = await sulangAPI.PostForm(
              '/api/logout',
              {},
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * Handler changing user password and re-authenticating.
   * @param email
   * @param password
   */
  public async handleUserPasswordChange ({
      email,
      oldPassword,
      newPassword,
  }: {
  email: string;
  oldPassword: string;
  newPassword: string;
}): Promise<any> {
      try {
          const response: AxiosResponse<any> = await sulangAPI.PostForm(
              '/api/passwordChange',
              {
                  email,
                  oldPassword,
                  newPassword,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }
}

export default AuthAPI.getInstance();
