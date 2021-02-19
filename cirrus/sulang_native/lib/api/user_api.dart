import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'package:image_picker/image_picker.dart';
import 'package:sulang_native/api/constants.dart';
import 'package:sulang_native/api/payment_api.dart';
import 'package:sulang_native/api/request.dart';
import 'package:http/http.dart' as http;
import 'package:sulang_native/models/stripe.dart';
import 'package:sulang_native/models/updatable_user_attributes.dart';

Future<http.Response> getUser(String xsrf, String cookie, int userId) async {
  final url = BASE_URL + "/users/$userId";
  try {
    final res = await http.get(url, headers: {
      'Content-type': 'application/json',
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> updateUser(
    String xsrf, String cookie, UpdatableUserAttributes userData) async {
  final url = BASE_URL + "/users/${userData.id}";
  print("--URL--");
  print(url);

  try {
    final res = await http.patch(url,
        headers: {
          'Content-type': 'application/json',
          "X-Xsrf-Guard": xsrf,
          "Cookie": cookie,
        },
        body: jsonEncode({
          "age": userData.age,
          "name": userData.name,
          "country": userData.country,
          "gender": userData.gender,
          "learning": userData.learning,
          "native": "${userData.native}",
          "nativeUpdated": userData.nativeUpdated,
          "username": userData.username,
          "suspended": userData.suspended,
          "userActions": userData.userActions,
          "fbUserId": userData.fbUserId,
          "wordFlipGamesRemaining": userData.wordFlipGamesRemaining,
          "increaseAudioPlays": userData.increaseAudioPlays,
          "tourComplete": userData.tourComplete,
          "stripeId": userData.stripeId
        }));
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<bool> uploadProfileImage(
    String xsrf, String cookie, PickedFile image, int userId) async {
  final bytes = await image.readAsBytes();
  final uri = base64Encode(bytes);
  final url = BASE_URL + "/users/$userId/image";
  try {
    final res = await http.post(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "profileImage": uri
    });
    if (res.statusCode == 204) {
      return true;
    } else {
      return false;
    }
  } catch (e) {
    return false;
  }
}

Future<Uint8List> retrieveProfileImage(
    String xsrf, String cookie, int userId) async {
  final url = BASE_URL + "/users/$userId/image";
  try {
    final res = await http.get(
      url,
      headers: {
        "X-Xsrf-Guard": xsrf,
        "Cookie": cookie,
      },
    );
    if (res.statusCode == 200) {
      return base64Decode(res.body.substring(1, res.body.length - 1));
    } else {
      // return null;
      return null;
    }
  } catch (e) {
    // ignore
    return null;
  }
}

Future<http.Response> checkUsernameAvailability(
    String xsrf, String cookie, int userId, String username) async {
  final url = BASE_URL + "/users/$userId";
  try {
    final res = await http.post(url, headers: {
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "username": username
    });
    return res;
  } catch (e) {
    return null;
  }
}

Future<http.Response> handleUserPremiumUpdateAfterCheckout(
    String xsrf, String cookie, String sessionId, int userId) async {
  // first retrieve the session...ugh...
  http.Response response =
      await retrieveCheckoutSession(xsrf, cookie, userId, sessionId);
  StripeSession data = StripeSession.fromJson(jsonDecode(response.body));
  http.Response updateResponse = await updateUser(
      xsrf,
      cookie,
      UpdatableUserAttributes(
        premium: true,
        stripeId: data.customer['id'],
        id: userId,
      ));

  return updateResponse;
}
