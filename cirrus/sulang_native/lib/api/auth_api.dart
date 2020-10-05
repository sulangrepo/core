import 'package:flutter/material.dart';
import 'package:sulang_native/api/request.dart';
import 'package:http/http.dart' as http;


  Future<http.Response> registerUser(TextEditingValue name, email, password) async {
    final url = baseURL + "/users";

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
      // if (res.statusCode == 201) {
      //   updateCookie(res);
      //   final UserAuth userData = userAuthFromJson(res.body);
      //   return userData;
      // } else {
      //   // handle
      //   // res.reasonPhrase
      //   return null;
      // }
      return res;
    } catch (e) {
      // ignore
      return http.Response(null, null);
    }
  }

  Future<http.Response> handleLogin() async {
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
      return res;
      // if (res.statusCode == 200) {
      //   updateCookie(res);
      //   final UserAuth userData = userAuthFromJson(res.body);
      //   return userData;
      // } else {
      //   // handle
      //   // res.reasonPhrase
      //   return null;
      // }
    } catch (e) {
      // ignore
      return http.Response(null, null);
    }
  }

Future<http.Response> loginFBUser(String accessToken, String email, String name,
    String picture, String fbUserId) async {
  final url = baseURL + "/login/feedback";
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
  final url = baseURL + "/login/login/google";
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
  final url = baseURL + "/login/google";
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
  final url = baseURL + "/logout";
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
  final url = baseURL + "/passwordChange";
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
