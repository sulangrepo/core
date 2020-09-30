import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:sulang_native/models/user_auth.dart';

class UserBloc extends ChangeNotifier {
  UserAuth _userAuth = UserAuth();

  UserAuth get userAuth => _userAuth;

  set userAuth(UserAuth value) {
    _userAuth = value;
    notifyListeners();
  }

  handleUserAuthChange(UserAuth value) {
    _userAuth = value;
    notifyListeners();
  }
}
