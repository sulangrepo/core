import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/api/user_api.dart';
import 'package:sulang_native/blocs/auth_bloc.dart';
import 'package:sulang_native/blocs/stripe_session_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
import 'package:sulang_native/components/progress_indicator.dart';

class PaymentSuccess extends StatefulWidget {
  @override
  _PaymentSuccessState createState() => _PaymentSuccessState();
}

class _PaymentSuccessState extends State<PaymentSuccess> {
  @override
  Widget build(BuildContext context) {
    final UserBloc userBloc = Provider.of<UserBloc>(context);
    final AuthBloc authBloc = Provider.of<AuthBloc>(context);
    final StripeSessionBloc stripeSessionBloc = Provider.of<StripeSessionBloc>(context);

    return FutureBuilder(
      future: handleUserPremiumUpdateAfterCheckout(userBloc.userAuth.xsrf,
          authBloc.cookie, stripeSessionBloc.sessionId, userBloc.userAuth.user.id),
      builder: (BuildContext context, AsyncSnapshot snapshot) {
        if (snapshot.connectionState == ConnectionState.done) {
            print(snapshot.hasData);
            print(snapshot.data);
            if (snapshot.data == null) {
                return Container(
                  child: Center(
                    child: SulangProgressIndicator(),
                  ),
                );
            } else {
              print(snapshot.data.statusCode);
              if (snapshot.data.statusCode == 204) {
                 return (Container(
              child: Text("SUCCESS"),
            ));
              } else {
                 return (Container(
              child: Text("FAILED"),
            ));
              }
            }
        }
      },
    );
  }
}