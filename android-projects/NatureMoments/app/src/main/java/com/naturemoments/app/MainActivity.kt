package com.naturemoments.app

import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.widget.MediaController
import androidx.appcompat.app.AppCompatActivity
import com.naturemoments.app.databinding.ActivityMainBinding
import java.util.Locale

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var mediaController: MediaController

    private val timerHandler = Handler(Looper.getMainLooper())
    private var savedPositionMs: Int = 0
    private var shouldAutoResume: Boolean = true
    private var isCompleted: Boolean = false
    private var totalDurationMs: Int = 0

    private val timeUpdateRunnable = object : Runnable {
        override fun run() {
            if (totalDurationMs > 0) {
                val currentMs = binding.videoView.currentPosition
                val formatted = "${formatTime(currentMs)} / ${formatTime(totalDurationMs)}"
                binding.tvVideoTime.text = formatted
            }
            if (binding.videoView.isPlaying) {
                binding.tvVideoStatus.text = getString(R.string.status_playing)
                binding.btnPlayPause.text = getString(R.string.btn_play_pause_pause)
            } else if (!isCompleted && totalDurationMs > 0 && binding.videoView.currentPosition > 0) {
                binding.tvVideoStatus.text = getString(R.string.status_paused)
                binding.btnPlayPause.text = getString(R.string.btn_play_pause_play)
            }
            timerHandler.postDelayed(this, 300L)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        if (savedInstanceState != null) {
            savedPositionMs = savedInstanceState.getInt(KEY_POSITION, 0)
            shouldAutoResume = savedInstanceState.getBoolean(KEY_AUTO_RESUME, true)
        }

        setupVideoPlayer()
        setupQuickControls()
    }

    private fun setupVideoPlayer() {
        mediaController = MediaController(this)
        mediaController.setAnchorView(binding.videoContainer)
        binding.videoView.setMediaController(mediaController)

        val videoUri = Uri.parse("android.resource://$packageName/${R.raw.nature_moments}")
        binding.videoView.setVideoURI(videoUri)

        binding.videoView.setOnPreparedListener { mp ->
            binding.progressBuffering.visibility = View.GONE
            totalDurationMs = mp.duration.coerceAtLeast(binding.videoView.duration)
            binding.tvVideoTime.text = "${formatTime(savedPositionMs)} / ${formatTime(totalDurationMs)}"

            if (savedPositionMs > 0) {
                binding.videoView.seekTo(savedPositionMs)
            }

            if (shouldAutoResume) {
                isCompleted = false
                binding.videoView.start()
                binding.tvVideoStatus.text = getString(R.string.status_playing)
                binding.btnPlayPause.text = getString(R.string.btn_play_pause_pause)
            } else {
                binding.tvVideoStatus.text = getString(R.string.status_ready)
                binding.btnPlayPause.text = getString(R.string.btn_play_pause_play)
            }

            timerHandler.removeCallbacks(timeUpdateRunnable)
            timerHandler.post(timeUpdateRunnable)
        }

        binding.videoView.setOnCompletionListener {
            savedPositionMs = 0
            shouldAutoResume = false
            isCompleted = true
            binding.tvVideoStatus.text = getString(R.string.status_completed)
            binding.btnPlayPause.text = getString(R.string.btn_play_pause_play)
            binding.tvVideoTime.text = "${formatTime(totalDurationMs)} / ${formatTime(totalDurationMs)}"
        }

        binding.videoView.setOnErrorListener { _, _, _ ->
            binding.progressBuffering.visibility = View.GONE
            binding.tvVideoStatus.text = getString(R.string.status_error)
            true
        }
    }

    private fun setupQuickControls() {
        binding.btnPlayPause.setOnClickListener {
            if (binding.videoView.isPlaying) {
                binding.videoView.pause()
                shouldAutoResume = false
                savedPositionMs = binding.videoView.currentPosition
                binding.tvVideoStatus.text = getString(R.string.status_paused)
                binding.btnPlayPause.text = getString(R.string.btn_play_pause_play)
            } else {
                if (isCompleted) {
                    binding.videoView.seekTo(0)
                    isCompleted = false
                }
                binding.videoView.start()
                shouldAutoResume = true
                binding.tvVideoStatus.text = getString(R.string.status_playing)
                binding.btnPlayPause.text = getString(R.string.btn_play_pause_pause)
            }
        }

        binding.btnRewind.setOnClickListener {
            isCompleted = false
            val target = (binding.videoView.currentPosition - 5000).coerceAtLeast(0)
            binding.videoView.seekTo(target)
            savedPositionMs = target
            binding.tvVideoTime.text = "${formatTime(target)} / ${formatTime(totalDurationMs)}"
        }

        binding.btnForward.setOnClickListener {
            isCompleted = false
            val maxDuration = totalDurationMs.coerceAtLeast(binding.videoView.duration)
            val target = (binding.videoView.currentPosition + 5000).coerceAtMost(maxDuration)
            binding.videoView.seekTo(target)
            savedPositionMs = target
            binding.tvVideoTime.text = "${formatTime(target)} / ${formatTime(totalDurationMs)}"
        }

        binding.btnRestart.setOnClickListener {
            isCompleted = false
            savedPositionMs = 0
            shouldAutoResume = true
            binding.videoView.seekTo(0)
            binding.videoView.start()
            binding.tvVideoStatus.text = getString(R.string.status_playing)
            binding.btnPlayPause.text = getString(R.string.btn_play_pause_pause)
        }
    }

    private fun formatTime(ms: Int): String {
        val totalSeconds = (ms / 1000).coerceAtLeast(0)
        val minutes = totalSeconds / 60
        val seconds = totalSeconds % 60
        return String.format(Locale.US, "%02d:%02d", minutes, seconds)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        val pos = if (binding.videoView.currentPosition > 0) binding.videoView.currentPosition else savedPositionMs
        outState.putInt(KEY_POSITION, pos)
        outState.putBoolean(KEY_AUTO_RESUME, binding.videoView.isPlaying || shouldAutoResume)
    }

    override fun onPause() {
        super.onPause()
        timerHandler.removeCallbacks(timeUpdateRunnable)
        savedPositionMs = binding.videoView.currentPosition
        shouldAutoResume = binding.videoView.isPlaying
        if (binding.videoView.isPlaying) {
            binding.videoView.pause()
        }
    }

    override fun onResume() {
        super.onResume()
        if (totalDurationMs > 0) {
            if (savedPositionMs > 0) {
                binding.videoView.seekTo(savedPositionMs)
            }
            if (shouldAutoResume) {
                binding.videoView.start()
                binding.tvVideoStatus.text = getString(R.string.status_playing)
                binding.btnPlayPause.text = getString(R.string.btn_play_pause_pause)
            }
            timerHandler.removeCallbacks(timeUpdateRunnable)
            timerHandler.post(timeUpdateRunnable)
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        timerHandler.removeCallbacks(timeUpdateRunnable)
        binding.videoView.stopPlayback()
    }

    companion object {
        private const val KEY_POSITION = "key_video_position_ms"
        private const val KEY_AUTO_RESUME = "key_video_auto_resume"
    }
}
