import 'package:flutter/material.dart';

class AuthBlock extends ChangeNotifier {
  String _email = "";
  String _password = "";

  String get email => _email;

  set email(String value) {
    _email = value;
    notifyListeners();
  }
}