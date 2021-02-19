// To parse this JSON data, do
//
//     final languagesList = languagesListFromJson(jsonString);

import 'dart:convert';

List<LanguagesList> languagesListFromJson(String str) =>
    List<LanguagesList>.from(
        json.decode(str).map((x) => LanguagesList.fromJson(x)));

String languagesListToJson(List<LanguagesList> data) =>
    json.encode(List<dynamic>.from(data.map((x) => x.toJson())));

class LanguagesList {
  LanguagesList({
    this.code,
    this.name,
    this.nativeName,
  });

  String code;
  String name;
  String nativeName;

  factory LanguagesList.fromJson(Map<String, dynamic> json) => LanguagesList(
        code: json["code"],
        name: json["name"],
        nativeName: json["nativeName"],
      );

  Map<String, dynamic> toJson() => {
        "code": code,
        "name": name,
        "nativeName": nativeName,
      };
}
