import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:sulang_native/models/card.dart';
import 'package:sulang_native/models/user_auth.dart';

class CardDataBloc extends ChangeNotifier {
  List<CardData> _cardData;

  List<CardData> get cardData => _cardData;

  set cardData(List<CardData> value) {
    _cardData = value;
    notifyListeners();
  }

  handleCardDataChange(List<CardData> value) {
    _cardData = value;
    notifyListeners();
  }
}
