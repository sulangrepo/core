import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/app_localizations.dart';
import 'package:sulang_native/blocs/nav_bloc.dart';
import 'package:sulang_native/theme/light.dart';

class BottomNavBar extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final NavBloc navBloc = Provider.of<NavBloc>(context);

    return BottomNavigationBar(
        currentIndex: navBloc.navIndex,
        items: [
          BottomNavigationBarItem(
              icon: Icon(
                Icons.explore,
                color: basicTheme().backgroundColor,
              ),
              title: Text(
                AppLocalizations.of(context).trans('home.how_it_works.explore.title'),
                style: TextStyle(
                  fontFamily: 'Electrolize',
                  color: basicTheme().backgroundColor,
                ),
              ),
              backgroundColor: basicTheme().cardColor),
          BottomNavigationBarItem(
              icon: Icon(
                Icons.gamepad,
                color: basicTheme().backgroundColor,
              ),
              title: Text(
                AppLocalizations.of(context).trans('label.practice'),
                style: TextStyle(
                  fontFamily: 'Electrolize',
                  color: basicTheme().backgroundColor,
                ),
              ),
              backgroundColor: basicTheme().cardColor),
          BottomNavigationBarItem(
              icon: Icon(
                Icons.camera,
                color: basicTheme().backgroundColor,
              ),
              title: Text(
                AppLocalizations.of(context).trans('resource.search'),
                style: TextStyle(
                  fontFamily: 'Electrolize',
                  color: basicTheme().backgroundColor,
                ),
              ),
              backgroundColor: basicTheme().cardColor),
          BottomNavigationBarItem(
            icon: Icon(
              Icons.person,
              color: basicTheme().backgroundColor,
            ),
            title: Text(
              AppLocalizations.of(context).trans('resource.profile'),
              style: TextStyle(
                fontFamily: 'Electrolize',
                color: basicTheme().backgroundColor,
              ),
            ),
            backgroundColor: basicTheme().cardColor,
          ),
        ],
        onTap: (index) {
          navBloc.handleNavChange(index);
          switch (index) {
            case 0:
              Navigator.pushNamed(context, "/home");
              break;
            case 1:
              Navigator.pushNamed(context, "/practice");
              break;
            case 2:
              Navigator.pushNamed(context, "/search");
              break;
            case 3:
              Navigator.pushNamed(context, "/profile");
              break;
          }
        });
  }
}
