import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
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
                'Explore',
                style: TextStyle(
                  fontFamily: 'Electrolize',
                  color: basicTheme().backgroundColor,
                ),
              ),
              backgroundColor: basicTheme().cardColor
              ),
          BottomNavigationBarItem(
              icon: Icon(
                Icons.gamepad,
                color: basicTheme().backgroundColor,
                ),
              title: Text(
                'Practice',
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
                'Search',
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
              'Profile',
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
        }
        );
  }
}
