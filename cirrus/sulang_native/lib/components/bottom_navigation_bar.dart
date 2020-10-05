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
                color: Colors.black,
                ),
              title: Text(
                'Explore',
                style: TextStyle(
                  fontFamily: 'Electrolize',
                  color: Colors.black,
                ),
              ),
              backgroundColor: Colors.white
              ),
          BottomNavigationBarItem(
              icon: Icon(
                Icons.gamepad,
                color: Colors.black,
                ),
              title: Text(
                'Practice',
                style: TextStyle(
                  fontFamily: 'Electrolize',
                  color: Colors.black,
                ),
              ),
              backgroundColor: Colors.white),
          BottomNavigationBarItem(
              icon: Icon(
                Icons.camera,
                color: Colors.black,
                ),
              title: Text(
                'Search',
                style: TextStyle(
                  fontFamily: 'Electrolize',
                  color: Colors.black,
                ),
              ),
              backgroundColor: Colors.white),
          BottomNavigationBarItem(
            icon: Icon(
              Icons.person,
              color: Colors.black,
              ),
            title: Text(
              'Profile',
              style: TextStyle(
                fontFamily: 'Electrolize',
                color: Colors.black,
              ),
            ),
            backgroundColor: Colors.white,
          ),
        ],
        onTap: (index) {
          navBloc.handleNavChange(index);
        }
        );
  }
}
