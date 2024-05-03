import { AxiosResponse } from 'axios';
import sulangAPI from './sulangAPI';
import { CardStructure } from '../entities/API';

class WordActionsAPI {
  private static instance: WordActionsAPI;

  public static getInstance (): WordActionsAPI {
      if (!WordActionsAPI.instance) {
          WordActionsAPI.instance = new WordActionsAPI();
      }
      return WordActionsAPI.instance;
  }

  /**
   * Create a wordAction provided the correct parameters
   * @param userId
   * @param word
   */
  public async createWordAction ({
      userId,
      word,
  }: {
    userId: number;
    word: CardStructure;
  }): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'POST',
              `/api/wordActions/users/${userId}/words`,
              {
                  word,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * Fetch a word action for a particular user
   * @param wordId
   * @param userId
   */
  public async fetchWordAction (
      wordId: number,
      userId: number,
  ): Promise<any> {
      try {
          await sulangAPI.setAuthCredentials();
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              `/api/wordActions/users/${userId}/words/${wordId}`,
              {},
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * Fetch all word actions for a particular user
   * @param wordId
   * @param userId
   */
  public async fetchwordActions (
      userId: number,
  ): Promise<any> {
      try {
          await sulangAPI.setAuthCredentials();
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              `/api/wordActions/users/${userId}`,
              {},
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   *
   * @param wordId
   * @param userId
   */

  public async updateWordAction ({
      userId,
      wordId,
      favorited,
  }: {
    userId: number;
    wordId: number;
    favorited: boolean;
  }): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'PATCH',
              `/api/wordActions/${wordId}/users/${userId}`,
              {
                  favorited,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }
}

export default WordActionsAPI.getInstance();
