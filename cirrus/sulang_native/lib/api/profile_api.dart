import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:http/http.dart';
import 'package:image_picker/image_picker.dart';
import 'package:sulang_native/api/request.dart';
import 'package:sulang_native/models/card.dart';
import 'package:http/http.dart' as http;
import 'package:sulang_native/models/card_set.dart';

final baseURL = "http://localhost:8080/api";

Future<void> uploadProfileImage(String xsrf, String cookie, PickedFile image, int userId) async {

  final bytes = await image.readAsBytes();
  final uri = base64Encode(bytes);
  print(base64Decode(uri));
  print(uri);
  final url = baseURL + "/users/$userId/image";

  try {
    final res = await http.post(
      url,
      headers: {
        "Accept": "Application/json",
        "X-Xsrf-Guard": xsrf,
        "Cookie": cookie,
      },
      body: {
        "profileImage": uri
      }
    );
    if (res.statusCode == 204) {
      // TODO: Send an update message
      print("upload success");
      return;
    } else {
      print(res.statusCode);
      // handle
      // res.reasonPhrase
      
    }
  } catch (e) {
    // ignore
    print(e.toString());
  }
}

Future<Uint8List> retrieveProfileImage(String xsrf, String cookie, int userId) async {
  final url = baseURL + "/users/$userId/image";
  try {
    final res = await http.get(
      url,
      headers: {
        "X-Xsrf-Guard": xsrf,
        "Cookie": cookie,
      },
    );
    if (res.statusCode == 200) {
      return base64Decode(res.body.substring(1, res.body.length-1));
    } else {
      // return null;
      
    }
  } catch (e) {
    // ignore
  }
}

