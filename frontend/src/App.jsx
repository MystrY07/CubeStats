import { useEffect, useState } from "react"
import { getSolves, getStats } from "./api"
import "./App.css"

function App() {
  const [solves, setSolves] = useState([])
  const [stats, setStats] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    async function loadData() {
      try {
        const [solveData, statsData] = await Promise.all([
          getSolves(),
          getStats()
        ])

        setSolves(solveData)
        setStats(statsData)
      } catch {
        setError("Unable to connect to the server.")
      }
    }

    loadData()
  }, [])

  function formatTime(time) {
    if (time == null) return "—"
    if (time === "DNF") return "DNF"

    return time.toFixed(2)
  }

  return (
    <div className="container appContainer">

      <header className="appHeader">
        <h1>Cube<span>Stats</span></h1>
        <span className="puzzleType">3×3×3</span>
      </header>

      <main>

        {error && (
          <p className="errorMessage">{error}</p>
        )}

        <section className="timerSection">

          <p className="scramble">
            R U2 F' L2 D B2 R' U F2 D' L U2
          </p>

          <div className="timerDisplay">
            0.00
          </div>

          <p className="timerHint">
            Timer coming soon
          </p>

        </section>

        <section className="statsSection">

          <div className="stat">
            <span>Personal best</span>
            <strong className="personalBest">
              {formatTime(stats?.personal_best)}
            </strong>
          </div>

          <div className="stat">
            <span>Ao5</span>
            <strong>{formatTime(stats?.ao5)}</strong>
          </div>

          <div className="stat">
            <span>Ao12</span>
            <strong>{formatTime(stats?.ao12)}</strong>
          </div>

          <div className="stat">
            <span>Ao100</span>
            <strong>{formatTime(stats?.ao100)}</strong>
          </div>

        </section>

        <section className="historySection">

          <div className="historyHeader">
            <h2>Recent solves</h2>

            <span>{solves.length} solves</span>
          </div>

          {solves.length === 0 && !error && stats && (
            <p className="emptyMessage">
              No solves recorded yet.
            </p>
          )}

          {solves.length > 0 && (
            <div className="table-responsive">

              <table className="solveTable">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Time</th>
                    <th>Penalty</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {solves.slice(0, 10).map((solve, index) => (
                    <tr key={solve.id}>

                      <td>{solves.length - index}</td>

                      <td className="solveTime">
                        {solve.penalty === "DNF"
                          ? "DNF"
                          : formatTime(
                            solve.time +
                            (solve.penalty === "+2" ? 2 : 0)
                          )
                        }
                      </td>

                      <td>
                        {solve.penalty === "None"
                          ? "—"
                          : solve.penalty}
                      </td>

                      <td>
                        {new Date(
                          solve.created_at
                        ).toLocaleDateString("en-IE")}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

        </section>

      </main>

    </div>
  )
}

export default App