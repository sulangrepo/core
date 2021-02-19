import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/api/user_api.dart';
import 'package:sulang_native/app_localizations.dart';
import 'package:sulang_native/blocs/auth_bloc.dart';
import 'package:sulang_native/blocs/nav_bloc.dart';
import 'package:sulang_native/blocs/stripe_session_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
import 'package:sulang_native/components/bottom_navigation_bar.dart';
import 'package:sulang_native/components/progress_indicator.dart';
import 'package:sulang_native/components/top_navigation_bar.dart';
import 'package:sulang_native/containers/helpers.dart';
import 'package:sulang_native/theme/light.dart';

class PaymentSuccess extends StatefulWidget {
  @override
  _PaymentSuccessState createState() => _PaymentSuccessState();
}

class _PaymentSuccessState extends State<PaymentSuccess> {
  @override
  Widget build(BuildContext context) {
    final UserBloc userBloc = Provider.of<UserBloc>(context);
    final AuthBloc authBloc = Provider.of<AuthBloc>(context);
    final StripeSessionBloc stripeSessionBloc =
        Provider.of<StripeSessionBloc>(context);
    final NavBloc navBloc = Provider.of<NavBloc>(context);
    double c_width = MediaQuery.of(context).size.width * 0.8;

    return FutureBuilder(
        future: handleUserPremiumUpdateAfterCheckout(
            userBloc.userAuth.xsrf,
            authBloc.cookie,
            stripeSessionBloc.sessionId,
            userBloc.userAuth.user.id),
        builder: (BuildContext context, AsyncSnapshot snapshot) {
          if (snapshot.connectionState == ConnectionState.done) {
            if (snapshot.data == null) {
              return Scaffold(
                body: Center(
                  child: SulangProgressIndicator(),
                ),
              );
            } else {
              return (Scaffold(
                appBar: PreferredSize(
                    preferredSize: Size.fromHeight(50.0), //
                    child: TopNavBar(
                        title: retrieveRouteNameFromIndex(navBloc.navIndex))),
                body: Container(
                  padding: const EdgeInsets.all(16.0),
                  decoration: BoxDecoration(
                      gradient: new LinearGradient(
                          begin: FractionalOffset.topCenter,
                          end: FractionalOffset.bottomCenter,
                          colors: [
                        basicTheme().dialogBackgroundColor,
                        basicTheme().dialogBackgroundColor
                      ])),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.start,
                    mainAxisSize: MainAxisSize.max,
                    children: [
                      Padding(
                        padding: EdgeInsets.only(top: 50),
                        child: Center(
                            child: Column(
                          mainAxisAlignment: MainAxisAlignment
                              .center, //Center Column contents vertically,
                          crossAxisAlignment: CrossAxisAlignment
                              .center, //Center Column contents horizontally,
                          children: [
                            CircleAvatar(
                              radius: 60,
                              backgroundColor: basicTheme().backgroundColor,
                              child: ClipOval(
                                child: SizedBox(
                                  width: 100,
                                  height: 100,
                                  child: Image.asset('images/logo.png'),
                                ),
                              ),
                            ),
                            Padding(
                              padding: EdgeInsets.only(top: 10),
                              child: Text(
                                snapshot.data.statusCode == 204
                                    ? AppLocalizations.of(context).trans(
                                        'purchase.payment_successful_message')
                                    : AppLocalizations.of(context)
                                        .trans('feedback.error.page_not_found'),
                                style: TextStyle(
                                  fontSize: 30,
                                  color: basicTheme().secondaryHeaderColor,
                                  fontWeight: FontWeight.w500,
                                  fontFamily: 'Electrolize',
                                ),
                                textAlign: TextAlign.center,
                              ),
                            ),
                            Padding(
                              padding: EdgeInsets.only(top: 10),
                              child: FlatButton(
                                clipBehavior: Clip.antiAlias,
                                child: Container(
                                    padding: EdgeInsets.all(10),
                                    decoration: BoxDecoration(
                                      gradient: LinearGradient(
                                        colors: [
                                          Color.fromRGBO(254, 213, 212, 1),
                                          Color.fromRGBO(254, 213, 212, 0.6)
                                        ],
                                      ),
                                    ),
                                    child: Center(
                                      child: Text(
                                        snapshot.data.statusCode == 204
                                            ? AppLocalizations.of(context)
                                                .trans(
                                                    'purchase.explore_premium')
                                            : AppLocalizations.of(context)
                                                .trans('user_feedback.go_back'),
                                        style: TextStyle(
                                          fontSize: 15,
                                          color:
                                              basicTheme().secondaryHeaderColor,
                                          fontWeight: FontWeight.w500,
                                          fontFamily: 'Electrolize',
                                        ),
                                      ),
                                    )),
                                autofocus: true,
                                onPressed: () => {
                                  if (snapshot.data.statusCode == 204)
                                    {Navigator.pushNamed(context, '/profile')}
                                  else
                                    {Navigator.pushNamed(context, '/home')}
                                },
                              ),
                            )
                          ],
                        )),
                      )
                    ],
                  ),
                ),
                bottomNavigationBar: BottomNavBar(),
              ));
            }
          }
        });
  }
}
