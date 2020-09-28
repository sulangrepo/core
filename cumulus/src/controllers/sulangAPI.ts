import Axios, { Method, AxiosRequestConfig, AxiosInstance } from 'axios';

export interface RequestConfig extends AxiosRequestConfig {}
export interface ErrorResponse {
  // error message
  message: string;
  // error status
  status: number;
}
export class SulangAPI {
  private static instance: SulangAPI;

  private baseUrl: string;

  private xsrfToken: string;

  private axios: AxiosInstance;

  public static getInstance (): SulangAPI {
      if (!SulangAPI.instance) {
          SulangAPI.instance = new SulangAPI();
      }
      return SulangAPI.instance;
  }

  public setAuthCredentials = async () => {
      this.xsrfToken = `${localStorage.getItem('xsrf')}`;
  }

  /**
   * Error handler method
   * @param error
   */
  public getErrorResponse (error: any): ErrorResponse {
      let message: string = 'Unknown error';
      let status: number = 400;

      if (error && error.response && error.response.data) {
          if (
              typeof error.response.data === 'object'
        && error.response.data.reason
          ) {
              message = error.response.data.reason;
          } else {
              message = error.response.data.toString();
          }
      } else if (error && error.message) {
          message = error.message;
      }

      if (error && error.response && error.response.status) {
          status = error.response.status;
      }

      return {
          message,
          status,
      };
  }

  // Make a REST request. For POST/PUT/PATCH requests, body is encoded as JSON.
  public request<T> (
      method: Method,
      path: string,
      data: string | Object,
  ) {
      const config: any = this.initRequest(
          method,
          `${this.baseUrl}${path}`,
          {
              'X-Xsrf-Guard': this.xsrfToken,
          },
      );
      if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
          config.data = data;
      } else if (data) {
          config.params = data;
      }

      return this.axios.request<T>(config);
  }

  /**
   * Handler for initializing an HTTP request
   * @param method
   * @param path
   * @param withCredentials
   */
  private initRequest (
      method: Method,
      path: string,
      headers: any,
  ): RequestConfig {
      let url: string;
      if (path.indexOf('://') > -1) {
          url = path;
      } else {
          url = this.baseUrl + path;
      }
      const config: RequestConfig = {
          method,
          url,
          headers,
          withCredentials: true,
      };

      this.axios.defaults.withCredentials = true;
      return config;
  }

  // Make a POST request as a web form submission.
  public PostForm<T> (path: string, postData: Object) {
      const config: any = this.initRequest('POST', `${this.baseUrl}${path}`, {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      });

      config.data = postData;

      // This generates form encoded body
      config.transformRequest = function (data: any) {
          const str: Array<string> = [];
          for (const p of Object.keys(data)) {
              str.push(`${encodeURIComponent(p)}=${encodeURIComponent(data[p])}`);
          }
          return str.join('&');
      };

      return this.axios.request<T>(config);
  }

  private constructor () {
      if (!process.env.REACT_APP_API_URL) {
          throw new Error(`Missing variable "REACT_APP_API_URL". Please make sure you have an .env \
        file in your project root directory and it contains the required params. Please see .env_sample file for example.
            `);
      } else {
          this.baseUrl = process.env.REACT_APP_API_URL;
          this.xsrfToken = '';
          this.axios = Axios.create({
              baseURL: this.baseUrl,
          });
      }
  }
}

export default SulangAPI.getInstance();
