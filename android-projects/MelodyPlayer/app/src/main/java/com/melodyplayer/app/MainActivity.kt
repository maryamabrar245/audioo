package com.melodyplayer.app

import android.media.AudioAttributes
import android.media.MediaPlayer
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.widget.SeekBar
import androidx.appcompat.app.AppCompatActivity
import com.melodyplayer.app.databinding.ActivityMainBinding
import java.util.Locale

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private var mediaPlayer: MediaPlayer? = null
    private val progressHandler = Handler(Looper.getMainLooper())

    private var totalDurationMs: Int = 0
    private var isUserSeeking: Boolean = false
    private var isPaused: Boolean = false

    private val updateSeekBarRunnable = object : Runnable {
        override fun run() {
            val player = mediaPlayer
            if (player != null && player.isPlaying && !isUserSeeking) {
                val currentPosition = player.currentPosition
                binding.seekBarAudio.progress = currentPosition
                binding.tvCurrentTime.text = formatDuration(currentPosition)
                progressHandler.postDelayed(this, 200L)
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        initMediaPlayer()
        setupControls()
        updateButtonStates(isPlaying = false, isPausedState = false)
    }

    private fun initMediaPlayer() {
        releaseMediaPlayer()
        val player = MediaPlayer.create(this, R.raw.melody_ambient)
        if (player != null) {
            player.setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build()
            )
            totalDurationMs = player.duration
            binding.seekBarAudio.max = totalDurationMs
            binding.tvTotalTime.text = formatDuration(totalDurationMs)

            player.setOnCompletionListener {
                progressHandler.removeCallbacks(updateSeekBarRunnable)
                isPaused = false
                binding.seekBarAudio.progress = 0
                binding.tvCurrentTime.text = getString(R.string.time_zero)
                binding.tvPlaybackStatus.text = getString(R.string.status_ready)
                updateButtonStates(isPlaying = false, isPausedState = false)
            }
            mediaPlayer = player
        }
    }

    private fun setupControls() {
        binding.btnPlay.setOnClickListener {
            playAudio()
        }

        binding.btnPause.setOnClickListener {
            pauseAudio()
        }

        binding.btnStop.setOnClickListener {
            stopAudio()
        }

        binding.seekBarAudio.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean) {
                if (fromUser) {
                    binding.tvCurrentTime.text = formatDuration(progress)
                }
            }

            override fun onStartTrackingTouch(seekBar: SeekBar?) {
                isUserSeeking = true
            }

            override fun onStopTrackingTouch(seekBar: SeekBar?) {
                isUserSeeking = false
                val targetPosition = seekBar?.progress ?: 0
                if (mediaPlayer == null) {
                    initMediaPlayer()
                }
                mediaPlayer?.seekTo(targetPosition)
                binding.tvCurrentTime.text = formatDuration(targetPosition)
            }
        })
    }

    private fun playAudio() {
        if (mediaPlayer == null) {
            initMediaPlayer()
        }
        val player = mediaPlayer ?: return
        if (!player.isPlaying) {
            player.start()
            isPaused = false
            binding.tvPlaybackStatus.text = getString(R.string.status_playing)
            updateButtonStates(isPlaying = true, isPausedState = false)
            progressHandler.removeCallbacks(updateSeekBarRunnable)
            progressHandler.post(updateSeekBarRunnable)
        }
    }

    private fun pauseAudio() {
        val player = mediaPlayer ?: return
        if (player.isPlaying) {
            player.pause()
            isPaused = true
            progressHandler.removeCallbacks(updateSeekBarRunnable)
            binding.tvPlaybackStatus.text = getString(R.string.status_paused)
            updateButtonStates(isPlaying = false, isPausedState = true)
        }
    }

    private fun stopAudio() {
        progressHandler.removeCallbacks(updateSeekBarRunnable)
        mediaPlayer?.let { player ->
            if (player.isPlaying || isPaused) {
                player.stop()
            }
        }
        releaseMediaPlayer()
        isPaused = false
        binding.seekBarAudio.progress = 0
        binding.tvCurrentTime.text = getString(R.string.time_zero)
        binding.tvPlaybackStatus.text = getString(R.string.status_stopped)
        updateButtonStates(isPlaying = false, isPausedState = false)
    }

    private fun updateButtonStates(isPlaying: Boolean, isPausedState: Boolean) {
        binding.btnPlay.isEnabled = !isPlaying
        binding.btnPlay.alpha = if (isPlaying) 0.65f else 1.0f

        binding.btnPause.isEnabled = isPlaying
        binding.btnPause.alpha = if (isPlaying) 1.0f else 0.45f

        val canStop = isPlaying || isPausedState
        binding.btnStop.isEnabled = canStop
        binding.btnStop.alpha = if (canStop) 1.0f else 0.45f
    }

    private fun formatDuration(durationMs: Int): String {
        val totalSeconds = (durationMs / 1000).coerceAtLeast(0)
        val minutes = totalSeconds / 60
        val seconds = totalSeconds % 60
        return String.format(Locale.US, "%02d:%02d", minutes, seconds)
    }

    private fun releaseMediaPlayer() {
        progressHandler.removeCallbacks(updateSeekBarRunnable)
        mediaPlayer?.release()
        mediaPlayer = null
    }

    override fun onStop() {
        super.onStop()
        if (mediaPlayer?.isPlaying == true) {
            pauseAudio()
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        releaseMediaPlayer()
    }
}
