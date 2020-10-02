import 'package:flutter/material.dart';
import 'package:flutter_svg/svg.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/api/card_api.dart';
import 'package:sulang_native/blocs/auth_bloc.dart';
import 'package:sulang_native/blocs/card_data_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
import 'package:sulang_native/components/bottom_navigation_bar.dart';

class Explore extends StatefulWidget {
  @override
  _ExploreState createState() => _ExploreState();
}

class _ExploreState extends State<Explore> {
  @override
  Widget build(BuildContext context) {
    final UserBloc userBloc = Provider.of<UserBloc>(context);
    final AuthBloc authBloc = Provider.of<AuthBloc>(context);
    final CardDataBloc cardDataBloc = Provider.of<CardDataBloc>(context);

    if (cardDataBloc.cardData == null) {
      return Scaffold(
        body: FutureBuilder(
          future: fetchCards(userBloc.userAuth.xsrf, authBloc.cookie),
          builder: (BuildContext context, AsyncSnapshot snapshot) {
            if (snapshot.connectionState == ConnectionState.done) {
              if (snapshot.data == null) {
                return Container(
                  child: Center(
                    child: CircularProgressIndicator(),
                  ),
                );
              }
              if (!userBloc.userAuth.user.nativeUpdated) {
                return Container();
              } else {
                return ListView.builder(
                  itemCount: 364,
                  itemBuilder: (BuildContext context, int index) {
                    final String imagePath =
                        snapshot.data[index].image.split("/")[2];
                    final String assetName = 'images/$imagePath';
                    final Widget svg = SvgPicture.asset(
                      assetName,
                      semanticsLabel: imagePath,
                    );
                    return ListTile(
                        onTap: () => {
                              Navigator.pushNamed(context,
                                  "/explore/${snapshot.data[index].id}")
                            },
                        title: Text(
                          snapshot.data[index].en.word,
                          style: TextStyle(
                            fontFamily: 'Electrolize',
                          ),
                        ),
                        subtitle: Text(
                          snapshot.data[index].zhT.word,
                          style: TextStyle(
                            fontFamily: 'Electrolize',
                          ),
                        ),
                        leading: ConstrainedBox(
                          constraints: BoxConstraints(
                            minWidth: 35,
                            minHeight: 35,
                            maxWidth: 35,
                            maxHeight: 35,
                          ),
                          child: svg,
                        ));
                  },
                );
              }
            } else {
              return CircularProgressIndicator();
            }
          },
        ),
      );
    } else {
      return Container();
    }
  }
}
