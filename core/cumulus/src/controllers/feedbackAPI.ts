import { AxiosResponse } from 'axios';
import sulangAPI from './sulangAPI';

class FeedbackAPI {
  private static instance: FeedbackAPI;

  public static getInstance (): FeedbackAPI {
      if (!FeedbackAPI.instance) {
          FeedbackAPI.instance = new FeedbackAPI();
      }
      return FeedbackAPI.instance;
  }

  public async createNewWordFeedback ({
      userId,
      suggestedWord,
      suggestedDefNative,
  }: { userId: number, suggestedWord: string, suggestedDefNative: string}): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.PostForm(
              '/api/feedback/new',
              {
                  userId,
                  suggestedWord,
                  suggestedDefNative,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  public async createTargetedWordFeedback ({
      userId,
      wordId,
      suggestedWord,
      suggestedDefNative,
  }: { userId, wordId: number, suggestedWord, suggestedDefNative: string}): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'POST',
              '/api/feedback/targeted',
              {
                  userId,
                  wordId,
                  suggestedWord,
                  suggestedDefNative,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

}
export default FeedbackAPI.getInstance();
