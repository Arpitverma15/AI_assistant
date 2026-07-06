import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import { generateQuiz, createRoom, joinRoom, getRoom, startRoom, submitRoomAnswers, finishRoom } from '../../api'

const DIFFICULTIES = ['easy', 'medium', 'hard']
const TOTAL_OPTIONS = [5, 10, 15, 20]
const POLL_MS = 3000

export default function QuizRoom({ docs }) {
  const { user } = useAuth()
  const [room, setRoom] = useState(null)

  // Join panel
  const [joinCode, setJoinCode] = useState('')
  const [joining, setJoining] = useState(false)
  const [joinError, setJoinError] = useState('')

  // Host panel
  const [hostDocId, setHostDocId] = useState('')
  const [difficulty, setDifficulty] = useState('medium')
  const [total, setTotal] = useState(10)
  const [hosting, setHosting] = useState(false)
  const [hostError, setHostError] = useState('')

  // Play state (while room is active and this player hasn't submitted)
  const [localAnswers, setLocalAnswers] = useState([])
  const [submitting, setSubmitting] = useState(false)

  const pollRef = useRef(null)

  useEffect(() => {
    if (!room?.code || room.status === 'finished') {
      clearInterval(pollRef.current)
      return
    }
    pollRef.current = setInterval(() => {
      getRoom(room.code)
        .then((res) => setRoom(res.data?.room))
        .catch(() => {})
    }, POLL_MS)
    return () => clearInterval(pollRef.current)
  }, [room?.code, room?.status])

  useEffect(() => {
    if (room?.status === 'active' && (room.myAnswers?.length || 0) === 0) {
      setLocalAnswers(new Array(room.questions.length).fill(null))
    }
  }, [room?.code, room?.status, room?.questions?.length, room?.myAnswers])

  const handleJoin = async () => {
    const code = joinCode.trim().toUpperCase()
    if (!code) return
    setJoining(true)
    setJoinError('')
    try {
      const res = await joinRoom(code)
      setRoom(res.data?.room)
    } catch (err) {
      setJoinError(err.response?.data?.error || 'Could not join that room. Check the code and try again.')
    } finally {
      setJoining(false)
    }
  }

  const handleHost = async () => {
    if (!hostDocId) {
      setHostError('Choose a document to generate questions from.')
      return
    }
    setHosting(true)
    setHostError('')
    try {
      const quizRes = await generateQuiz(hostDocId, { difficulty, sourceMode: 'document', total })
      const questions = quizRes.data?.quiz?.questions || []
      const doc = docs.find((d) => d._id === hostDocId)
      const roomRes = await createRoom({
        title: doc ? `${doc.name} quiz` : 'Multiplayer Quiz',
        questions,
      })
      setRoom(roomRes.data?.room)
    } catch (err) {
      setHostError(err.response?.data?.error || 'Could not create a room.')
    } finally {
      setHosting(false)
    }
  }

  const handleStart = async () => {
    try {
      const res = await startRoom(room.code)
      setRoom(res.data?.room)
    } catch {
      // no-op
    }
  }

  const handleFinish = async () => {
    try {
      const res = await finishRoom(room.code)
      setRoom(res.data?.room)
    } catch {
      // no-op
    }
  }

  const selectAnswer = (qIndex, optIndex) => {
    setLocalAnswers((prev) => {
      const next = [...prev]
      next[qIndex] = optIndex
      return next
    })
  }

  const handleSubmitAnswers = async () => {
    setSubmitting(true)
    try {
      const res = await submitRoomAnswers(room.code, localAnswers)
      setRoom(res.data?.room)
    } catch {
      // no-op
    } finally {
      setSubmitting(false)
    }
  }

  const handleLeave = () => {
    clearInterval(pollRef.current)
    setRoom(null)
    setLocalAnswers([])
  }

  const iSubmitted = (room?.myAnswers?.length || 0) > 0

  return (
    <div style={{ marginBottom: 32 }}>
      {!room && (
        <>
          {/* Join panel */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, paddingBottom: 24, borderBottom: '1px solid var(--border)', marginBottom: 24, flexWrap: 'wrap' }}>
            <div className="field" style={{ minWidth: 200 }}>
              <label htmlFor="room-code">Enter room code</label>
              <input
                id="room-code"
                placeholder="e.g. AB12CD"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
              />
            </div>
            <button className="btn-primary" onClick={handleJoin} disabled={joining || !joinCode.trim()}>
              {joining ? 'Joining…' : 'Join'}
            </button>
            {joinError && <span style={{ color: 'var(--danger)', fontSize: 13 }}>{joinError}</span>}
          </div>

          {/* Host panel */}
          <div style={{ paddingBottom: 24, borderBottom: '1px solid var(--border)', marginBottom: 28 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Host a room</div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
              <div className="field" style={{ minWidth: 220 }}>
                <label htmlFor="host-doc-select">Document</label>
                <select
                  id="host-doc-select"
                  value={hostDocId}
                  onChange={(e) => setHostDocId(e.target.value)}
                  style={{
                    border: 'none',
                    borderBottom: '1px solid var(--border)',
                    background: 'transparent',
                    padding: '10px 2px',
                    fontSize: 14,
                    color: 'var(--text-primary)',
                    outline: 'none',
                  }}
                >
                  <option value="">Select a document</option>
                  {docs.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name || 'Untitled document'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field" style={{ minWidth: 160 }}>
                <label htmlFor="host-difficulty">Difficulty</label>
                <select
                  id="host-difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  style={{
                    border: 'none',
                    borderBottom: '1px solid var(--border)',
                    background: 'transparent',
                    padding: '10px 2px',
                    fontSize: 14,
                    color: 'var(--text-primary)',
                    outline: 'none',
                    textTransform: 'capitalize',
                  }}
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field" style={{ minWidth: 140 }}>
                <label htmlFor="host-total">Question count</label>
                <select
                  id="host-total"
                  value={total}
                  onChange={(e) => setTotal(Number(e.target.value))}
                  style={{
                    border: 'none',
                    borderBottom: '1px solid var(--border)',
                    background: 'transparent',
                    padding: '10px 2px',
                    fontSize: 14,
                    color: 'var(--text-primary)',
                    outline: 'none',
                  }}
                >
                  {TOTAL_OPTIONS.map((n) => (
                    <option key={n} value={n}>
                      {n} questions
                    </option>
                  ))}
                </select>
              </div>

              <button className="btn-primary" onClick={handleHost} disabled={hosting}>
                {hosting ? 'Creating room…' : 'Generate & host'}
              </button>
            </div>
            {hostError && <div style={{ color: 'var(--danger)', fontSize: 13, marginTop: 10 }}>{hostError}</div>}
          </div>
        </>
      )}

      {room && (
        <div style={{ border: '1px solid var(--border)', borderRadius: 3, padding: 24, marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div className="font-serif" style={{ fontSize: 20, fontWeight: 700 }}>{room.title}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Code: <strong style={{ letterSpacing: '0.06em' }}>{room.code}</strong> · {room.status}
                {room.isHost ? ' · you are the host' : ''}
              </div>
            </div>
            <button className="btn-secondary" onClick={handleLeave}>Leave room</button>
          </div>

          {room.status === 'waiting' && (
            <>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Players</div>
              <div style={{ marginBottom: 18 }}>
                {room.players.map((p) => (
                  <div key={p.userId} style={{ fontSize: 14, padding: '4px 0' }}>{p.name}</div>
                ))}
              </div>
              {room.isHost ? (
                <button className="btn-primary" onClick={handleStart}>Start room</button>
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Waiting for the host to start…</div>
              )}
            </>
          )}

          {room.status === 'active' && !iSubmitted && (
            <div>
              {room.questions.map((q, qi) => (
                <div key={qi} style={{ marginBottom: 22 }}>
                  <p className="font-serif" style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 12 }}>
                    {qi + 1}. {q.question}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {q.options.map((opt, oi) => {
                      const selected = localAnswers[qi] === oi
                      return (
                        <button
                          key={oi}
                          onClick={() => selectAnswer(qi, oi)}
                          style={{
                            textAlign: 'left',
                            padding: '10px 14px',
                            fontSize: 14,
                            border: '1px solid var(--border)',
                            borderRadius: 2,
                            background: selected ? 'var(--active)' : 'transparent',
                            color: selected ? 'var(--bg-page)' : 'var(--text-primary)',
                          }}
                        >
                          <strong style={{ marginRight: 8 }}>{String.fromCharCode(65 + oi)}.</strong>
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
              <button
                className="btn-primary"
                onClick={handleSubmitAnswers}
                disabled={submitting || localAnswers.some((a) => a == null)}
              >
                {submitting ? 'Submitting…' : 'Submit answers'}
              </button>
            </div>
          )}

          {room.status === 'active' && iSubmitted && (
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 14 }}>
                Waiting for other players to finish…
              </div>
              {room.players.map((p) => (
                <div key={p.userId} style={{ fontSize: 14, padding: '4px 0', display: 'flex', justifyContent: 'space-between', maxWidth: 280 }}>
                  <span>{p.name}</span>
                  <span style={{ color: p.submitted ? 'var(--success)' : 'var(--text-muted)' }}>
                    {p.submitted ? 'Submitted' : 'In progress'}
                  </span>
                </div>
              ))}
              {room.isHost && (
                <button className="btn-secondary" onClick={handleFinish} style={{ marginTop: 16 }}>
                  Finish now
                </button>
              )}
            </div>
          )}

          {room.status === 'finished' && (
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Leaderboard</div>
              <div style={{ border: '1px solid var(--border)', borderRadius: 3, marginBottom: 20 }}>
                {room.leaderboard.map((p, i) => (
                  <div
                    key={p.userId}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 16px',
                      borderBottom: i === room.leaderboard.length - 1 ? 'none' : '1px solid var(--row-divider)',
                      fontWeight: String(p.userId) === String(user?.id) ? 700 : 400,
                    }}
                  >
                    <span>{i + 1}. {p.name}{String(p.userId) === String(user?.id) ? ' (you)' : ''}</span>
                    <span>{p.score} / {room.questions.length}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
