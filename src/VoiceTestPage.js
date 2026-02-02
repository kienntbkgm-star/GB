import React, { useState, useRef } from 'react'

const GOOGLE_SPEECH_API_KEY = 'AIzaSyApJaT4d5shXNeeusl2etUgTTM01YojbXQ'

const arrayBufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer)
  const chunkSize = 0x8000
  let binary = ''
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const chunk = bytes.subarray(offset, offset + chunkSize)
    binary += String.fromCharCode(...chunk)
  }
  return window.btoa(binary)
}

const convertBlobToLinear16Base64 = async (audioBlob) => {
  try {
    // Tạo một AudioContext mới cho mỗi lần chuyển đổi
    const AudioContext = window.AudioContext || window.webkitAudioContext
    const audioCtx = new AudioContext()
    
    const arrayBuffer = await audioBlob.arrayBuffer()
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer)
    
    // Lấy dữ liệu từ kênh đầu tiên
    const channelData = audioBuffer.getChannelData(0)
    const pcmBuffer = new ArrayBuffer(channelData.length * 2)
    const dataView = new DataView(pcmBuffer)
    
    // Chuyển đổi float32 sang int16
    for (let i = 0; i < channelData.length; i += 1) {
      let sample = Math.max(-1, Math.min(1, channelData[i]))
      // Chuyển từ float [-1, 1] sang int16
      sample = sample < 0 ? sample * 32768 : sample * 32767
      dataView.setInt16(i * 2, sample, true) // little-endian
    }
    
    // KHÔNG đóng audioCtx ở đây để tránh lỗi
    // Chỉ đóng nếu cần thiết
    setTimeout(() => {
      if (audioCtx.state !== 'closed') {
        audioCtx.close().catch(() => {})
      }
    }, 1000)
    
    return {
      content: arrayBufferToBase64(pcmBuffer),
      sampleRate: audioBuffer.sampleRate
    }
  } catch (error) {
    console.error('Lỗi chuyển đổi audio:', error)
    throw error
  }
}

