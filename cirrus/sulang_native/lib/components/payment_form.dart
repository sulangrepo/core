import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/api/constants.dart';
import 'package:sulang_native/api/payment_api.dart';
import 'package:sulang_native/api/user_api.dart';
import 'package:sulang_native/blocs/auth_bloc.dart';
import 'package:sulang_native/blocs/stripe_session_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
import 'package:sulang_native/components/progress_indicator.dart';
import 'package:sulang_native/models/stripe.dart';
import 'package:sulang_native/models/updatable_user_attributes.dart';
import 'package:webview_flutter/webview_flutter.dart';

class CheckoutPage extends StatefulWidget {
  // const CheckoutPage({Key key, this.sessionId}) : super(key: key);

  @override
  _CheckoutPageState createState() => _CheckoutPageState();
}

class _CheckoutPageState extends State<CheckoutPage> {
  WebViewController _controller;

  @override
  @override
  Widget build(BuildContext context) {
    final StripeSessionBloc stripeSessionBloc =
        Provider.of<StripeSessionBloc>(context);
    return Scaffold(
      resizeToAvoidBottomInset: false,
      body: WebView(
        initialUrl: initialUrl,
        javascriptMode: JavascriptMode.unrestricted,
        onWebViewCreated: (controller) => _controller = controller,
        navigationDelegate: (NavigationRequest request) {
          if (request.url.contains('success')) {
            Navigator.pushNamed(context, "/success");
          } else if (request.url.contains('cancel')) {
            Navigator.pushNamed(context, "/cancel");
          }
          return NavigationDecision.navigate;
        },
        onPageFinished: (String url) {
          if (url == initialUrl) {
            _redirectToStripe(stripeSessionBloc.sessionId);
          }
        },
      ),
    );
  }

  void _redirectToStripe(String sessionId) async {
    //<--- prepare the JS in a normal string
    final redirectToCheckoutJs = '''
var stripe = Stripe(\'$STRIPE_KEY\');
stripe.redirectToCheckout({
  sessionId: '$sessionId'
}).then(function (result) {
  result.error.message = 'Error'
});
''';

    try {
      await _controller.evaluateJavascript(
          redirectToCheckoutJs); //<--- call the JS function on controller

    } on PlatformException catch (e) {
      if (!e.details.contains(
          'JavaScript execution returned a result of an unsupported type')) {
        rethrow;
      }
    }
  }

  String get initialUrl =>
      'data:text/html;base64,${base64Encode(Utf8Encoder().convert(kStripeHtmlPage))}';
}

const kStripeHtmlPage = '''
<!DOCTYPE html>
<html>
<script src="https://js.stripe.com/v3/"></script>
<head><title>Stripe checkout</title></head>
<body style="background-color: #94a8f1;">
</body>
</html>
''';
