import 'package:http/http.dart' as http;
import 'package:sulang_native/api/constants.dart';
import 'package:sulang_native/api/request.dart';
import 'package:sulang_native/models/card.dart';

Future<http.Response> createWordAction(
    String xsrf, String cookie, int userId, CardData card) async {
  final url = BASE_URL + "/wordActions/users/$userId/words";
  try {
    final res = await http.post(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "word": card,
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> fetchWordAction(
    String xsrf, String cookie, int userId, int wordId) async {
  final url = BASE_URL + "/wordActions/users/$userId/words/$wordId";
  try {
    final res = await http.get(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> fetchWordActions(
    String xsrf, String cookie, int userId) async {
  final url = BASE_URL + "/wordActions/users/$userId";
  try {
    final res = await http.get(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> updateWordAction(
    String xsrf, String cookie, int userId, int wordId, bool favorited) async {
  final url = BASE_URL + "/wordActions/$wordId/users/$userId";
  try {
    final res = await http.patch(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "favorited": favorited
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}
