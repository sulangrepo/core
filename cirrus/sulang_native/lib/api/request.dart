import 'package:http/http.dart' as http;
import 'package:sulang_native/api/constants.dart';
import 'package:sulang_native/models/error.dart';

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
      headers: {"Accept": "Application/json", "X-Xsrf-Guard": xsrf},
    );
    return res;
  } catch (e) {
    // ignore
  }
}

String errorHandler(http.Response res) {
  final Error err = errorFromJson(res.body);
  switch (err.reason) {
    case 'USERNAME_TAKEN':
      return 'feedback.error.username_taken';
    case 'EMAIL_IN_USE':
      return 'feedback.error.email_in_use';
    case 'INCORRECT_PASSWORD':
      return 'feedback.error.incorrect_password';
    case 'USER_NOT_FOUND':
      return 'feedback.error.user_not_found';
    case 'DATABASE_ERROR':
      return 'feedback.error.database_error';
    case 'UNAUTHENTICATED_CLIENT':
      return 'feedback.error.database_error';
    case 'INSUFFICIENT_AUTH':
      return 'feedback.error.insufficient_auth';
    case 'AUTHORIZATION_REQUIRED':
      return 'feedback.error.authorization_required';
    case 'LIMIT_PLAYLIST_COUNT':
      return 'feedback.error.limited_playlists';
    case 'LIMIT_WORD_PLAYLIST_COUNT':
      return 'feedback.error.limit_word_count';
    case 'SAME_LANGAUGES_ENTERED':
      return 'feedback.error.same_languages_entered';
    case 'DUPLICATE_FEEDBACK':
      return 'feedback.error.duplicate_feedback';
    case 'UNSUPPORTED_LANGUAGE':
      return 'feedback.error.database_error';
    case 'DOMException: Failed to load because no supported source was found.':
      return 'feedback.error.database_error';
    case 'INVALID_NATIVE_LANGUAGE_UPDATE':
      return 'feedback.error.native_language';
    case 'LIMIT_DAILY_AUDIO_PLAYS':
      return 'feedback.error.max_daily_audio_plays';
    case 'GOOGLE_AUTHENTICATED_USER':
      return 'feedback.error.google_authenticated_user';
    case 'FACEBOOK_AUTHENTICATED_USER':
      return 'feedback.error.facebook_authenticated_user';
    default:
      return '';
  }
}
