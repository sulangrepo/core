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
              icon: Icon(Icons.explore),
              title: Text(
                'Explore',
                style: TextStyle(
                  fontFamily: 'Electrolize',
                ),
              ),
              backgroundColor: basicTheme().primaryColor),
          BottomNavigationBarItem(
              icon: Icon(Icons.gamepad),
              title: Text(
                'Practice',
                style: TextStyle(
                  fontFamily: 'Electrolize',
                ),
              ),
              backgroundColor: basicTheme().primaryColor),
          BottomNavigationBarItem(
              icon: Icon(Icons.camera),
              title: Text(
                'Search',
                style: TextStyle(
                  fontFamily: 'Electrolize',
                ),
              ),
              backgroundColor: basicTheme().primaryColor),
          BottomNavigationBarItem(
            icon: Icon(Icons.person),
            title: Text(
              'Profile',
              style: TextStyle(
                fontFamily: 'Electrolize',
              ),
            ),
            backgroundColor: basicTheme().primaryColor,
          ),
        ],
        onTap: (index) {
          navBloc.handleNavChange(index);
        }
        );
  }
}
