import { AxiosResponse } from 'axios';
import sulangAPI from './sulangAPI';
import { UserActions } from '../entities/API';

class UserAPI {
  private static instance: UserAPI;

  public static getInstance (): UserAPI {
      if (!UserAPI.instance) {
          UserAPI.instance = new UserAPI();
      }
      return UserAPI.instance;
  }

  /**
   * Create a word provided the correct parameters
   * @param name
   * @param email
   * @param password
   */
  public async createUser ({
      name,
      email,
      password,
  }: {
    name: string;
    email: string;
    password: string;
  }): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.PostForm(
              '/api/users',
              {
                  name,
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
   * handler for fetching a single user by id.
   * @param userId
   */
  public async fetchUser (userId: number): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              `/api/users/${userId}`,
              {},
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * handler for fetching a single user by email.
   * @param userEmail
   */
  public async fetchUserByEmail (userEmail: string): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              `/api/user/${userEmail}`,
              {},
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   *
   * @param english
   * @param hiragana
   * @param katakana
   * @param category
   * @param classification
   * @param coverage
   * @param definition
   * @param definitionNative
   * @param id
   * @param image
   * @param popularity
   * @param romanji
   */

  public async updateUser ({
      age,
      name,
      country,
      gender,
      learning,
      native,
      username,
      suspended,
      userActions,
      fbUserId,
      fbAccessToken,
      wordFlipGamesRemaining,
      increaseAudioPlays,
      tourComplete,
      id,

  }: {
    age?: number;
    name?: string;
    country?: number;
    gender?: string;
    learning?: Array<string>;
    native?: string;
    nativeUpdated?: boolean;
    username?: string;
    suspended?: boolean;
    userActions?: Array<UserActions>;
    fbUserId?: string;
    fbAccessToken?: string;
    wordFlipGamesRemaining?: number;
    increaseAudioPlays?: boolean;
    tourComplete?: boolean;
    id: number;
  }): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'PATCH',
              `/api/users/${id}`,
              {
                  age,
                  name,
                  country,
                  gender,
                  learning,
                  native,
                  username,
                  suspended,
                  userActions,
                  fbUserId,
                  fbAccessToken,
                  wordFlipGamesRemaining,
                  increaseAudioPlays,
                  tourComplete,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * handler for fetching a single user by email.
   * @param userEmail
   */
  public async checkUsernameAvailability ({ username, id }: { id: number, username: string;}): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'POST',
              `/api/users/${id}`,
              {
                  username,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * handler for uploading a profile image
   * @param profileImage
   * @param id
   */
  public async uploadProfileImage ({ profileImage, id }: { id: number, profileImage: any;}): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'POST',
              `/api/users/${id}/image`,
              {
                  profileImage,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * handler for uploading a profile image
   * @param id
   */
  public async retrieveProfileImage ({ id }: { id: number}): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              `/api/users/${id}/image`,
              {},
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * handler for unsubscribing from the email list
   * @param token
   */
  public async unsubscribeUserFromEmails (token: string): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.PostForm(
              '/api/emailUnsubscribe',
              {
                  token,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

}

export default UserAPI.getInstance();
