import { useState } from 'react'
import Header from '../components/Header'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { getSessionToken } from '../api/auth'
import '../styles/tokens.css'
import './Rewards.css'

// Sample data until the rewards backend exists (points, check-ins and redemptions).
const POINTS_PER_DOLLAR = 1
const POINTS_PER_CHECK_IN = 10

const REWARDS = [
  { id: 'topping', name: 'Free oat milk or topping', points: 50 },
  { id: 'drink', name: 'Free matcha drink', points: 100 },
  { id: 'tin', name: '$10 off a matcha tin', points: 250 },
]

const SAMPLE_BALANCE = 130

const SAMPLE_ACTIVITY = [
  { id: 1, date: 'Nov 29, 2026', description: 'Check-in at Old Elk Grove pop-up', points: 10 },
  { id: 2, date: 'Nov 29, 2026', description: 'Purchase: Iced Matcha Latte', points: 7 },
  { id: 3, date: 'Nov 22, 2026', description: 'Redeemed: Free oat milk or topping', points: -50 },
  { id: 4, date: 'Nov 22, 2026', description: 'Check-in at Old Elk Grove pop-up', points: 10 },
  { id: 5, date: 'Nov 15, 2026', description: 'Online order: Ceremonial Uji 20g', points: 38 },
]

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    return null
  }
}

function memberCode(user) {
  return `MCHA-${String(user?.id || 0).padStart(5, '0')}`
}

function todayLabel() {
  return new Date().toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

// A decorative check-in code built from the member code. Staff scanning comes with the backend.
function CheckInCode({ code }) {
  const size = 11
  let seed = [...code].reduce((total, char) => (total * 31 + char.charCodeAt(0)) % 2147483647, 7) || 1

  function next() {
    seed = (seed * 48271) % 2147483647
    return seed / 2147483647
  }

  function isFinder(row, col) {
    const inCorner = (r, c) => r >= 0 && r < 3 && c >= 0 && c < 3
    return inCorner(row, col) || inCorner(row, col - (size - 3)) || inCorner(row - (size - 3), col)
  }

  const cells = []
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const filled = isFinder(row, col) || next() > 0.5
      if (filled) cells.push(<rect key={`${row}-${col}`} x={col} y={row} width="1" height="1" />)
    }
  }

  return (
    <svg
      className="rewards-code"
      viewBox={`-1 -1 ${size + 2} ${size + 2}`}
      role="img"
      aria-label={`Check-in code ${code}`}
    >
      <rect x="-1" y="-1" width={size + 2} height={size + 2} className="rewards-code__bg" />
      {cells}
    </svg>
  )
}

function HowItWorks() {
  return (
    <div className="rewards-steps">
      <Card>
        <span className="rewards-step-number">1</span>
        <h3>Join for free</h3>
        <p>Create an M.CHA account. Your rewards wallet comes with it.</p>
      </Card>
      <Card>
        <span className="rewards-step-number">2</span>
        <h3>Earn points</h3>
        <p>
          Earn {POINTS_PER_DOLLAR} point for every $1 you spend, and{' '}
          {POINTS_PER_CHECK_IN} points each time you check in at a pop-up.
        </p>
      </Card>
      <Card>
        <span className="rewards-step-number">3</span>
        <h3>Get rewards</h3>
        <p>Trade your points for free drinks, toppings and discounts on matcha.</p>
      </Card>
    </div>
  )
}

