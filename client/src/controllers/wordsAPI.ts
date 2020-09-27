import { AxiosResponse } from 'axios';
import sulangAPI from './sulangAPI';

class WordsAPI {
  private static instance: WordsAPI;

  public static getInstance (): WordsAPI {
      if (!WordsAPI.instance) {
          WordsAPI.instance = new WordsAPI();
      }
      return WordsAPI.instance;
  }

  /**
   * Create a word provided the correct parameters
   * @param english
   * @param hiragana
   * @param definition
   * @param definitionNative
   */
  public async createWord ({
      english,
      hiragana,
      definition,
      definitionNative,
  }: {
    english: string;
    hiragana: string;
    definition: string;
    definitionNative: string;
  }): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'POST',
              '/api/words',
              {
                  english,
                  hiragana,
                  definition,
                  definitionNative,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * Fetch all words with various filtering options
   * @param category
   * @param popularity
   * @param coverage
   */
  public async fetchWordsWithFilter (
      category?: string,
      coverage?: string,
      phrase?: string,
  ): Promise<any> {
      try {
          await sulangAPI.setAuthCredentials();
          let constructedURL = '/api/words';
          if (category) {
              constructedURL += `?classification=${category}`;
          }
          if (phrase) {
              if (constructedURL.includes('?')) {
                  constructedURL += `&category=${phrase}`;
              } else {
                  constructedURL += `?category=${phrase}`;
              }
          }
          if (coverage) {
              if (constructedURL.includes('?')) {
                  constructedURL += `&coverage=${coverage}`;
              } else {
                  constructedURL += `?coverage=${coverage}`;
              }
          }
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              constructedURL,
              {},
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  public async fetchWordsWithKeywordSearch (
      nativeLanguage: string,
      learningLanguage: string,
      search: string,
  ): Promise<any> {
      try {
          await sulangAPI.setAuthCredentials();
          const constructedURL = `/api/search?nativeLanguage=${nativeLanguage}&learningLanguage=${learningLanguage}&search=${search}`;
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              constructedURL,
              {},
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * handler for fetching a single word.
   * @param wordId
   */
  public async fetchWord (wordId: number): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              `/api/words/${wordId}`,
              {},
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * Handler for the deletion of a word
   * @param wordId
   */
  public async deleteWord (wordId: number): Promise<any> {
      await sulangAPI.setAuthCredentials();
      const response: AxiosResponse<any> = await sulangAPI.request(
          'DELETE',
          `/api/words/${wordId}`,
          {},
      );
      return response;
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

  public async updateWord ({
      category,
      classification,
      coverage,
      definitionEnglish,
      definitionJapanese,
      english,
      hiragana,
      id,
      image,
      katakana,
      popularity,
      romanji,
      favorited,
  }: {
    category?: string;
    classification?: string;
    coverage?: string;
    definitionEnglish?: string;
    definitionJapanese?: string;
    english?: string;
    hiragana?: string;
    image?: string;
    katakana?: string;
    popularity?: string;
    romanji?: string;
    favorited?: boolean;
    id: number;
  }): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'PATCH',
              `/api/words/${id}`,
              {
                  category,
                  classification,
                  coverage,
                  definitionEnglish,
                  definitionJapanese,
                  english,
                  hiragana,
                  image,
                  katakana,
                  popularity,
                  romanji,
                  id,
                  favorited,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }
}

export default WordsAPI.getInstance();
