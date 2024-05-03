import 'package:sulang_native/api/constants.dart';
import 'package:http/http.dart' as http;
import 'package:sulang_native/models/card.dart';
import 'package:sulang_native/models/user.dart';

Future<http.Response> createPlaylist(String xsrf, String cookie, int userId,
    String name, List<CardData> cardData) async {
  final url = BASE_URL + "/playlists";
  try {
    final res = http.post(
      url,
      headers: {
        "Accept": "Application/json",
        "X-Xsrf-Guard": xsrf,
        "Cookie": cookie,
      },
      body: {
        "userId": userId,
        "name": name,
        "wordSet": cardData,
      },
    );
    return res;
  } catch (e) {
    // ignore
    return http.Response(null, null);
  }
}

Future<http.Response> fetchPlaylist(
    String xsrf, String cookie, int playlistId) async {
  final url = BASE_URL + "/playlists/$playlistId";
  try {
    final res = http.get(
      url,
      headers: {
        "Accept": "Application/json",
        "X-Xsrf-Guard": xsrf,
        "Cookie": cookie,
      },
    );
    return res;
  } catch (e) {
    // ignore
    return http.Response(null, null);
  }
}

Future<http.Response> fetchUserPlaylists(
    String xsrf, String cookie, int userId, int playlistId) async {
  final url = BASE_URL + "/users/$userId/playlists/$playlistId";
  try {
    final res = http.get(
      url,
      headers: {
        "Accept": "Application/json",
        "X-Xsrf-Guard": xsrf,
        "Cookie": cookie,
      },
    );
    return res;
  } catch (e) {
    // ignore
    return http.Response(null, null);
  }
}

Future<http.Response> updatePlaylist(
  String xsrf,
  String cookie,
  int userId,
  int playlistId,
  String name,
  List<CardData> wordSet,
  int totalFCAttempts,
  int totalMCAttempts,
  int totalWFAttempts,
  double avgFCAccuracy,
  double avgMCAccuracy,
  Timestamp bestWFCompletionTime,
  int wordAccuracyScore,
) async {
  final url = BASE_URL + "/users/$userId/playlists/$playlistId";
  try {
    final res = http.patch(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "name": name,
      "wordSet": wordSet,
      "totalFCAttempts": totalFCAttempts,
      "totalMCAttempts": totalMCAttempts,
      "totalWFAttempts": totalWFAttempts,
      "avgFCAccuracy": avgFCAccuracy,
      "avgMCAccuracy": avgMCAccuracy,
      "bestWFCompletionTime": bestWFCompletionTime,
      "wordAccuracyScore": wordAccuracyScore,
    });
    return res;
  } catch (e) {
    // ignore
    return http.Response(null, null);
  }
}

Future<http.Response> deletePlaylist(
    String xsrf, String cookie, int playlistId) async {
  final url = BASE_URL + "/playlists/$playlistId";
  try {
    final res = http.delete(
      url,
      headers: {
        "Accept": "Application/json",
        "X-Xsrf-Guard": xsrf,
        "Cookie": cookie,
      },
    );
    return res;
  } catch (e) {
    // ignore
    return http.Response(null, null);
  }
}
