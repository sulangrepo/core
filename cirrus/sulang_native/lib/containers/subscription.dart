import 'package:flutter/material.dart';
import 'package:sulang_native/components/bottom_navigation_bar.dart';
import 'package:sulang_native/components/payment_form.dart';
import 'package:sulang_native/components/top_navigation_bar.dart';

class Subscription extends StatefulWidget {
  @override
  _SubscriptionState createState() => _SubscriptionState();
}

class _SubscriptionState extends State<Subscription> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: PreferredSize(
          preferredSize: Size.fromHeight(50.0), //
          child: TopNavBar(title: 'subscription.my')
          ),
      body: Container(
        child: CheckoutPage(),
      ), // new
      bottomNavigationBar: BottomNavBar(),
    );
  }
}