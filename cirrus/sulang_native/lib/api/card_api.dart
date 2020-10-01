import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:http/http.dart';
import 'package:sulang_native/api/request.dart';
import 'package:sulang_native/models/card.dart';
import 'package:http/http.dart' as http;
import 'package:sulang_native/models/card_set.dart';

final baseURL = "http://localhost:8080/api";

Future<List<CardSet>> fetchCards(String xsrf, String cookie) async {
  final url = baseURL + "/words";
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
      final List<CardSet> cardSet = cardSetFromJson(res.body);
      return cardSet;
    } else {
      // handle
      // res.reasonPhrase
      return List<CardSet>();
    }
  } catch (e) {
    // ignore
  }
}
