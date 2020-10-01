import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

final baseURL = "http://localhost:8080/api";

postForm(String path, Map<String, dynamic> postData) {
  final url = baseURL + path;

  try {
    final res = http.post(
      url,
      headers: {
        "Accept": "Application/json",
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
      },
      body: postData,
    );
    return res;
  } catch (e) {
    // ignore
  }
}

request(String path, String xsrf) {
  final url = baseURL + path;

  try {
    final res = http.get(
      url,
      headers: {
        "Accept": "Application/json",
        "X-Xsrf-Guard": xsrf
      },
    );
    return res;
  } catch (e) {
    // ignore
  }
}
