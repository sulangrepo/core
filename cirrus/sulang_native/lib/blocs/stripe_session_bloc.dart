import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:sulang_native/models/user_auth.dart';

class StripeSessionBloc extends ChangeNotifier {
  String _sessionId = "";

  String get sessionId => _sessionId;
  
  set sessionId(String value) {
    _sessionId = value;
    notifyListeners();
  }

  handleSessionIdChange(String value){
    print("sessionID coming in");
    print(value);
    _sessionId = value;
    notifyListeners();
  }

}

