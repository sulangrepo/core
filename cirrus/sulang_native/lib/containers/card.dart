import 'package:flutter/material.dart';
import 'package:sulang_native/components/bottom_navigation_bar.dart';
import 'package:sulang_native/models/card_set.dart';

class SingleCardView extends StatelessWidget {
  final CardSet data;
  SingleCardView({
    Key key,
    @required this.data,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        child: Text(data.en.word),
      ),
      bottomNavigationBar: BottomNavBar(), // new
    );
  }
}
