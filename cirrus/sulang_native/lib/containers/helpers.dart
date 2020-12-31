import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:sulang_native/api/constants.dart';
import 'package:sulang_native/models/countries_list.dart';
import 'package:sulang_native/models/languages_list.dart';
final Map<int, String> routeNames = {
  0: "home.how_it_works.explore.title",
  1: "label.practice",
  2: "resource.search",
  3: "resource.profile"
};

String retrieveRouteNameFromIndex(int index) {
  return routeNames[index];
}

String parseWord(String word) {
  // removals
  word = word.trim();
  final questionMarkRemoval = word.replaceAll('?', '');
  final commaRemoval = questionMarkRemoval.replaceAll(',', '');

  // formatting
  final spacesToUnderscores = commaRemoval.replaceAll(' ', '_');
  final lowercase = spacesToUnderscores.toLowerCase();
  return lowercase;
}

bool isEmail(String em) {

  String p = r'^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$';

  RegExp regExp = new RegExp(p);

  return regExp.hasMatch(em);
}

String constructS3SoundURL(String learning, String word, String gender) {
  switch (gender) {
    case 'male':
      return S3_SOUND_PREFIX +
          learning +
          "/${parseWord(Uri.decodeFull(word))}_male.mp3";
    case 'female':
      return S3_SOUND_PREFIX +
          learning +
          "/${parseWord(Uri.decodeFull(word))}_female.mp3";
    default:
      return '';
  }
}

Future<List<CountriesList>> generateCountriesList(BuildContext context) async {
  String data = await DefaultAssetBundle.of(context).loadString("configs/countries.json");
  return countriesListFromJson(data); 
}

Future<List<LanguagesList>> generateNativeLanguagesList(BuildContext context) async {
  String data = await DefaultAssetBundle.of(context).loadString("configs/languages.json");
  return languagesListFromJson(data); 
}

Future<List<LanguagesList>> generateSupportedLanguagesList(BuildContext context) async {
  String data = await DefaultAssetBundle.of(context).loadString("configs/languages_supported.json");
  return languagesListFromJson(data); 
}

