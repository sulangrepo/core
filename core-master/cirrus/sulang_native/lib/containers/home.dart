import 'package:animations/animations.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/blocs/nav_bloc.dart';
import 'package:sulang_native/components/bottom_navigation_bar.dart';
import 'package:sulang_native/components/top_navigation_bar.dart';
import 'package:sulang_native/containers/explore.dart';
import 'package:sulang_native/containers/helpers.dart';
import 'package:sulang_native/containers/practice.dart';
import 'package:sulang_native/containers/profile.dart';
import 'package:sulang_native/containers/search.dart';

class Home extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final NavBloc navBloc = Provider.of<NavBloc>(context);
    final List<Widget> _children = [
      Explore(),
      Practice(),
      Search(),
      Profile(),
    ];

    return Scaffold(
      appBar: PreferredSize(
          preferredSize: Size.fromHeight(50.0), //
          child:
              TopNavBar(title: retrieveRouteNameFromIndex(navBloc.navIndex))),
      body: PageTransitionSwitcher(
        transitionBuilder: (
          Widget child,
          Animation<double> animation,
          Animation<double> secondaryAnimation,
        ) {
          return FadeThroughTransition(
            animation: animation,
            secondaryAnimation: secondaryAnimation,
            child: child,
          );
        },
        child: _children[navBloc.navIndex],
      ), // new
      bottomNavigationBar: BottomNavBar(),
    );
  }
}
