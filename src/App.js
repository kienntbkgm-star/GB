import './App.css';
import { useState, useEffect, useRef } from 'react';
import windCircle from './Asset/WinCircle.png'
import windArrow from './Asset/Arrow2.png'
// import mark from './Asset/Mark.png'
// import bar from './Asset/GBBar.png'
import { AimBot, say, min, max, bp, abs, sqrt, sin, cos, atan, Floor, round, match, CheckRound, limit } from './AimBot';
// import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { hook40Arr } from './data';
// import { fabClasses } from '@mui/material';
import VoiceTestPage from './VoiceTestPage';

// Google Speech-to-Text setup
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
    const AudioContext = window.AudioContext || window.webkitAudioContext
    const audioCtx = new AudioContext()
    
    const arrayBuffer = await audioBlob.arrayBuffer()
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer)
    
    const channelData = audioBuffer.getChannelData(0)
    const pcmBuffer = new ArrayBuffer(channelData.length * 2)
    const dataView = new DataView(pcmBuffer)
    
    for (let i = 0; i < channelData.length; i += 1) {
      let sample = Math.max(-1, Math.min(1, channelData[i]))
      sample = sample < 0 ? sample * 32768 : sample * 32767
      dataView.setInt16(i * 2, sample, true)
    }
    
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
    console.error('❌ Lỗi chuyển đổi audio:', error)
    throw error
  }
}
const timeSS = 500// 500 //115 //160//210//265
const timeFx = 640
const timeF5 = 340
const timeF6 = 429
const timeF4 = 265
const timeF3 = 210
const timeF2 = 160
const timeF1 = 115
const space = '*'






