import 'package:sulang_native/api/constants.dart';
import 'package:http/http.dart' as http;

Future<http.Response> createPayingCustomer(
    String xsrf, String cookie, String email, String paymentMethodId) async {
  final url = BASE_URL + "/stripe/customers/create";
  try {
    final res = await http.post(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "email": email,
      "paymentMethodId": paymentMethodId
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> createSubscription(
    String xsrf, String cookie, String customerId) async {
  final url = BASE_URL + "/stripe/subscriptions";
  try {
    final res = await http.post(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "customerId": customerId,
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> createAndSetupIntent(String xsrf, String cookie,
    String customerId, String paymentMethodId) async {
  final url = BASE_URL + "/stripe/setupIntents";
  try {
    final res = await http.post(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "customerId": customerId,
      "paymentMethodId": paymentMethodId,
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}


Future<http.Response> createCheckoutSession(String xsrf, String cookie,
    int userId) async {
  final url = BASE_URL + "/stripe/subscriptions/$userId/session";
  try {
    final res = await http.post(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    },
    );
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}
Future<http.Response> emptyFuture() async {
  return http.Response(null, null);
}



Future<http.Response> retrieveCheckoutSession(String xsrf, String cookie,
    int userId, String sessionId) async {
  print(sessionId);
  final url = BASE_URL + "/stripe/subscriptions/$userId/session?sessionId=$sessionId";
  try {
    final res = await http.get(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    },
    );
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> confirmSetupIntent(String xsrf, String cookie,
    String setupIntentId, String paymentMethodId) async {
  final url = BASE_URL + "/stripe/setupIntents/confirm";
  try {
    final res = await http.post(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "setupIntentId": setupIntentId,
      "paymentMethodId": paymentMethodId,
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> fetchUserStripeInfo(
    String xsrf, String cookie, int userId) async {
  final url = BASE_URL + "/stripe/customers/$userId";
  try {
    final res = await http.get(
      url,
      headers: {
        "Accept": "Application/json",
        "X-Xsrf-Guard": xsrf,
        "Cookie": cookie,
      },
    );
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> updateUserStripeInfo(String xsrf, String cookie,
    int userId, String newPaymentMethod, String stripeId) async {
  final url = BASE_URL + "/stripe/customers/$userId";
  try {
    final res = await http.patch(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "stripeId": stripeId,
      "newPaymentMethod": newPaymentMethod,
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> fetchUserPaymentMethods(
    String xsrf, String cookie, int userId) async {
  final url = BASE_URL + "/stripe/customers/$userId/payment-methods";
  try {
    final res = await http.get(
      url,
      headers: {
        "Accept": "Application/json",
        "X-Xsrf-Guard": xsrf,
        "Cookie": cookie,
      },
    );
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> fetchUserSubscription(
    String xsrf, String cookie, int userId, String stripeId) async {
  final url = BASE_URL + "/stripe/subscriptions/$userId?stripeId=$stripeId";
  try {
    final res = await http.get(
      url,
      headers: {
        "Accept": "Application/json",
        "X-Xsrf-Guard": xsrf,
        "Cookie": cookie,
      },
    );
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> cancelUserSubscription(String xsrf, String cookie,
    int userId, String stripeId, String subscriptionId) async {
  final url = BASE_URL + "/stripe/subscriptions/$userId/cancel";
  try {
    final res = await http.patch(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "stripeId": stripeId,
      "subscriptionId": subscriptionId
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}
