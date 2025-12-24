// Audio Player System
class AudioPlayer {
  constructor() {
    this.audio = document.getElementById("audioPlayer")
    this.globalPlayer = document.getElementById("globalPlayer")
    this.currentBeat = null
    this.playlist = []
    this.currentIndex = 0
    this.isPlaying = false
    this.isMuted = false
    this.volume = 0.5

    this.init()
  }

  init() {
    console.log("[v0] Initializing audio player")

    if (!this.audio) {
      console.error("[v0] Audio element not found")
      return
    }

    // Set initial volume
    this.audio.volume = this.volume

    // Setup event listeners
    this.setupEventListeners()

    // Update volume slider
    const volumeSlider = document.getElementById("volumeSlider")
    if (volumeSlider) {
      volumeSlider.value = this.volume * 100
    }

    console.log("[v0] Audio player initialized")
  }

  setupEventListeners() {
    // Audio events
    this.audio.addEventListener("loadedmetadata", () => {
      this.updateDuration()
    })

    this.audio.addEventListener("timeupdate", () => {
      this.updateProgress()
    })

    this.audio.addEventListener("ended", () => {
      this.nextTrack()
    })

    this.audio.addEventListener("play", () => {
      this.isPlaying = true
      this.updatePlayButton()
      this.updateBeatCardState()
    })

    this.audio.addEventListener("pause", () => {
      this.isPlaying = false
      this.updatePlayButton()
      this.updateBeatCardState()
    })

    this.audio.addEventListener("error", (e) => {
      console.log("!!!!!!!!!!!!!!!!!!!!!!!2222222222222222222222222")
      console.log(this.audio)
      console.error("[v0] Audio error:", e)
      this.showError("Ошибка воспроизведения аудио")
    })

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT") return

      switch (e.code) {
        case "Space":
          e.preventDefault()
          this.togglePlay()
          break
        case "ArrowLeft":
          e.preventDefault()
          this.seekRelative(-10)
          break
        case "ArrowRight":
          e.preventDefault()
          this.seekRelative(10)
          break
        case "ArrowUp":
          e.preventDefault()
          this.setVolume(Math.min(100, this.volume * 100 + 10))
          break
        case "ArrowDown":
          e.preventDefault()
          this.setVolume(Math.max(0, this.volume * 100 - 10))
          break
      }
    })
  }

  playBeat(beatId) {
    console.warn("BEAT BEAT BAET")
    console.log("[v0] Playing beat:", beatId)

    // Find beat by ID, not by array index
    const beats = JSON.parse(localStorage.getItem("beats")) || []
    const beat = beats.find(b => b.id === beatId)

    console.log("BEAT BEAT INIT")
    console.log(beat)
    if (!beat) {
      console.error("[v0] Beat not found:", beatId)
      return
    }

    // If same beat is playing, toggle play/pause
    if (this.currentBeat && this.currentBeat.id === beat.id) {
      this.togglePlay()
      return
    }

    // Load new beat
    this.currentBeat = beat
    this.loadBeat(beat)
    this.showGlobalPlayer()
    this.updateBeatCardState()

    // Add to playlist if not already there
    if (!this.playlist.find((b) => b.id === beat.id)) {
      this.playlist.push(beat)
      this.currentIndex = this.playlist.length - 1
    } else {
      this.currentIndex = this.playlist.findIndex((b) => b.id === beat.id)
    }
  }

  loadBeat(beat) {
    console.log("[v0] Loading beat:", beat.title)

    console.warn(beat)

    // Create audio URL (using placeholder for demo)
    const audioUrl = `/placeholder.svg?height=1&width=1&query=audio-file-${beat.title.toLowerCase().replace(/\s+/g, "-")}`

    this.audio.src = beat.preview_url
    this.audio.load()

    // Update player UI
    this.updatePlayerInfo(beat)

    // Auto play
    this.audio.play().catch((error) => {
      console.error("[v0] Auto play failed:", error)
      this.showError("Не удалось воспроизвести трек. Нажмите кнопку воспроизведения.")
    })
  }

  updatePlayerInfo(beat) {
    const playerCover = document.getElementById("playerCover")
    const playerTitle = document.getElementById("playerTitle")
    const playerArtist = document.getElementById("playerArtist")

    if (playerCover) playerCover.src = "./public/beat-preview.jpg"
    if (playerTitle) playerTitle.textContent = beat.title
    if (playerArtist) playerArtist.textContent = beat.artist
  }

  showGlobalPlayer() {
    if (this.globalPlayer) {
      this.globalPlayer.style.display = "flex"
    }
  }

  hideGlobalPlayer() {
    if (this.globalPlayer) {
      this.globalPlayer.style.display = "none"
    }
  }

  togglePlay() {
    console.log("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
    console.warn(this.audio)
    
    if (!this.audio.src) return

    if (this.isPlaying) {
      this.audio.pause()
    } else {
      this.audio.play().catch((error) => {
        console.error("[v0] Play failed:", error)
        this.showError("Не удалось воспроизвести трек")
      })
    }
  }

  previousTrack() {
    if (this.playlist.length === 0) return

    this.currentIndex = this.currentIndex > 0 ? this.currentIndex - 1 : this.playlist.length - 1
    const beat = this.playlist[this.currentIndex]
    this.playBeat(beat.id)
  }

  nextTrack() {
    if (this.playlist.length === 0) return

    this.currentIndex = this.currentIndex < this.playlist.length - 1 ? this.currentIndex + 1 : 0
    const beat = this.playlist[this.currentIndex]
    this.playBeat(beat.id)
  }

  seekTo(event) {
    if (!this.audio.duration) return

    const progressBar = event.currentTarget
    const rect = progressBar.getBoundingClientRect()
    const percent = (event.clientX - rect.left) / rect.width
    const time = percent * this.audio.duration

    this.audio.currentTime = time
  }

  seekRelative(seconds) {
    if (!this.audio.duration) return

    const newTime = Math.max(0, Math.min(this.audio.duration, this.audio.currentTime + seconds))
    this.audio.currentTime = newTime
  }

  setVolume(value) {
    this.volume = value / 100
    this.audio.volume = this.volume

    const volumeSlider = document.getElementById("volumeSlider")
    if (volumeSlider) {
      volumeSlider.value = value
    }

    // Update mute button
    this.updateMuteButton()
  }

  toggleMute() {
    if (this.isMuted) {
      this.audio.volume = this.volume
      this.isMuted = false
    } else {
      this.audio.volume = 0
      this.isMuted = true
    }

    this.updateMuteButton()
  }

  updatePlayButton() {
    const playBtn = document.getElementById("playBtn")
    if (playBtn) {
      playBtn.textContent = this.isPlaying ? "⏸" : "▶"
    }
  }

  updateMuteButton() {
    const muteBtn = this.globalPlayer?.querySelector('[onclick="toggleMute()"]')
    if (muteBtn) {
      if (this.isMuted || this.audio.volume === 0) {
        muteBtn.textContent = "🔇"
      } else if (this.audio.volume < 0.5) {
        muteBtn.textContent = "🔉"
      } else {
        muteBtn.textContent = "🔊"
      }
    }
  }

  updateProgress() {
    if (!this.audio.duration) return

    const progress = (this.audio.currentTime / this.audio.duration) * 100
    const progressFill = document.getElementById("progressFill")
    if (progressFill) {
      progressFill.style.width = `${progress}%`
    }

    // Update time displays
    const currentTime = document.getElementById("currentTime")
    const totalTime = document.getElementById("totalTime")

    if (currentTime) {
      currentTime.textContent = this.formatTime(this.audio.currentTime)
    }
    if (totalTime) {
      totalTime.textContent = this.formatTime(this.audio.duration)
    }
  }

  updateDuration() {
    const totalTime = document.getElementById("totalTime")
    if (totalTime && this.audio.duration) {
      totalTime.textContent = this.formatTime(this.audio.duration)
    }
  }

  updateBeatCardState() {
    // Remove playing state from all cards
    document.querySelectorAll(".beat-card").forEach((card) => {
      card.classList.remove("playing")
      const playBtn = card.querySelector(".play-btn")
      if (playBtn) {
        playBtn.innerHTML = "▶ Играть"
      }
    })

    // Add playing state to current card
    if (this.currentBeat) {
      const currentCard = document.querySelector(`[data-beat-id="${this.currentBeat.id}"]`)
      if (currentCard) {
        currentCard.classList.add("playing")
        const playBtn = currentCard.querySelector(".play-btn")
        if (playBtn) {
          playBtn.innerHTML = this.isPlaying ? "⏸ Пауза" : "▶ Играть"
        }
      }
    }
  }

  formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return "0:00"

    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = Math.floor(seconds % 60)
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  showError(message) {
    // Remove existing error messages first
    const existingErrors = document.querySelectorAll(".message.error")
    existingErrors.forEach(error => error.remove())

    // Create new error message
    const errorEl = document.createElement("div")
    errorEl.className = "message error"
    errorEl.textContent = message

    // Insert at top of page
    const container = document.querySelector(".container")
    if (container) {
      container.insertBefore(errorEl, container.firstChild)
    }

    // Auto remove after 5 seconds
    setTimeout(() => {
      if (errorEl.parentNode) {
        errorEl.remove()
      }
    }, 5000)
  }

  // Public methods for global access
  getCurrentBeat() {
    return this.currentBeat
  }

  getPlaylist() {
    return this.playlist
  }

  addToPlaylist(beat) {
    if (!this.playlist.find((b) => b.id === beat.id)) {
      this.playlist.push(beat)
    }
  }

  clearPlaylist() {
    this.playlist = []
    this.currentIndex = 0
  }
}

// Global functions for HTML onclick handlers
function togglePlay() {
  if (window.player) {
    window.player.togglePlay()
  }
}

function previousTrack() {
  if (window.player) {
    window.player.previousTrack()
  }
}

function nextTrack() {
  if (window.player) {
    window.player.nextTrack()
  }
}

function seekTo(event) {
  if (window.player) {
    window.player.seekTo(event)
  }
}

function setVolume(value) {
  if (window.player) {
    window.player.setVolume(value)
  }
}

function toggleMute() {
  if (window.player) {
    window.player.toggleMute()
  }
}

function playBeat(beatId) {
  if (window.player) {
    window.player.playBeat(beatId)
  }
}

// Initialize player when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  console.log("[v0] Initializing audio player system")
  window.player = new AudioPlayer()

  // Make playBeat globally available
  window.playBeat = playBeat
})

// Export for use in other modules
if (typeof module !== "undefined" && module.exports) {
  module.exports = AudioPlayer
}
