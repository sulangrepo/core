import 'package:flutter/material.dart';
import 'package:sulang_native/models/card.dart';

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
