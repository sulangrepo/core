import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

class AuthBlock extends ChangeNotifier {
  String _email = "";
  String _password = "";

  String get email => _email;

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

  Future handleLogin() async {
    final String url = "http://localhost:8080/api/login";
    
    final Map<String, dynamic> map = {};
    map['email'] = _email;
    map['password'] = _password;
    final res = await http.post(
      url,
      headers: {
        "Accept": "Application/json",
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
        },
      body: map,
      );
      print(res.body);
      var toJson = jsonDecode(res.body);
      // print(toJson);
      return toJson;
  }
}