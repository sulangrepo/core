import 'package:flutter/material.dart';
import 'package:sulang_native/app_localizations.dart';
import 'package:sulang_native/theme/light.dart';

class ErrWidget extends StatelessWidget {
  final String errMessage;
  ErrWidget({
    Key key,
    @required this.errMessage,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Text(
        AppLocalizations.of(context).trans(this.errMessage),
        style: TextStyle(
          fontSize: 18,
          fontWeight: FontWeight.bold,
          fontFamily: 'Electrolize',
          color: basicTheme().backgroundColor,
        ),
        textAlign: TextAlign.center,
    );
  }
}
