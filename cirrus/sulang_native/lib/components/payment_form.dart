import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/api/constants.dart';
import 'package:sulang_native/api/payment_api.dart';
import 'package:sulang_native/blocs/auth_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
import 'package:sulang_native/components/progress_indicator.dart';
import 'package:sulang_native/models/stripe.dart';
import 'dart:io';
import 'package:webview_flutter/webview_flutter.dart';

class CheckoutPage extends StatefulWidget {
  final String sessionId;

  const CheckoutPage({Key key, this.sessionId}) : super(key: key);

  @override
  _CheckoutPageState createState() => _CheckoutPageState();
}

class _CheckoutPageState extends State<CheckoutPage> {
  WebViewController _controller;

  @override
  @override
  Widget build(BuildContext context) {

    final UserBloc userBloc = Provider.of<UserBloc>(context);
    final AuthBloc authBloc = Provider.of<AuthBloc>(context);

    return Scaffold(
      resizeToAvoidBottomInset: false,
      body: FutureBuilder(
          future: createCheckoutSession(userBloc.userAuth.xsrf, authBloc.cookie, userBloc.userAuth.user.id),
          builder: (BuildContext context, AsyncSnapshot snapshot) {
            if (snapshot.connectionState == ConnectionState.done) {
              print(snapshot.data);
              if (snapshot.data == null) {
                return Container(
                  child: Center(
                    child: SulangProgressIndicator(),
                  ),
                );
              } else {
                return  WebView(
        initialUrl: initialUrl,
        javascriptMode: JavascriptMode.unrestricted,
        onWebViewCreated: (controller) => _controller = controller,
        onPageFinished: (String url) {
          print(url);
          print(initialUrl);
          print(url == initialUrl);
          if (url == initialUrl) {
            StripeSession data = StripeSession.fromJson(jsonDecode(snapshot.data.body));
            _redirectToStripe(data.id);
          }
        },
      );
              }
            }
          }
      ),
    
    );
  }

  void _redirectToStripe(String sessionId) {
    print(sessionId);
    //<--- prepare the JS in a normal string
    final redirectToCheckoutJs = '''
    var stripe = Stripe(\'$STRIPE_KEY\');
        
    stripe.redirectToCheckout({
      sessionId: '$sessionId'
    }).then(function (result) {
      result.error.message = 'Error'
    });
    ''';
    print('evaluating JS....');
    _controller.evaluateJavascript(
        redirectToCheckoutJs); //<--- call the JS function on controller
  }

  String get initialUrl =>
      'data:text/html;base64,${base64Encode(Utf8Encoder().convert(kStripeHtmlPage))}';
}

const kStripeHtmlPage = '''
<!DOCTYPE html>
<html>
<script src="https://js.stripe.com/v3/"></script>
<head><title>Stripe checkout</title></head>
<body>
Hello Webview
</body>
</html>
''';