const VoiceTestPage = ({ onEnterMain }) => {
  const [isListening, setIsListening] = useState(false)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [rawResult, setRawResult] = useState('')
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const streamRef = useRef(null)
  const recordingTimeoutRef = useRef(null)

  const startListening = async () => {
    setError('')
    setResult('')
    setRawResult('')

    try {
      // Kiểm tra hỗ trợ browser
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Trình duyệt không hỗ trợ truy cập microphone')
      }

      if (!window.MediaRecorder) {
        throw new Error('Trình duyệt không hỗ trợ MediaRecorder API')
      }

      setIsListening(true)
      
      // Yêu cầu quyền microphone với cấu hình tối ưu
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1,  // Mono
          sampleRate: 16000, // 16kHz (tối ưu cho speech recognition)
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        }
      })
      
      streamRef.current = stream

      // Chọn mime type phù hợp
      let mimeType = 'audio/webm'
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mimeType = 'audio/webm;codecs=opus'
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4'
      }

      const mediaRecorder = new MediaRecorder(stream, { 
        mimeType,
        audioBitsPerSecond: 16000 // Bitrate thấp cho speech
      })
      
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        try {
          if (audioChunksRef.current.length === 0) {
            throw new Error('Không có dữ liệu audio được ghi lại')
          }
          
          const audioBlob = new Blob(audioChunksRef.current, { 
            type: mimeType 
          })
          
          console.log('🎤 Audio recorded, blob size:', audioBlob.size, 'type:', audioBlob.type)
          
          if (audioBlob.size === 0) {
            throw new Error('Audio blob rỗng')
          }
          
          await sendAudioToAPI(audioBlob)
        } catch (err) {
          console.error('Lỗi khi xử lý audio:', err)
          setError(`❌ Lỗi xử lý audio: ${err.message}`)
          setIsListening(false)
        }
      }

      mediaRecorder.onerror = (event) => {
        console.error('MediaRecorder error:', event.error)
        setError(`❌ Lỗi ghi âm: ${event.error.message}`)
        setIsListening(false)
      }

      // Bắt đầu ghi âm
      mediaRecorder.start()
      console.log('🎤 Bắt đầu ghi âm...')
      setError('🔴 Đang ghi âm... (800ms)')

      // Tự động dừng sau 800ms
      recordingTimeoutRef.current = setTimeout(() => {
        console.log('⏱️ Tự động dừng ghi âm sau 800ms')
        stopListening()
      }, 1500)

    } catch (err) {
      console.error('Lỗi khởi tạo microphone:', err)
      setError(`❌ Lỗi truy cập microphone: ${err.message}`)
      setIsListening(false)
    }
  }

  const stopListening = () => {
    console.log('🛑 Dừng ghi âm...')
    
    // Dừng MediaRecorder nếu đang recording
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.stop()
      } catch (err) {
        console.error('Lỗi khi dừng MediaRecorder:', err)
      }
    }

    // Dừng tất cả audio tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop()
        track.enabled = false
      })
    }

    // Clear timeout
    if (recordingTimeoutRef.current) {
      clearTimeout(recordingTimeoutRef.current)
      recordingTimeoutRef.current = null
    }

    setIsListening(false)
    setError('✓ Đã ngưng ghi âm, đang xử lý...')
  }

  const sendAudioToGoogle = async (audioBlob) => {
    try {
      console.log('📤 Đang chuyển đổi audio sang Linear16...')
      const { content, sampleRate } = await convertBlobToLinear16Base64(audioBlob)
      
      console.log('📤 Sample rate:', sampleRate, 'Content length:', content.length)
      
      const payload = {
        config: {
          encoding: 'LINEAR16',
          sampleRateHertz: Math.round(sampleRate),
          languageCode: 'vi-VN',
          enableAutomaticPunctuation: true
        },
        audio: {
          content
        }
      }

      console.log('📤 Đang gửi đến Google Speech API...')
      
      const response = await fetch(
        `https://speech.googleapis.com/v1/speech:recognize?key=${GOOGLE_SPEECH_API_KEY}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        }
      )

      const responseText = await response.text()
      console.log('📥 Google API response status:', response.status)
      console.log('📥 Response:', responseText)

      if (!response.ok) {
        throw new Error(`Google Speech HTTP ${response.status}: ${responseText}`)
      }

      const data = JSON.parse(responseText)
      console.log('📥 Google Speech parsed response:', data)
      
      setRawResult(JSON.stringify(data, null, 2))

      const transcripts = (data.results || [])
        .map((item) => item.alternatives?.[0]?.transcript)
        .filter(Boolean)

      if (!transcripts.length) {
        if (data.error) {
          throw new Error(`Google Speech API error: ${JSON.stringify(data.error)}`)
        }
        throw new Error('Google Speech không trả về transcript (có thể không nhận diện được giọng nói)')
      }

      const finalTranscript = transcripts.join(' ')
      setResult(`✅ Google: ${finalTranscript}`)
      setError('✓ Google Speech thành công')
      
    } catch (error) {
      console.error('Lỗi Google Speech API:', error)
      throw error
    }
  }

  const sendAudioToAPI = async (audioBlob) => {
    setError('⏳ Đang chuyển đổi và gửi audio...')
    try {
      await sendAudioToGoogle(audioBlob)
    } catch (googleError) {
      console.error('Google Speech error:', googleError)
      setError(`❌ Google Speech lỗi: ${googleError.message}`)
      setResult('Gửi Google Speech thất bại')
    } finally {
      setIsListening(false)
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#1a1a2e',
        color: '#00ff88',
        fontFamily: 'monospace',
        padding: '20px'
      }}
    >
      <h1 style={{ fontSize: '2em', marginBottom: '30px' }}>🎤 Voice Test Page</h1>

      {/* Listen Button */}
      <button
        onClick={startListening}
        disabled={isListening}
        style={{
          padding: '15px 40px',
          fontSize: '1.2em',
          backgroundColor: isListening ? '#666' : '#00ff88',
          color: '#1a1a2e',
          border: 'none',
          borderRadius: '5px',
          cursor: isListening ? 'not-allowed' : 'pointer',
          marginBottom: '20px',
          fontWeight: 'bold'
        }}
      >
        {isListening ? '🔴 Đang ghi âm...' : '🎙️ Bấm để ghi âm (1500ms)'}
      </button>

      {/* Stop Button (chỉ hiện khi đang ghi) */}
      {isListening && (
        <button
          onClick={stopListening}
          style={{
            padding: '10px 20px',
            fontSize: '1em',
            backgroundColor: '#ff6b6b',
            color: '#1a1a2e',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            marginBottom: '20px',
            fontWeight: 'bold'
          }}
        >
          ⏹️ Dừng ngay
        </button>
      )}

      {/* Result Label */}
      <div
        style={{
          width: '100%',
          maxWidth: '600px',
          backgroundColor: '#0f3460',
          border: '2px solid #00ff88',
          borderRadius: '5px',
          padding: '15px',
          marginBottom: '20px',
          minHeight: '60px',
          wordBreak: 'break-word'
        }}
      >
        <strong>📝 Kết quả:</strong>
        <p style={{ margin: '10px 0 0 0', fontSize: '1em' }}>{result || '(Chưa có kết quả)'}</p>
      </div>

      {/* Error/Debug Text Box */}
      <div
        style={{
          width: '100%',
          maxWidth: '600px',
          backgroundColor: '#1a1a2e',
          border: '2px solid #ff6b6b',
          borderRadius: '5px',
          padding: '15px',
          marginBottom: '20px'
        }}
      >
        <strong style={{ color: '#ff6b6b' }}>🐛 Debug/Lỗi:</strong>
        <textarea
          value={error}
          readOnly
          style={{
            width: '100%',
            minHeight: '80px',
            backgroundColor: '#0f3460',
            color: '#00ff88',
            border: 'none',
            borderRadius: '3px',
            padding: '10px',
            marginTop: '10px',
            fontFamily: 'monospace',
            fontSize: '0.9em',
            resize: 'vertical'
          }}
        />
      </div>

      {/* Raw Result Box */}
      <div
        style={{
          width: '100%',
          maxWidth: '600px',
          backgroundColor: '#1a1a2e',
          border: '2px solid #4ecdc4',
          borderRadius: '5px',
          padding: '15px',
          marginBottom: '20px'
        }}
      >
        <strong style={{ color: '#4ecdc4' }}>📊 Raw API Response:</strong>
        <textarea
          value={rawResult}
          readOnly
          style={{
            width: '100%',
            minHeight: '120px',
            backgroundColor: '#0f3460',
            color: '#4ecdc4',
            border: 'none',
            borderRadius: '3px',
            padding: '10px',
            marginTop: '10px',
            fontFamily: 'monospace',
            fontSize: '0.8em',
            resize: 'vertical',
            overflowWrap: 'break-word'
          }}
        />
      </div>

      {/* Enter Main Interface Button */}
      <button
        onClick={onEnterMain}
        style={{
          padding: '12px 30px',
          fontSize: '1em',
          backgroundColor: '#4ecdc4',
          color: '#1a1a2e',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          fontWeight: 'bold',
          marginTop: '20px'
        }}
      >
        ➜ Vào giao diện chính
      </button>
    </div>
  )
}

export default VoiceTestPage