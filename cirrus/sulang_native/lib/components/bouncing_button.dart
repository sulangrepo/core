import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/blocs/onboarding_bloc.dart';
import 'package:sulang_native/containers/constants.dart';
import 'package:sulang_native/theme/light.dart';
// https://medium.com/flutterdevs/bouncing-button-animation-in-flutter-d0296442f3c5
class BouncingButton extends StatefulWidget {
  final String buttonText;
  final int index;
  final String type;
  final String path;
  BouncingButton({
    Key key,
    @required this.buttonText,
    @required this.index,
    @required this.type,
    @required this.path
  }) : super(key: key);
  @override
  _BouncingButtonState createState() => _BouncingButtonState();
}

class _BouncingButtonState extends State<BouncingButton>
    with SingleTickerProviderStateMixin {
  double _scale;
  AnimationController _controller;
  @override
  void initState() {
    _controller = AnimationController(
      vsync: this,
      duration: Duration(
        milliseconds: 500,
      ),
      lowerBound: 0.0,
      upperBound: 0.2,
    )..addListener(() {
        setState(() {});
      });
    super.initState();
  }

  @override
  void dispose() {
    super.dispose();
    _controller.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final OnBoardingBloc onboardingBloc = Provider.of<OnBoardingBloc>(context);
    _scale = 1 - _controller.value;
    return Center(
      child: GestureDetector(
        onTapDown: _tapDown(context, widget.path, widget.type, widget.index, onboardingBloc),
        onTapUp: _tapUp,
        child: Transform.scale(
          scale: _scale,
          child: _animatedButton(widget.buttonText),
        ),
      ),
    );
  }

  Widget _animatedButton(String buttonText) {
    return Container(
      height: 50,
      width: 100,
      decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(100.0),
          boxShadow: [
            BoxShadow(
              color: Color(0x80000000),
              blurRadius: 12.0,
              offset: Offset(0.0, 5.0),
            ),
          ],
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              basicTheme().cardColor,
              basicTheme().accentColor
            ],
          )),
      child: Center(
        child: Text(
          buttonText,
          style: TextStyle(
              fontFamily: 'Electrolize',
              fontSize: 20.0, 
              fontWeight: FontWeight.bold, 
              color: basicTheme().backgroundColor),
        ),
      ),
    );
  }

  _tapDown(BuildContext context, String path, type, int index, OnBoardingBloc obBloc) {
    _controller.forward();
    switch (type){
      case CHILD_FORM_TYPE:
         obBloc.handleOnboardingChange(index);
         break;
      case GENERIC_BUTTON_TYPE:
        Navigator.pushNamed(context, path);
        break;
    }
  }

  void _tapUp(TapUpDetails details) {
    _controller.reverse();
  }
}
