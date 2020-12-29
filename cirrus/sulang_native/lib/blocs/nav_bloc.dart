import 'package:flutter/material.dart';

class NavBloc extends ChangeNotifier {
  int _navIndex = 0;

  int get navIndex => _navIndex;

  set navIndex(int value) {
    _navIndex = value;
    notifyListeners();
  }

  handleNavChange(int value) {
    _navIndex = value;
    notifyListeners();
  }
}
