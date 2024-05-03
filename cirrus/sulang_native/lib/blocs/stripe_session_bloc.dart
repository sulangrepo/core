import 'package:flutter/material.dart';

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

