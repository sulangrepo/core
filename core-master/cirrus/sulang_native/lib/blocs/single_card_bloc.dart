import 'package:flutter/material.dart';
import 'package:sulang_native/models/card.dart';
import 'package:sulang_native/models/card_set.dart';

class SingleCardBloc extends ChangeNotifier {
  CardData _cardSet;

  CardData get cardSet => _cardSet;

  set cardSet(CardData value) {
    _cardSet = value;
    notifyListeners();
  }

  handleSingleCardChange(CardData value) {
    _cardSet = value;
    notifyListeners();
  }
}
