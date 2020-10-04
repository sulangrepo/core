import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/api/profile_api.dart';
import 'package:sulang_native/blocs/auth_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';

class ImageCapture extends StatefulWidget {

  PickedFile _imageFile;

  ImageCapture(this._imageFile);

  @override
  _ImageCaptureState createState() => _ImageCaptureState();
}

class _ImageCaptureState extends State<ImageCapture> {
  PickedFile _imageFile;

   @override
        void initState() {
          _imageFile = widget._imageFile;
          super.initState();
    }

  Future<void> _pickImage(ImageSource source, String xsrf, cookie, int userId) async {
    PickedFile selected = await ImagePicker().getImage(source: source);

    uploadProfileImage(xsrf, cookie, selected, userId);
    setState(() {
      _imageFile = selected;
    });
    
  }

  void _clear() {
    setState(() {
      _imageFile = null;
    });
  }

  @override
  Widget build(BuildContext context) {

    final UserBloc userBloc = Provider.of<UserBloc>(context);
    final AuthBloc authBloc = Provider.of<AuthBloc>(context);
    
    return Column(
        children: [
          Row(
             mainAxisSize: MainAxisSize.max, 
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              GestureDetector(
                onTap: () {
                  _pickImage(
                    ImageSource.gallery, 
                    userBloc.userAuth.xsrf, 
                    authBloc.cookie, 
                    userBloc.userAuth.user.id);
                },
                child: CircleAvatar(
                    radius: 50,
                    backgroundColor: Colors.white,
                    child: ClipOval(
                      child: SizedBox(
                        width: 70,
                        height: 70,
                        child: (_imageFile != null && _imageFile.path != null
                            ? Image.file(File(_imageFile.path),
                                fit: BoxFit.fill)
                            : Image.asset('images/logo.png')),
                      ),
                    )),
              ),
            ],
          ),
        ]);
  }
}
