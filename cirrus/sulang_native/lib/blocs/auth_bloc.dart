import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:sulang_native/models/user_auth.dart';

class AuthBloc extends ChangeNotifier {
  String _email = "";
  String _password = "";
  String _cookie = "";

  String get email => _email;
  String get cookie => _cookie;

  set email(String value) {
    _email = value;
    notifyListeners();
  }

  handleEmailChange(String value) {
    _email = value;
    notifyListeners();
  }

  handlePasswordChange(String value) {
    _password = value;
    notifyListeners();
  }

  set cookie(String value) {
    _cookie = value;
    notifyListeners();
  }

  void updateCookie(http.Response response) {
    String rawCookie = response.headers['set-cookie'].split(";")[0];
    if (rawCookie != null) {
      _cookie = rawCookie;
    }
    notifyListeners();
  }
}