function Rewards() {
  const [signedIn] = useState(() => Boolean(getSessionToken()))
  const [user] = useState(readUser)
  const [balance, setBalance] = useState(SAMPLE_BALANCE)
  const [activity, setActivity] = useState(SAMPLE_ACTIVITY)
  const [redeemed, setRedeemed] = useState(null)

  const code = memberCode(user)
  const nextReward = REWARDS.find((reward) => reward.points > balance)
  const progress = nextReward ? Math.round((balance / nextReward.points) * 100) : 100

  function redeem(reward) {
    if (balance < reward.points) return

    setBalance((points) => points - reward.points)
    setActivity((list) => [
      {
        id: Date.now(),
        date: todayLabel(),
        description: `Redeemed: ${reward.name}`,
        points: -reward.points,
      },
      ...list,
    ])
    setRedeemed(reward)
  }

  // Signed out: explain the program and invite people to join.
  if (!signedIn) {
    return (
      <>
        <Header />
        <main className="rewards">
          <section className="rewards-hero">
            <p className="rewards-eyebrow">MAKE EVERY CUP COUNT</p>
            <h1>M.CHA Rewards</h1>
            <p>Enjoy your favorite matcha and earn rewards along the way.</p>
            <div className="rewards-hero__actions">
              <Button href="/register">Join now</Button>
              <Button href="/login" variant="secondary">Log in</Button>
            </div>
          </section>

          <h2 className="rewards-heading">How it works</h2>
          <HowItWorks />

          <h2 className="rewards-heading">Rewards</h2>
          <ul className="rewards-list">
            {REWARDS.map((reward) => (
              <li key={reward.id} className="rewards-item">
                <span className="rewards-item__points">{reward.points} pts</span>
                <span className="rewards-item__name">{reward.name}</span>
              </li>
            ))}
          </ul>
        </main>
      </>
    )
  }

  // Signed in: the member's wallet.
  return (
    <>
      <Header />
      <main className="rewards">
        <p className="rewards-eyebrow">M.CHA REWARDS</p>
        <h1>{user?.firstName ? `${user.firstName}'s wallet` : 'Your wallet'}</h1>

        <p className="rewards-notice">
          Sample data. Points, check-ins and redemptions connect to the backend next sprint.
        </p>

        <div className="rewards-top">
          {/* Balance and progress */}
          <section className="rewards-balance">
            <p className="rewards-balance__label">Points balance</p>
            <p className="rewards-balance__points">{balance}</p>

            {nextReward ? (
              <>
                <div
                  className="rewards-progress"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={nextReward.points}
                  aria-valuenow={balance}
                  aria-label={`Progress to ${nextReward.name}`}
                >
                  <span style={{ width: `${progress}%` }} />
                </div>
                <p className="rewards-balance__next">
                  {nextReward.points - balance} points until {nextReward.name.toLowerCase()}
                </p>
              </>
            ) : (
              <p className="rewards-balance__next">You can redeem every reward.</p>
            )}
          </section>

          {/* Check-in code */}
          <Card className="rewards-checkin">
            <CheckInCode code={code} />
            <div>
              <h3>Check in at the stand</h3>
              <p>Show this code at an M.CHA pop-up to earn {POINTS_PER_CHECK_IN} points.</p>
              <p className="rewards-checkin__code">{code}</p>
            </div>
          </Card>
        </div>

        {redeemed && (
          <div className="rewards-success" role="status">
            <strong>Reward ready: {redeemed.name}.</strong> Show your code{' '}
            <strong>{code}</strong> at the stand to use it.
            <button type="button" onClick={() => setRedeemed(null)} aria-label="Dismiss">
              ×
            </button>
          </div>
        )}

        <h2 className="rewards-heading">Rewards</h2>
        <ul className="rewards-list">
          {REWARDS.map((reward) => {
            const canRedeem = balance >= reward.points
            return (
              <li key={reward.id} className="rewards-item">
                <span className="rewards-item__points">{reward.points} pts</span>
                <span className="rewards-item__name">{reward.name}</span>
                <Button
                  variant={canRedeem ? 'primary' : 'secondary'}
                  onClick={() => redeem(reward)}
                  disabled={!canRedeem}
                >
                  {canRedeem ? 'Redeem' : `${reward.points - balance} more`}
                </Button>
              </li>
            )
          })}
        </ul>

        <h2 className="rewards-heading">Activity</h2>
        <Card>
          <div className="rewards-table-wrapper">
            <table className="rewards-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Activity</th>
                  <th>Points</th>
                </tr>
              </thead>
              <tbody>
                {activity.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.date}</td>
                    <td>{entry.description}</td>
                    <td className={entry.points < 0 ? 'rewards-minus' : 'rewards-plus'}>
                      {entry.points > 0 ? `+${entry.points}` : entry.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <h2 className="rewards-heading">How it works</h2>
        <HowItWorks />
      </main>
    </>
  )
}

export default Rewards
