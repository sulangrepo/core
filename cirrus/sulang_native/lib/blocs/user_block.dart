import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:sulang_native/models/user_auth.dart';

class UserBlock extends ChangeNotifier {
  UserAuth userAuth;

  UserBlock();

  handleUserAuthChange(UserAuth value) {
    this.userAuth = value;
    notifyListeners();
  }
}