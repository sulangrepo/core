import 'package:flutter/material.dart';
import 'package:sulang_native/api/constants.dart';
import 'package:http/http.dart' as http;


  Future<http.Response> registerUser(TextEditingValue name, email, password) async {
    final url = BASE_URL + "/users";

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
      return res;
    } catch (e) {
      // ignore
      return http.Response(null, null);
    }
  }

  Future<http.Response> handleLogin(TextEditingValue email, password) async {
    final url = BASE_URL + "/login";
    final Map<String, dynamic> map = {};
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
      return res;
    } catch (e) {
      // ignore
    return http.Response(null, null);
    }
  }

Future<http.Response> loginFBUser(String accessToken, String email, String name,
    String picture, String fbUserId) async {
  final url = BASE_URL + "/login/feedback";
  try {
    final res = await http.post(url, headers: {
      "Accept": "Application/json",
    }, body: {
      "accessToken": accessToken,
      "email": email,
      "name": name,
      "picture": picture,
      "fbUserId": fbUserId
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> getGoogleAuthURL() async {
  final url = BASE_URL + "/login/login/google";
  try {
    final res = await http.post(
      url,
      headers: {
        "Accept": "Application/json",
      },
    );
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> loginGoogleUser(String code, String state) async {
  final url = BASE_URL + "/login/google";
  try {
    final res = await http.post(url, headers: {
      "Accept": "Application/json",
    }, body: {
      "code": code,
      "state": state,
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> logoutUser() async {
  final url = BASE_URL + "/logout";
  try {
    final res = await http.post(url, headers: {
      "Accept": "Application/json",
    }, body: {});
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}

Future<http.Response> handleUserPasswordChange(String xsrf, String cookie,
    String email, String oldPassword, String newPassword) async {
  final url = BASE_URL + "/passwordChange";
  try {
    final res = await http.post(url, headers: {
      "Accept": "Application/json",
      "X-Xsrf-Guard": xsrf,
      "Cookie": cookie,
    }, body: {
      "email": email,
      "oldPassword": oldPassword,
      "newPassword": newPassword,
    });
    return res;
  } catch (e) {
    return http.Response(null, null);
  }
}
