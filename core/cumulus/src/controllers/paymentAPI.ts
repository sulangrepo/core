import { AxiosResponse } from 'axios';
import sulangAPI from './sulangAPI';

class PaymentsAPI {
  private static instance: PaymentsAPI;

  public static getInstance (): PaymentsAPI {
      if (!PaymentsAPI.instance) {
          PaymentsAPI.instance = new PaymentsAPI();
      }
      return PaymentsAPI.instance;
  }

  public async createPayingCustomer ({
      email,
      paymentMethodId,
  }: { email: string, paymentMethodId: string}): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'POST',
              '/api/stripe/customers/create',
              {
                  email,
                  paymentMethodId,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  public async createSubscription (customerId: string): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'POST',
              '/api/stripe/subscriptions',
              {
                  customerId,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  public async createAndSetupIntent (customerId, paymentMethodId: string): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'POST',
              '/api/stripe/setupIntents',
              {
                  customerId,
                  paymentMethodId,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  public async confirmSetupIntent (setupIntentId, paymentMethodId: string): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'POST',
              '/api/stripe/setupIntents/confirm',
              {
                  setupIntentId,
                  paymentMethodId,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  public async fetchUserStripeInfo (stripeId: string, userId: number): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              `/api/stripe/customers/${userId}`,
              {
                  stripeId,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  public async updateUserStripeInfo (stripeId, newPaymentMethod: string, userId: number): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'PATCH',
              `/api/stripe/customers/${userId}`,
              {
                  stripeId,
                  newPaymentMethod,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  public async fetchUserPaymentMethods (stripeId: string, userId: number): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              `/api/stripe/subscriptions/${userId}/payment-methods`,
              {
                  stripeId,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  public async fetchUserSubscription (stripeId: string, userId: number): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'GET',
              `/api/stripe/subscriptions/${userId}`,
              {
                  stripeId,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }

  public async cancelSubscription (stripeId, subscriptionId: string, userId: number): Promise<any> {
      await sulangAPI.setAuthCredentials();
      try {
          const response: AxiosResponse<any> = await sulangAPI.request(
              'PATCH',
              `/api/stripe/subscriptions/${userId}/cancel`,
              {
                  stripeId,
                  subscriptionId,
              },
          );
          return response;
      } catch (error) {
          throw sulangAPI.getErrorResponse(error);
      }
  }
}
export default PaymentsAPI.getInstance();
