import { AxiosResponse } from 'axios';
import sulangAPI from './sulangAPI';
import { CardStructure, WordAccuracyScore } from '../entities/API';

class PlaylistsAPI {
  private static instance: PlaylistsAPI;

  public static getInstance (): PlaylistsAPI {
      if (!PlaylistsAPI.instance) {
          PlaylistsAPI.instance = new PlaylistsAPI();
      }
      return PlaylistsAPI.instance;
  }

  /**
   * Create a playlist provided the correct parameters
   * @param userId
   * @param name
   * @param wordSet
   */
  public async createPlaylist ({
      userId,
      name,
      wordSet,
  }: {
    userId: number;
    name: string;
    wordSet: Array<CardStructure>;
  }): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'POST',
              '/api/playlists',
              {
                  userId,
                  name,
                  wordSet,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * handler for fetching a single playlist by id.
   * @param playlistId
   */
  public async fetchPlaylist (playlistId: number): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              `/api/playlists/${playlistId}`,
              {},
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * handler for fetching a single playlist by id.
   * @param playlistId
   * @param userId
   */
  public async findUserPlaylists (userId: number): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              `/api/users/${userId}/playlists`,
              {},
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * handler for fetching all playlists (PREMIUM)
   */
  public async findAllPlaylists (): Promise<any> {
      await sulangAPI.setAuthCredentials();
      //   TODO: Add FE Block if not premium
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              '/api/playlists',
              {},
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * @param id
   * @param name
   * @param wordSet
   */

  public async updatePlaylist ({
      id,
      name,
      wordSet,
      totalFCAttempts,
      totalMCAttempts,
      totalWFAttempts,
      avgFCAccuracy,
      avgMCAccuracy,
      bestWFCompletionTime,
      wordAccuracyScore,
  }: {
    id: number;
    name?: string;
    wordSet?: Array<CardStructure>;
    totalFCAttempts?: number;
    totalMCAttempts?: number;
    totalWFAttempts?: number;
    avgFCAccuracy?: number;
    avgMCAccuracy?: number;
    bestWFCompletionTime?: number;
    wordAccuracyScore?: Array<WordAccuracyScore>;
  }): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'PATCH',
              `/api/playlists/${id}`,
              {
                  name,
                  wordSet,
                  totalFCAttempts,
                  totalMCAttempts,
                  totalWFAttempts,
                  avgFCAccuracy,
                  avgMCAccuracy,
                  bestWFCompletionTime,
                  wordAccuracyScore,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  /**
   * @param id
   */

  public async deletePlaylist ({
      id,
  }: {
  id: number;
}): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'DELETE',
              `/api/playlists/${id}`,
              {},
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }
}
export default PlaylistsAPI.getInstance();
