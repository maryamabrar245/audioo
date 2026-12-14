# Keep standard Android classes and MediaPlayer / VideoView callbacks
-keepclassmembers class * extends android.app.Activity {
    public void *(android.view.View);
}
