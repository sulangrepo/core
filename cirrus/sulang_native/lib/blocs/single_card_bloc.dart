import 'package:flutter/material.dart';
import 'package:sulang_native/models/card.dart';

class SingleCardBloc extends ChangeNotifier {
  CardData _cardData;

  CardData get cardData => _cardData;

  set cardData(CardData value) {
    _cardData = value;
    notifyListeners();
  }

  handleCardDataChange(CardData value) {
    _cardData = value;
    notifyListeners();
  }
}