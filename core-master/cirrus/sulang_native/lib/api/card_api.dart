import 'package:sulang_native/api/constants.dart';
import 'package:sulang_native/models/card.dart';
import 'package:http/http.dart' as http;
import 'package:sulang_native/models/card_set.dart';

Future<List<CardData>> fetchCards(String xsrf, String cookie) async {
  final url = BASE_URL + "/words";
  try {
    final res = await http.get(
      url,
      headers: {
        "Accept": "Application/json",
        "X-Xsrf-Guard": xsrf,
        "Cookie": cookie,
      },
    );
    if (res.statusCode == 200) {
      final List<CardData> cardSet = cardSetFromJson(res.body);
      return cardSet;
    } else {
      // handle
      // res.reasonPhrase
      return List<CardData>();
    }
  } catch (e) {
    // ignore
    return List<CardData>();
  }
}

Future<List<CardData>> fetchCardsWithKeywordSearch(String xsrf, String cookie,
    String nativeLanguage, String learningLanguage, String search) async {
  final url = BASE_URL +
      "/search?nativeLanguage=$nativeLanguage&learningLanguage=$learningLanguage&search=$search";
  try {
    final res = await http.get(
      url,
      headers: {
        "Accept": "Application/json",
        "X-Xsrf-Guard": xsrf,
        "Cookie": cookie,
      },
    );
    if (res.statusCode == 200) {
      print(res.body);
      final List<CardData> cardSet = cardSetFromJson(res.body);
      print(cardSet);
      return cardSet;
    } else {
      // handle
      // res.reasonPhrase
      return List<CardData>();
    }
  } catch (e) {
    // ignore
    return List<CardData>();
  }
}

Future<CardData> fetchCard(String xsrf, String cookie, int id) async {
  final url = BASE_URL + "/words/$id";
  try {
    final res = await http.get(
      url,
      headers: {
        "Accept": "Application/json",
        "X-Xsrf-Guard": xsrf,
        "Cookie": cookie,
      },
    );
    if (res.statusCode == 200) {
      final CardData cardSet = cardFromJson(res.body);
      return cardSet;
    } else {
      // handle
      // res.reasonPhrase
      return CardData();
    }
  } catch (e) {
    // ignore
    return CardData();
  }
}
