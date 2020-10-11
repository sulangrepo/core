import 'package:flutter/material.dart';
import 'package:sulang_native/models/card.dart';
import 'package:sulang_native/models/card_set.dart';

class SingleCardBloc extends ChangeNotifier {
  CardSet _cardSet;

  CardSet get cardSet => _cardSet;

  set cardSet(CardSet value) {
    _cardSet = value;
    notifyListeners();
  }

  handleSingleCardChange(CardSet value) {
    _cardSet = value;
    notifyListeners();
  }
}