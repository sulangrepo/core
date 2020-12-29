import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/blocs/ui_bloc.dart';

class ErrorWidget extends StatefulWidget {
  @override
  _ErrorWidgetState createState() => _ErrorWidgetState();
}

class _ErrorWidgetState extends State<ErrorWidget> {
  @override
  Widget build(BuildContext context) {
    final UIBloc uiBloc = Provider.of<UIBloc>(context);
    return Container(
      child: SnackBar(
          content: new Text('${uiBloc.uiState.feedbackMessage}'),
          duration: new Duration(seconds: 5),
        ),
    );
  }
}
