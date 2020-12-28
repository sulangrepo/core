import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/app_localizations.dart';
import 'package:sulang_native/blocs/nav_bloc.dart';
import 'package:sulang_native/theme/light.dart';

class TopNavBar extends StatelessWidget {
  final String title;

  TopNavBar({
    @required this.title,
  }) : super();

  Widget handleBackActionDisplay(String title) {
    switch(title){
      case 'home.how_it_works.explore.title':
        return Container();
      case 'resource.profile':
        return Container();
      case 'label.practice':
        return Container();   
      case 'resource.search':
        return Container();
      default:
        return null;
    }
  }

  @override
  AppBar build(BuildContext context) {
    return AppBar(
      elevation: 0,
      leading: handleBackActionDisplay(title),
      title: Text(
        AppLocalizations.of(context).trans(title) != null
            ? AppLocalizations.of(context).trans(title)
            : title,
        style: TextStyle(
          fontFamily: 'Electrolize',
        ),
      ),
      actions: [
        // Icon(Icons.favorite),
        // Padding(
        //   padding: EdgeInsets.symmetric(horizontal: 16),
        //   child: Icon(Icons.search),
        // ),
        // Icon(Icons.more_vert),
      ],
      backgroundColor: Colors.transparent,
    );
  }
}
