import 'package:flutter/material.dart';
import 'package:sulang_native/models/card_set.dart';

class SingleCardView extends StatelessWidget {
  final CardSet data;

  SingleCardView({
    Key key,
    @required this.data,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    print(data);
    return Scaffold(
      body: Container(
        child: Text(data.en.word),
      ), // new
    );
  }
}
