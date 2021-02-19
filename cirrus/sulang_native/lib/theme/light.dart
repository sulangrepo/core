import 'package:flutter/material.dart';

ThemeData basicTheme() {
  final salmonColor = const Color(0xffFED5D4);
  final facebook = const Color(0xff1877F2);
  final stripe = const Color(0xff6772e5);
  final stripeLight = const Color(0xff94a8f1);
  final baseGrey = const Color(0xff333745);
  final baseNavy = const Color(0xff022348);
  final baseBackground = const Color(0xfff5f0e2);
  final baseRed = const Color(0xfffd3168);
  final seaFoam = const Color(0xffBCE8CF);
  final lightGold = const Color(0xffFFEB74);
  
  TextTheme _basicTextTheme(TextTheme base) {
    return base.copyWith(
      headline1: base.headline1.copyWith(
      fontFamily: 'Electrolize',
      fontSize: 22,
    ));
  }

  final ThemeData base = ThemeData.light();
  return base.copyWith(
    textTheme: _basicTextTheme(base.textTheme),
    primaryColor: salmonColor,
    secondaryHeaderColor: baseNavy,
    backgroundColor: baseBackground,
    cardColor: stripe,
    scaffoldBackgroundColor: stripe,
    buttonColor: seaFoam,
    dialogBackgroundColor: stripeLight,
    accentColor: baseRed,
  );
}
