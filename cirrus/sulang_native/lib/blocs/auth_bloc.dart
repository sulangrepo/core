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

  Future handleLogin() async {
    final String url = "http://localhost:8080/api/login";
    final Map<String, dynamic> map = {};
    map['email'] = "mwong17@cmc.edu";
    map['password'] = "Password1234!!!";

    try {
      final res = await http.post(
        url,
        headers: {
          "Accept": "Application/json",
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
        },
        body: map,
      );

      if (res.statusCode == 200) {
        updateCookie(res);
        final UserAuth userData = userAuthFromJson(res.body);
        return userData;
      } else {
        // handle
        // res.reasonPhrase
        return null;
      }
    } catch (e) {
      // ignore
    }
  }

  Future registerUser(TextEditingValue name, email, password) async {
    final String url = "http://localhost:8080/api/users";
    final Map<String, dynamic> map = {};
    map['name'] = name.text;
    map['email'] = email.text;
    map['password'] = password.text;

    try {
      final res = await http.post(
        url,
        headers: {
          "Accept": "Application/json",
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
        },
        body: map,
      );

      if (res.statusCode == 201) {
        updateCookie(res);
        final UserAuth userData = userAuthFromJson(res.body);
        return userData;
      } else {
        // handle
        // res.reasonPhrase
        return null;
      }
    } catch (e) {
      // ignore
    }
  }
}
