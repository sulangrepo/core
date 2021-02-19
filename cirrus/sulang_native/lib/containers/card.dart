import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/material.dart';
import 'package:flutter_svg/svg.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/blocs/auth_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
import 'package:sulang_native/components/bottom_navigation_bar.dart';
import 'package:sulang_native/components/top_navigation_bar.dart';
import 'package:sulang_native/containers/helpers.dart';
import 'package:sulang_native/models/card.dart';
import 'package:sulang_native/models/card_set.dart';
import 'package:sulang_native/theme/light.dart';

class SingleCardView extends StatelessWidget {
  final CardData data;
  SingleCardView({
    Key key,
    @required this.data,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final AuthBloc authBloc = Provider.of<AuthBloc>(context);
    final UserBloc userBloc = Provider.of<UserBloc>(context);
    final String imagePath = data.image.split("/")[2];
    final String assetName = 'images/$imagePath';
    final Widget svgCard = SvgPicture.asset(
      assetName,
      semanticsLabel: imagePath,
    );
    AudioPlayer audioPlayer = AudioPlayer();
    play(String url) async {
    int result = await audioPlayer.play(url);
    if (result == 1) {
      // success
    }
  }

    return Scaffold(
      appBar: PreferredSize(
          preferredSize: Size.fromHeight(50.0), //
          child: TopNavBar(title: data.en.word)),
      body: Container(
        padding: EdgeInsets.only(top: 100, left: 10, right: 10, bottom: 100),
        decoration: BoxDecoration(
          gradient: new LinearGradient(
              begin: FractionalOffset.topCenter,
              end: FractionalOffset.bottomCenter,
              colors: [
                basicTheme().scaffoldBackgroundColor,
                basicTheme().primaryColor,
              ]),
        ),
        child: Center(
          child: Hero(
            tag: 'word-card-${data.id}',
            child: Material(
              color: Colors.transparent,
              child: Card(
            child: Expanded(
              child: Column(
                mainAxisSize: MainAxisSize.max,
                children: <Widget>[
                  ListTile(
                    leading: Container(
                      child: svgCard,
                      width: 40,
                    ),
                    title: Text(
                      data.en.word,
                      style: TextStyle(
                        fontFamily: 'Electrolize',
                        fontSize: 23,
                        color: basicTheme().backgroundColor,
                      ),
                    ),
                    subtitle: Text(
                      data.en.definition,
                      style: TextStyle(
                          fontFamily: 'Electrolize',
                          color: basicTheme().backgroundColor),
                    ),
                  ),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.end,
                    mainAxisAlignment: MainAxisAlignment.end,
                    children: <Widget>[
                      RaisedButton(
                        child: Container(
                          child: Image.asset("images/audio_male.png"),
                          width: 20,
                        ),
                        onPressed: () {
                          final url = constructS3SoundURL(userBloc.userAuth.user.learning[0], data.en.word, 'male');
                          play(url);
                        },
                      ),
                      const SizedBox(width: 8),
                      RaisedButton(
                        child: Container(
                          child: Image.asset("images/audio_female.png"),
                          width: 20,
                        ),
                        onPressed: () {
                          final url = constructS3SoundURL(userBloc.userAuth.user.learning[0], data.en.word, 'female');                    
                          play(url);
                        },
                      ),
                      const SizedBox(width: 8),
                    ],
                  ),
                ],
              ),
            ),
          ),
            ),
        ),
        ),
        // ]),
      ),
      bottomNavigationBar: BottomNavBar(), // new
    );
  }
}
