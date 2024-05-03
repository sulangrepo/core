import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:sulang_native/containers/card.dart';
import 'package:sulang_native/containers/home.dart';
import 'package:sulang_native/containers/login.dart';
import 'package:sulang_native/containers/onboarding.dart';
import 'package:sulang_native/containers/payment.dart';
import 'package:sulang_native/containers/profile.dart';
import 'package:sulang_native/containers/register.dart';
import 'package:sulang_native/containers/settings.dart';
import 'package:sulang_native/containers/subscription.dart';

class AnimatedRoute extends CupertinoPageRoute {
  AnimatedRoute()
      : super(builder: (BuildContext context) => new Register());


  // OPTIONAL IF YOU WISH TO HAVE SOME EXTRA ANIMATION WHILE ROUTING
  @override
  Widget buildPage(BuildContext context, Animation<double> animation,
      Animation<double> secondaryAnimation) {
    return new FadeTransition(opacity: animation, child: new Register());
  }
}


// https://resocoder.com/2019/04/27/flutter-routes-navigation-parameters-named-routes-ongenerateroute/
class RouteGenerator {
  static Route<dynamic> generateRoute(RouteSettings settings) {
    // Getting arguments passed in while calling Navigator.pushNamed
    final args = settings.arguments;

    switch (settings.name) {
      case '/':
        return MaterialPageRoute(builder: (_) => Login());
      case '/login':
        return MaterialPageRoute(builder: (_) => Login());
      case '/register':
        return MaterialPageRoute(builder: (_) => Register());
      case '/onboarding':
        return MaterialPageRoute(builder: (_) => OnBoardingPages());
      case '/profile':
        return MaterialPageRoute(builder: (_) => Home());
      case '/home':
        return MaterialPageRoute(builder: (_) => Home());
      case '/practice':
        return MaterialPageRoute(builder: (_) => Home());
      case '/search':
        return MaterialPageRoute(builder: (_) => Home());
      case '/card':
        return MaterialPageRoute(builder: (_) => SingleCardView(data: args));
      case '/subscription':
        return MaterialPageRoute(builder: (_) => Subscription());
      case '/success':
        return MaterialPageRoute(builder: (_) => PaymentSuccess());
      case '/cancel':
        return MaterialPageRoute(builder: (_) => PaymentSuccess());
      case '/settings':
        return MaterialPageRoute(builder: (_) => Settings());
      default:
        // If there is no such named route in the switch statement, e.g. /third
        return _errorRoute();
    }
  }

  static Route<dynamic> _errorRoute() {
    return MaterialPageRoute(builder: (_) {
      return Scaffold(
        appBar: AppBar(
          title: Text('Error'),
        ),
        body: Center(
          child: Text('ERROR'),
        ),
      );
    });
  }
}