function App() {

  const [showVoiceTest, setShowVoiceTest] = useState(true)

  const test = () => {
    let Aim = new AimBot()
    for (let tss = 480; tss < 520; tss++) {
      for (let kv = 0.65; kv < 0.85; kv = kv + 0.01) {
        let Result = Aim.SolveSky(763, -6, 0, 0, 0, kv, tss)
        if (Result.GocBan == '77.0') say({
          Goc: Result.GocBan, LucBan: Result.LucBan,
          kv: kv, tss: tss
        })
      }

    }
  }
  const [refresh, setRefresh] = useState(0)
  const [direction, setDirection] = useState('right')
  const [showInstant, setShowInstant] = useState(false)
  const [tonadoStart, setTonadoStart] = useState(0)
  const [tonadoEnd, setTonadoEnd] = useState(0)
  const [boomerLandAngle, setBoomerLandAngle] = useState(null)
  const [windCircleRadius, setWindCircleRadius] = useState(60)
  const [showStep, setShowStep] = useState(true)
  const [errX, setErrX] = useState(0)
  const [angle, setAngle] = useState(1)
  const [fakeAngle, setFakeAngle] = useState(1)
  const [end, setEnd] = useState({ x: 800, y: 400 })
  const [start, setStart] = useState({ x: 400, y: 400 })
  const [wind, setWind] = useState(18)
  const [mobile, setMobile] = useState('tri')
  const [checkOld, setCheckOld] = useState('new')
  const [checkRound, setCheckRound] = useState('R')
  const [offset, setOffset] = useState(0)
  const [startOffset, setStartOffset] = useState({ x: 0, y: 0 })
  const [endOffset, setEndOffset] = useState({ x: 0, y: 0 })
  const [fix, setFix] = useState(70)
  const [result, setResult] = useState(null)
  const [resultOffset, setResultOffset] = useState(null)
  const [resultStep, setResultStep] = useState([])
  const [backgroundColor, setBackgroungColor] = useState('white')
  const [skyResult, setSkyResult] = useState({ GocBan: 0, LucBan: 0, Caption: '', Color: 'red' })
  const [count, setCount] = useState(0)
  const [webActive, setWebActive] = useState(true) // Track if browser window is active
  const [isRecording, setIsRecording] = useState(false)
  const [serverAngle, setServerAngle] = useState('') // Value from FPT server
  const [rawServerValue, setRawServerValue] = useState('') // Raw value from server
  const numArr = useRef([{ value: 0, time: 0 }, { value: 0, time: 0 }, { value: 0, time: 0 }])
  const fixKeyArr = useRef(['5', '0'])
  const keyPress = useRef('ft')
  const counter = useRef(0)
  const counter2 = useRef(0)
  const rollCount = useRef(0)
  const mouseButton = useRef(0)
  const angleRef = useRef(0)
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const streamRef = useRef(null)
  const recordingTimeoutRef = useRef(null)

  // Recording functions
  const startRecording = async () => {
    try {
      console.log('🎤 Bắt đầu ghi âm...')
      audioChunksRef.current = []
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data)
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        console.log('📤 Gửi audio lên Google Speech-to-Text...')
        sendAudioToGoogle(audioBlob)
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop())
          streamRef.current = null
        }
      }

      mediaRecorder.start()
      setIsRecording(true)
      console.log('✅ Recording bắt đầu')

      // Auto stop after 800ms
      recordingTimeoutRef.current = setTimeout(() => {
        console.log('⏱️ 1000ms - dừng ghi âm')
        stopRecordingAuto()
      }, 1000)
    } catch (error) {
      console.error('❌ Lỗi ghi âm:', error)
    }
  }

  const stopRecordingAuto = () => {
    console.log('� Dừng recording...')
    if (recordingTimeoutRef.current) {
      clearTimeout(recordingTimeoutRef.current)
      recordingTimeoutRef.current = null
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
      console.log('⏹ MediaRecorder stopped')
    }
    // Stop stream tracks immediately
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        console.log('🛑 Stopping track:', track.kind)
        track.stop()
      })
      streamRef.current = null
    }
    setIsRecording(false)
  }

  const sendAudioToGoogle = async (audioBlob) => {
    try {
      console.log('📤 Gửi audio lên Google Speech-to-Text...')
      const { content, sampleRate } = await convertBlobToLinear16Base64(audioBlob)
      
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

      const response = await fetch(`https://speech.googleapis.com/v1/speech:recognize?key=${GOOGLE_SPEECH_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(`Google Speech HTTP ${response.status}: ${text}`)
      }

      const data = await response.json()
      console.log('📥 Kết quả từ Google Speech:', data)
      
      const transcripts = (data.results || [])
        .map((item) => item.alternatives?.[0]?.transcript)
        .filter(Boolean)

      if (!transcripts.length) {
        console.warn('⚠️ Google Speech không trả về transcript')
        return
      }

      const text = transcripts.join(' ')
      const filteredText = text.replace(/[^\d]/g, '') // Lấy chỉ số
      console.log('✅ Kết quả sau lọc:', filteredText)
      setRawServerValue(text) // Lưu giá trị thô
      
      if (filteredText && filteredText.trim() !== '') {
        let value = parseInt(filteredText)
        if (!isNaN(value)) {
          // Nếu 0-26: đó là sức gió
          if (value >= 0 && value <= 26) {
            console.log('💨 Set sức gió:', value)
            setWind(value)
          }
          // Nếu 27-360: đó là góc gió
          else if (value > 26 && value <= 360) {
            console.log('📍 Set góc gió:', value)
            setServerAngle(value.toString())
            // Convert để sử dụng trong hệ thống
            let angleForSystem = value
            if (angleForSystem > 180) {
              angleForSystem = angleForSystem - 360
            }
            setAngle(angleForSystem)
            setFakeAngle(angleForSystem) // Move kim gió
            angleRef.current = angleForSystem
            setCount(pre => pre + 1)
          }
        }
      }
    } catch (error) {
      console.error('❌ Lỗi Google Speech:', error)
    }
  }
  
  // Listen for web active/inactive events
  useEffect(() => {
    const handleFocus = () => {
      console.log('👁️ Window focused')
      setWebActive(true)
      startRecording() // Bắt đầu ghi âm khi web active
    }
    const handleBlur = () => {
      console.log('👁️ Window blurred')
      setWebActive(false)
      stopRecordingAuto() // Dừng ghi âm khi web inactive
    }
    
    window.addEventListener('focus', handleFocus)
    window.addEventListener('blur', handleBlur)
    
    return () => {
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('blur', handleBlur)
    }
  }, [])





  const angleCalculation = (event) => {
    try {
      let a = event.offsetX - windCircleRadius
      let b = event.offsetY - windCircleRadius
      let Goc = atan(abs(b / a))
      if (a >= 0 && b < 0) Goc = Goc
      if (a < 0 && b < 0) Goc = 180 - Goc
      if (a >= 0 && b >= 0) Goc = - Goc
      if (a < 0 && b >= 0) Goc = Goc - 180
      if (Goc % 90 == 0) Goc = Goc + 0.1
      if (event.buttons == 1) {
        setAngle(Goc)
        angleRef.current = Goc
      }
      if (event.buttons == 0) setFakeAngle(Goc)
    } catch (error) {
    }
  }
  useEffect(() => {
    const handleMouseDown = (event) => {
      mouseButton.current = event.buttons

      // Start recording when clicking in GameFrame but outside wind circle
      if (event.target.className == 'game' && event.target.id != 'windCircle' && event.target.id != 'windValue') {
        console.log('🎤 Click trong GameFrame - bắt đầu ghi âm')
        startRecording()
      }

      if (event.buttons == 4) Reset()
      if (event.target.id == 'windCircle') angleCalculation(event)
      if (event.target.className == 'game' && event.target.id != 'windCircle' && event.target.id != 'windValue') {
        if (event.altKey) {
          setStartOffset({ x: event.clientX, y: event.clientY })
        }
        if (event.buttons == 2) {
          setTonadoStart(event.clientX)
        }
        if (event.buttons == 1 && !event.altKey) {
          setStart({ x: event.clientX, y: event.clientY })
          setTonadoEnd(0)
          setTonadoStart(0)
        }
      }
    };
    const handleMouseUp = (event) => {
      mouseButton.current = 0
      // Update label with angle when releasing on wind circle
      if (event.target.id == 'windCircle') {
        let angle360 = angleRef.current
        // Convert -180~180 to 0~360
        if (angle360 < 0) {
          angle360 = angle360 + 360
        }
        angle360 = Math.round(angle360)
        console.log('📍 Góc được chọn:', angle360, '°')
        setServerAngle(angle360.toString())
      }
      if (event.target.className == 'game') {
        setCount(pre => pre + 1) //// re-calculate when release mouse
      }
    };
    const handleMouseMove = (event) => {
      if (event.target.className != 'game') {
        setBackgroungColor('pink')  /// out of game frame
      } else {
        setBackgroungColor('white')
      }
      if (event.buttons == 0 && event.target.id == 'windCircle') angleCalculation(event)
      if (event.target.id != 'windCircle') setFakeAngle(angleRef.current)

      if (event.target.className == 'game' && event.target.id != 'windCircle' && event.target.id != 'windValue') {
        if (event.altKey && event.buttons == 1) {
          setEndOffset({ x: event.clientX, y: event.clientY })
        }
        if (event.buttons == 2) {
          setTonadoEnd(event.clientX)
        }
        if (event.buttons == 1 && !event.altKey) {
          setEnd({ x: event.clientX, y: event.clientY })
          if (event.movementX > 0) setDirection('right')
          if (event.movementX < 0) setDirection('left')

        }
      }
    }
    const handleKeyUp = (event) => {
      setFix(fixKeyArr.current[fixKeyArr.current.length - 2] * 10
        + fixKeyArr.current[fixKeyArr.current.length - 1] * 1)
    }

    const handleKeyDown = (event) => {

      keyPress.current = event.key
      let key = event.key.toLowerCase()
      switch (key) {
        case ' ':
          setStartOffset({ x: 0, y: 0 })
          setEndOffset({ x: 0, y: 0 })
          break;
        case 'x':
          setOffset(pre => pre = pre + 1)
          break;
        case 'z':
          setOffset(pre => pre = pre - 1)
          break;
        case ' ':
          setRefresh(pre => pre + 1)
          break;
        case 'i':
          // setShowInstant(pre => !pre)
          break
        case 't':
          test()
          break;
        case 'v':
          //SpeechRecognition.startListening()
          break;
        case 'd':
          counter.current++
          setCount(pre => pre + 1)
          break;
        case 'r':
          setCheckRound(pre => pre == 'R' ? '1,5' : 'R')
          break;
        case 'l':
          setShowStep(pre => !pre)
          break;
        case 'a':
          setErrX(pre => pre - 10)
          break;
        case 's':
          setErrX(pre => pre + 10)
          break;
        case 'q':
          setWind(pre => max(0, pre - 1))
          break;
        case "w":
          setWind(pre => min(26, pre + 1))
          break;
        case 'ư':
          setWind(pre => min(26, pre + 1))
          break;
        case 'o':
          setFix(pre => max(pre - 1, 0))
          break;
        case 'p':
          setFix(pre => pre + 1)
          break;
        case 'c':
          counter2.current++
          setCount(pre => pre + 1)
          break;
        case "b":
          setCount(pre => pre + 1)
          break;


        default:



          if (isFinite(event.key) || event.key == '`') {

            if (mouseButton.current != 2) {
              if (event.key == '`') {
                numArr.current.push({ value: 0, time: Date.now() })
              } else {
                numArr.current.push({ value: Number(event.key), time: Date.now() })
              }
              let tempArr = [...numArr.current]
              let val3 = tempArr.pop()
              let val2 = tempArr.pop()
              let val1 = tempArr.pop()
              if (val3.value == val2.value && val3.time - val2.time < 500) {
                if (val2.value == val1.value && val2.time - val1.time < 500) {
                  setWind(val3.value > 6 ? 0 : val3.value + 20)
                } else {
                  setWind(val3.value + 10)
                }
              } else {
                setWind(val3.value)
              }
            } else { /// set Fix
              if (event.key == '`') {
                fixKeyArr.current.push('0')
              } else {
                fixKeyArr.current.push(event.key)
              }
            }

          }

          break;
      }
    }

    const handleContextMenu = (event) => {
      event.preventDefault()
    }
    const handleWheel = (event) => {
      if (event.altKey) {
        if (event.deltaY > 0) {
          setFix(pre => max(pre - 2, 4))
        }
        if (event.deltaY < 0) {
          setFix(pre => min(pre + 2, 90))
        }
        return true
      }

      if (event.deltaY > 0) {
        setAngle(pre => pre - 0.2)
        setFakeAngle(pre => pre - 0.2)
        angleRef.current = angleRef.current - 0.2
        setCount(pre => pre + 1)
      }
      if (event.deltaY < 0) {
        setAngle(pre => pre + 0.2)
        setFakeAngle(pre => pre + 0.2)
        angleRef.current = angleRef.current + 0.2
        setCount(pre => pre + 1)
      }


    }
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('wheel', handleWheel)
    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('wheel', handleWheel)
    };
  }, [windCircleRadius]);

  useEffect(() => {

    let x = end.x - start.x
    let y = end.y - start.y

    let KhoangCachX = x
    let KhoangCachY = -y
    let temp = null
    try {
      temp = Calculation(KhoangCachX, KhoangCachY)
    } catch (error) {
      say(error)
    }
    if (temp) setResult(temp)
    temp = null
    let xOffset = endOffset.x - startOffset.x
    let yOffset = endOffset.y - startOffset.y

    x = x + xOffset
    y = y + yOffset

    let offset = 800

    if (xOffset == 0 && yOffset == 0) {
      x = x >= 0 ? (x + offset) : (x - offset)
    }
    KhoangCachX = x
    KhoangCachY = -y
    try {
      temp = Calculation(KhoangCachX, KhoangCachY)
    } catch (error) {
      say(error)
    }
    if (temp) setResultOffset(temp)



  }, [count, wind, checkOld, checkRound, mobile, offset, fix, errX])

  useEffect(() => { /// sky realtime
    let x = end.x - start.x
    let y = end.y - start.y
    let KhoangCachX = x
    let KhoangCachY = -y
    if (mobile == 'tur') {
      setSkyResult(Calculation(KhoangCachX, KhoangCachY, true))
    }
    if (mobile == 'boomer') {
      let Aim = new AimBot
      setBoomerLandAngle(Aim.GetBoomerLandAngle(KhoangCachX, wind, angle))
    } else {
      setBoomerLandAngle(null)
    }
  }, [start, end])

  useEffect(() => {  //// sky step
    let step = []
    let Aim = new AimBot
    let SucGio = wind
    let SucGioX, SucGioY
    let Result

    if (checkOld == 'old') {
      if (SucGio > 0) SucGio = SucGio - 1
      SucGioY = sin(angle) * SucGio
      SucGioX = cos(angle) * SucGio
    } else {
      SucGioY = Floor(sin(angle) * SucGio)
      SucGioX = Floor(cos(angle) * SucGio)
    }

    if (mobile == 'tur') {
      step.push({ GocBan: 0, LucBan: 0, KhoangCach: 0 })
      for (let index = 10; index < 800; index = index < 200 ? index + 2 : index + 10) {
        Result = Aim.SolveSky(index, 0, SucGioX, SucGioY, true)
        if (abs(Result.Err) <= 0.1) step.push({ ...Result, KhoangCach: index })
      }
      setResultStep(step)
    }
  }, [refresh])

  function Calculation(KhoangCachX, KhoangCachY, Sky) {
    let resultLeft = []
    let resultRight = []
    let resultFix = []
    let roundCheck = checkRound == 'R'
    let SucGio = wind
    let SucGioX, SucGioY
    let tonado1 = 0
    let tonado2 = 0
    if ((tonadoStart - start.x) * (tonadoStart - end.x) < 0 &&
      (tonadoEnd - start.x) * (tonadoEnd - end.x) < 0) {
      tonado1 = min(abs(tonadoStart - start.x), abs(tonadoEnd - start.x))
      tonado2 = max(abs(tonadoStart - start.x), abs(tonadoEnd - start.x))
    }
    let tonado = 1
    if (tonado1 * tonado2 == 0) tonado = 0
    try {
      if (checkOld == 'old') {
        if (SucGio > 0) SucGio = SucGio - 1
        SucGioY = sin(angle) * SucGio
        SucGioX = cos(angle) * SucGio
      } else {
        SucGioY = Floor(sin(angle) * SucGio)
        SucGioX = Floor(cos(angle) * SucGio)
      }
    } catch (error) {
      alert(error)
    }

    if (KhoangCachX < 0) SucGioX = -SucGioX
    KhoangCachX = abs(KhoangCachX) + errX

    let Aim = new AimBot()
    let Result = 0



    if (mobile != 'tur' && mobile != 'tri') {
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, 30, roundCheck, offset, mobile)
      resultLeft.push({
        Caption: '',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, 40, roundCheck, offset, mobile)
      resultLeft.push({
        Caption: '',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, 50, roundCheck, offset, mobile)
      resultLeft.push({
        Caption: '',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, 60, roundCheck, offset, mobile)
      resultLeft.push({
        Caption: '',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, 70, roundCheck, offset, mobile)
      resultLeft.push({
        Caption: '',
        Color: 'red',
        ...Result
      })

      if (mobile == 'boomer') {
        Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, 40, roundCheck, offset, 'boomer_hook40')
        resultLeft.push({
          Caption: '',
          Color: 'green',
          ...Result
        })
        Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, 50, roundCheck, offset, 'boomer_hook50')
        resultLeft.push({
          Caption: '',
          Color: 'green',
          ...Result
        })
        Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, 55, roundCheck, offset, 'boomer_hook55')
        resultLeft.push({
          Caption: '',
          Color: 'green',
          ...Result
        })
      }

      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 300, 0, roundCheck, offset, mobile)
      resultRight.push({
        Caption: '',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 400, 0, roundCheck, offset, mobile)
      resultRight.push({
        Caption: '',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 200, 0, roundCheck, offset, mobile)
      resultRight.push({
        Caption: '',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 250, 0, roundCheck, offset, mobile)
      resultRight.push({
        Caption: '',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, 0, 0, 0, 0, 70, roundCheck, 0, mobile, 1, 1)
      let fix70pow = Result.LucBan * 100
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, fix70pow, 0, true, offset, mobile)
      resultRight.push({
        Caption: '(F70)',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, 0, 0, 0, 0, 75, roundCheck, 0, mobile)
      let fix75pow = Result.LucBan * 100
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, fix75pow, 0, true, offset, mobile)
      resultRight.push({
        Caption: '(F75)',
        Color: 'red',
        ...Result
      })



      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, KhoangCachX > 50 ? tonado : 0, fix, roundCheck, offset, mobile, tonado1, tonado2)
      resultRight.push({
        Caption: '(Fix)',
        Color: 'green',
        ...Result
      })



      if (mobile == 'boomer' && abs(KhoangCachX) < 800) {
        Result = Aim.SolveBoomerBS(KhoangCachX, wind, angle)
        resultLeft.push({
          Caption: '(BS)',
          Color: 'green',
          ...Result
        })
        Result = Aim.SolveBoomerHookFull(KhoangCachX, wind, angle)
        resultRight.push({
          Caption: '(HF)',
          Color: 'green',
          ...Result
        })
      }

    }

    if (Sky) { /// use for sky realtime calculate
      Result = Aim.SolveSky(KhoangCachX, KhoangCachY, SucGioX, SucGioY, false)
      return Result
    }

    if (mobile == 'tur') {  /// 

      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, timeFx, 0, 0, roundCheck, offset, mobile)
      resultLeft.push({
        Caption: '(Fx)',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, timeF6, 0, 0, roundCheck, offset, mobile)
      resultLeft.push({
        Caption: '(F6)',
        Color: 'blue',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, timeF5, 0, 0, roundCheck, offset, mobile)
      resultLeft.push({
        Caption: '(F5)',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, timeSS, 0, 0, false, offset, mobile)
      let lucSSTIme = Result.LucBan
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, timeSS, 0, 0, roundCheck, offset, mobile)
      let errLucBan = Result.LucBan - lucSSTIme
      if (abs(errLucBan) > 0) Result.LucBan = Result.LucBan + '(' + errLucBan.toFixed(2) + ')'
      resultLeft.push({
        Caption: '(T)',
        Color: 'black',
        ...Result
      })
      Result = Aim.SolveSky(KhoangCachX, KhoangCachY, SucGioX, SucGioY, false) //// sky khong lam tron
      resultLeft.push({
        Caption: ' ',
        Color: 'green',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, timeF1, 0, 0, roundCheck, offset, mobile)
      resultLeft.push({
        Caption: '(F1)',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, timeF2, 0, 0, roundCheck, offset, mobile)
      resultLeft.push({
        Caption: '(F2)',
        Color: 'red',
        ...Result
      })

      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 300, 0, roundCheck, offset, mobile)
      resultRight.push({
        Caption: '(3.0)',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 400, 0, roundCheck, offset, mobile)
      resultRight.push({
        Caption: '(4.0)',
        Color: 'red',
        ...Result
      })

      Result = Aim.Solve(KhoangCachX, KhoangCachY, 0, 0, 0, 0, 70, roundCheck, 0, mobile, 1, 1) /// turtle70
      let fix70pow = Result.LucBan * 100
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, fix70pow, 0, true, offset, mobile)
      resultRight.push({
        Caption: '(F70)',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, 0, 0, 0, 0, 75, roundCheck, 0, mobile, 1, 1)
      let fix75pow = Result.LucBan * 100
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, fix75pow, 0, true, offset, mobile)
      resultRight.push({
        Caption: '(F75)',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, KhoangCachX > 50 ? tonado : 0, fix, roundCheck, offset, mobile, tonado1, tonado2)
      resultRight.push({
        Caption: '(Fix)',
        Color: 'green',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, timeF3, 0, 0, roundCheck, offset, mobile)
      resultRight.push({
        Caption: '(F3)',
        Color: 'red',
        ...Result
      })
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, timeF4, 0, 0, roundCheck, offset, mobile)
      resultRight.push({
        Caption: '(F4)',
        Color: 'red',
        ...Result
      })



    } else if (mobile == 'tri') { ///// trico
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, 0, roundCheck, offset, mobile) /// 
      // if (start.x > end.x) resultLeft = Result.filter(item => item.Caption.includes('L'))
      // if (start.x < end.x) resultRight = Result.filter(item => item.Caption.includes('R'))
      resultLeft = Result.filter(item => item.Caption.includes('L'))
      resultRight = Result.filter(item => item.Caption.includes('R'))
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, KhoangCachX > 50 ? tonado : 0, fix, roundCheck, offset, mobile, tonado1, tonado2)
      resultRight.push({
        Caption: '(Fix)',
        Color: 'green',
        ...Result
      })

    }





    for (let index = 10; index < 90; index = index + 1) {
      Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, index, roundCheck, offset, mobile)
      if (Result.LucBan > 0 && Result.LucBan <= 4) resultFix.push(Result)
    }





    return {
      resultLeft: resultLeft,
      resultRight: resultRight,
      resultFix: resultFix,
    }

  }

  const Reset = () => {
    setStartOffset({ x: 0, y: 0 })
    setEndOffset({ x: 0, y: 0 })
    setOffset(0)
    setErrX(0)
    setCount(pre => pre + 1)
    setWind(0)
    setTonadoEnd(0)
    setTonadoStart(0)
  }




  const LeftSideBar = ({ flex }) => {
    const handleChange = (e) => {
      setMobile(e.target.value)
      setWind(0)
    }


    const ResultFix = () => {
      return <div style={{ display: 'flex', flex: 10, marginLeft: 20, fontSize: 15 }}>
        <div style={{ color: 'red', flex: 1 }}>
          {
            result.resultFix.filter(item => item.GocBan > 60)
              .map(item => <p key={item.key} >{item.GocBan}*{item.LucBan}</p>)
          }
        </div>
        <div style={{ color: 'green', flex: 1 }}>
          {
            resultOffset.resultFix.filter(item => item.GocBan > 60)
              .map(item => <p key={item.key}>{item.GocBan}*{item.LucBan}</p>)
          }
        </div>

      </div>
    }

    return (
      <div id='LeftSideBar' style={{ flex: flex, fontSize: 30, }}>
        <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', position: 'relative' }}>
          <div style={{ flex: 1 }}>
        
           
          </div>
          <p style={{ fontSize: 80, flex: 1 }}>{wind.toFixed(0).length == 1 ? '0' + wind : wind}</p>
          <img
            src={require('./Asset/' + mobile + '.png')}
            style={{
              height: 100, width: 100, flex: 1
            }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-around' }}>
          <select id="dropdown" value={mobile} onChange={handleChange}>
            <option value="tri">Trico</option>
            <option value="tur">Turtle</option>
            <option value="boomer">Boomer</option>
            <option value="light">Light</option>
            <option value="JD">JD</option>
            <option value="grub">Grub</option>
            <option value="nak">Nak</option>
            <option value="mage">Mage</option>
            <option value="aduka">Aduka</option>
            <option value="ice">Ice</option>
            <option value="frog">Frog</option>
            <option value="asate">Asate</option>
            <option value="raon">Raon</option>
            <option value="kal">Kal</option>
            <option value="BF">BF</option>
          </select>
          <p>Fix: {fix}</p>

        </div>
        <p style={{ color: offset != 0 ? 'green' : 'red' }}>offset-zx: {offset}</p>
        <p>X:{Floor(cos(angle) * wind)}  Y:{Floor(sin(angle) * wind)}</p>


        <ResultFix />






        {/* <p >Angle: {angle.toFixed(0)}</p> */}
        {/* <p>{direction}</p>
        <p style={{ color: errX != 0 ? 'green' : 'red' }}>errX: {errX}</p>
        <p style={{ color: offset != 0 ? 'green' : 'red' }}>offset: {offset}</p>
        <p style={{ color: checkRound == '1,5' ? 'green' : 'red' }}>Round: {checkRound}</p>
        <p>X:{Floor(cos(angle) * wind)}  Y:{Floor(sin(angle) * wind)}</p> */}
        {/* <p>Distance:{end.x - start.x}/{-end.y + start.y}</p>

        <p style={{ color: 'blue' }}>Reset:r</p>
        <p style={{ color: 'blue' }}>Wind:w/q</p>
        <p style={{ color: 'blue' }}>Errx:a/s</p>
        <p style={{ color: 'blue' }}>Offset:z/x</p>
        <p style={{ color: 'blue' }}>Round:r</p>
        <p style={{ color: 'blue' }}>Fix:o/p</p>
        <p style={{ color: 'blue' }}>StartPoint:c</p>
        <p style={{ color: 'blue' }}>Step:d  showStep:L</p> */}



      </div>
    )
  }
  const RightSideBar = ({ flex }) => {
    const ResultFix = () => {
      return <div style={{ display: 'flex', flex: 10, marginLeft: 20, fontSize: 15 }}>
        <div style={{ color: 'red', flex: 1 }}>
          {
            result.resultFix.filter(item => item.GocBan % 5 == 0)
              .map(item => <p key={item.key} >{item.GocBan}*{item.LucBan}</p>)
          }
        </div>
        <div style={{ color: 'green', flex: 1 }}>
          {
            resultOffset.resultFix.filter(item => item.GocBan % 5 == 0)
              .map(item => <p key={item.key}>{item.GocBan}*{item.LucBan}</p>)
          }
        </div>

      </div>
    }


    let status = startOffset.x && endOffset.x ? 'Offset' : '2MH'
    return (
      <div id='RightSideBar' style={{
        flex: flex, display: 'flex', fontSize: 19,
        textAlign: 'center', flexDirection: 'column'
      }}>


        <ResultFix />


        <div style={{ flex: 15, display: 'flex', justifyContent: 'flex-start', flexDirection: 'column', marginLeft: 20 }}>
          <p style={{ color: 'purple' }}>1MH</p>
          <Result />
          <p style={{ color: 'green' }}>{status}</p>
          <ResultOffset />
        </div>

      </div>
    )
  }
  const Result = () => {
    const ResultLeft = () => {
      return (
        <div id='ResultLeft' style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {result.resultLeft.map(item =>
            <p key={item.key} style={{ color: item.Color, textDecoration: (item.GocBan == 0 || item.LucBan > 4) ? 'line-through' : 'normal' }}>
              {item.Caption}{item.GocBan + space + item.LucBan}</p>
          )}
        </div>
      )

    }
    const ResultRight = () => {
      return (
        <div id='ResultLeft' style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {result.resultRight.map(item =>
            <p key={item.key} style={{ color: item.Color, textDecoration: (item.GocBan == 0 || item.LucBan > 4) ? 'line-through' : 'normal' }}>
              {item.Caption}{item.GocBan + space + item.LucBan}</p>
          )}
        </div>
      )


    }
    try {
      return (
        <div id='Result' style={{ display: 'flex', flex: 1 }}>
          <ResultLeft />
          <ResultRight />
        </div>
      )
    } catch (error) {
      return (
        <div>Err</div>
      )
    }
  }
  const ResultOffset = () => {
    const ResultLeft = () => {
      return (
        <div id='ResultLeft' style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {resultOffset.resultLeft.map(item =>
            <p key={item.key} style={{ color: item.Color, textDecoration: (item.GocBan == 0 || item.LucBan > 4) ? 'line-through' : 'normal' }}>
              {item.Caption}{item.GocBan + space + item.LucBan}</p>
          )}
        </div>
      )

    }
    const ResultRight = () => {
      return (
        <div id='ResultLeft' style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {resultOffset.resultRight.map(item =>
            <p key={item.key} style={{ color: item.Color, textDecoration: (item.GocBan == 0 || item.LucBan > 4) ? 'line-through' : 'normal' }}>
              {item.Caption}{item.GocBan + space + item.LucBan}</p>
          )}
        </div>
      )


    }
    if (result === null) return (<div>null</div>)
    try {
      return (
        <div id='Result' style={{ display: 'flex', flex: 1 }}>
          <ResultLeft />
          <ResultRight />
        </div>
      )
    } catch (error) {
      return (
        <div>Err</div>
      )
    }
  }

  const ResultStep = () => {


    return (
      <div>
        {
          resultStep.map((item, index) => {
            let left1, left2
            left1 = window.innerWidth / 2 + item.KhoangCach
            left2 = window.innerWidth / 2 - item.KhoangCach
            if (left1 < (window.innerWidth - 800) / 2 || left1 > 800 + (window.innerWidth - 800) / 2) left1 = 0
            if (left2 < (window.innerWidth - 800) / 2 || left2 > 800 + (window.innerWidth - 800) / 2) left2 = 0
            return (<>
              <div
                key={item.key}
                className='game'
                style={{
                  position: 'absolute',
                  top: 620,
                  left: left1,
                  height: 100,
                  width: '2px',
                  background: 'red',
                }}
              >
              </div>
              <div className='game'
                style={{
                  position: 'absolute',
                  top: 620,
                  left: left2,
                  height: 100,
                  width: '2px',
                  background: 'red',
                }}
              >
              </div>

            </>
            )
          })
        }
      </div>
    )

  }

  const GameFrame = () => {

    return (
      <div
        className='game'
        id='GameFrame'
        style={{
          flex: 6, outlineColor: 'black', outlineWidth: 1,
          outlineStyle: 'solid', position: 'relative', display: 'flex', flexDirection: 'row', justifyContent: 'space-around'
        }}>
        <div style={{
          position: 'absolute', top: 0, fontSize: 25, fontWeight: 'bold',
          display: 'flex', flexDirection: 'row', justifyContent: 'center'
        }}>
          {wind.toFixed(0).length == 1 ? '0' + wind : wind}
        </div>

        <WindFrame radius={windCircleRadius} showWind={true} />
        <WebActiveLabel />
      </div>
    )
  }

  const WebActiveLabel = () => {
    return (
      <div style={{ display: 'flex', gap: '20px', position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)' }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 'bold',
            color: isRecording ? 'red' : 'green',
            backgroundColor: isRecording ? 'rgba(255, 0, 0, 0.1)' : 'rgba(0, 255, 0, 0.1)',
            padding: '5px 10px',
            borderRadius: '4px',
            border: `2px solid ${isRecording ? 'red' : 'green'}`
          }}
        >
          {isRecording ? '🔴 Đang ghi âm' : '✓ Đã ngưng ghi âm'}
          {serverAngle && <div style={{ marginTop: '5px', fontSize: 14, fontWeight: 'bold', color: '#333' }}>Góc: {serverAngle}°</div>}
        </div>
        <div style={{
          fontSize: 13,
          fontWeight: 'bold',
          color: rawServerValue ? '#666' : '#999',
          backgroundColor: 'rgba(100, 100, 100, 0.1)',
          padding: '5px 10px',
          borderRadius: '4px',
          border: '2px solid #666'
        }}>
          📥 Server: {rawServerValue || '...'}
        </div>
      </div>
    )
  }

  const WindFrame = ({ radius, showWind }) => {

    const SucGioX = () => {
      return <div className='game'
        style={{
          position: 'absolute',
          top: radius / 2, left: radius - 3
        }}
      >
        {Floor(sin(angle) * wind)}
      </div>
    }
    const SucGioY = () => {
      return <div className='game'
        style={{
          position: 'absolute',
          top: radius - 8, left: radius / 2
        }}
      >
        {Floor(cos(angle) * wind)}
      </div>
    }
    return (
      <div
        className='game'
        style={{
          position: 'relative',
          top: 25, left: -radius
        }}
      >


        <SucGioX />
        <SucGioY />
        <img
          draggable={false}
          className='game'
          id='fakeArrow'
          style={{
            position: 'absolute',
            height: 2 * radius,
            width: 2 * radius,
            transform: 'rotate(' + (-fakeAngle) + 'deg)',
            // filter: 'grayscale(100%)'
          }}
          src={windArrow}
        />
        {/* <img
          draggable={false}
          className='game'
          id='mark'
          style={{
            position: 'absolute',
            height: 2 * radius,
            width: 2 * radius,
            transform: 'rotate(' + (-angle) + 'deg)',
          }}
          src={mark}
        /> */}
        <img
          draggable={false}
          className='game'
          id='windCircle'
          style={{
            position: 'absolute',
            height: 2 * radius,
            width: 2 * radius,
          }}
          src={windCircle}
        />


      </div>
    )
  }
  const StartPoint = () => {
    return (
      <div
        className='game'
        style={{
          position: 'absolute',
          top: start.y - 5,
          left: start.x - 5,
          width: 10, height: 10,
          borderRadius: 10,
          background: 'red'
        }}>

      </div>
    )
  }
  const StartPointOffset = () => {
    return (
      <div
        className='game'
        style={{
          position: 'absolute',
          top: startOffset.y - 5,
          left: startOffset.x - 5,
          width: 10, height: 10,
          borderRadius: 10,
          background: 'black'
        }}>

      </div>
    )
  }
  const EndPoint = () => {
    return (
      <div
        className='game'
        style={{
          position: 'absolute',
          top: end.y - 5,
          left: end.x - 5,
          width: 10, height: 10,
          borderRadius: 10,
          background: 'blue'
        }}>

      </div>
    )
  }
  const EndPointOffset = () => {
    return (
      <div
        className='game'
        style={{
          position: 'absolute',
          top: endOffset.y - 5,
          left: endOffset.x - 5,
          width: 10, height: 10,
          borderRadius: 10,
          background: 'green'
        }}>

      </div>
    )
  }

  const ErrX = () => {
    return (
      <div
        className='game'
        style={{
          position: 'absolute',
          top: end.y - 25,
          left: end.x - 7,
          width: 10, height: 10,
          borderRadius: 10,
        }}>

        <p className='game'
          style={{
            color: errX >= 0 ? 'green' : 'red'
          }}>{errX != 0 ? errX : null}</p>

      </div>
    )
  }

  const InstantLeft = () => {

    let direction = (start.x < end.x) ? '(R1)/(R2)/(R3)' : '(L1)/(L2)/(L3)'
    if (mobile == 'tur') {
      return ( // 
        <div id='InstantLeft' className='game' style={{
          flex: 1, display: 'flex', flexDirection: 'column', fontSize: 12,
          position: 'absolute', top: end.y + 25, left: end.x - 80
        }}>
          {result.resultLeft.filter(item => '(SS)/(Fx)/(F6)'.includes(item.Caption)).map(item =>
            <p className='game' key={item.key} style={{ color: item.Color }}>{item.Caption}{item.GocBan + '*' + item.LucBan}</p>
          )}
          <p>{'---------------'}</p>
          {result.resultRight.filter(item => '(3.0)/(4.0)'.includes(item.Caption)).map(item =>
            <p className='game' key={item.key} style={{ color: item.Color }}>{item.Caption}{item.GocBan + '*' + item.LucBan}</p>
          )}
          <p className='game'>{skyResult.GocBan + '*' + skyResult.LucBan}</p>
          <p className='game' style={{ color: 'purple' }}>1MH</p>
        </div>
      )
    } else if (mobile == 'tri') {
      return (
        <div id='InstantLeft' className='game' style={{
          flex: 1, display: 'flex', flexDirection: 'column', fontSize: 12,
          position: 'absolute', top: end.y + 25, left: end.x - 80
        }}>
          {[...result.resultLeft, ...result.resultRight].filter(item => direction.includes(item.Caption)).map(item =>
            <p className='game' key={item.key} style={{ color: item.Color }}>{item.Caption}: {item.GocBan + '*' + item.LucBan}</p>
          )}
          <p className='game' style={{ color: 'purple' }}>1MH</p>
        </div>
      )
    } else {
      return (
        <div id='InstantLeft' className='game' style={{
          flex: 1, display: 'flex', flexDirection: 'column', fontSize: 12,
          position: 'absolute', top: end.y + 25, left: end.x - 80
        }}>
          {result.resultLeft.map(item =>
            <p className='game' key={item.key} style={{ color: item.Color }}>{item.GocBan + '*' + item.LucBan}</p>
          )}
          <p>{'---------------'}</p>
          {result.resultRight.filter(item => '3.0/4.0'.includes(item.Caption)).map(item =>
            <p className='game' key={item.key} style={{ color: item.Color }}>{item.GocBan + '*' + item.LucBan}</p>
          )}
          <p className='game' style={{ color: 'purple' }}>1MH</p>
        </div>
      )
    }
  }
  const InstantRight = () => {
    let status = startOffset.x && endOffset.x ? ' Offset' : '2MH'
    let direction = start.x < end.x ? '(R1)/(R2)/(R3)' : '(L1)/(L2)/(L3)'

    if (mobile == 'tur') {
      return (
        <div id='InstantRight' className='game' style={{
          flex: 1, display: 'flex', flexDirection: 'column', fontSize: 12,
          position: 'absolute', top: end.y + 25, left: end.x + 10
        }}>
          {resultOffset.resultLeft.filter(item => '(SS)/(Fx)/(F6)'.includes(item.Caption)).map(item =>
            <p className='game' key={item.key} style={{ color: item.Color }}>{item.Caption}: {item.GocBan + '*' + item.LucBan}</p>
          )}
          <p>{'---------------'}</p>
          {result.resultRight.filter(item => '(3.0)/(4.0)'.includes(item.Caption)).map(item =>
            <p className='game' key={item.key} style={{ color: item.Color }}>{item.Caption}: {item.GocBan + '*' + item.LucBan}</p>
          )}
          <p className='game' style={{ color: 'green' }}>{status}</p>
        </div>
      )
    } else if (mobile == 'tri') {
      return (
        <div id='InstantRight' className='game' style={{
          flex: 1, display: 'flex', flexDirection: 'column', fontSize: 12,
          position: 'absolute', top: end.y + 25, left: end.x + 10
        }}>
          {[...resultOffset.resultLeft, ...resultOffset.resultRight].filter(item => direction.includes(item.Caption)).map(item =>
            <p className='game' key={item.key} style={{ color: item.Color }}>{item.Caption}: {item.GocBan + '*' + item.LucBan}</p>
          )}
          <p className='game' style={{ color: 'green' }}>{status}</p>
        </div>
      )
    } else {
      return (
        <div id='InstantRight' className='game' style={{
          flex: 1, display: 'flex', flexDirection: 'column', fontSize: 12,
          position: 'absolute', top: end.y + 25, left: end.x + 10
        }}>
          {resultOffset.resultLeft.map(item =>
            <p className='game' key={item.key} style={{ color: item.Color }}>{item.GocBan + '*' + item.LucBan}</p>
          )}
          <p>{'---------------'}</p>
          {resultOffset.resultRight.filter(item => '3.0/4.0'.includes(item.Caption)).map(item =>
            <p className='game' key={item.key} style={{ color: item.Color }}>{item.GocBan + '*' + item.LucBan}</p>
          )}
          <p className='game' style={{ color: 'green' }}>{status}</p>
        </div>
      )
    }
  }

  const HeightMeasure = ({ left }) => {
    let arr = []
    for (let index = 1; index < 15; index++) {
      arr.push(index * 50)

    }
    return (
      <div style={{
        position: 'absolute',
        left: left,
      }}>
        {arr.map((item, index) => <div
          key={item}
          style={{
            background: index % 2 == 0 ? 'red' : 'blue',
            color: index % 2 == 0 ? 'red' : 'blue',
            height: 1,
            width: 30,
            position: 'absolute',
            top: item, left: left < window.innerWidth / 2 ? -30 : 0,
          }}
        >
          {item}
        </div>)}

      </div>
    )
  }

  const BoomerLandAngle = () => {
    const LandAngleBoomer = ({ goc, color, text, length }) => {
      return <div
        className='game'
        style={{
          position: 'absolute',
          top: - length / 2, left: 0,
          height: length, width: 1, background: 'red',
          transform: 'rotate(' + (
            start.x <= end.x ? goc - 90 : 90 - goc
          ) + 'deg)',
          background: color
        }}
      >
        {text}
      </div>
    }

    return (
      <div
        className='game'
        style={{
          position: 'absolute',
          top: start.y, left: end.x,
        }}
      >
        <LandAngleBoomer goc={boomerLandAngle.LandAngleHook40} color='red' text='40' length={200} />
        <LandAngleBoomer goc={boomerLandAngle.LandAngleHook50} color='blue' text='50' length={250} />
        <LandAngleBoomer goc={boomerLandAngle.LandAngleHook55} color='green' text='55' length={300} />
        <LandAngleBoomer goc={boomerLandAngle.LandAngleBS} color='green' text='BS' length={350} />


      </div>
    )
  }
  const Tonado = ({ x }) => {
    return (<div
      className='game'
      style={{
        position: 'absolute',
        left: x, top: 200,
        background: 'red',
        width: 1, height: 400,
      }}>

    </div>)
  }

  const InstantSky = () => {
    return <div className='game'
      style={{
        position: 'absolute',
        top: end.y - 20, left: end.x
      }}>
      {skyResult.GocBan + '*' + skyResult.LucBan}
    </div>
  }


  if (result == null) return <>sfsfsd</>
  
  const mainContent = (
    <div
      id='Cover'
      style={{
        background: backgroundColor,
        display: 'flex',
        flexDirection: 'row',
        color: 'red',
        fontSize: 14,
        userSelect: 'none',
        height: 770,
        overflow: 'hidden'
      }}>
      <LeftSideBar flex={(window.innerWidth - 800) / 2-70} />
      <div style={{ flex: 800, display: 'flex', flexDirection: 'column' }}>
         <HeightMeasure left={(window.innerWidth - 800) / 2-70} />
        <HeightMeasure left={(window.innerWidth - 800) / 2 + 800-70} /> 
        <GameFrame />
        <StartPoint />
        <EndPoint />
        <StartPointOffset />
        <EndPointOffset />
        <ErrX />
        <Tonado x={tonadoStart} />
        <Tonado x={tonadoEnd} />
        {mobile == 'boomer' && boomerLandAngle != null &&



          < BoomerLandAngle />}
        {showInstant && <InstantLeft />}
        {showInstant && <InstantRight />}
        {mobile == 'tur' && <InstantSky />}
        {showStep && mobile == 'tur' && <ResultStep />}
      </div>
      <RightSideBar flex={(window.innerWidth - 800) / 2+70} />
    </div >
  )

  // Conditional rendering: show voice test page or main app
  if (showVoiceTest) {
    return <VoiceTestPage onEnterMain={() => setShowVoiceTest(false)} />
  }

  return mainContent
}

export default App;




