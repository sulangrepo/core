import 'package:sulang_native/api/constants.dart';
import 'package:sulang_native/api/request.dart';
import 'package:http/http.dart' as http;

Future<http.Response> createNewWordFeedback(String xsrf, String cookie,
    String userId, String suggestedWord, String suggestedDefNative) async {
  final url = BASE_URL + "/feedback/new";
  try {
    final res = await http.post(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "userId": userId,
      "suggestedWord": suggestedWord,
      "suggestedDefNative": suggestedDefNative
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> createdTargetedWordFeedback(
    String xsrf,
    String cookie,
    String userId,
    int wordId,
    String suggestedWord,
    String suggestedDefNative) async {
  final url = BASE_URL + "/feedback/targeted";
  try {
    final res = await http.post(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "userId": userId,
      "wordId": wordId,
      "suggestedWord": suggestedWord,
      "suggestedDefNative": suggestedDefNative
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}
