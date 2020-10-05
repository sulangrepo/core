import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:sulang_native/models/card.dart';
import 'package:sulang_native/models/user_auth.dart';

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