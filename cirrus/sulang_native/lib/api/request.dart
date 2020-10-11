import 'package:http/http.dart' as http;
import 'package:sulang_native/api/constants.dart';

postForm(String path, Map<String, dynamic> postData) {
  final url = BASE_URL + path;

  try {
    final res = http.post(
      url,
      headers: {
        "Accept": "Application/json",
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
      },
      body: postData,
    );
    return res;
  } catch (e) {
    // ignore
  }
}

request(String path, String xsrf) {
  final url = BASE_URL + path;

  try {
    final res = http.get(
      url,
      headers: {
        "Accept": "Application/json",
        "X-Xsrf-Guard": xsrf
      },
    );
    return res;
  } catch (e) {
    // ignore
  }
}
